import { byRecipe, foods, ingredients, recipes } from '../domain/catalog.ts';
import { blocked, ingredientCents, meals, present, shopping } from '../domain/kitchen.ts';
import type { Kitchen, Slot } from '../domain/kitchen.ts';
import { dateLabel, offset } from '../domain/dates.ts';
import { product } from '../product.ts';

export const pages = [
  'start',
  'plan',
  'einkauf',
  'vorraete',
  'profil',
  'planung',
  'rezept',
  'kochen'
] as const;
export type Page = (typeof pages)[number];
export type Route = {
  page: Page;
  day?: string;
  id?: string;
  slot?: string;
  filter?: string;
  mode?: string;
  q?: string;
  step?: string;
};
const euros = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });
const number = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const money = (c: number | null) => (c === null ? 'unbekannt' : euros.format(c / 100));
const qty = (id: string, q: number) => number.format(q) + ' ' + ingredients[id].unit;
const dayName = (d: string) => dateLabel(d, { weekday: 'long', day: 'numeric', month: 'long' });
const link = (page: Page, params: Record<string, string>) =>
  '#' + page + '?' + new URLSearchParams(params).toString();
function sumCents(values: (number | null)[]) {
  return values.reduce<number | null>((a, b) => (a === null || b === null ? null : a + b), 0);
}
function choices(names: readonly string[], selected: readonly string[]) {
  return names.map((id) => ({ id, label: id, selected: selected.includes(id) }));
}
function mealCard(state: Kitchen, x: Slot) {
  const recipe = byRecipe[x.recipe],
    favorite = state.favorites.includes(recipe.id),
    reasons = blocked(recipe, state.profile);
  return {
    id: x.id,
    name: recipe.name,
    meal: x.meal,
    recipe: recipe.id,
    img: './images/' + recipe.id + '.webp',
    href: link('rezept', { slot: x.id }),
    meta: recipe.minutes + ' Min. · ' + x.people + ' Pers.',
    tag: recipe.vegan ? 'Vegan' : 'Vegetarisch',
    cost: 'ca. ' + money(ingredientCents(recipe, 1)) + ' / Portion',
    favorite,
    heart: favorite ? 'Favorit entfernen' : 'Als Favorit merken',
    lock: x.locked ? 'Fixierung lösen' : 'Fixieren',
    locked: x.locked,
    cooked: x.cooked,
    block: reasons.length > 0,
    reason: reasons.join(', '),
    edit: !x.cooked,
    canEdit: !x.cooked && !x.locked
  };
}
function shoppingRows(state: Kitchen, route: Route, basket: ReturnType<typeof shopping>) {
  const sorted = [...basket].sort((a, b) =>
    ingredients[a.food].group.localeCompare(ingredients[b.food].group, 'de')
  );
  let previousGroup = '';
  return sorted
    .filter((b) => route.mode !== 'offen' || !state.checked[b.food])
    .map((b) => {
      const f = ingredients[b.food],
        checked = !!state.checked[b.food];
      const first = previousGroup !== f.group;
      previousGroup = f.group;
      return {
        id: f.id,
        name: f.name,
        group: f.group,
        first,
        unit: f.unit,
        checked,
        selectedQty: state.checked[f.id] ?? b.suggested,
        suggested: b.suggested,
        price: b.cents === null ? 'Preis unbekannt' : 'ca. ' + money(b.cents),
        amount: b.packs + ' × ' + qty(f.id, f.pack),
        need:
          'Fehlend ' + qty(f.id, b.shortage) + (b.manual ? ' · zusätzlich ' + qty(f.id, b.manual) : '')
      };
    });
}
function pantryRows(state: Kitchen, route: Route, today: string) {
  return foods
    .filter(
      (f) =>
        state.lots.some((l) => l.food === f.id && l.qty > 0) &&
        (!route.filter || route.filter === f.storage) &&
        (!route.q || f.name.toLocaleLowerCase('de').includes(route.q.toLocaleLowerCase('de')))
    )
    .map((f) => {
      const lots = state.lots.filter((l) => l.food === f.id && l.qty > 0),
        expired = lots.some((l) => !!l.useBy && l.useBy < today);
      const expiry = lots.flatMap((l) => (l.useBy ? [l.useBy] : [])).sort()[0];
      return {
        id: f.id,
        name: f.name,
        storage: f.storage,
        amount: qty(f.id, present(state, f.id, today)),
        expired,
        date: expiry
          ? 'Verbrauchsdatum ' + dateLabel(expiry, { day: 'numeric', month: 'short', year: 'numeric' })
          : '',
        expiry: !!expiry,
        lots: lots.map((l, i) => ({
          id: l.id,
          qty: l.qty,
          label:
            'Charge ' +
            (i + 1) +
            ' · ' +
            (l.useBy ? 'Verbrauchsdatum ' + l.useBy : 'ohne Datumsangabe') +
            ' · ' +
            f.unit
        }))
      };
    });
}
export function projection(state: Kitchen, route: Route, today: string, now = Date.now()) {
  const settings = state.settings,
    dates = Array.from({ length: settings.days }, (_, i) => offset(settings.start, i)),
    last = dates[dates.length - 1];
  const inPeriod = dates.includes(today),
    selected = route.day && dates.includes(route.day) ? route.day : inPeriod ? today : settings.start;
  const day = route.page === 'start' ? today : selected;
  const slot = state.slots.find((x) => x.id === route.slot),
    r = byRecipe[slot?.recipe ?? ''] ?? recipes.find((x) => x.id === route.id);
  const detail = route.page === 'rezept' || route.page === 'kochen';
  const page = detail && !r ? 'plan' : route.page;
  const tabs = [
    ['start', 'Start', 'home'],
    ['plan', 'Plan', 'calendar'],
    ['einkauf', 'Einkauf', 'bag'],
    ['vorraete', 'Vorräte', 'jar'],
    ['profil', 'Profil', 'user']
  ];
  const section = page === 'planung' || detail ? 'plan' : page;
  const basket = shopping(state, today),
    cost = sumCents(basket.map((x) => x.cents));
  const usable = state.slots.filter((x) => !blocked(byRecipe[x.recipe], state.profile).length);
  const conflicts = state.slots.filter(
    (x) => !x.cooked && blocked(byRecipe[x.recipe], state.profile).length
  );
  const budget =
    settings.budget === null
      ? ''
      : cost === null
        ? 'Budgetvergleich wegen fehlender Preise offen.'
        : cost > settings.budget
          ? 'Die Packungsschätzung liegt über dem Budget von ' + money(settings.budget) + '.'
          : 'Im Budget von ' + money(settings.budget) + '.';
  const period =
    dateLabel(settings.start, { day: 'numeric', month: 'short' }) +
    ' – ' +
    dateLabel(last, { day: 'numeric', month: 'short', year: 'numeric' });
  const showFavorites = route.filter === 'favoriten';
  const catalog = recipes
    .filter(
      (x) => !blocked(x, state.profile).length && (!showFavorites || state.favorites.includes(x.id))
    )
    .map((x) => ({
      id: x.id,
      name: x.name,
      img: './images/' + x.id + '.webp',
      href: link('rezept', { id: x.id }),
      meta: x.minutes + ' Min. · ' + (x.vegan ? 'Vegan' : 'Vegetarisch')
    }));
  const checkedCount = Object.keys(state.checked).length;
  const items = shoppingRows(state, route, basket);
  const inventory = pantryRows(state, route, today);
  const reasons = r ? blocked(r, state.profile) : [],
    people = slot?.people ?? settings.people;
  const recipeRows = r
    ? r.ingredients.map(([id, n]) => ({
        id,
        name: ingredients[id].name,
        amount: qty(id, n * people),
        stock: present(state, id, today) >= n * people ? 'Im Vorrat' : 'Fehlt',
        enough: present(state, id, today) >= n * people
      }))
    : [];
  const stepIndex = Math.min(
    Math.max(0, Number.parseInt(route.step ?? '0', 10) || 0),
    Math.max(0, (r?.steps.length ?? 1) - 1)
  );
  const editSlot = page === 'plan' && route.mode === 'move' ? slot : undefined;
  const activeSlots = state.slots.filter((x) => x.day === day).map((slot) => mealCard(state, slot));
  const titles = {
    start: 'Heute auf dem Tisch',
    plan: 'Dein Wochenplan',
    einkauf: 'Deine Einkaufsliste',
    vorraete: 'Dein Vorrat',
    profil: 'Dein Ernährungsprofil',
    planung: 'Planung erstellen',
    rezept: r?.name ?? 'Rezept',
    kochen: r?.name ?? 'Kochen'
  };
  return {
    timers: state.timers.map((t) => ({
      id: t.id,
      label: byRecipe[t.recipe].name,
      time:
        t.endsAt <= now
          ? 'Abgelaufen'
          : 'Bis ' +
            new Date(t.endsAt).toLocaleTimeString('de-DE', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            }) +
            ' Uhr'
    })),
    nextTimer:
      state.timers.filter((t) => t.endsAt > now).sort((a, b) => a.endsAt - b.endsAt)[0]?.endsAt ?? 0,
    ready: true,
    rev: state.revision,
    page,
    title: titles[page],
    brand: product.name,
    period,
    dayTitle: dayName(day),
    day,
    start: settings.start,
    nav: tabs.map(([id, label, icon]) => ({
      id,
      label,
      icon,
      href: '#' + id,
      current: section === id ? 'page' : 'false'
    })),
    days: dates.map((d) => ({
      id: d,
      label: dateLabel(d, { weekday: 'short' }).replace('.', ''),
      number: dateLabel(d, { day: 'numeric', month: 'numeric' }),
      href: link('plan', { day: d }),
      current: d === day ? 'date' : 'false'
    })),
    meals: activeSlots,
    noMeals: !activeSlots.length,
    daysCount: settings.days,
    planMeta:
      settings.days +
      ' Tage · ' +
      settings.meals.length +
      ' Mahlzeit' +
      (settings.meals.length === 1 ? '' : 'en') +
      ' pro Tag · ' +
      settings.people +
      ' Personen',
    total: money(cost),
    weekValue: money(sumCents(usable.map((x) => ingredientCents(byRecipe[x.recipe], x.people)))),
    budget,
    hasBudget: !!budget,
    conflict: conflicts.length > 0,
    conflictText:
      conflicts.length +
      ' geplante Mahlzeit(en) passen nicht mehr zum Profil. Bitte austauschen oder neu planen.',
    catalog,
    noCatalog: catalog.length === 0,
    favoriteOnly: showFavorites,
    items,
    noItems: !items.length,
    count: basket.length,
    progress: checkedCount + ' von ' + basket.length + ' markiert',
    buy: checkedCount > 0,
    undo: !!state.lastCheck,
    onlyOpen: route.mode === 'offen',
    pending: state.journal.length > 0,
    pendingText: state.journal.length + ' lokale Buchung(en) · Synchronisation ausstehend',
    stores: ['Speisekammer', 'Kühlschrank', 'Frischekorb'].map((id) => ({
      id,
      href: link('vorraete', { filter: id }),
      selected: (route.filter === id).toString()
    })),
    allStorage: !route.filter,
    query: route.q ?? '',
    inventory,
    noStock: !inventory.length,
    foodOptions: foods.map((f) => ({ id: f.id, label: f.name + ' (' + f.unit + ')' })),
    persons: settings.people,
    span: settings.days,
    lunch: settings.meals.includes(meals[0]),
    dinner: settings.meals.includes(meals[1]),
    budgetInput: settings.budget === null ? '' : String(settings.budget / 100),
    diets: choices(['Mischkost', 'Vegetarisch', 'Vegan'], [state.profile.diet]),
    allergens: choices(['Gluten', 'Milcheiweiß'], state.profile.allergens),
    devices: choices(['Herd', 'Backofen'], state.profile.devices),
    excludes: foods
      .filter((f) => ['tomato', 'spinach', 'carrot', 'curry'].includes(f.id))
      .map((f) => ({ id: f.id, label: f.name, selected: state.profile.excluded.includes(f.id) })),
    hasMove: !!editSlot,
    moveSlot: editSlot?.id ?? '',
    targets: state.slots
      .filter((x) => editSlot && x.id !== editSlot.id && !x.locked && !x.cooked)
      .map((x) => ({ id: x.id, label: dayName(x.day) + ' · ' + x.meal })),
    back: slot ? link('plan', { day: slot.day }) : '#start',
    detailHref: slot ? link('rezept', { slot: slot.id }) : link('rezept', { id: r?.id ?? '' }),
    photo: r ? './images/' + r.id + '.webp' : '',
    description: r?.description ?? '',
    detailId: r?.id ?? '',
    slotId: slot?.id ?? '',
    info: r ? r.minutes + ' Min. · ' + people + ' Personen · ' + r.device : '',
    detailCost: r ? 'Zutatenwert ca. ' + money(ingredientCents(r, people)) : '',
    declaration: r
      ? [...new Set(r.ingredients.flatMap(([id]) => ingredients[id].allergens ?? []))].join(', ') ||
        'keine der zwei erfassten Gruppen'
      : '',
    reason: reasons.join(', '),
    blocked: !!reasons.length,
    recipeRows,
    steps: (r?.steps ?? []).map((text, i) => ({ id: String(i + 1), text })),
    detailFav: r && state.favorites.includes(r.id) ? 'Aus Favoriten entfernen' : 'Als Favorit merken',
    cookHref: slot ? link('kochen', { slot: slot.id }) : link('kochen', { id: r?.id ?? '' }),
    canStart: !!r && !reasons.length && !slot?.cooked,
    cooked: !!slot?.cooked,
    canBook: !!slot && !slot.cooked && !reasons.length && recipeRows.every((x) => x.enough),
    planned: !!slot,
    cookStep: r?.steps[stepIndex] ?? '',
    stepText: 'Schritt ' + (stepIndex + 1) + ' von ' + (r?.steps.length ?? 0),
    firstStep: stepIndex === 0,
    lastStep: stepIndex === (r?.steps.length ?? 0) - 1,
    prev: link('kochen', {
      ...(slot ? { slot: slot.id } : { id: r?.id ?? '' }),
      step: String(stepIndex - 1)
    }),
    next: link('kochen', {
      ...(slot ? { slot: slot.id } : { id: r?.id ?? '' }),
      step: String(stepIndex + 1)
    })
  };
}
