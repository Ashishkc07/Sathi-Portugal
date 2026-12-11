import type { LanguageCode, TradeCategory } from '../types';

export interface TradesTranslationBlock {
  sectionTitle: string;
  sectionSubtitle: string;
  listTradeBtn: string;
  allTradesLabel: string;
  allCitiesLabel: string;
  emergencyToggleLabel: string;
  categories: Record<TradeCategory, string>;
  verifiedProBadge: string;
  pendingProBadge: string;
  emergencyBadge: string;
  citiesServedLabel: string;
  languagesLabel: string;
  pricingBoxTitle: string;
  callOutLabel: string;
  hourlyLabel: string;
  reviewsCountText: (count: number) => string;
  noReviewsYet: string;
  readWriteReviewsBtn: string;
  callBtn: string;
  whatsappQuoteBtn: string;
  whatsappMessageTemplate: (name: string, category: string) => string;
  syncSamplesBtn: string;
  emptyState: string;
  reviewsModal: {
    title: (name: string) => string;
    subtitle: string;
    averageLabel: string;
    existingReviewsTitle: string;
    emptyReviews: string;
    writeReviewTitle: string;
    ratingLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    submitReviewBtn: string;
    reviewSavedMsg: string;
    alreadyReviewedMsg: string;
  };
  registerModal: {
    title: string;
    subtitle: string;
    providerNameLabel: string;
    providerNamePlaceholder: string;
    categoryLabel: string;
    citiesServedLabel: string;
    languagesLabel: string;
    languagesPlaceholder: string;
    callOutFeeLabel: string;
    hourlyRateLabel: string;
    rateUnitLabel: string;
    phoneLabel: string;
    whatsappLabel: string;
    nifLabel: string;
    nifPlaceholder: string;
    bioLabel: string;
    bioPlaceholder: string;
    emergencyCheckboxLabel: string;
    submitBtn: string;
    submittedSuccessMsg: string;
  };
}

export const TRADES_TRANSLATIONS: Record<LanguageCode, TradesTranslationBlock> = {
  en: {
    sectionTitle: 'On-Demand Local Trades',
    sectionSubtitle:
      'Transparent call-out and hourly rates from community-reviewed electricians, plumbers, movers, and repair pros.',
    listTradeBtn: 'List Your Trade Service',
    allTradesLabel: 'All Trades',
    allCitiesLabel: 'All Cities',
    emergencyToggleLabel: 'Emergency / Same-Day Available',
    categories: {
      Electrician: 'Electrician',
      Plumber: 'Plumber',
      'Movers & Van': 'Movers & Van',
      'Handyman & Painting': 'Handyman & Painting',
      'Appliance Repair': 'Appliance Repair',
    },
    verifiedProBadge: 'Verified Pro',
    pendingProBadge: 'Pending NIF Review',
    emergencyBadge: 'Emergency Available',
    citiesServedLabel: 'Cities Served',
    languagesLabel: 'Languages',
    pricingBoxTitle: 'Transparent Pricing',
    callOutLabel: 'Call-out',
    hourlyLabel: 'Rate',
    reviewsCountText: (count) => `${count} ${count === 1 ? 'review' : 'reviews'}`,
    noReviewsYet: 'New listing · No reviews yet',
    readWriteReviewsBtn: 'Read / Write Reviews',
    callBtn: 'Call',
    whatsappQuoteBtn: 'WhatsApp Quote',
    whatsappMessageTemplate: (name, category) =>
      `Hello ${name}, I found your ${category} profile on Saathi Portugal. Are you available for a quote and visit?`,
    syncSamplesBtn: 'Save Sample Technicians to Firestore',
    emptyState: 'No local tradespeople match your current category, city, or availability filter.',
    reviewsModal: {
      title: (name) => `Reviews for ${name}`,
      subtitle: 'Peer ratings and feedback from Saathi Portugal community members.',
      averageLabel: 'Average Rating',
      existingReviewsTitle: 'Verified Community Reviews',
      emptyReviews: 'No reviews submitted in Firestore yet. Be the first to rate this provider.',
      writeReviewTitle: 'Leave a Rating & Review',
      ratingLabel: 'Select Star Rating',
      commentLabel: 'Short Review Comment',
      commentPlaceholder: 'Share punctuality, pricing fairness, and quality of work...',
      submitReviewBtn: 'Submit Review',
      reviewSavedMsg: 'Review saved and provider rating updated.',
      alreadyReviewedMsg: 'You have already submitted a review for this provider.',
    },
    registerModal: {
      title: 'List Your Trade Service',
      subtitle:
        'Publish your transparent call-out and hourly rates. Your NIF will enter our admin queue for Verified Pro badge approval.',
      providerNameLabel: 'Full Name or Business Name',
      providerNamePlaceholder: 'e.g. Bikram Tamang',
      categoryLabel: 'Trade Category',
      citiesServedLabel: 'Cities Served (Select one or more)',
      languagesLabel: 'Languages Spoken (comma-separated)',
      languagesPlaceholder: 'e.g. Nepali, English, Portuguese',
      callOutFeeLabel: 'Call-out Fee (€)',
      hourlyRateLabel: 'Hourly Rate (€)',
      rateUnitLabel: 'Display Rate Label',
      phoneLabel: 'Phone Number (for direct calls)',
      whatsappLabel: 'WhatsApp Number (for quotes)',
      nifLabel: 'Portuguese NIF / Business Tax Number',
      nifPlaceholder: 'e.g. 245890123',
      bioLabel: 'Service Specialty & Certifications (Optional)',
      bioPlaceholder: 'e.g. DGEG certified electrician, water heaters, or furniture assembly',
      emergencyCheckboxLabel: 'Available for Emergency / Same-Day Call-Outs',
      submitBtn: 'Submit Trade Profile',
      submittedSuccessMsg:
        'Trade service listed with status Pending Review. An admin can approve your Verified Pro badge in the Admin Dashboard.',
    },
  },
  pt: {
    sectionTitle: 'Técnicos e Serviços Locais',
    sectionSubtitle:
      'Preços transparentes de deslocação e valor/hora de eletricistas, canalizadores, mudanças e reparações.',
    listTradeBtn: 'Anunciar Serviço Técnico',
    allTradesLabel: 'Todos',
    allCitiesLabel: 'Todas as Cidades',
    emergencyToggleLabel: 'Urgência / Disponível Hoje',
    categories: {
      Electrician: 'Eletricista',
      Plumber: 'Canalizador',
      'Movers & Van': 'Mudanças e Carrinha',
      'Handyman & Painting': 'Faz-Tudo e Pintura',
      'Appliance Repair': 'Eletrodomésticos',
    },
    verifiedProBadge: 'Profissional Verificado',
    pendingProBadge: 'NIF em Análise',
    emergencyBadge: 'Urgência Disponível',
    citiesServedLabel: 'Cidades Servidas',
    languagesLabel: 'Idiomas',
    pricingBoxTitle: 'Preços Transparentes',
    callOutLabel: 'Deslocação',
    hourlyLabel: 'Tarifa',
    reviewsCountText: (count) => `${count} ${count === 1 ? 'avaliação' : 'avaliações'}`,
    noReviewsYet: 'Novo anúncio · Sem avaliações',
    readWriteReviewsBtn: 'Ver / Escrever Avaliações',
    callBtn: 'Ligar',
    whatsappQuoteBtn: 'Orçamento WhatsApp',
    whatsappMessageTemplate: (name, category) =>
      `Olá ${name}, vi o seu perfil de ${category} no Saathi Portugal. Tem disponibilidade para orçamento e deslocação?`,
    syncSamplesBtn: 'Guardar Técnicos Exemplo no Firestore',
    emptyState: 'Nenhum técnico corresponde aos filtros atuais.',
    reviewsModal: {
      title: (name) => `Avaliações de ${name}`,
      subtitle: 'Classificações e comentários de membros da comunidade Saathi Portugal.',
      averageLabel: 'Classificação Média',
      existingReviewsTitle: 'Avaliações da Comunidade',
      emptyReviews: 'Ainda não há avaliações no Firestore. Seja o primeiro a avaliar.',
      writeReviewTitle: 'Deixar Classificação e Comentário',
      ratingLabel: 'Escolha de 1 a 5 Estrelas',
      commentLabel: 'Comentário Breve',
      commentPlaceholder: 'Partilhe pontualidade, clareza de preço e qualidade do trabalho...',
      submitReviewBtn: 'Enviar Avaliação',
      reviewSavedMsg: 'Avaliação guardada e média atualizada.',
      alreadyReviewedMsg: 'Já enviou uma avaliação para este profissional.',
    },
    registerModal: {
      title: 'Registar Serviço Técnico',
      subtitle:
        'Indique taxas transparentes de deslocação e hora. O seu NIF entra na fila de análise para receber o selo Verificado.',
      providerNameLabel: 'Nome Completo ou Empresa',
      providerNamePlaceholder: 'ex. Bikram Tamang',
      categoryLabel: 'Área Técnica',
      citiesServedLabel: 'Cidades Servidas (selecione uma ou mais)',
      languagesLabel: 'Idiomas Falados (separados por vírgula)',
      languagesPlaceholder: 'ex. Português, Inglês, Nepali',
      callOutFeeLabel: 'Taxa de Deslocação (€)',
      hourlyRateLabel: 'Valor por Hora (€)',
      rateUnitLabel: 'Etiqueta de Preço',
      phoneLabel: 'Telefone (chamadas diretas)',
      whatsappLabel: 'Número WhatsApp (orçamentos)',
      nifLabel: 'NIF Português / Atividade',
      nifPlaceholder: 'ex. 245890123',
      bioLabel: 'Especialidade e Certificações (Opcional)',
      bioPlaceholder: 'ex. Eletricista certificado DGEG, esquentadores ou montagem de móveis',
      emergencyCheckboxLabel: 'Disponível para Urgências / Mesmo Dia',
      submitBtn: 'Submeter Serviço',
      submittedSuccessMsg:
        'Serviço publicado com estado Em Análise. O administrador aprovará o selo Verificado em breve.',
    },
  },
  ne: {
    sectionTitle: 'स्थानीय प्राविधिक र मर्मत सेवा',
    sectionSubtitle:
      'इलेक्ट्रिसियन, प्लम्बर, सामान सार्ने भ्यान र मर्मत सेवाको स्पष्ट शुल्क र सामुदायिक समीक्षा।',
    listTradeBtn: 'आफ्नो सेवा सूचीबद्ध गर्नुहोस्',
    allTradesLabel: 'सबै सेवा',
    allCitiesLabel: 'सबै शहरहरू',
    emergencyToggleLabel: 'आपतकालीन / आजै उपलब्ध',
    categories: {
      Electrician: 'इलेक्ट्रिसियन',
      Plumber: 'प्लम्बर (पानी/हिटर)',
      'Movers & Van': 'सामान सार्ने र भ्यान',
      'Handyman & Painting': 'ह्यान्डीम्यान र पेन्टिङ',
      'Appliance Repair': 'उपकरण मर्मत',
    },
    verifiedProBadge: 'प्रमाणित प्रो',
    pendingProBadge: 'NIF समीक्षा बाँकी',
    emergencyBadge: 'आपतकालीन उपलब्ध',
    citiesServedLabel: 'सेवा शहरहरू',
    languagesLabel: 'भाषाहरू',
    pricingBoxTitle: 'स्पष्ट शुल्क विवरण',
    callOutLabel: 'आउने शुल्क',
    hourlyLabel: 'दर',
    reviewsCountText: (count) => `${count} समीक्षा`,
    noReviewsYet: 'नयाँ प्रोफाइल · अहिलेसम्म समीक्षा छैन',
    readWriteReviewsBtn: 'समीक्षा हेर्नुहोस् / लेख्नुहोस्',
    callBtn: 'फोन गर्नुहोस्',
    whatsappQuoteBtn: 'WhatsApp दर सोध्नुहोस्',
    whatsappMessageTemplate: (name, category) =>
      `नमस्ते ${name}, मैले साथी पोर्चुगलमा तपाईंको ${category} सेवा देखें। के तपाईं आज वा छिट्टै कामको लागि उपलब्ध हुनुहुन्छ?`,
    syncSamplesBtn: 'नमूना प्राविधिकहरू Firestore मा सुरक्षित गर्नुहोस्',
    emptyState: 'तपाईंको छनोट अनुसार कुनै प्राविधिक भेटिएन।',
    reviewsModal: {
      title: (name) => `${name} को समीक्षा`,
      subtitle: 'साथी पोर्चुगल सदस्यहरूबाट प्राप्त रेटिङ र अनुभव।',
      averageLabel: 'औसत रेटिङ',
      existingReviewsTitle: 'सामुदायिक समीक्षाहरू',
      emptyReviews: 'अहिलेसम्म Firestore मा समीक्षा छैन। पहिलो समीक्षा लेख्नुहोस्।',
      writeReviewTitle: 'रेटिङ र समीक्षा दिनुहोस्',
      ratingLabel: '१ देखि ५ तारा छान्नुहोस्',
      commentLabel: 'छोटो टिप्पणी',
      commentPlaceholder: 'समयपालन, स्पष्ट शुल्क र कामको गुणस्तरबारे लेख्नुहोस्...',
      submitReviewBtn: 'समीक्षा पठाउनुहोस्',
      reviewSavedMsg: 'समीक्षा सुरक्षित भयो र औसत रेटिङ अद्यावधिक भयो।',
      alreadyReviewedMsg: 'तपाईंले यो प्राविधिकलाई पहिले नै समीक्षा दिइसक्नुभएको छ।',
    },
    registerModal: {
      title: 'आफ्नो प्राविधिक सेवा दर्ता गर्नुहोस्',
      subtitle:
        'स्पष्ट आउने शुल्क र घण्टाको दर राख्नुहोस्। प्रमाणित ब्याजका लागि तपाईंको NIF व्यवस्थापक समीक्षामा जानेछ।',
      providerNameLabel: 'पूरा नाम वा व्यवसायको नाम',
      providerNamePlaceholder: 'उदा. विक्रम तामाङ',
      categoryLabel: 'सेवाको श्रेणी',
      citiesServedLabel: 'सेवा दिने शहरहरू (एक वा बढी छान्नुहोस्)',
      languagesLabel: 'बोल्ने भाषाहरू (अल्पविरामले छुट्याउनुहोस्)',
      languagesPlaceholder: 'उदा. नेपाली, अंग्रेजी, पोर्चुगिज',
      callOutFeeLabel: 'आउने शुल्क (Call-out €)',
      hourlyRateLabel: 'प्रति घण्टा दर (€)',
      rateUnitLabel: 'दर विवरण',
      phoneLabel: 'फोन नम्बर (सिधा कलका लागि)',
      whatsappLabel: 'WhatsApp नम्बर',
      nifLabel: 'पोर्चुगिज NIF नम्बर',
      nifPlaceholder: 'उदा. 245890123',
      bioLabel: 'विशेषज्ञता र प्रमाणपत्र (ऐच्छिक)',
      bioPlaceholder: 'उदा. DGEG प्रमाणित इलेक्ट्रिसियन, वाटर हिटर वा फर्निचर जडान',
      emergencyCheckboxLabel: 'आपतकालीन / सोही दिनको सेवाको लागि उपलब्ध',
      submitBtn: 'सेवा दर्ता पठाउनुहोस्',
      submittedSuccessMsg:
        'तपाईंको सेवा "Pending Review" स्थितिमा दर्ता भयो। व्यवस्थापकले स्वीकृत गरेपछि प्रमाणित ब्याज देखिनेछ।',
    },
  },
};
