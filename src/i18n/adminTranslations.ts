import type { AdminSubTabId, LanguageCode } from '../types';

export interface AdminTranslationBlock {
  headerTitle: string;
  headerSubtitle: string;
  backToProfileBtn: string;
  subTabs: Record<AdminSubTabId, string>;
  stats: {
    pendingVerifications: string;
    flaggedListings: string;
    pricesNeedReview: string;
    activeAlerts: string;
  };
  verification: {
    title: string;
    subtitle: string;
    filterPending: string;
    filterAll: string;
    emptyPending: string;
    emptyAll: string;
    oaCedulaLabel: string;
    nifOrRegLabel: string;
    approveBtn: string;
    rejectBtn: string;
    statusApproved: string;
    statusRejected: string;
    statusPending: string;
    approvedSuccess: (name: string) => string;
    rejectedSuccess: (name: string) => string;
  };
  flagged: {
    title: string;
    subtitle: string;
    empty: string;
    housingBadge: string;
    jobBadge: string;
    reportCountLabel: (count: number) => string;
    posterLabel: string;
    verifiedPoster: string;
    dismissFlagBtn: string;
    deleteListingBtn: string;
    dismissedSuccess: string;
    deletedSuccess: string;
  };
  priceReview: {
    title: string;
    subtitle: string;
    filterCommunity: string;
    filterAll: string;
    emptyCommunity: string;
    emptyAll: string;
    needsReviewTag: string;
    verifiedTag: string;
    sampleTag: string;
    updatedByLabel: string;
    verifyBtn: string;
    editBtn: string;
    deleteBtn: string;
    savePricesBtn: string;
    promoLabel: string;
    verifiedSuccess: string;
    savedSuccess: string;
    deletedSuccess: string;
  };
  announcements: {
    title: string;
    subtitle: string;
    presetsLabel: string;
    presetStrike: string;
    presetDeadline: string;
    presetHoliday: string;
    publishBtn: string;
    publishedSuccess: string;
    listTitle: string;
    emptyList: string;
    activeStatus: string;
    archivedStatus: string;
    archiveBtn: string;
    restoreBtn: string;
    deleteBtn: string;
    archivedSuccess: string;
    restoredSuccess: string;
    deletedSuccess: string;
  };
}

export const ADMIN_TRANSLATIONS: Record<LanguageCode, AdminTranslationBlock> = {
  en: {
    headerTitle: 'Admin Moderation Command Center',
    headerSubtitle:
      'Review provider credentials, clear scam flags, verify crowdsourced prices, and publish multilingual Home alerts.',
    backToProfileBtn: 'Back to Profile',
    subTabs: {
      verification: 'Verification Queue',
      flagged: 'Flagged Listings',
      priceReview: 'Price Review',
      announcements: 'Announcements',
    },
    stats: {
      pendingVerifications: 'Pending Verifications',
      flaggedListings: 'Flagged Listings',
      pricesNeedReview: 'Prices to Review',
      activeAlerts: 'Active Alerts',
    },
    verification: {
      title: 'Provider Verification Queue',
      subtitle:
        'Check Ordem dos Advogados Cédula numbers, NIFs, and driver/landlord credentials before granting verified badges.',
      filterPending: 'Pending Only',
      filterAll: 'All Submissions',
      emptyPending: 'No pending verification requests right now.',
      emptyAll: 'No verification requests submitted yet.',
      oaCedulaLabel: 'OA Cédula Profissional',
      nifOrRegLabel: 'NIF / Registration ID',
      approveBtn: 'Approve & Grant Verified Badge',
      rejectBtn: 'Reject',
      statusApproved: 'Approved',
      statusRejected: 'Rejected',
      statusPending: 'Pending',
      approvedSuccess: (name) => `Verified badge granted to ${name}.`,
      rejectedSuccess: (name) => `Verification request rejected for ${name}.`,
    },
    flagged: {
      title: 'Scam & Flagged Listings Queue',
      subtitle:
        'Housing and job listings flagged by community members (reportCount >= 1). Inspect poster details before dismissing or deleting.',
      empty: 'No flagged housing or job listings right now.',
      housingBadge: 'Housing',
      jobBadge: 'Job',
      reportCountLabel: (count) =>
        `${count} ${count === 1 ? 'report' : 'reports'}`,
      posterLabel: 'Posted by',
      verifiedPoster: 'Verified Poster',
      dismissFlagBtn: 'Dismiss Flag',
      deleteListingBtn: 'Delete Listing',
      dismissedSuccess: 'Reports cleared and listing restored cleanly.',
      deletedSuccess: 'Flagged listing permanently removed.',
    },
    priceReview: {
      title: 'Supermarket Price Review',
      subtitle:
        'Inspect community-submitted price tag updates from the Gemini scanner, edit any store figure, or remove spam items.',
      filterCommunity: 'Community Updates',
      filterAll: 'Full Catalog',
      emptyCommunity: 'No recent community price updates awaiting review.',
      emptyAll: 'No supermarket products found in Firestore yet.',
      needsReviewTag: 'Pending Review',
      verifiedTag: 'Admin Verified',
      sampleTag: 'Seed Baseline',
      updatedByLabel: 'Submitted by UID',
      verifyBtn: 'Mark Verified',
      editBtn: 'Edit Prices',
      deleteBtn: 'Remove Entry',
      savePricesBtn: 'Save & Verify Prices',
      promoLabel: 'Promo',
      verifiedSuccess: 'Price entry verified.',
      savedSuccess: 'Prices updated and marked verified.',
      deletedSuccess: 'Product entry removed.',
    },
    announcements: {
      title: 'Community Announcements Publisher',
      subtitle:
        'Publish or archive urgent multilingual alerts pinned to the top of the Home dashboard.',
      presetsLabel: 'Quick Templates',
      presetStrike: 'AIMA Strike Update',
      presetDeadline: 'Residency Deadline',
      presetHoliday: 'Holiday Transport',
      publishBtn: 'Publish Home Alert',
      publishedSuccess: 'Announcement published live to Home tab.',
      listTitle: 'Published & Archived Alerts',
      emptyList: 'No announcements stored in Firestore yet.',
      activeStatus: 'Live on Home',
      archivedStatus: 'Archived',
      archiveBtn: 'Archive',
      restoreBtn: 'Restore to Home',
      deleteBtn: 'Delete',
      archivedSuccess: 'Announcement archived from Home tab.',
      restoredSuccess: 'Announcement restored to Home tab.',
      deletedSuccess: 'Announcement permanently deleted.',
    },
  },
  pt: {
    headerTitle: 'Centro de Moderação (Admin)',
    headerSubtitle:
      'Validar credenciais profissionais, gerir denúncias, rever preços do scanner e publicar alertas no Início.',
    backToProfileBtn: 'Voltar ao Perfil',
    subTabs: {
      verification: 'Verificações',
      flagged: 'Denúncias',
      priceReview: 'Rever Preços',
      announcements: 'Avisos',
    },
    stats: {
      pendingVerifications: 'Verificações Pendentes',
      flaggedListings: 'Anúncios Sinalizados',
      pricesNeedReview: 'Preços por Rever',
      activeAlerts: 'Avisos Ativos',
    },
    verification: {
      title: 'Fila de Verificação de Prestadores',
      subtitle:
        'Confirme Cédulas Profissionais da OA, NIFs e licenças antes de atribuir o selo verificado.',
      filterPending: 'Apenas Pendentes',
      filterAll: 'Todos os Pedidos',
      emptyPending: 'Sem pedidos de verificação pendentes.',
      emptyAll: 'Ainda não existem pedidos de verificação.',
      oaCedulaLabel: 'Cédula Profissional OA',
      nifOrRegLabel: 'NIF / Registo',
      approveBtn: 'Aprovar e Atribuir Selo',
      rejectBtn: 'Rejeitar',
      statusApproved: 'Aprovado',
      statusRejected: 'Rejeitado',
      statusPending: 'Pendente',
      approvedSuccess: (name) => `Selo verificado atribuído a ${name}.`,
      rejectedSuccess: (name) => `Pedido de ${name} rejeitado.`,
    },
    flagged: {
      title: 'Anúncios Denunciados / Suspeitos',
      subtitle:
        'Anúncios de casas ou emprego com denúncias da comunidade (reportCount >= 1).',
      empty: 'Nenhum anúncio denunciado de momento.',
      housingBadge: 'Casa / Quarto',
      jobBadge: 'Emprego',
      reportCountLabel: (count) =>
        `${count} ${count === 1 ? 'denúncia' : 'denúncias'}`,
      posterLabel: 'Publicado por',
      verifiedPoster: 'Anunciante Verificado',
      dismissFlagBtn: 'Ignorar Denúncia',
      deleteListingBtn: 'Eliminar Anúncio',
      dismissedSuccess: 'Denúncias limpas e anúncio mantido.',
      deletedSuccess: 'Anúncio denunciado eliminado.',
    },
    priceReview: {
      title: 'Revisão de Preços de Supermercado',
      subtitle:
        'Verifique atualizações recentes submetidas pela comunidade via scanner Gemini, corrija valores ou remova spam.',
      filterCommunity: 'Atualizações da Comunidade',
      filterAll: 'Catálogo Completo',
      emptyCommunity: 'Sem atualizações comunitárias recentes por rever.',
      emptyAll: 'Sem produtos no Firestore.',
      needsReviewTag: 'Por Rever',
      verifiedTag: 'Verificado',
      sampleTag: 'Base Inicial',
      updatedByLabel: 'Submetido por UID',
      verifyBtn: 'Validar Preço',
      editBtn: 'Editar Preços',
      deleteBtn: 'Remover',
      savePricesBtn: 'Guardar e Validar',
      promoLabel: 'Promo',
      verifiedSuccess: 'Registo de preço validado.',
      savedSuccess: 'Preços atualizados e validados.',
      deletedSuccess: 'Produto removido.',
    },
    announcements: {
      title: 'Publicador de Avisos Comunitários',
      subtitle:
        'Publique ou arquive alertas urgentes em inglês, português e nepalês no topo do separador Início.',
      presetsLabel: 'Modelos Rápidos',
      presetStrike: 'Greve AIMA',
      presetDeadline: 'Prazo Residência',
      presetHoliday: 'Transportes Feriado',
      publishBtn: 'Publicar no Início',
      publishedSuccess: 'Aviso publicado no separador Início.',
      listTitle: 'Avisos Publicados e Arquivados',
      emptyList: 'Ainda não existem avisos no Firestore.',
      activeStatus: 'Visível no Início',
      archivedStatus: 'Arquivado',
      archiveBtn: 'Arquivar',
      restoreBtn: 'Restaurar',
      deleteBtn: 'Eliminar',
      archivedSuccess: 'Aviso arquivado do separador Início.',
      restoredSuccess: 'Aviso restaurado no separador Início.',
      deletedSuccess: 'Aviso eliminado permanentemente.',
    },
  },
  ne: {
    headerTitle: 'निजी प्रशासक नियन्त्रण केन्द्र',
    headerSubtitle:
      'सेवा प्रदायक प्रमाणपत्र जाँच, ठगी उजुरी व्यवस्थापन, किराना मूल्य समीक्षा र गृह सूचना प्रकाशन।',
    backToProfileBtn: 'प्रोफाइलमा फर्कनुहोस्',
    subTabs: {
      verification: 'प्रमाणीकरण सूची',
      flagged: 'उजुरी परेका विज्ञापन',
      priceReview: 'मूल्य समीक्षा',
      announcements: 'सूचना प्रकाशन',
    },
    stats: {
      pendingVerifications: 'बाँकी प्रमाणीकरण',
      flaggedListings: 'उजुरी विज्ञापन',
      pricesNeedReview: 'समीक्षा बाकी मूल्य',
      activeAlerts: 'सक्रिय सूचना',
    },
    verification: {
      title: 'सेवा प्रदायक प्रमाणीकरण सूची',
      subtitle:
        'प्रमाणित ब्याज दिनुअघि वकिलको OA Cédula नम्बर, NIF र चालक/घरधनी विवरण जाँच गर्नुहोस्।',
      filterPending: 'बाँकी मात्र',
      filterAll: 'सबै आवेदन',
      emptyPending: 'अहिले समीक्षाका लागि कुनै आवेदन छैन।',
      emptyAll: 'अहिलेसम्म कुनै प्रमाणीकरण आवेदन आएको छैन।',
      oaCedulaLabel: 'OA Cédula नम्बर',
      nifOrRegLabel: 'NIF / दर्ता नम्बर',
      approveBtn: 'स्वीकृत गरी प्रमाणित ब्याज दिनुहोस्',
      rejectBtn: 'अस्वीकृत गर्नुहोस्',
      statusApproved: 'स्वीकृत',
      statusRejected: 'अस्वीकृत',
      statusPending: 'समीक्षामा',
      approvedSuccess: (name) => `${name} लाई प्रमाणित ब्याज प्रदान गरियो।`,
      rejectedSuccess: (name) => `${name} को आवेदन अस्वीकृत गरियो।`,
    },
    flagged: {
      title: 'ठगी र उजुरी परेका विज्ञापन सूची',
      subtitle:
        'समुदायका सदस्यहरूले उजुरी गरेका कोठा वा कामका विज्ञापनहरू (reportCount >= 1)।',
      empty: 'अहिले कुनै उजुरी परेका विज्ञापन छैनन्।',
      housingBadge: 'कोठा / घर',
      jobBadge: 'रोजगारी',
      reportCountLabel: (count) => `${count} उजुरी`,
      posterLabel: 'प्रकाशक',
      verifiedPoster: 'प्रमाणित प्रकाशक',
      dismissFlagBtn: 'उजुरी खारेज गर्नुहोस्',
      deleteListingBtn: 'विज्ञापन हटाउनुहोस्',
      dismissedSuccess: 'उजुरी हटाइयो र विज्ञापन सुरक्षित राखियो।',
      deletedSuccess: 'उजुरी परेको विज्ञापन स्थायी रूपमा हटाइयो।',
    },
    priceReview: {
      title: 'सुपरमार्केट मूल्य समीक्षा',
      subtitle:
        'Gemini स्क्यानरबाट समुदायले पठाएका मूल्य अपडेटहरू जाँच गर्नुहोस्, सच्याउनुहोस् वा स्प्याम हटाउनुहोस्।',
      filterCommunity: 'समुदाय अपडेट',
      filterAll: 'सबै सामान',
      emptyCommunity: 'समीक्षाका लागि हालैका समुदाय मूल्य अपडेट छैनन्।',
      emptyAll: 'Firestore मा अहिलेसम्म कुनै सामान भेटिएन।',
      needsReviewTag: 'समीक्षा आवश्यक',
      verifiedTag: 'प्रशासक प्रमाणित',
      sampleTag: 'प्रारम्भिक नमूना',
      updatedByLabel: 'पठाउने UID',
      verifyBtn: 'प्रमाणित गर्नुहोस्',
      editBtn: 'मूल्य सच्याउनुहोस्',
      deleteBtn: 'हटाउनुहोस्',
      savePricesBtn: 'सुरक्षित र प्रमाणित गर्नुहोस्',
      promoLabel: 'प्रोमो',
      verifiedSuccess: 'मूल्य विवरण प्रमाणित भयो।',
      savedSuccess: 'मूल्य अद्यावधिक गरी प्रमाणित गरियो।',
      deletedSuccess: 'सामान सूचीबाट हटाइयो।',
    },
    announcements: {
      title: 'सामुदायिक सूचना प्रकाशक',
      subtitle:
        'गृह ट्याबको शीर्षमा अंग्रेजी, पोर्चुगिज र नेपालीमा अत्यावश्यक सूचना प्रकाशन वा संग्रह गर्नुहोस्।',
      presetsLabel: 'छिटो टेम्प्लेट',
      presetStrike: 'AIMA हडताल अपडेट',
      presetDeadline: 'आवास म्याद सूचना',
      presetHoliday: 'बिदा यातायात तालिका',
      publishBtn: 'गृहमा प्रकाशन गर्नुहोस्',
      publishedSuccess: 'सूचना गृह ट्याबमा प्रकाशित भयो।',
      listTitle: 'प्रकाशित र संग्रहित सूचनाहरू',
      emptyList: 'अहिलेसम्म कुनै सूचना सुरक्षित छैन।',
      activeStatus: 'गृहमा सक्रिय',
      archivedStatus: 'संग्रहित',
      archiveBtn: 'संग्रह गर्नुहोस्',
      restoreBtn: 'पुनः देखाउनुहोस्',
      deleteBtn: 'हटाउनुहोस्',
      archivedSuccess: 'सूचना गृह ट्याबबाट संग्रह गरियो।',
      restoredSuccess: 'सूचना गृह ट्याबमा पुनः देखाइयो।',
      deletedSuccess: 'सूचना स्थायी रूपमा हटाइयो।',
    },
  },
};
