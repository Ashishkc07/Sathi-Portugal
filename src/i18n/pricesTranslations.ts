import type { GroceryCategory, LanguageCode } from '../types';

export interface PricesTranslationBlock {
  headerTitle: string;
  headerSubtitle: string;
  snapPriceBtn: string;
  bulkImportBtn: string;
  contributorBadge: string;
  subTabs: {
    browse: string;
    basket: string;
  };
  searchPlaceholder: string;
  allItemsLabel: string;
  allStoresLabel: string;
  dealsOnlyLabel: string;
  categories: Record<GroceryCategory, string>;
  bestPriceTag: string;
  promoTag: string;
  unitPricePrefix: string;
  updatedToday: string;
  updatedLabel: (dateStr: string) => string;
  addToBasketBtn: string;
  inBasketLabel: (qty: number) => string;
  syncSamplesBtn: string;
  emptyState: string;
  stickyBasketLabel: (count: number) => string;
  openBasketBtn: string;
  basket: {
    title: string;
    subtitle: string;
    guestNote: string;
    syncedNote: string;
    emptyTitle: string;
    emptyBody: string;
    clearBasketBtn: string;
    cheapestSingleLabel: (store: string, total: string, savings: string) => string;
    smartSplitTitle: string;
    smartSplitBody: (total: string, extraSavings: string) => string;
    storeRankingTitle: string;
    rankLabel: (rank: number) => string;
    splitPickupByStore: string;
    itemsCount: (count: number) => string;
  };
  scanner: {
    title: string;
    subtitle: string;
    uploadOrSnapBtn: string;
    analyzingLabel: string;
    reviewTitle: string;
    matchModeLabel: string;
    matchExistingOption: string;
    createNewOption: string;
    selectProductLabel: string;
    productNameLabel: string;
    brandLabel: string;
    packageSizeLabel: string;
    categoryLabel: string;
    storeLabel: string;
    priceEurLabel: string;
    unitPriceLabel: string;
    promotionCheckbox: string;
    submitUpdateBtn: string;
    successMsg: string;
  };
  bulkImport: {
    title: string;
    subtitle: string;
    loadTemplateBtn: string;
    uploadFileLabel: string;
    pasteLabel: string;
    pastePlaceholder: string;
    previewCount: (count: number) => string;
    applyBatchBtn: string;
    successMsg: (count: number) => string;
    invalidInputMsg: string;
  };
}

export const PRICES_TRANSLATIONS: Record<LanguageCode, PricesTranslationBlock> = {
  en: {
    headerTitle: 'Supermarket Prices & Smart Basket',
    headerSubtitle:
      'Compare everyday grocery prices across Continente, Pingo Doce, Lidl, Aldi, and Auchan.',
    snapPriceBtn: 'Snap Price Tag / Update Price',
    bulkImportBtn: 'Import CSV / JSON Price Feed',
    contributorBadge: 'Community Price Contributor',
    subTabs: {
      browse: 'Browse Prices',
      basket: 'Smart Basket',
    },
    searchPlaceholder: 'Search Rice / Arroz / चामल, Milk / Leite, Chicken / Frango...',
    allItemsLabel: 'All Items',
    allStoresLabel: 'All Stores',
    dealsOnlyLabel: 'Show Best Deals / Promoções Only',
    categories: {
      'Rice & Grains': 'Rice & Grains',
      'Dairy & Eggs': 'Dairy & Eggs',
      'Meat & Fish': 'Meat & Fish',
      'Cooking Oil & Spices': 'Cooking Oil & Spices',
      'Fruits & Vegetables': 'Fruits & Vegetables',
      'Household & Hygiene': 'Household & Hygiene',
    },
    bestPriceTag: 'Best Price',
    promoTag: 'Promo',
    unitPricePrefix: 'Best unit:',
    updatedToday: 'Updated today',
    updatedLabel: (dateStr) => `Updated ${dateStr}`,
    addToBasketBtn: 'Add to Smart Basket',
    inBasketLabel: (qty) => `In Basket (${qty})`,
    syncSamplesBtn: 'Save 12 Sample Staples to Firestore',
    emptyState: 'No grocery staples match your current search, category, or store deal filter.',
    stickyBasketLabel: (count) => `${count} ${count === 1 ? 'item' : 'items'} in Smart Basket`,
    openBasketBtn: 'Optimize Basket',
    basket: {
      title: 'Smart Basket Optimizer',
      subtitle: 'Add staples below to compare single-store totals vs. splitting deals.',
      guestNote: 'Sign in on Profile to sync your Smart Basket across devices in Firestore.',
      syncedNote: 'Synced per user in Firestore',
      emptyTitle: 'Your Smart Basket is empty',
      emptyBody: 'Tap "+ Add to Smart Basket" on any grocery item to rank the cheapest supermarket.',
      clearBasketBtn: 'Clear Basket',
      cheapestSingleLabel: (store, total, savings) =>
        `Cheapest Single Store: ${store} (${total}) — You save ${savings} vs highest store`,
      smartSplitTitle: 'Smart Split Option (Absolute Lowest)',
      smartSplitBody: (total, extraSavings) =>
        `${total} total if you buy each item where it is cheapest (${extraSavings} extra savings vs best single store)`,
      storeRankingTitle: 'Supermarket Basket Ranking',
      rankLabel: (rank) => `#${rank}`,
      splitPickupByStore: 'Cheapest Picks by Store',
      itemsCount: (count) => `${count} ${count === 1 ? 'item' : 'items'}`,
    },
    scanner: {
      title: 'AI Snap Price Tag Scanner',
      subtitle:
        'Take or upload a photo of any Portuguese shelf price label. Gemini Vision extracts the details for you to confirm.',
      uploadOrSnapBtn: 'Take Photo / Upload Shelf Tag',
      analyzingLabel: 'Reading shelf label with Gemini Vision...',
      reviewTitle: 'Confirm Extracted Price Details',
      matchModeLabel: 'Apply Update To',
      matchExistingOption: 'Update Existing Catalog Item',
      createNewOption: 'Add as New Product',
      selectProductLabel: 'Matching Product',
      productNameLabel: 'Product Name',
      brandLabel: 'Brand',
      packageSizeLabel: 'Package Size',
      categoryLabel: 'Category',
      storeLabel: 'Supermarket',
      priceEurLabel: 'Shelf Price (€)',
      unitPriceLabel: 'Detected Unit Price',
      promotionCheckbox: 'Promotional / Discount Tag (Promoção)',
      submitUpdateBtn: 'Submit Live Price Update',
      successMsg:
        'Live price updated in Firestore! You earned the Community Price Contributor badge.',
    },
    bulkImport: {
      title: 'Admin Bulk CSV / JSON Price Feed',
      subtitle:
        'Paste or upload daily prices for Continente, Pingo Doce, Lidl, Aldi, or Auchan to batch-update Firestore.',
      loadTemplateBtn: 'Load Sample CSV Feed',
      uploadFileLabel: 'Upload .csv / .json',
      pasteLabel: 'CSV (productId,storeName,priceEur,isPromotion) or JSON Array',
      pastePlaceholder:
        'productId,storeName,priceEur,isPromotion\nsample_prod_arroz_carolino,Lidl,1.29,true',
      previewCount: (count) => `${count} valid price updates ready`,
      applyBatchBtn: 'Batch Update Firestore',
      successMsg: (count) => `Updated ${count} supermarket price entries in Firestore.`,
      invalidInputMsg: 'Provide valid CSV rows or JSON array matching storeName and priceEur.',
    },
  },
  pt: {
    headerTitle: 'Preços de Supermercado e Cabaz Inteligente',
    headerSubtitle:
      'Compare preços diários entre Continente, Pingo Doce, Lidl, Aldi e Auchan.',
    snapPriceBtn: 'Fotografar Etiqueta / Atualizar Preço',
    bulkImportBtn: 'Importar Feed CSV / JSON',
    contributorBadge: 'Contribuidor de Preços',
    subTabs: {
      browse: 'Comparar Preços',
      basket: 'Cabaz Inteligente',
    },
    searchPlaceholder: 'Pesquisar Arroz / Rice, Leite / Milk, Azeite, Frango...',
    allItemsLabel: 'Todos',
    allStoresLabel: 'Todas as Lojas',
    dealsOnlyLabel: 'Mostrar Apenas Promoções',
    categories: {
      'Rice & Grains': 'Arroz e Cereais',
      'Dairy & Eggs': 'Laticínios e Ovos',
      'Meat & Fish': 'Carne e Peixe',
      'Cooking Oil & Spices': 'Óleos e Temperos',
      'Fruits & Vegetables': 'Frutas e Legumes',
      'Household & Hygiene': 'Casa e Higiene',
    },
    bestPriceTag: 'Melhor Preço',
    promoTag: 'Promoção',
    unitPricePrefix: 'Melhor/unid.:',
    updatedToday: 'Atualizado hoje',
    updatedLabel: (dateStr) => `Atualizado ${dateStr}`,
    addToBasketBtn: 'Adicionar ao Cabaz',
    inBasketLabel: (qty) => `No Cabaz (${qty})`,
    syncSamplesBtn: 'Guardar 12 Produtos Exemplo no Firestore',
    emptyState: 'Nenhum produto corresponde à pesquisa ou filtros atuais.',
    stickyBasketLabel: (count) => `${count} ${count === 1 ? 'artigo' : 'artigos'} no Cabaz`,
    openBasketBtn: 'Otimizar Cabaz',
    basket: {
      title: 'Otimizador de Cabaz Inteligente',
      subtitle: 'Compare o total numa única loja ou dividindo pelas melhores promoções.',
      guestNote: 'Inicie sessão no Perfil para guardar o cabaz no Firestore.',
      syncedNote: 'Sincronizado por utilizador no Firestore',
      emptyTitle: 'O seu Cabaz Inteligente está vazio',
      emptyBody: 'Toque em "+ Adicionar ao Cabaz" em qualquer produto para comparar supermercados.',
      clearBasketBtn: 'Limpar Cabaz',
      cheapestSingleLabel: (store, total, savings) =>
        `Loja Única Mais Barata: ${store} (${total}) — Poupa ${savings} face à mais cara`,
      smartSplitTitle: 'Opção Divisão Inteligente (Mínimo Absoluto)',
      smartSplitBody: (total, extraSavings) =>
        `${total} no total comprando cada artigo onde é mais barato (${extraSavings} de poupança extra)`,
      storeRankingTitle: 'Ranking de Supermercados',
      rankLabel: (rank) => `#${rank}`,
      splitPickupByStore: 'Melhores Escolhas por Loja',
      itemsCount: (count) => `${count} ${count === 1 ? 'artigo' : 'artigos'}`,
    },
    scanner: {
      title: 'Scanner IA de Etiquetas de Preço',
      subtitle:
        'Tire ou carregue foto de qualquer etiqueta de prateleira. O Gemini Vision extrai os dados para confirmação.',
      uploadOrSnapBtn: 'Tirar Foto / Carregar Etiqueta',
      analyzingLabel: 'A ler etiqueta com Gemini Vision...',
      reviewTitle: 'Confirmar Dados Extraídos',
      matchModeLabel: 'Aplicar Atualização A',
      matchExistingOption: 'Atualizar Produto Existente',
      createNewOption: 'Adicionar Novo Produto',
      selectProductLabel: 'Produto Correspondente',
      productNameLabel: 'Nome do Produto',
      brandLabel: 'Marca',
      packageSizeLabel: 'Quantidade / Embalagem',
      categoryLabel: 'Categoria',
      storeLabel: 'Supermercado',
      priceEurLabel: 'Preço na Prateleira (€)',
      unitPriceLabel: 'Preço Unitário Detetado',
      promotionCheckbox: 'Etiqueta de Promoção / Desconto',
      submitUpdateBtn: 'Submeter Atualização de Preço',
      successMsg:
        'Preço atualizado no Firestore! Ganhou o selo Contribuidor de Preços.',
    },
    bulkImport: {
      title: 'Importação em Massa CSV / JSON (Admin)',
      subtitle:
        'Cole ou carregue preços diários do Continente, Pingo Doce, Lidl, Aldi ou Auchan.',
      loadTemplateBtn: 'Carregar Modelo CSV',
      uploadFileLabel: 'Carregar .csv / .json',
      pasteLabel: 'CSV (productId,storeName,priceEur,isPromotion) ou Array JSON',
      pastePlaceholder:
        'productId,storeName,priceEur,isPromotion\nsample_prod_arroz_carolino,Lidl,1.29,true',
      previewCount: (count) => `${count} atualizações válidas prontas`,
      applyBatchBtn: 'Atualizar Firestore em Lote',
      successMsg: (count) => `${count} preços atualizados no Firestore.`,
      invalidInputMsg: 'Forneça linhas CSV ou JSON válidas com storeName e priceEur.',
    },
  },
  ne: {
    headerTitle: 'सुपरमार्केट मूल्य र स्मार्ट बास्केट',
    headerSubtitle:
      'Continente, Pingo Doce, Lidl, Aldi र Auchan मा दैनिक किराना मूल्य तुलना गर्नुहोस्।',
    snapPriceBtn: 'मूल्य ट्याग खिच्नुहोस् / अपडेट गर्नुहोस्',
    bulkImportBtn: 'CSV / JSON मूल्य आयात',
    contributorBadge: 'सामुदायिक मूल्य योगदानकर्ता',
    subTabs: {
      browse: 'मूल्य तुलना',
      basket: 'स्मार्ट बास्केट',
    },
    searchPlaceholder: 'चामल / Rice / Arroz, दूध / Milk, तेल, कुखुरा खोज्नुहोस्...',
    allItemsLabel: 'सबै सामान',
    allStoresLabel: 'सबै स्टोर',
    dealsOnlyLabel: 'सस्तो अफर / Promoções मात्र',
    categories: {
      'Rice & Grains': 'चामल र अन्न',
      'Dairy & Eggs': 'दूध र अण्डा',
      'Meat & Fish': 'मासु र माछा',
      'Cooking Oil & Spices': 'तेल र मसला',
      'Fruits & Vegetables': 'फलफूल र तरकारी',
      'Household & Hygiene': 'घर र सरसफाइ',
    },
    bestPriceTag: 'सबैभन्दा सस्तो',
    promoTag: 'अफर',
    unitPricePrefix: 'न्यूनतम दर:',
    updatedToday: 'आज अद्यावधिक',
    updatedLabel: (dateStr) => `अद्यावधिक ${dateStr}`,
    addToBasketBtn: 'स्मार्ट बास्केटमा थप्नुहोस्',
    inBasketLabel: (qty) => `बास्केटमा (${qty})`,
    syncSamplesBtn: '१२ नमूना सामान Firestore मा सुरक्षित गर्नुहोस्',
    emptyState: 'तपाईंको खोज वा स्टोर फिल्टर अनुसार कुनै सामान भेटिएन।',
    stickyBasketLabel: (count) => `स्मार्ट बास्केटमा ${count} सामान`,
    openBasketBtn: 'बास्केट तुलना हेर्नुहोस्',
    basket: {
      title: 'स्मार्ट बास्केट अप्टिमाइजर',
      subtitle: 'सबै सामान एउटै स्टोरमा किन्दा वा छुट्टाछुट्टै किन्दा कति बचत हुन्छ हेर्नुहोस्।',
      guestNote: 'तपाईंको बास्केट Firestore मा सुरक्षित राख्न प्रोफाइलमा लग-इन गर्नुहोस्।',
      syncedNote: 'Firestore मा सुरक्षित गरिएको',
      emptyTitle: 'तपाईंको स्मार्ट बास्केट खाली छ',
      emptyBody: 'स्टोर रैंकिङ हेर्न कुनै पनि किराना सामानमा "+ Add to Smart Basket" थिच्नुहोस्।',
      clearBasketBtn: 'बास्केट खाली गर्नुहोस्',
      cheapestSingleLabel: (store, total, savings) =>
        `सबैभन्दा सस्तो एकल स्टोर: ${store} (${total}) — महँगो स्टोरभन्दा ${savings} बचत`,
      smartSplitTitle: 'स्मार्ट स्प्लिट विकल्प (न्यूनतम खर्च)',
      smartSplitBody: (total, extraSavings) =>
        `प्रत्येक सामान सस्तो स्टोरबाट किन्दा जम्मा ${total} (${extraSavings} थप बचत)`,
      storeRankingTitle: 'सुपरमार्केट बास्केट रैंकिङ',
      rankLabel: (rank) => `#${rank}`,
      splitPickupByStore: 'स्टोर अनुसार सस्ता सामान',
      itemsCount: (count) => `${count} सामान`,
    },
    scanner: {
      title: 'AI मूल्य ट्याग स्क्यानर (Gemini Vision)',
      subtitle:
        'पसलको मूल्य ट्यागको फोटो खिच्नुहोस् वा अपलोड गर्नुहोस्। Gemini Vision ले विवरण पढेर देखाउँछ।',
      uploadOrSnapBtn: 'फोटो खिच्नुहोस् / अपलोड गर्नुहोस्',
      analyzingLabel: 'Gemini Vision ले मूल्य ट्याग पढ्दैछ...',
      reviewTitle: 'पढिएको विवरण पुष्टि गर्नुहोस्',
      matchModeLabel: 'अपडेट लागू गर्ने तरिका',
      matchExistingOption: 'मौजुदा सामानको मूल्य अपडेट',
      createNewOption: 'नयाँ सामान थप्नुहोस्',
      selectProductLabel: 'मिल्दो सामान छान्नुहोस्',
      productNameLabel: 'सामानको नाम',
      brandLabel: 'ब्रान्ड',
      packageSizeLabel: 'प्याकेट साइज',
      categoryLabel: 'श्रेणी',
      storeLabel: 'सुपरमार्केट',
      priceEurLabel: 'मूल्य (€)',
      unitPriceLabel: 'प्रति एकाइ मूल्य',
      promotionCheckbox: 'प्रोमोशन / छुट ट्याग (Promoção)',
      submitUpdateBtn: 'प्रत्यक्ष मूल्य पठाउनुहोस्',
      successMsg:
        'मूल्य Firestore मा अद्यावधिक भयो! तपाईंले सामुदायिक मूल्य योगदानकर्ता ब्याज प्राप्त गर्नुभयो।',
    },
    bulkImport: {
      title: 'व्यवस्थापक थोक CSV / JSON मूल्य आयात',
      subtitle:
        'Continente, Pingo Doce, Lidl, Aldi वा Auchan को दैनिक मूल्य सूची एकै क्लिकमा अपडेट गर्नुहोस्।',
      loadTemplateBtn: 'नमूना CSV लोड गर्नुहोस्',
      uploadFileLabel: '.csv / .json अपलोड',
      pasteLabel: 'CSV (productId,storeName,priceEur,isPromotion) वा JSON सूची',
      pastePlaceholder:
        'productId,storeName,priceEur,isPromotion\nsample_prod_arroz_carolino,Lidl,1.29,true',
      previewCount: (count) => `${count} मान्य मूल्य अपडेट तयार छन्`,
      applyBatchBtn: 'Firestore मा ब्याच अपडेट',
      successMsg: (count) => `Firestore मा ${count} मूल्य अपडेट गरियो।`,
      invalidInputMsg: 'कृपया सही storeName र priceEur भएको CSV वा JSON राख्नुहोस्।',
    },
  },
};
