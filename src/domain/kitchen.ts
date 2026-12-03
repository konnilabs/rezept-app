import { byRecipe, foods, recipes } from './catalog.ts';
import { monday, validDate } from './dates.ts';
import { assert, meals, quantity, unique } from './model.ts';
import type { Change, Command, Intent, Kitchen, Settings } from './model.ts';
import { blocked, generate } from './planning.ts';
import { purchase, shopping, take } from './inventory.ts';

export { meals } from './model.ts';
export type { Command, Intent, Kitchen, Slot } from './model.ts';
export { blocked, ingredientCents } from './planning.ts';
export { present, shopping } from './inventory.ts';

export function initialKitchen(day: string): Kitchen {
  const settings: Settings = { start: monday(day), days: 7, meals: [...meals], people: 2, budget: 5000 };
  const state: Kitchen = {
    schema: 1,
    revision: 0,
    profile: { diet: 'Vegetarisch', allergens: [], excluded: [], devices: ['Herd', 'Backofen'] },
    settings,
    slots: [],
    lots: [
      ['lentils', 250],
      ['pasta', 500],
      ['tomato', 400],
      ['oil', 100]
    ].map(([food, qty]) => ({ id: 'demo-' + food, food: String(food), qty: Number(qty), useBy: null })),
    manual: {},
    checked: {},
    lastCheck: null,
    favorites: [],
    journal: [],
    timers: []
  };
  generate(state, settings);
  return state;
}
function slotChange(
  state: Kitchen,
  command: Extract<Intent, { slot: string }>,
  id: string,
  day: string
) {
  const slot = state.slots.find((x) => x.id === command.slot);
  assert(slot, 'Diese Mahlzeit ist nicht mehr im Plan.');
  if (command.kind === 'cook' && slot.cooked) return;
  assert(!slot.cooked, 'Diese Mahlzeit wurde bereits gekocht.');
  if (command.kind === 'lock') {
    slot.locked = !slot.locked;
    return;
  }
  const r = byRecipe[slot.recipe];
  if (command.kind === 'cook') {
    assert(!blocked(r, state.profile).length, 'Das Gericht ist mit dem aktuellen Profil gesperrt.');
    const lines: Change[] = [];
    for (const [food, q] of r.ingredients) {
      assert(
        take(state.lots, food, q * slot.people, day, lines) === 0,
        'Der verfügbare Vorrat reicht noch nicht. Bitte Einkauf oder Bestand bestätigen.'
      );
    }
    slot.cooked = true;
    state.journal.push({
      id,
      at: day,
      kind: 'cook',
      lines,
      slot: { ...slot },
      sync: 'pending',
      baseRevision: state.revision,
      actualCents: null
    });
    return;
  }
  assert(!slot.locked, 'Bitte zuerst die Fixierung lösen.');
  if (command.kind === 'remove') {
    state.slots = state.slots.filter((x) => x.id !== slot.id);
    return;
  }
  if (command.kind === 'move') {
    const other = state.slots.find((x) => x.id === command.to);
    assert(
      other && other !== slot && !other.locked && !other.cooked,
      'Dieser Zielplatz ist nicht verfügbar.'
    );
    assert(
      !blocked(r, state.profile).length && !blocked(byRecipe[other.recipe], state.profile).length,
      'Ein Gericht ist für das Profil gesperrt.'
    );
    [other.recipe, slot.recipe] = [slot.recipe, other.recipe];
    [other.people, slot.people] = [slot.people, other.people];
    return;
  }
  const options = recipes.filter((x) => !blocked(x, state.profile).length);
  assert(
    options.some((x) => x.id !== r.id),
    'Es gibt keine passende Alternative im Demokatalog.'
  );
  slot.recipe = options[(options.findIndex((x) => x.id === r.id) + 1) % options.length].id;
}

export function apply(
  old: Kitchen,
  command: Command,
  day: string,
  now = Date.parse(day + 'T12:00:00Z')
): Kitchen {
  assert(
    typeof command.id === 'string' && command.id.length > 0 && command.id.length <= 100,
    'Ungültige Vorgangskennung.'
  );
  if (old.journal.some((e) => e.id === command.id)) return old;
  assert(
    command.revision === old.revision,
    'Ein anderer Tab hat den Stand geändert. Bitte die aktualisierte Ansicht prüfen.'
  );
  const state = structuredClone(old),
    intent = command.intent;
  switch (intent.kind) {
    case 'plan':
      generate(state, intent.settings);
      break;
    case 'profile': {
      const p = intent.profile;
      assert(
        ['Mischkost', 'Vegetarisch', 'Vegan'].includes(p.diet) &&
          unique(p.allergens, ['Milcheiweiß', 'Gluten']) &&
          unique(
            p.excluded,
            foods.map((ingredient) => ingredient.id)
          ) &&
          unique(p.devices, ['Herd', 'Backofen']),
        'Ungültige Profiloption.'
      );
      state.profile = p;
      break;
    }
    case 'swap':
    case 'lock':
    case 'remove':
    case 'cook':
    case 'move':
      slotChange(state, intent, command.id, day);
      break;
    case 'favorite':
      assert(
        recipes.some((r) => r.id === intent.recipe),
        'Rezept fehlt.'
      );
      state.favorites = state.favorites.includes(intent.recipe)
        ? state.favorites.filter((x) => x !== intent.recipe)
        : [...state.favorites, intent.recipe];
      break;
    case 'manual':
    case 'stock':
    case 'check': {
      assert(
        foods.some((ingredient) => ingredient.id === intent.food),
        'Lebensmittel fehlt.'
      );
      quantity(intent.qty, intent.kind === 'check');
      if (intent.kind === 'check') {
        assert(
          shopping(state, day).some((r) => r.food === intent.food),
          'Die Position hat sich geändert.'
        );
        state.lastCheck = { food: intent.food, before: state.checked[intent.food] ?? null };
        if (intent.qty) state.checked[intent.food] = intent.qty;
        else delete state.checked[intent.food];
      } else if (intent.kind === 'manual') {
        state.manual[intent.food] = (state.manual[intent.food] ?? 0) + intent.qty;
      } else {
        assert(intent.useBy === null || validDate(intent.useBy), 'Verbrauchsdatum prüfen.');
        state.lots.push({ id: command.id, food: intent.food, qty: intent.qty, useBy: intent.useBy });
        state.journal.push({
          id: command.id,
          at: day,
          kind: 'stock',
          lines: [{ food: intent.food, qty: intent.qty, lot: command.id }],
          sync: 'pending',
          baseRevision: state.revision,
          actualCents: null
        });
      }
      break;
    }
    case 'undo': {
      const u = state.lastCheck;
      assert(u, 'Kein Häkchen zum Zurücknehmen.');
      if (u.before === null) delete state.checked[u.food];
      else state.checked[u.food] = u.before;
      state.lastCheck = null;
      break;
    }
    case 'adjust': {
      quantity(intent.qty, true);
      const lot = state.lots.find((x) => x.id === intent.lot);
      assert(lot, 'Charge fehlt.');
      const delta = intent.qty - lot.qty;
      if (!delta) return old;
      lot.qty = intent.qty;
      state.journal.push({
        id: command.id,
        at: day,
        kind: 'stock',
        lines: [{ food: lot.food, qty: delta, lot: lot.id }],
        sync: 'pending',
        baseRevision: state.revision,
        actualCents: null
      });
      break;
    }
    case 'timerStart': {
      assert(
        recipes.some((r) => r.id === intent.recipe) &&
          Number.isInteger(intent.minutes) &&
          intent.minutes >= 1 &&
          intent.minutes <= 240,
        'Timer auf 1 bis 240 Minuten einstellen.'
      );
      assert(state.timers.length < 12, 'Bitte zuerst einen alten Timer beenden.');
      state.timers.push({ id: command.id, recipe: intent.recipe, endsAt: now + intent.minutes * 60000 });
      break;
    }
    case 'timerStop':
      state.timers = state.timers.filter((t) => t.id !== intent.timer);
      break;
    case 'buy':
      purchase(state, command.id, day);
      break;
    default:
      throw new Error('Unbekannte Aktion.');
  }
  const active = new Set(shopping(state, day).map((r) => r.food));
  for (const food of Object.keys(state.checked)) if (!active.has(food)) delete state.checked[food];
  if (state.lastCheck && !active.has(state.lastCheck.food)) state.lastCheck = null;
  state.revision++;
  return state;
}
