import type {
  JobLanguageRequirement,
  LanguageCode,
  RoomType,
} from '../types';

export interface HousingTranslationBlock {
  headerTitle: string;
  headerSubtitle: string;
  subTabs: {
    rooms: string;
    jobs: string;
  };
  searchPlaceholder: string;
  allCitiesLabel: string;
  safetyBannerTitle: string;
  safetyBannerBody: string;
  safetyHideBtn: string;
  safetyShowBtn: string;
  postListingFab: string;
  rooms: {
    perMonth: string;
    roomTypes: Record<RoomType, string>;
    billsIncluded: string;
    writtenContract: string;
    juntaAllowed: string;
    verifiedPoster: string;
    memberPoster: string;
    contactWhatsappBtn: string;
    whatsappMessageTemplate: (title: string, city: string) => string;
    reportScamBtn: string;
    reportedBtn: string;
    flaggedWarning: (count: number) => string;
    emptyState: string;
    syncSamplesBtn: string;
    reportSuccessMsg: string;
  };
  jobs: {
    workContract: string;
    immediateStart: string;
    languages: Record<JobLanguageRequirement, string>;
    verifiedEmployer: string;
    memberEmployer: string;
    applyBtn: string;
    reportListingBtn: string;
    reportedBtn: string;
    flaggedWarning: (count: number) => string;
    emptyState: string;
    syncSamplesBtn: string;
    reportSuccessMsg: string;
    applyModalTitle: (jobTitle: string) => string;
    applyModalSubtitle: string;
    applicantNameLabel: string;
    applicantNamePlaceholder: string;
    whatsappLabel: string;
    whatsappPlaceholder: string;
    experienceLabel: string;
    experiencePlaceholder: string;
    availabilityLabel: string;
    availabilityPlaceholder: string;
    submitApplicationBtn: string;
    applicationSuccessMsg: string;
    myApplicationsTitle: string;
    applicationPendingBadge: string;
  };
  postModal: {
    title: string;
    subtitle: string;
    typeLabel: string;
    typeRoom: string;
    typeJob: string;
    roomTitleLabel: string;
    roomTitlePlaceholder: string;
    neighborhoodLabel: string;
    neighborhoodPlaceholder: string;
    cityLabel: string;
    monthlyRentLabel: string;
    roomTypeLabel: string;
    photoMethodLabel: string;
    photoUrlLabel: string;
    photoUrlPlaceholder: string;
    photoUploadLabel: string;
    photoUploadHint: string;
    photoReadyLabel: string;
    whatsappLabel: string;
    whatsappPlaceholder: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    jobTitleLabel: string;
    jobTitlePlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    payRateLabel: string;
    payRatePlaceholder: string;
    languageReqLabel: string;
    publishRoomBtn: string;
    publishJobBtn: string;
    roomPublishedMsg: string;
    jobPublishedMsg: string;
  };
}

export const HOUSING_TRANSLATIONS: Record<LanguageCode, HousingTranslationBlock> = {
  en: {
    headerTitle: 'Housing & Jobs',
    headerSubtitle:
      'Community-vetted rooms, written rental contracts, and local job openings across Portugal.',
    subTabs: {
      rooms: 'Rooms & Houses',
      jobs: 'Local Jobs',
    },
    searchPlaceholder: 'Search neighborhood, title, or company...',
    allCitiesLabel: 'All Cities',
    safetyBannerTitle: 'Anti-Scam Safety Alert',
    safetyBannerBody:
      'Safety Rule: Never send deposits or MB WAY transfers before viewing a room in person or via live video. Always ask for a written rental contract (Contrato de Arrendamento) and verify if Junta de Freguesia address registration is allowed. Never pay fees for a job offer.',
    safetyHideBtn: 'Hide alert',
    safetyShowBtn: 'Show Safety Rule',
    postListingFab: 'Post Listing',
    rooms: {
      perMonth: '/month',
      roomTypes: {
        'Private Room': 'Private Room',
        'Shared Room': 'Shared Room',
        'Studio / T0': 'Studio / T0',
        '1-Bedroom / T1': '1-Bedroom / T1',
      },
      billsIncluded: 'Bills Included',
      writtenContract: 'Written Contract Available',
      juntaAllowed: 'Junta / Address Registration Allowed',
      verifiedPoster: 'Verified Landlord/Poster',
      memberPoster: 'Community Member',
      contactWhatsappBtn: 'Contact via WhatsApp',
      whatsappMessageTemplate: (title, city) =>
        `Hello! I saw your listing "${title}" (${city}) on Saathi Portugal. Is it still available for viewing, and does it include a written contract?`,
      reportScamBtn: 'Report Scam',
      reportedBtn: 'Reported',
      flaggedWarning: (count) => `Flagged by community (${count} reports) — exercise extra caution`,
      emptyState: 'No rooms match your current city or search filter.',
      syncSamplesBtn: 'Save Sample Rooms to Firestore',
      reportSuccessMsg: 'Report recorded. Listings with 3+ reports are flagged automatically.',
    },
    jobs: {
      workContract: 'Work Contract Provided',
      immediateStart: 'Immediate Start',
      languages: {
        'English OK': 'English OK',
        'Portuguese Required': 'Portuguese Required',
        'Nepali / English OK': 'Nepali / English OK',
      },
      verifiedEmployer: 'Verified Employer',
      memberEmployer: 'Community Employer',
      applyBtn: 'Apply / Message',
      reportListingBtn: 'Report Listing',
      reportedBtn: 'Reported',
      flaggedWarning: (count) => `Flagged by community (${count} reports) — verify before applying`,
      emptyState: 'No job openings match your current city or search filter.',
      syncSamplesBtn: 'Save Sample Jobs to Firestore',
      reportSuccessMsg: 'Listing report recorded in Firestore.',
      applyModalTitle: (jobTitle) => `Apply: ${jobTitle}`,
      applyModalSubtitle:
        'Your application is saved directly to Firestore for the employer to review.',
      applicantNameLabel: 'Applicant Name',
      applicantNamePlaceholder: 'e.g. Kiran Rai',
      whatsappLabel: 'Phone / WhatsApp Number',
      whatsappPlaceholder: '+351 912 345 678',
      experienceLabel: 'Experience Summary',
      experiencePlaceholder:
        'Briefly summarize your relevant work experience, languages, and NIF/NISS status',
      availabilityLabel: 'Availability',
      availabilityPlaceholder: 'e.g. Immediate, full-time shifts',
      submitApplicationBtn: 'Send Application',
      applicationSuccessMsg: 'Application submitted and saved to Firestore.',
      myApplicationsTitle: 'Your Submitted Job Applications',
      applicationPendingBadge: 'Submitted',
    },
    postModal: {
      title: 'Create New Listing',
      subtitle: 'Publish a room or local job opening directly to the Saathi Portugal community.',
      typeLabel: 'Listing Category',
      typeRoom: 'Room / House',
      typeJob: 'Local Job',
      roomTitleLabel: 'Property Title',
      roomTitlePlaceholder: 'e.g. Bright Private Room near Arroios Metro',
      neighborhoodLabel: 'Neighborhood / Parish',
      neighborhoodPlaceholder: 'e.g. Arroios',
      cityLabel: 'City in Portugal',
      monthlyRentLabel: 'Monthly Rent (€)',
      roomTypeLabel: 'Room Type',
      photoMethodLabel: 'Property Photo (URL or Compressed Upload)',
      photoUrlLabel: 'Image URL (Optional)',
      photoUrlPlaceholder: 'https://...',
      photoUploadLabel: 'Upload Photo',
      photoUploadHint: 'Auto-compressed client-side under 150 KB',
      photoReadyLabel: 'Photo attached & compressed',
      whatsappLabel: 'Contact WhatsApp Number',
      whatsappPlaceholder: '+351 912 345 678',
      descriptionLabel: 'Additional Notes (Optional)',
      descriptionPlaceholder: 'Deposit terms, metro distance, house rules, or shift hours',
      jobTitleLabel: 'Job Title',
      jobTitlePlaceholder: 'e.g. Hotel Kitchen Assistant',
      companyLabel: 'Business / Company Name',
      companyPlaceholder: 'e.g. Hotel Avenida Lisboa',
      payRateLabel: 'Salary / Pay Rate',
      payRatePlaceholder: 'e.g. €920/month or €7.50/hour',
      languageReqLabel: 'Language Requirement',
      publishRoomBtn: 'Publish Room Listing',
      publishJobBtn: 'Publish Job Opening',
      roomPublishedMsg: 'Room listing published to Firestore.',
      jobPublishedMsg: 'Job opening published to Firestore.',
    },
  },
  pt: {
    headerTitle: 'Habitação e Emprego',
    headerSubtitle:
      'Quartos verificados pela comunidade, contratos de arrendamento e ofertas de trabalho em Portugal.',
    subTabs: {
      rooms: 'Quartos e Casas',
      jobs: 'Emprego Local',
    },
    searchPlaceholder: 'Pesquisar zona, título ou empresa...',
    allCitiesLabel: 'Todas as Cidades',
    safetyBannerTitle: 'Alerta Anti-Fraude',
    safetyBannerBody:
      'Regra de Segurança: Nunca envie cauções ou transferências MB WAY antes de visitar o quarto presencialmente ou por videochamada. Peça sempre um Contrato de Arrendamento por escrito e confirme se o registo de morada na Junta de Freguesia é permitido. Nunca pague taxas por uma oferta de emprego.',
    safetyHideBtn: 'Ocultar alerta',
    safetyShowBtn: 'Ver Regra de Segurança',
    postListingFab: 'Publicar Anúncio',
    rooms: {
      perMonth: '/mês',
      roomTypes: {
        'Private Room': 'Quarto Privado',
        'Shared Room': 'Quarto Partilhado',
        'Studio / T0': 'Estúdio / T0',
        '1-Bedroom / T1': 'Apartamento T1',
      },
      billsIncluded: 'Despesas Incluídas',
      writtenContract: 'Contrato Escrito Disponível',
      juntaAllowed: 'Permite Registo na Junta',
      verifiedPoster: 'Senhorio / Anunciante Verificado',
      memberPoster: 'Membro da Comunidade',
      contactWhatsappBtn: 'Contactar via WhatsApp',
      whatsappMessageTemplate: (title, city) =>
        `Olá! Vi o seu anúncio "${title}" (${city}) no Saathi Portugal. Ainda está disponível para visita e tem contrato escrito?`,
      reportScamBtn: 'Denunciar Fraude',
      reportedBtn: 'Denunciado',
      flaggedWarning: (count) => `Sinalizado pela comunidade (${count} denúncias) — tenha cautela`,
      emptyState: 'Nenhum quarto corresponde à sua pesquisa atual.',
      syncSamplesBtn: 'Guardar Anúncios Exemplo no Firestore',
      reportSuccessMsg: 'Denúncia registada. Anúncios com 3+ denúncias são sinalizados.',
    },
    jobs: {
      workContract: 'Contrato de Trabalho',
      immediateStart: 'Entrada Imediata',
      languages: {
        'English OK': 'Inglês Aceite',
        'Portuguese Required': 'Português Obrigatório',
        'Nepali / English OK': 'Nepali / Inglês Aceite',
      },
      verifiedEmployer: 'Empregador Verificado',
      memberEmployer: 'Empregador da Comunidade',
      applyBtn: 'Candidatar / Mensagem',
      reportListingBtn: 'Denunciar Anúncio',
      reportedBtn: 'Denunciado',
      flaggedWarning: (count) => `Sinalizado pela comunidade (${count} denúncias) — confirme os detalhes`,
      emptyState: 'Nenhuma vaga corresponde à sua pesquisa atual.',
      syncSamplesBtn: 'Guardar Vagas Exemplo no Firestore',
      reportSuccessMsg: 'Denúncia registada no Firestore.',
      applyModalTitle: (jobTitle) => `Candidatura: ${jobTitle}`,
      applyModalSubtitle:
        'A sua candidatura é guardada diretamente no Firestore para análise do empregador.',
      applicantNameLabel: 'Nome Completo',
      applicantNamePlaceholder: 'ex. Kiran Rai',
      whatsappLabel: 'Telefone / WhatsApp',
      whatsappPlaceholder: '+351 912 345 678',
      experienceLabel: 'Resumo de Experiência',
      experiencePlaceholder:
        'Resuma a sua experiência, idiomas e situação de NIF/NISS',
      availabilityLabel: 'Disponibilidade',
      availabilityPlaceholder: 'ex. Imediata, tempo inteiro',
      submitApplicationBtn: 'Enviar Candidatura',
      applicationSuccessMsg: 'Candidatura enviada e guardada no Firestore.',
      myApplicationsTitle: 'As Suas Candidaturas Enviadas',
      applicationPendingBadge: 'Enviada',
    },
    postModal: {
      title: 'Publicar Novo Anúncio',
      subtitle: 'Publique um quarto ou oferta de emprego diretamente na comunidade Saathi Portugal.',
      typeLabel: 'Tipo de Anúncio',
      typeRoom: 'Quarto / Casa',
      typeJob: 'Emprego Local',
      roomTitleLabel: 'Título do Imóvel',
      roomTitlePlaceholder: 'ex. Quarto Privado junto ao Metro de Arroios',
      neighborhoodLabel: 'Bairro / Freguesia',
      neighborhoodPlaceholder: 'ex. Arroios',
      cityLabel: 'Cidade em Portugal',
      monthlyRentLabel: 'Renda Mensal (€)',
      roomTypeLabel: 'Tipologia',
      photoMethodLabel: 'Fotografia (URL ou Upload Comprimido)',
      photoUrlLabel: 'URL da Imagem (Opcional)',
      photoUrlPlaceholder: 'https://...',
      photoUploadLabel: 'Carregar Foto',
      photoUploadHint: 'Comprimido no navegador abaixo de 150 KB',
      photoReadyLabel: 'Foto anexada e comprimida',
      whatsappLabel: 'Número de WhatsApp',
      whatsappPlaceholder: '+351 912 345 678',
      descriptionLabel: 'Notas Adicionais (Opcional)',
      descriptionPlaceholder: 'Caução, proximidade do metro, horários ou requisitos',
      jobTitleLabel: 'Cargo / Função',
      jobTitlePlaceholder: 'ex. Ajudante de Cozinha de Hotel',
      companyLabel: 'Empresa / Estabelecimento',
      companyPlaceholder: 'ex. Hotel Avenida Lisboa',
      payRateLabel: 'Salário / Valor',
      payRatePlaceholder: 'ex. €920/mês ou €7.50/hora',
      languageReqLabel: 'Requisito de Idioma',
      publishRoomBtn: 'Publicar Quarto',
      publishJobBtn: 'Publicar Vaga',
      roomPublishedMsg: 'Anúncio de quarto publicado no Firestore.',
      jobPublishedMsg: 'Oferta de emprego publicada no Firestore.',
    },
  },
  ne: {
    headerTitle: 'आवास र रोजगारी',
    headerSubtitle:
      'पोर्चुगलभर प्रमाणित कोठा, लिखित घरभाडा सम्झौता र स्थानीय रोजगारीका अवसरहरू।',
    subTabs: {
      rooms: 'कोठा र घर',
      jobs: 'स्थानीय रोजगारी',
    },
    searchPlaceholder: 'ठाउँ, शीर्षक वा कम्पनी खोज्नुहोस्...',
    allCitiesLabel: 'सबै शहरहरू',
    safetyBannerTitle: 'ठगी विरुद्ध सुरक्षा चेतावनी',
    safetyBannerBody:
      'सुरक्षा नियम: कोठा प्रत्यक्ष वा लाइभ भिडियोमा नहेरी कहिल्यै बैना (Deposit) वा MB WAY पैसा नपठाउनुहोस्। सधैं लिखित घरभाडा सम्झौता (Contrato de Arrendamento) माग्नुहोस् र Junta de Freguesia ठेगाना दर्ता गर्न मिल्छ कि मिल्दैन पक्का गर्नुहोस्। जागिरको प्रस्तावका लागि कहिल्यै शुल्क नतिर्नुहोस्।',
    safetyHideBtn: 'चेतावनी लुकाउनुहोस्',
    safetyShowBtn: 'सुरक्षा नियम हेर्नुहोस्',
    postListingFab: 'नयाँ पोस्ट गर्नुहोस्',
    rooms: {
      perMonth: '/महिना',
      roomTypes: {
        'Private Room': 'निजी कोठा',
        'Shared Room': 'साझा कोठा',
        'Studio / T0': 'स्टुडियो / T0',
        '1-Bedroom / T1': '१-बेडरूम / T1',
      },
      billsIncluded: 'बिल समावेश',
      writtenContract: 'लिखित सम्झौता उपलब्ध',
      juntaAllowed: 'Junta ठेगाना दर्ता मिल्ने',
      verifiedPoster: 'प्रमाणित घरधनी / पोस्टर',
      memberPoster: 'समुदाय सदस्य',
      contactWhatsappBtn: 'WhatsApp मा सम्पर्क',
      whatsappMessageTemplate: (title, city) =>
        `नमस्ते! मैले साथी पोर्चुगलमा तपाईंको "${title}" (${city}) कोठा देखें। के यो कोठा हेर्न उपलब्ध छ र लिखित सम्झौता हुन्छ?`,
      reportScamBtn: 'ठगी रिपोर्ट',
      reportedBtn: 'रिपोर्ट गरियो',
      flaggedWarning: (count) => `समुदायद्वारा सचेत गराइएको (${count} रिपोर्ट) — विशेष सावधानी अपनाउनुहोस्`,
      emptyState: 'तपाईंको शहर वा खोज अनुसार कुनै कोठा भेटिएन।',
      syncSamplesBtn: 'नमूना कोठाहरू Firestore मा सुरक्षित गर्नुहोस्',
      reportSuccessMsg: 'रिपोर्ट दर्ता भयो। ३+ रिपोर्ट भएका पोस्टहरू स्वतः चेतावनीमा देखिन्छन्।',
    },
    jobs: {
      workContract: 'कामको सम्झौता उपलब्ध',
      immediateStart: 'तुरुन्त सुरुवात',
      languages: {
        'English OK': 'अंग्रेजी चल्ने',
        'Portuguese Required': 'पोर्चुगिज अनिवार्य',
        'Nepali / English OK': 'नेपाली / अंग्रेजी चल्ने',
      },
      verifiedEmployer: 'प्रमाणित रोजगारदाता',
      memberEmployer: 'सामुदायिक रोजगारदाता',
      applyBtn: 'आवेदन / सन्देश',
      reportListingBtn: 'पोस्ट रिपोर्ट',
      reportedBtn: 'रिपोर्ट गरियो',
      flaggedWarning: (count) => `समुदायद्वारा सचेत गराइएको (${count} रिपोर्ट) — आवेदन अघि जाँच गर्नुहोस्`,
      emptyState: 'तपाईंको शहर वा खोज अनुसार कुनै काम भेटिएन।',
      syncSamplesBtn: 'नमूना कामहरू Firestore मा सुरक्षित गर्नुहोस्',
      reportSuccessMsg: 'रिपोर्ट Firestore मा दर्ता भयो।',
      applyModalTitle: (jobTitle) => `आवेदन: ${jobTitle}`,
      applyModalSubtitle:
        'तपाईंको आवेदन रोजगारदाताले हेर्नका लागि सिधै Firestore मा सुरक्षित हुन्छ।',
      applicantNameLabel: 'आवेदकको नाम',
      applicantNamePlaceholder: 'उदा. किरण राई',
      whatsappLabel: 'फोन / WhatsApp नम्बर',
      whatsappPlaceholder: '+351 912 345 678',
      experienceLabel: 'अनुभवको संक्षिप्त विवरण',
      experiencePlaceholder:
        'तपाईंको कामको अनुभव, भाषा र NIF/NISS अवस्था छोटकरीमा लेख्नुहोस्',
      availabilityLabel: 'उपलब्धता',
      availabilityPlaceholder: 'उदा. तुरुन्त, पूर्ण समय',
      submitApplicationBtn: 'आवेदन पठाउनुहोस्',
      applicationSuccessMsg: 'आवेदन पठाइयो र Firestore मा सुरक्षित भयो।',
      myApplicationsTitle: 'तपाईंले पठाउनुभएका आवेदनहरू',
      applicationPendingBadge: 'पठाइयो',
    },
    postModal: {
      title: 'नयाँ विज्ञापन सिर्जना गर्नुहोस्',
      subtitle: 'कोठा वा स्थानीय रोजगारीको अवसर सिधै साथी पोर्चुगलमा प्रकाशित गर्नुहोस्।',
      typeLabel: 'विज्ञापनको प्रकार',
      typeRoom: 'कोठा / घर',
      typeJob: 'स्थानीय रोजगारी',
      roomTitleLabel: 'कोठा / घरको शीर्षक',
      roomTitlePlaceholder: 'उदा. Arroios मेट्रो नजिक उज्यालो निजी कोठा',
      neighborhoodLabel: 'टोल / क्षेत्र',
      neighborhoodPlaceholder: 'उदा. Arroios',
      cityLabel: 'पोर्चुगलको शहर',
      monthlyRentLabel: 'मासिक भाडा (€)',
      roomTypeLabel: 'कोठाको प्रकार',
      photoMethodLabel: 'फोटो (URL वा कम्प्रेस गरिएको अपलोड)',
      photoUrlLabel: 'फोटो URL (ऐच्छिक)',
      photoUrlPlaceholder: 'https://...',
      photoUploadLabel: 'फोटो अपलोड गर्नुहोस्',
      photoUploadHint: '१५० KB भन्दा कममा स्वतः कम्प्रेस हुन्छ',
      photoReadyLabel: 'फोटो संलग्न र कम्प्रेस गरियो',
      whatsappLabel: 'सम्पर्क WhatsApp नम्बर',
      whatsappPlaceholder: '+351 912 345 678',
      descriptionLabel: 'थप विवरण (ऐच्छिक)',
      descriptionPlaceholder: 'डिपोजिट नियम, मेट्रो दूरी वा कामको समय',
      jobTitleLabel: 'कामको पद',
      jobTitlePlaceholder: 'उदा. होटल किचन सहायक',
      companyLabel: 'व्यवसाय / कम्पनीको नाम',
      companyPlaceholder: 'उदा. Hotel Avenida Lisboa',
      payRateLabel: 'तलब / पारिश्रमिक दर',
      payRatePlaceholder: 'उदा. €920/month वा €7.50/hour',
      languageReqLabel: 'भाषा आवश्यकता',
      publishRoomBtn: 'कोठा विज्ञापन प्रकाशित गर्नुहोस्',
      publishJobBtn: 'रोजगारी प्रकाशित गर्नुहोस्',
      roomPublishedMsg: 'कोठा विज्ञापन Firestore मा प्रकाशित भयो।',
      jobPublishedMsg: 'रोजगारी विज्ञापन Firestore मा प्रकाशित भयो।',
    },
  },
};
