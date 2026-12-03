import { byRecipe, ingredients, recipes } from './catalog.ts';
import type { Recipe } from './catalog.ts';
import { assert, meals, unique } from './model.ts';
import type { Kitchen, Profile, Settings, Slot } from './model.ts';
import { validDate, offset } from './dates.ts';

export function blocked(recipe: Recipe, profile: Profile): string[] {
  const issues = new Set<string>();
  if (!profile.devices.includes(recipe.device)) issues.add(recipe.device + ' fehlt');
  for (const [id] of recipe.ingredients) {
    const ingredient = ingredients[id];
    if (!ingredient || !ingredient.allergens || !ingredient.traces) {
      issues.add('Deklaration unvollständig');
      continue;
    }
    if (profile.excluded.includes(id)) issues.add(ingredient.name + ' ausgeschlossen');
    if (
      (profile.diet === 'Vegan' && !ingredient.vegan) ||
      (profile.diet === 'Vegetarisch' && !ingredient.vegetarian)
    )
      issues.add('Ernährungsform');
    for (const a of profile.allergens) {
      if (ingredient.allergens.includes(a)) issues.add(a);
      if (ingredient.traces.includes(a)) issues.add('Spuren von ' + a);
    }
  }
  return [...issues];
}

export function generate(state: Kitchen, settings: Settings) {
  assert(
    validDate(settings.start) &&
      [3, 7].includes(settings.days) &&
      settings.meals.length &&
      unique(settings.meals, meals) &&
      Number.isInteger(settings.people) &&
      settings.people >= 1 &&
      settings.people <= 8,
    'Zeitraum, Mahlzeiten und Personenzahl prüfen.'
  );
  assert(
    settings.budget === null ||
      (Number.isSafeInteger(settings.budget) && settings.budget >= 0 && settings.budget <= 1000000),
    'Budget prüfen.'
  );
  const candidates = recipes.filter((r) => !blocked(r, state.profile).length);
  assert(candidates.length, 'Für dieses Profil ist kein passendes Demorezept vorhanden.');
  const slots: Slot[] = [];
  for (let d = 0; d < settings.days; d++)
    for (const meal of settings.meals) {
      const day = offset(settings.start, d),
        id = day + '-' + meal;
      const previous = state.slots.find((x) => x.id === id);
      const cooked = state.journal.find((e) => e.kind === 'cook' && e.slot?.id === id)?.slot;
      if (cooked) {
        slots.push({ ...cooked, cooked: true });
        continue;
      }
      if (previous?.locked) {
        assert(
          !blocked(byRecipe[previous.recipe], state.profile).length,
          'Fixiertes Gericht im Konflikt. Bitte zuerst die Fixierung lösen.'
        );
        slots.push(previous);
        continue;
      }
      slots.push({
        id,
        day,
        meal,
        recipe: candidates[slots.length % candidates.length].id,
        people: settings.people,
        locked: false,
        cooked: false
      });
    }
  for (const old of state.slots.filter(
    (x) =>
      x.locked && !x.cooked && x.day >= settings.start && x.day < offset(settings.start, settings.days)
  )) {
    assert(
      slots.some((x) => x.id === old.id),
      'Die Auswahl würde eine fixierte Mahlzeit entfernen. Bitte zuerst die Fixierung lösen.'
    );
  }
  state.slots = slots;
  state.settings = settings;
}
export function ingredientCents(r: Recipe, people: number): number | null {
  let total = 0;
  for (const [id, q] of r.ingredients) {
    const ingredient = ingredients[id];
    if (ingredient.cents === null) return null;
    total += Math.round((ingredient.cents * q * people) / ingredient.pack);
  }
  return total;
}
