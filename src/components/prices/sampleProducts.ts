import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import {
  SUPERMARKET_IDS,
  type SupermarketId,
  type SupermarketProduct,
} from '../../types';

export const SAMPLE_SUPERMARKET_PRODUCTS: Omit<
  SupermarketProduct,
  'updatedAt'
>[] = [
  {
    id: 'sample_prod_arroz_carolino',
    namePt: 'Arroz Carolino',
    nameEn: 'Carolino Long-Grain Rice',
    nameNe: 'क्यारोलिनो चामल (Arroz Carolino)',
    brand: 'Cigala',
    packageSize: '1 kg',
    unitQuantity: 1,
    unitMeasure: 'kg',
    category: 'Rice & Grains',
    prices: {
      Continente: 1.49,
      'Pingo Doce': 1.45,
      Lidl: 1.35,
      Aldi: 1.39,
      Auchan: 1.47,
    },
    promoStores: ['Lidl'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_arroz_basmati',
    namePt: 'Arroz Basmati Aromático',
    nameEn: 'Basmati Aromatic Rice',
    nameNe: 'बासमती चामल (Basmati Rice)',
    brand: 'Pato Real',
    packageSize: '1 kg',
    unitQuantity: 1,
    unitMeasure: 'kg',
    category: 'Rice & Grains',
    prices: {
      Continente: 2.39,
      'Pingo Doce': 2.29,
      Lidl: 1.99,
      Aldi: 2.05,
      Auchan: 2.35,
    },
    promoStores: ['Lidl', 'Aldi'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_lentilhas',
    namePt: 'Lentilhas Secas',
    nameEn: 'Dried Brown Lentils',
    nameNe: 'मसुरो दाल (Lentilhas)',
    brand: 'Compal',
    packageSize: '500 g',
    unitQuantity: 0.5,
    unitMeasure: 'kg',
    category: 'Rice & Grains',
    prices: {
      Continente: 1.45,
      'Pingo Doce': 1.39,
      Lidl: 1.25,
      Aldi: 1.29,
      Auchan: 1.42,
    },
    promoStores: ['Lidl'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_pao_forma',
    namePt: 'Pão de Forma Clássico',
    nameEn: 'Classic Sliced Bread',
    nameNe: 'पाउरोटी स्लाइस (Pão de Forma)',
    brand: 'Panrico',
    packageSize: '500 g',
    unitQuantity: 0.5,
    unitMeasure: 'kg',
    category: 'Rice & Grains',
    prices: {
      Continente: 1.69,
      'Pingo Doce': 1.59,
      Lidl: 1.49,
      Aldi: 1.45,
      Auchan: 1.65,
    },
    promoStores: ['Aldi'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_leite_mimosa',
    namePt: 'Leite Meio Gordo UHT',
    nameEn: 'Semi-Skimmed Milk',
    nameNe: 'दूध (Leite Meio Gordo)',
    brand: 'Mimosa',
    packageSize: '1 L',
    unitQuantity: 1,
    unitMeasure: 'L',
    category: 'Dairy & Eggs',
    prices: {
      Continente: 0.94,
      'Pingo Doce': 0.89,
      Lidl: 0.85,
      Aldi: 0.86,
      Auchan: 0.92,
    },
    promoStores: ['Lidl', 'Pingo Doce'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_ovos_12',
    namePt: 'Ovos Frescos Classe L (12 un)',
    nameEn: 'Fresh Class L Eggs (12 pack)',
    nameNe: 'अण्डा १२ पिस (Ovos Classe L)',
    brand: 'Matinados',
    packageSize: '12 un',
    unitQuantity: 12,
    unitMeasure: 'un',
    category: 'Dairy & Eggs',
    prices: {
      Continente: 2.79,
      'Pingo Doce': 2.69,
      Lidl: 2.49,
      Aldi: 2.55,
      Auchan: 2.75,
    },
    promoStores: ['Lidl'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_peito_frango',
    namePt: 'Peito de Frango Fresco',
    nameEn: 'Fresh Chicken Breast',
    nameNe: 'कुखुराको छाती मासु (Peito de Frango)',
    brand: 'Lusiaves',
    packageSize: '1 kg',
    unitQuantity: 1,
    unitMeasure: 'kg',
    category: 'Meat & Fish',
    prices: {
      Continente: 6.49,
      'Pingo Doce': 5.99,
      Lidl: 5.89,
      Aldi: 5.95,
      Auchan: 6.29,
    },
    promoStores: ['Lidl', 'Pingo Doce'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_filetes_pescada',
    namePt: 'Filetes de Pescada Congelados',
    nameEn: 'Frozen Hake Fillets',
    nameNe: 'माछा फिलेट (Filetes de Pescada)',
    brand: 'Pescanova',
    packageSize: '800 g',
    unitQuantity: 0.8,
    unitMeasure: 'kg',
    category: 'Meat & Fish',
    prices: {
      Continente: 5.49,
      'Pingo Doce': 4.99,
      Lidl: 4.79,
      Aldi: 4.89,
      Auchan: 5.29,
    },
    promoStores: ['Pingo Doce'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_azeite_gallo',
    namePt: 'Azeite Virgem Extra Clássico',
    nameEn: 'Extra Virgin Olive Oil',
    nameNe: 'ओलिभ आयल (Azeite Virgem Extra)',
    brand: 'Gallo',
    packageSize: '750 ml',
    unitQuantity: 0.75,
    unitMeasure: 'L',
    category: 'Cooking Oil & Spices',
    prices: {
      Continente: 7.49,
      'Pingo Doce': 7.19,
      Lidl: 6.89,
      Aldi: 6.95,
      Auchan: 7.39,
    },
    promoStores: ['Lidl', 'Pingo Doce'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_oleo_fula',
    namePt: 'Óleo Alimentar Vegetal',
    nameEn: 'Vegetable Cooking Oil',
    nameNe: 'खाना पकाउने तेल (Óleo Alimentar)',
    brand: 'Fula',
    packageSize: '1 L',
    unitQuantity: 1,
    unitMeasure: 'L',
    category: 'Cooking Oil & Spices',
    prices: {
      Continente: 2.19,
      'Pingo Doce': 1.99,
      Lidl: 1.89,
      Aldi: 1.95,
      Auchan: 2.09,
    },
    promoStores: ['Lidl'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_maca_gala',
    namePt: 'Maçã Gala Portuguesa (Saco)',
    nameEn: 'Portuguese Gala Apples',
    nameNe: 'स्याउ (Maçã Gala)',
    brand: 'Oeste Nacional',
    packageSize: '1.5 kg',
    unitQuantity: 1.5,
    unitMeasure: 'kg',
    category: 'Fruits & Vegetables',
    prices: {
      Continente: 2.25,
      'Pingo Doce': 1.99,
      Lidl: 1.89,
      Aldi: 1.92,
      Auchan: 2.15,
    },
    promoStores: ['Pingo Doce', 'Aldi'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
  {
    id: 'sample_prod_detergente_roupa',
    namePt: 'Detergente Roupa Líquido (40 doses)',
    nameEn: 'Liquid Laundry Detergent',
    nameNe: 'लुगा धुने झोल (Detergente Líquido)',
    brand: 'Skip / Store',
    packageSize: '2 L',
    unitQuantity: 2,
    unitMeasure: 'L',
    category: 'Household & Hygiene',
    prices: {
      Continente: 6.99,
      'Pingo Doce': 6.49,
      Lidl: 5.79,
      Aldi: 5.89,
      Auchan: 6.79,
    },
    promoStores: ['Lidl', 'Continente'],
    lastUpdatedBy: 'sample_catalog',
    isSample: true,
  },
];

export function getLowestPriceStore(product: SupermarketProduct): {
  store: SupermarketId;
  price: number;
} {
  let bestStore: SupermarketId = SUPERMARKET_IDS[0];
  let bestPrice = product.prices[bestStore] ?? Number.MAX_SAFE_INTEGER;

  for (const store of SUPERMARKET_IDS) {
    const val = product.prices[store];
    if (typeof val === 'number' && val < bestPrice) {
      bestPrice = val;
      bestStore = store;
    }
  }
  return { store: bestStore, price: bestPrice };
}

export function formatUnitPrice(
  priceEur: number,
  unitQuantity: number,
  unitMeasure: 'kg' | 'L' | 'un'
): string {
  const safeQty = unitQuantity > 0 ? unitQuantity : 1;
  const perUnit = priceEur / safeQty;
  return `€${perUnit.toFixed(2)}/${unitMeasure}`;
}

export async function ensureSampleProductsInFirestore(): Promise<number> {
  const batch = writeBatch(db);
  let pending = 0;

  for (const sample of SAMPLE_SUPERMARKET_PRODUCTS) {
    const ref = doc(db, 'supermarket_products', sample.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      batch.set(ref, {
        ...sample,
        updatedAt: serverTimestamp(),
      });
      pending += 1;
    }
  }

  if (pending > 0) {
    await batch.commit();
  }
  return pending;
}
