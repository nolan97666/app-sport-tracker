import type { Food, FoodCategory } from '../types/food';

/**
 * DEMO catalog — approximate values for testing the interface only.
 * Not a nutritional reference. Replaced later by the Oracle food table.
 */
const f = (
  id: string,
  name: string,
  category: FoodCategory,
  [calories, protein, carbs, fat]: [number, number, number, number],
  portion: [string, number],
  extra: Partial<Pick<Food, 'brand' | 'unit' | 'liquid'>> = {},
): Food => ({
  id,
  name,
  category,
  per100g: { calories, protein, carbs, fat },
  portion: { label: portion[0], grams: portion[1] },
  ...extra,
});

export const FOODS: readonly Food[] = [
  // Féculents
  f('riz-basmati-cuit', 'Riz basmati cuit', 'cereals', [130, 2.7, 28, 0.3], ['1 bol', 150]),
  f('riz-complet-cuit', 'Riz complet cuit', 'cereals', [123, 2.7, 25.6, 1], ['1 bol', 150]),
  f('pates-cuites', 'Pâtes cuites', 'cereals', [158, 5.8, 30.9, 0.9], ['1 assiette', 200]),
  f('pates-completes-cuites', 'Pâtes complètes cuites', 'cereals', [149, 5.9, 27, 1.5], ['1 assiette', 200]),
  f('patate-douce-cuite', 'Patate douce cuite', 'cereals', [90, 2, 20.7, 0.2], ['1 moyenne', 150]),
  f('pomme-de-terre-cuite', 'Pomme de terre cuite', 'cereals', [86, 1.8, 19.8, 0.1], ['2 moyennes', 200]),
  f('flocons-avoine', 'Flocons d’avoine', 'cereals', [372, 13.5, 58.7, 7], ['4 c. à soupe', 40]),
  f('quinoa-cuit', 'Quinoa cuit', 'cereals', [120, 4.4, 21.3, 1.9], ['1 bol', 150]),
  f('pain-complet', 'Pain complet', 'cereals', [247, 9.6, 41, 3.4], ['2 tranches', 60], { unit: { label: '1 tranche', grams: 30 } }),
  f('pain-blanc', 'Baguette', 'cereals', [270, 8.5, 55, 1.2], ['1/4 de baguette', 60]),
  f('pain-mie', 'Pain de mie', 'cereals', [265, 8, 48, 4], ['2 tranches', 50], { unit: { label: '1 tranche', grams: 25 } }),
  f('cereales-muesli', 'Muesli croustillant', 'cereals', [400, 9, 64, 11], ['1 bol', 50], { brand: 'Démo' }),
  f('galette-riz', 'Galette de riz', 'cereals', [387, 8, 82, 2.8], ['2 galettes', 20], { unit: { label: '1 galette', grams: 10 } }),
  // Protéines
  f('poulet-grille', 'Blanc de poulet grillé', 'protein', [165, 31, 0, 3.6], ['1 filet', 120]),
  f('dinde-escalope', 'Escalope de dinde', 'protein', [135, 29, 0, 1.5], ['1 escalope', 120]),
  f('steak-hache-5', 'Steak haché 5 % MG', 'protein', [137, 21, 0, 5], ['1 steak', 125], { unit: { label: '1 steak', grams: 125 } }),
  f('saumon-cuit', 'Saumon cuit', 'protein', [208, 22, 0, 13], ['1 pavé', 130]),
  f('thon-naturel', 'Thon au naturel', 'protein', [116, 26, 0, 1], ['1 boîte égouttée', 112]),
  f('oeuf-entier', 'Œuf entier', 'protein', [143, 12.6, 0.7, 9.5], ['2 œufs', 120], { unit: { label: '1 œuf', grams: 60 } }),
  f('blanc-oeuf', 'Blanc d’œuf', 'protein', [52, 11, 0.7, 0.2], ['3 blancs', 100], { unit: { label: '1 blanc', grams: 33 } }),
  f('tofu-nature', 'Tofu nature', 'protein', [120, 13, 2, 7], ['1/2 bloc', 125]),
  f('lentilles-cuites', 'Lentilles cuites', 'protein', [116, 9, 20, 0.4], ['1 bol', 150]),
  f('pois-chiches-cuits', 'Pois chiches cuits', 'protein', [164, 8.9, 27.4, 2.6], ['1 bol', 150]),
  f('jambon-blanc', 'Jambon blanc', 'protein', [110, 19, 1, 3], ['2 tranches', 80], { unit: { label: '1 tranche', grams: 40 } }),
  // Produits laitiers
  f('skyr-nature', 'Skyr nature', 'dairy', [63, 11, 4, 0.2], ['1 pot', 150], { brand: 'Démo' }),
  f('fromage-blanc-0', 'Fromage blanc 0 %', 'dairy', [46, 7.5, 4, 0.1], ['1 pot', 100]),
  f('fromage-blanc-3', 'Fromage blanc 3 %', 'dairy', [75, 7.5, 4, 3], ['1 pot', 100]),
  f('yaourt-nature', 'Yaourt nature', 'dairy', [59, 4, 5, 3], ['1 pot', 125], { unit: { label: '1 pot', grams: 125 } }),
  f('lait-demi-ecreme', 'Lait demi-écrémé', 'drink', [46, 3.2, 4.8, 1.6], ['1 verre', 200], { liquid: true }),
  f('lait-amande', 'Boisson amande sans sucre', 'drink', [13, 0.4, 0.1, 1.1], ['1 verre', 200], { liquid: true }),
  f('emmental', 'Emmental râpé', 'dairy', [380, 28, 0.5, 29], ['1 poignée', 30]),
  f('mozzarella', 'Mozzarella', 'dairy', [250, 18, 2, 19], ['1/2 boule', 62]),
  // Fruits
  f('banane', 'Banane', 'fruit', [89, 1.1, 22.8, 0.3], ['1 moyenne', 120], { unit: { label: '1 banane', grams: 120 } }),
  f('pomme', 'Pomme', 'fruit', [52, 0.3, 13.8, 0.2], ['1 moyenne', 150], { unit: { label: '1 pomme', grams: 150 } }),
  f('orange', 'Orange', 'fruit', [47, 0.9, 11.8, 0.1], ['1 moyenne', 150], { unit: { label: '1 orange', grams: 150 } }),
  f('fraises', 'Fraises', 'fruit', [32, 0.7, 7.7, 0.3], ['1 barquette', 150]),
  f('myrtilles', 'Myrtilles', 'fruit', [57, 0.7, 14.5, 0.3], ['1 poignée', 80]),
  f('avocat', 'Avocat', 'fruit', [160, 2, 8.5, 14.7], ['1/2 avocat', 100], { unit: { label: '1 avocat', grams: 200 } }),
  // Légumes
  f('brocoli-cuit', 'Brocoli cuit', 'vegetable', [35, 2.4, 7.2, 0.4], ['1 portion', 150]),
  f('legumes-poeles', 'Légumes poêlés (mélange)', 'vegetable', [55, 2, 8, 1.5], ['1 assiette', 200]),
  f('haricots-verts', 'Haricots verts cuits', 'vegetable', [35, 1.9, 7, 0.3], ['1 portion', 150]),
  f('tomate', 'Tomate', 'vegetable', [18, 0.9, 3.9, 0.2], ['1 moyenne', 120], { unit: { label: '1 tomate', grams: 120 } }),
  f('epinards-cuits', 'Épinards cuits', 'vegetable', [23, 3, 3.6, 0.3], ['1 portion', 150]),
  f('carotte', 'Carotte', 'vegetable', [41, 0.9, 9.6, 0.2], ['1 moyenne', 80], { unit: { label: '1 carotte', grams: 80 } }),
  f('salade-verte', 'Salade verte', 'vegetable', [15, 1.4, 2.9, 0.2], ['1 bol', 80]),
  // Matières grasses & oléagineux
  f('huile-olive', 'Huile d’olive', 'fat', [884, 0, 0, 100], ['1 c. à soupe', 10], { liquid: true }),
  f('beurre-cacahuete', 'Beurre de cacahuète', 'fat', [588, 25, 20, 50], ['1 c. à soupe', 16]),
  f('amandes', 'Amandes', 'fat', [579, 21, 22, 50], ['1 poignée', 30]),
  f('noix', 'Noix', 'fat', [654, 15, 14, 65], ['1 poignée', 30]),
  // Snacks
  f('chocolat-noir', 'Chocolat noir 70 %', 'snack', [570, 8, 33, 42], ['2 carrés', 20], { unit: { label: '1 carré', grams: 10 } }),
  f('barre-proteinee', 'Barre protéinée', 'snack', [370, 33, 35, 11], ['1 barre', 55], { brand: 'Démo', unit: { label: '1 barre', grams: 55 } }),
  f('compote-sans-sucre', 'Compote sans sucre ajouté', 'snack', [45, 0.4, 10.5, 0.1], ['1 gourde', 90], { brand: 'Démo' }),
  f('miel', 'Miel', 'snack', [304, 0.3, 82, 0], ['1 c. à café', 7]),
  // Boissons & compléments
  f('whey-vanille', 'Whey protéine vanille', 'supplement', [390, 78, 8, 6], ['1 dose', 30], { brand: 'Démo', unit: { label: '1 dose', grams: 30 } }),
  f('jus-orange', 'Jus d’orange', 'drink', [45, 0.7, 10, 0.2], ['1 verre', 200], { liquid: true }),
  f('cafe-noir', 'Café noir', 'drink', [2, 0.1, 0, 0], ['1 tasse', 150], { liquid: true }),
];

const BY_ID = new Map(FOODS.map((food) => [food.id, food]));

export function getFoodById(id: string): Food | undefined {
  return BY_ID.get(id);
}

export const FOOD_CATEGORIES: ReadonlyArray<{ id: FoodCategory; label: string }> = [
  { id: 'cereals', label: 'Féculents' },
  { id: 'protein', label: 'Protéines' },
  { id: 'dairy', label: 'Produits laitiers' },
  { id: 'fruit', label: 'Fruits' },
  { id: 'vegetable', label: 'Légumes' },
  { id: 'fat', label: 'Matières grasses' },
  { id: 'snack', label: 'Snacks' },
  { id: 'drink', label: 'Boissons' },
  { id: 'supplement', label: 'Compléments' },
];
