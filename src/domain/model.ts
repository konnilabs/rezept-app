import type { Allergen, Appliance, Diet } from './catalog.ts';

export const meals = ['Mittagessen', 'Abendessen'] as const;
export type Meal = (typeof meals)[number];
export type Profile = { diet: Diet; allergens: Allergen[]; excluded: string[]; devices: Appliance[] };
export type Settings = {
  start: string;
  days: number;
  meals: Meal[];
  people: number;
  budget: number | null;
};
export type Slot = {
  id: string;
  day: string;
  meal: Meal;
  recipe: string;
  people: number;
  locked: boolean;
  cooked: boolean;
};
export type Lot = { id: string; food: string; qty: number; useBy: string | null };
export type Change = { food: string; qty: number; lot: string };
export type Entry = {
  id: string;
  kind: 'purchase' | 'cook' | 'stock';
  at: string;
  slot?: Slot;
  lines: Change[];
  sync: 'pending';
  baseRevision: number;
  actualCents: null;
};
export type Kitchen = {
  schema: 1;
  revision: number;
  profile: Profile;
  settings: Settings;
  slots: Slot[];
  lots: Lot[];
  checked: Record<string, number>;
  manual: Record<string, number>;
  lastCheck: { food: string; before: number | null } | null;
  favorites: string[];
  journal: Entry[];
  timers: { id: string; recipe: string; endsAt: number }[];
};
export type Intent =
  | { kind: 'plan'; settings: Settings }
  | { kind: 'profile'; profile: Profile }
  | { kind: 'swap' | 'lock' | 'remove' | 'cook'; slot: string }
  | { kind: 'move'; slot: string; to: string }
  | { kind: 'favorite'; recipe: string }
  | { kind: 'manual'; food: string; qty: number }
  | { kind: 'check'; food: string; qty: number }
  | { kind: 'stock'; food: string; qty: number; useBy: string | null }
  | { kind: 'adjust'; lot: string; qty: number }
  | { kind: 'timerStart'; recipe: string; minutes: number }
  | { kind: 'timerStop'; timer: string }
  | { kind: 'buy' | 'undo' };
export type Command = { id: string; revision: number; intent: Intent };
export type Line = {
  food: string;
  demand: number;
  shortage: number;
  manual: number;
  packs: number;
  suggested: number;
  cents: number | null;
};

export function assert(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}
export function quantity(q: number, allowZero = false) {
  assert(
    Number.isSafeInteger(q * 2) && q <= 100000 && (allowZero ? q >= 0 : q > 0),
    'Menge außerhalb des gültigen Bereichs.'
  );
}
export function unique<T>(values: T[], allowed: readonly T[]) {
  return (
    Array.isArray(values) &&
    values.every((x) => allowed.includes(x)) &&
    new Set(values).size === values.length
  );
}
