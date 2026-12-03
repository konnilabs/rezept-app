import { byRecipe, foods } from './catalog.ts';
import { blocked } from './planning.ts';
import { assert, quantity } from './model.ts';
import type { Change, Kitchen, Line, Lot } from './model.ts';

export function present(state: Kitchen, food: string, day: string) {
  return state.lots
    .filter((l) => l.food === food && (!l.useBy || l.useBy >= day))
    .reduce((sum, l) => sum + l.qty, 0);
}
// Earliest usable date first. The same allocation routine serves projected reservations and confirmed consumption.
export function take(lots: Lot[], food: string, needed: number, day: string, lines?: Change[]) {
  const available = lots
    .filter((l) => l.food === food && l.qty > 0 && (!l.useBy || l.useBy >= day))
    .sort((a, b) => (a.useBy ?? '9999').localeCompare(b.useBy ?? '9999') || a.id.localeCompare(b.id));
  for (const l of available) {
    const used = Math.min(l.qty, needed);
    l.qty -= used;
    needed -= used;
    if (lines && used) lines.push({ food, qty: -used, lot: l.id });
    if (needed === 0) break;
  }
  return needed;
}
export function shopping(state: Kitchen, day: string): Line[] {
  const lots = state.lots.map((l) => ({ ...l })),
    totals = new Map<string, { demand: number; shortage: number }>();
  for (const slot of [...state.slots].sort((a, b) => a.day.localeCompare(b.day))) {
    const recipe = byRecipe[slot.recipe];
    if (slot.cooked || blocked(recipe, state.profile).length) continue;
    for (const [food, per] of recipe.ingredients) {
      const row = totals.get(food) ?? { demand: 0, shortage: 0 },
        qty = per * slot.people;
      row.demand += qty;
      row.shortage += take(lots, food, qty, slot.day > day ? slot.day : day);
      totals.set(food, row);
    }
  }
  return foods.flatMap((ingredient) => {
    const { demand, shortage } = totals.get(ingredient.id) ?? { demand: 0, shortage: 0 },
      manual = state.manual[ingredient.id] ?? 0;
    const packs = Math.ceil((shortage + manual) / ingredient.pack);
    return packs
      ? [
          {
            food: ingredient.id,
            demand,
            shortage,
            manual,
            packs,
            suggested: packs * ingredient.pack,
            cents: ingredient.cents === null ? null : packs * ingredient.cents
          }
        ]
      : [];
  });
}
export function purchase(state: Kitchen, id: string, day: string) {
  const lines: Change[] = [];
  for (const row of shopping(state, day)) {
    const qty = state.checked[row.food];
    if (!qty) continue;
    quantity(qty);
    const lot = id + '-' + row.food;
    state.lots.push({ id: lot, food: row.food, qty, useBy: null });
    lines.push({ food: row.food, qty, lot });
    state.manual[row.food] = Math.max(0, row.manual - Math.max(0, qty - row.shortage));
  }
  assert(lines.length, 'Bitte zuerst eine Einkaufsposition markieren.');
  state.journal.push({
    id,
    at: day,
    kind: 'purchase',
    lines,
    sync: 'pending',
    baseRevision: state.revision,
    actualCents: null
  });
  state.checked = {};
  state.lastCheck = null;
}
