export type Allergen = 'Gluten' | 'Milcheiweiß';
export type Appliance = 'Herd' | 'Backofen';
export type Diet = 'Mischkost' | 'Vegetarisch' | 'Vegan';
export type Unit = 'g' | 'ml' | 'Stück';
export type Food = {
  id: string;
  name: string;
  unit: Unit;
  group: string;
  storage: string;
  pack: number;
  cents: number | null;
  vegan: boolean;
  vegetarian: boolean;
  allergens: readonly Allergen[] | null;
  traces: readonly Allergen[] | null;
};
function food(
  id: string,
  name: string,
  unit: Unit,
  group: string,
  pack: number,
  cents: number | null,
  vegan = true,
  allergens: Allergen[] | null = [],
  traces: Allergen[] | null = []
): Food {
  const storage =
    group === 'Kühlregal' ? 'Kühlschrank' : group === 'Obst & Gemüse' ? 'Frischekorb' : 'Speisekammer';
  return { id, name, unit, group, storage, pack, cents, vegan, vegetarian: true, allergens, traces };
}
// A closed, fictional fixture with known classifications only inside this demo.
// Prices refer to a whole synthetic pack. No retailer, nutrition or real product is implied.
export const foods: readonly Food[] = [
  food('lentils', 'Rote Linsen', 'g', 'Trockenwaren', 500, 169),
  food('carrot', 'Karotten', 'g', 'Obst & Gemüse', 500, 109),
  food('chickpeas', 'Kichererbsen, abgetropft', 'g', 'Konserven', 240, 89),
  food('tomato', 'Passierte Tomaten', 'g', 'Konserven', 500, 119),
  food('onion', 'Zwiebeln', 'Stück', 'Obst & Gemüse', 4, 99),
  food('pasta', 'Rigatoni aus Hartweizen', 'g', 'Trockenwaren', 500, 129, true, ['Gluten']),
  food('cream', 'Sahne', 'ml', 'Kühlregal', 200, 119, false, ['Milcheiweiß']),
  food('basil', 'Basilikum', 'g', 'Obst & Gemüse', 15, 99),
  food('potato', 'Kartoffeln', 'g', 'Obst & Gemüse', 1000, 209),
  food('yogurt', 'Naturjoghurt, laktosefrei', 'g', 'Kühlregal', 400, 149, false, ['Milcheiweiß']),
  food('parsley', 'Petersilie', 'g', 'Obst & Gemüse', 20, 99),
  food('rice', 'Reis', 'g', 'Trockenwaren', 500, 149),
  food('spinach', 'Blattspinat', 'g', 'Obst & Gemüse', 250, 159),
  food('lemon', 'Zitrone', 'Stück', 'Obst & Gemüse', 2, 99),
  food('oil', 'Olivenöl', 'ml', 'Trockenwaren', 250, 349),
  food('curry', 'Currymischung (Demoprodukt)', 'g', 'Trockenwaren', 40, 129, true, [], ['Gluten']),
  food('mix', 'Gewürzmischung ohne Deklaration', 'g', 'Trockenwaren', 40, null, true, null, null)
];
export const ingredients = Object.fromEntries(foods.map((f) => [f.id, f])) as Record<string, Food>;
export type Recipe = {
  id: string;
  name: string;
  description: string;
  minutes: number;
  device: Appliance;
  vegan: boolean;
  ingredients: readonly (readonly [string, number])[];
  steps: readonly string[];
};
// Quantities per serving in each ingredient's native unit. Water is described in the steps.
export const recipes: readonly Recipe[] = [
  {
    id: 'curry',
    name: 'Goldenes Linsen-Curry',
    description: 'Rote Linsen, Karotten und Kichererbsen in einer würzigen Tomatensoße.',
    minutes: 30,
    device: 'Herd',
    vegan: true,
    ingredients: [
      ['lentils', 65],
      ['carrot', 80],
      ['chickpeas', 60],
      ['tomato', 90],
      ['oil', 5],
      ['curry', 2],
      ['parsley', 2]
    ],
    steps: [
      'Karotten waschen und klein würfeln. Linsen und Kichererbsen getrennt in einem Sieb abspülen.',
      'Öl im Topf erhitzen. Karotten und Currymischung kurz anschwitzen. Linsen, passierte Tomaten und Wasser nach Packungsangabe hinzufügen.',
      'Die Linsen nach Packungsanleitung vollständig garen. Kichererbsen dazugeben und durcherhitzen. Mit gewaschener, gehackter Petersilie servieren.'
    ]
  },
  {
    id: 'pasta',
    name: 'Cremige Tomaten-Pasta',
    description: 'Rigatoni mit milder Tomatensahne und frischem Basilikum.',
    minutes: 25,
    device: 'Herd',
    vegan: false,
    ingredients: [
      ['pasta', 90],
      ['tomato', 125],
      ['cream', 40],
      ['oil', 5],
      ['basil', 3]
    ],
    steps: [
      'Wasser in einem großen Topf aufkochen und die Rigatoni nach Packungsanleitung garen.',
      'Öl und passierte Tomaten in einem zweiten Topf erwärmen. Sahne einrühren und die Soße kurz köcheln lassen.',
      'Nudeln abgießen, mit der Soße vermengen und mit gewaschenem Basilikum anrichten.'
    ]
  },
  {
    id: 'blech',
    name: 'Ofengemüse mit Kräuterdip',
    description: 'Geröstete Kartoffeln und Karotten mit einem kühlen Petersilien-Joghurt.',
    minutes: 40,
    device: 'Backofen',
    vegan: false,
    ingredients: [
      ['potato', 250],
      ['carrot', 100],
      ['oil', 10],
      ['yogurt', 75],
      ['parsley', 3]
    ],
    steps: [
      'Backofen auf 200 °C Ober-/Unterhitze vorheizen. Kartoffeln und Karotten waschen und in kleine, gleich große Stücke schneiden.',
      'Gemüse mit Öl mischen, auf dem Blech verteilen und etwa 30 Minuten rösten. Mit einer Gabel prüfen, ob die Kartoffeln durchgegart sind.',
      'Petersilie waschen, hacken und mit dem Joghurt verrühren. Den Dip zum heißen Gemüse reichen.'
    ]
  },
  {
    id: 'reis',
    name: 'Zitronenreis mit Blattspinat',
    description: 'Saftiger Reis mit jungem Spinat und einem Spritzer Zitrone.',
    minutes: 25,
    device: 'Herd',
    vegan: true,
    ingredients: [
      ['rice', 75],
      ['spinach', 100],
      ['oil', 5],
      ['lemon', 0.5]
    ],
    steps: [
      'Reis abspülen und nach Packungsanleitung mit Wasser im Topf garen.',
      'Den Spinat gründlich waschen und abtropfen lassen. Öl in einer Pfanne erhitzen und den Spinat unter Rühren garen.',
      'Den Reis mit dem Spinat vermengen. Zitrone waschen und den Saft nach Geschmack zugeben.'
    ]
  }
];
export const byRecipe = Object.fromEntries(recipes.map((r) => [r.id, r])) as Record<string, Recipe>;
