import test from 'node:test';
import assert from 'node:assert/strict';
import {
  apply,
  blocked,
  ingredientCents,
  initialKitchen,
  present,
  shopping
} from '../src/domain/kitchen.ts';
import type { Command, Intent, Kitchen } from '../src/domain/kitchen.ts';
import { byRecipe } from '../src/domain/catalog.ts';
import { projection } from '../src/ui/view.ts';

const day = '2026-12-07';
const run = (s: Kitchen, intent: Intent, id = 'cmd-' + s.revision) =>
  apply(s, { id, revision: s.revision, intent }, day);
function one(recipe = 'pasta'): Kitchen {
  const s = initialKitchen(day);
  s.slots = [{ ...s.slots[0], recipe, people: 1 }];
  s.lots = [];
  return s;
}
test('T-001–006: declarations, traces, dietary exclusions and equipment fail closed', () => {
  const { profile: p } = one();
  const recipe = byRecipe.blech;
  assert.ok(blocked(recipe, { ...p, excluded: ['potato'] }).length);
  assert.ok(blocked(recipe, { ...p, allergens: ['Milcheiweiß'] }).includes('Milcheiweiß'));
  assert.ok(blocked(recipe, { ...p, diet: 'Vegan' }).length);
  assert.ok(blocked(byRecipe.curry, { ...p, allergens: ['Gluten'] }).includes('Spuren von Gluten'));
  assert.ok(blocked(byRecipe.pasta, { ...p, allergens: ['Gluten'] }).length);
  assert.ok(blocked(recipe, { ...p, devices: ['Herd'] }).length);
  assert.deepEqual(blocked({ ...recipe, ingredients: [['mix', 1]] }, p), ['Deklaration unvollständig']);
  assert.deepEqual(blocked({ ...recipe, ingredients: [['missing', 1]] }, p), [
    'Deklaration unvollständig'
  ]);
});
test('T-009–014, T-046–047: 40 ml demand, 200 ml pack, 160 ml left, and retries', () => {
  let s = one();
  const slot = s.slots[0],
    row = shopping(s, day).find((r) => r.food === 'cream')!;
  assert.deepEqual([row.demand, row.packs, row.suggested, row.cents], [40, 1, 200, 119]);
  assert.throws(() => run(s, { kind: 'cook', slot: slot.id }), /Vorrat/);
  for (const r of shopping(s, day)) s = run(s, { kind: 'check', food: r.food, qty: r.suggested });
  assert.equal(present(s, 'cream', day), 0);
  const buy: Command = { id: 'purchase', revision: s.revision, intent: { kind: 'buy' } };
  s = apply(s, buy, day);
  assert.equal(apply(s, buy, day), s);
  assert.equal(present(s, 'cream', day), 200);
  assert.equal(shopping(s, day).length, 0);
  assert.equal(s.journal[0].actualCents, null);
  assert.equal(s.journal[0].sync, 'pending');
  const cook: Command = { id: 'cook', revision: s.revision, intent: { kind: 'cook', slot: slot.id } };
  s = apply(s, cook, day);
  assert.equal(present(s, 'cream', day), 160);
  assert.equal(apply(s, cook, day), s);
  s = run(s, { kind: 'cook', slot: slot.id });
  assert.equal(present(s, 'cream', day), 160);
  assert.equal(s.journal.filter((x) => x.kind === 'cook').length, 1);
});
test('T-015–017: changing weeks preserves booked purchases and cooked meals', () => {
  let s = one();
  const original = s.slots[0].id;
  for (const row of shopping(s, day)) s = run(s, { kind: 'check', food: row.food, qty: row.suggested });
  s = run(s, { kind: 'buy' });
  s = run(s, { kind: 'cook', slot: original });
  const lots = structuredClone(s.lots),
    settings = s.settings;
  s = run(s, { kind: 'plan', settings: { ...settings, start: '2026-12-14', days: 3 } });
  assert.deepEqual(s.lots, lots);
  s = run(s, { kind: 'plan', settings });
  assert.ok(s.slots.find((x) => x.id === original)?.cooked);
  assert.deepEqual(s.lots, lots);
});
test('T-025–026: pinned meals retain portions, safety conflict blocks shopping and cooking', () => {
  let s = one();
  const slot = s.slots[0].id;
  s = run(s, { kind: 'lock', slot });
  s = run(s, { kind: 'plan', settings: { ...s.settings, people: 4, meals: ['Mittagessen'] } });
  assert.equal(s.slots[0].recipe, 'pasta');
  assert.equal(s.slots[0].people, 1);
  assert.throws(() => run(s, { kind: 'swap', slot }), /Fixierung/);
  s = run(s, { kind: 'profile', profile: { ...s.profile, allergens: ['Milcheiweiß'] } });
  assert.ok(projection(s, { page: 'plan' }, day).conflict);
  assert.throws(() => run(s, { kind: 'plan', settings: s.settings }), /Fixiertes/);
  assert.throws(() => run(s, { kind: 'cook', slot }), /gesperrt/);
  assert.ok(!shopping(s, day).some((r) => r.food === 'cream'));
});
test('T-008, T-025: dated reservations and consumption obey use-by dates and FEFO', () => {
  let s = one();
  const d = s.slots[0];
  s.slots = [
    { ...d, id: 'early', day },
    { ...d, id: 'late', day: '2026-12-08' }
  ];
  s.lots = [
    { id: 'expired', food: 'cream', qty: 200, useBy: '2026-12-06' },
    { id: 'early', food: 'cream', qty: 60, useBy: day }
  ];
  const before = structuredClone(s.lots);
  assert.equal(shopping(s, day).find((x) => x.food === 'cream')?.shortage, 40);
  assert.deepEqual(s.lots, before);
  assert.equal(present(s, 'cream', '2026-12-08'), 0);
  for (const row of shopping(s, day)) s = run(s, { kind: 'check', food: row.food, qty: row.suggested });
  s = run(s, { kind: 'buy' });
  s = run(s, { kind: 'cook', slot: 'early' });
  assert.equal(s.lots.find((x) => x.id === 'expired')?.qty, 200);
  assert.equal(s.lots.find((x) => x.id === 'early')?.qty, 20);
});
test('T-034, T-037–038, T-041, T-044–045: undo, partial purchases, manual demand and stock revisions', () => {
  let s = one();
  s = run(s, { kind: 'manual', food: 'cream', qty: 100 });
  s = run(s, { kind: 'check', food: 'cream', qty: 20 });
  s = run(s, { kind: 'undo' });
  assert.equal(s.checked.cream, undefined);
  s = run(s, { kind: 'check', food: 'cream', qty: 20 });
  s = run(s, { kind: 'buy' });
  const row = shopping(s, day).find((x) => x.food === 'cream')!;
  assert.deepEqual([row.shortage, row.manual, present(s, 'cream', day)], [20, 100, 20]);
  s = run(s, { kind: 'check', food: 'cream', qty: 70 });
  s = run(s, { kind: 'buy' });
  assert.equal(shopping(s, day).find((x) => x.food === 'cream')?.manual, 50);
  s = run(s, { kind: 'plan', settings: s.settings });
  assert.equal(s.manual.cream, 50);
  assert.throws(
    () =>
      apply(
        s,
        { id: 'stale', revision: 0, intent: { kind: 'stock', food: 'cream', qty: 10, useBy: null } },
        day
      ),
    /anderer Tab/
  );
  const lot = s.lots[0];
  s = run(s, { kind: 'adjust', lot: lot.id, qty: 5 });
  assert.equal(s.lots[0].qty, 5);
  assert.equal(s.journal.at(-1)?.lines[0].qty, -15);
});
test('T-019–020: synthetic pack prices, unknown coverage and budget warnings', () => {
  let s = one();
  s.settings.budget = 0;
  assert.match(projection(s, { page: 'einkauf' }, day).budget, /über dem Budget/);
  s = run(s, { kind: 'manual', food: 'mix', qty: 20 });
  const view = projection(s, { page: 'einkauf' }, day);
  assert.equal(view.total, 'unbekannt');
  assert.match(view.budget, /fehlender Preise/);
  assert.equal(ingredientCents({ ...byRecipe.pasta, ingredients: [['mix', 10]] }, 2), null);
});
test('T-050: moving exchanges meals and portions; swapping or removing recomputes demand', () => {
  let s = initialKitchen(day);
  s.slots = s.slots.slice(0, 2);
  const [a, b] = s.slots;
  s = run(s, { kind: 'move', slot: a.id, to: b.id });
  assert.deepEqual(
    s.slots.map((x) => x.recipe),
    [b.recipe, a.recipe]
  );
  s = run(s, { kind: 'remove', slot: a.id });
  assert.equal(s.slots.length, 1);
  const before = s.slots[0].recipe;
  s = run(s, { kind: 'swap', slot: b.id });
  assert.notEqual(s.slots[0].recipe, before);
});
test('parallel timers retain absolute deadlines and can be stopped independently', () => {
  let s = one();
  const now = 12345678;
  s = apply(
    s,
    { id: 'pasta', revision: 0, intent: { kind: 'timerStart', recipe: 'pasta', minutes: 1 } },
    day,
    now
  );
  s = apply(
    s,
    { id: 'rice', revision: 1, intent: { kind: 'timerStart', recipe: 'reis', minutes: 3 } },
    day,
    now
  );
  const view = projection(structuredClone(s), { page: 'kochen', id: 'reis' }, day, now + 60001);
  assert.equal(view.timers[0].time, 'Abgelaufen');
  assert.equal(view.nextTimer, now + 180000);
  s = run(s, { kind: 'timerStop', timer: 'pasta' });
  assert.deepEqual(
    s.timers.map((t) => t.id),
    ['rice']
  );
});
