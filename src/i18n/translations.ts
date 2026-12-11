import type {
  AccountRole,
  AimaRouteId,
  LanguageCode,
  PortugalCity,
  VerificationStatus,
} from '../types';

export interface ChecklistItemCopy {
  id: string;
  title: string;
  explanation: string;
}

export interface TranslationDictionary {
  brandName: string;
  tabs: {
    home: string;
    housing: string;
    services: string;
    prices: string;
    profile: string;
  };
  common: {
    close: string;
    cancel: string;
    save: string;
    saving: string;
    submit: string;
    submitting: string;
    loading: string;
    stageBadge: (stage: number) => string;
    comingNext: string;
    allCities: string;
    openSection: string;
    goToProfile: string;
    signInRequired: string;
  };
  cities: Record<PortugalCity, string>;
  roles: Record<AccountRole, string>;
  verificationStatuses: Record<VerificationStatus, string>;
  home: {
    greetingNamed: (name: string) => string;
    greetingGuest: string;
    heroSubtitle: string;
    heroActionSignIn: string;
    heroActionProfile: string;
    quickActionsTitle: string;
    quickActions: {
      aimaChecklist: { title: string; subtitle: string };
      findLawyers: { title: string; subtitle: string };
      bookRide: { title: string; subtitle: string };
      findRoom: { title: string; subtitle: string };
      comparePrices: { title: string; subtitle: string };
    };
    safetyTitle: string;
    safetyBody: string;
    safetyAction: string;
    announcementsTitle: string;
    announcementsSubtitle: string;
    announcementsEmpty: string;
    announcementsError: string;
    urgencyLabels: {
      urgent: string;
      advisory: string;
      update: string;
    };
    adminPublishBtn: string;
    adminSeedBtn: string;
    adminSeedDone: string;
    publishModalTitle: string;
    publishFields: {
      titleEn: string;
      titlePt: string;
      titleNe: string;
      bodyEn: string;
      bodyPt: string;
      bodyNe: string;
      city: string;
      urgency: string;
    };
  };
  housing: {
    headerTitle: string;
    headerSubtitle: string;
    stageLabel: string;
    cityFilterLabel: string;
    previewCardTitle: (city: string) => string;
    previewCardBody: string;
    housingFocus: string;
    jobsFocus: string;
    cityNotes: Record<'All' | 'Lisbon' | 'Porto' | 'Braga' | 'Faro' | 'Setúbal', {
      housingTip: string;
      jobsTip: string;
      avgRoomRange: string;
    }>;
    setPreferredCityCta: string;
  };
  services: {
    headerTitle: string;
    headerSubtitle: string;
    subTabs: {
      aimaChecklist: string;
      lawyers: string;
      transport: string;
      trades: string;
    };
    checklist: {
      routeLabel: string;
      routes: Record<AimaRouteId, string>;
      progressText: (done: number, total: number) => string;
      savedSyncNote: string;
      guestSyncNote: string;
      resetRouteBtn: string;
      expandHint: string;
      itemsByRoute: Record<AimaRouteId, ChecklistItemCopy[]>;
    };
    lawyers: {
      directoryTitle: string;
      directorySubtitle: string;
      cityFilterAll: string;
      cedulaLabel: string;
      verifyOnOaBtn: string;
      oaModalTitle: string;
      oaModalBody: string;
      oaModalSteps: string[];
      oaPortalLinkLabel: string;
      requestConsultationBtn: string;
      modalTitle: (lawyerName: string) => string;
      modalSubtitle: string;
      nameLabel: string;
      namePlaceholder: string;
      whatsappLabel: string;
      whatsappPlaceholder: string;
      issueLabel: string;
      issuePlaceholder: string;
      dateLabel: string;
      submitBookingBtn: string;
      bookingSuccessMsg: string;
      myBookingsTitle: string;
      bookingStatusPending: string;
      syncSamplesBtn: string;
    };
    rides: {
      safetyBanner: string;
      boardTitle: string;
      boardSubtitle: string;
      previewDriverToggleLabel: string;
      postRideBtn: string;
      driverBadgeVerified: string;
      driverBadgePreview: string;
      seatsLeft: (count: number) => string;
      fullBadge: string;
      perSeatLabel: string;
      reserveSeatBtn: string;
      reservedBadge: string;
      syncSamplesBtn: string;
      modalTitle: string;
      modalSubtitle: string;
      departureLabel: string;
      departurePlaceholder: string;
      destinationLabel: string;
      destinationPlaceholder: string;
      dateLabel: string;
      timeLabel: string;
      vehicleLabel: string;
      vehiclePlaceholder: string;
      seatsLabel: string;
      costLabel: string;
      publishRideBtn: string;
      ridePostedMsg: string;
      seatReservedMsg: string;
      emptyRides: string;
    };
  };
  prices: {
    headerTitle: string;
    headerSubtitle: string;
    stageLabel: string;
    storesTitle: string;
    selectStorePrompt: string;
    basketTitle: (store: string) => string;
    basketNote: string;
    staples: {
      rice: string;
      oliveOil: string;
      milk: string;
      lentils: string;
      bread: string;
    };
    unitLabels: {
      kg1: string;
      ml750: string;
      l1: string;
      g500: string;
      unit: string;
    };
  };
  profile: {
    headerTitle: string;
    headerSubtitle: string;
    authTitle: string;
    authSubtitle: string;
    continueWithGoogle: string;
    orDivider: string;
    modeSignIn: string;
    modeCreateAccount: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    signInBtn: string;
    createAccountBtn: string;
    signOutBtn: string;
    verifyEmailBannerTitle: string;
    verifyEmailBannerBody: string;
    resendVerifyBtn: string;
    refreshStatusBtn: string;
    verifyEmailSentMsg: string;
    verificationCardTitle: string;
    verificationHints: Record<VerificationStatus, string>;
    applyVerificationBtn: string;
    updateVerificationBtn: string;
    formTitle: string;
    phoneLabel: string;
    phonePlaceholder: string;
    cityLabel: string;
    roleLabel: string;
    saveProfileBtn: string;
    profileSavedMsg: string;
    validationNameRequired: string;
    validationNifInvalid: string;
    modalTitle: string;
    modalSubtitle: string;
    nifLabel: string;
    nifPlaceholder: string;
    providerRoleLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    requestSubmittedMsg: string;
    adminPanelTitle: string;
    adminPanelEmpty: string;
    openAdminPanelBtn: string;
    openAdminPanelHint: string;
    approveBtn: string;
    rejectBtn: string;
    priceContributorBadge: string;
  };
}

const CORE_CHECKLIST_EN: ChecklistItemCopy[] = [
  {
    id: 'duc_confirmation',
    title: 'Appointment Confirmation & Official Payment Proof (DUC)',
    explanation:
      'Print the AIMA scheduling confirmation email/PDF and bring the DUC (Documento Único de Cobrança) fee receipt if paid in advance.',
  },
  {
    id: 'valid_passport',
    title: 'Valid Passport (original + copies of bio page, visa & entry stamps)',
    explanation:
      'Bring your original valid passport along with clear photocopies of the identification page, residence visa (if applicable), and Schengen entry stamp.',
  },
  {
    id: 'nif_niss',
    title: 'Portuguese NIF (Tax Number) & NISS (Social Security Number)',
    explanation:
      'Carry the official Finanças NIF document and your Segurança Social NISS assignment letter so officers can verify your tax and social contributions.',
  },
  {
    id: 'accommodation_proof',
    title: 'Proof of Accommodation (Finanças rental contract or Junta attestation)',
    explanation:
      'Provide a Finanças-registered lease contract with recent rent receipts (recibos de renda), or an official Atestado de Residência from your local Junta de Freguesia.',
  },
  {
    id: 'means_subsistence',
    title: 'Means of Subsistence (work contract, payslips, or Finanças IRS/activity)',
    explanation:
      'Show stable income meeting Portugal’s minimum wage threshold via an active employment contract, last 3 payslips, or independent worker (recibos verdes) activity + IRS.',
  },
  {
    id: 'criminal_record',
    title: 'Criminal Record Certificate (apostilled) + Portuguese check consent',
    explanation:
      'Home-country police clearance must carry a Hague Apostille (or embassy legalization) and certified Portuguese translation, plus the signed AIMA consent form for Portuguese checks.',
  },
  {
    id: 'health_coverage',
    title: 'Health Coverage (SNS Número de Utente or valid private health insurance)',
    explanation:
      'Present your public SNS Utente registration paper from a Centro de Saúde or an active private health insurance policy valid in Portugal.',
  },
];

const CORE_CHECKLIST_PT: ChecklistItemCopy[] = [
  {
    id: 'duc_confirmation',
    title: 'Comprovativo de Agendamento e Pagamento Oficial (DUC)',
    explanation:
      'Imprima o e-mail/PDF de confirmação da AIMA e traga o comprovativo de pagamento do DUC (Documento Único de Cobrança), caso já tenha sido pago.',
  },
  {
    id: 'valid_passport',
    title: 'Passaporte Válido (original + cópias da página biográfica, visto e carimbos)',
    explanation:
      'Traga o passaporte original válido e fotocópias legíveis da página de dados, visto de residência (se aplicável) e carimbo de entrada no espaço Schengen.',
  },
  {
    id: 'nif_niss',
    title: 'NIF Português (Finanças) e NISS (Segurança Social)',
    explanation:
      'Apresente o documento oficial do NIF emitido pelas Finanças e o comprovativo de atribuição do NISS da Segurança Social.',
  },
  {
    id: 'accommodation_proof',
    title: 'Comprovativo de Alojamento (contrato nas Finanças ou Atestado da Junta)',
    explanation:
      'Contrato de arrendamento registado no Portal das Finanças com recibos de renda, ou Atestado de Residência emitido pela Junta de Freguesia.',
  },
  {
    id: 'means_subsistence',
    title: 'Meios de Subsistência (contrato de trabalho, recibos ou atividade/IRS)',
    explanation:
      'Comprove rendimentos regulares iguais ou superiores ao salário mínimo nacional através de contrato de trabalho, últimos 3 recibos de vencimento ou início de atividade/IRS.',
  },
  {
    id: 'criminal_record',
    title: 'Registo Criminal (apostilado) + autorização de consulta em Portugal',
    explanation:
      'Certificado de registo criminal do país de origem devidamente apostilado (Haia) e traduzido para português, acompanhado da autorização assinada para consulta em Portugal.',
  },
  {
    id: 'health_coverage',
    title: 'Cobertura de Saúde (Número de Utente SNS ou seguro de saúde privado)',
    explanation:
      'Apresente o comprovativo de inscrição no SNS (Número de Utente do Centro de Saúde) ou apólice ativa de seguro de saúde válido em Portugal.',
  },
];

const CORE_CHECKLIST_NE: ChecklistItemCopy[] = [
  {
    id: 'duc_confirmation',
    title: 'अपोइन्टमेन्ट पुष्टि र आधिकारिक शुल्क रसिद (DUC)',
    explanation:
      'AIMA अपोइन्टमेन्ट पुष्टि पत्र प्रिन्ट गर्नुहोस् र यदि पहिले नै शुल्क बुझाउनुभएको छ भने DUC भुक्तानी रसिद साथमा लैजानुहोस्।',
  },
  {
    id: 'valid_passport',
    title: 'मान्य राहदानी (सक्कल + विवरण पृष्ठ, भिसा र प्रवेश छापको प्रतिलिपि)',
    explanation:
      'सक्कल राहदानीसँगै फोटो भएको पृष्ठ, पोर्चुगल भिसा (भएमा) र Schengen प्रवेश छाप देखिने स्पष्ट प्रतिलिपि तयार पार्नुहोस्।',
  },
  {
    id: 'nif_niss',
    title: 'पोर्चुगिज NIF (कर नम्बर) र NISS (सामाजिक सुरक्षा नम्बर)',
    explanation:
      'Finanças बाट प्राप्त आधिकारिक NIF कागज र Segurança Social को NISS दर्ता पत्र अनिवार्य लैजानुहोस्।',
  },
  {
    id: 'accommodation_proof',
    title: 'बसोबास प्रमाण (Finanças मा दर्ता भाडा सम्झौता वा Junta प्रमाणपत्र)',
    explanation:
      'Finanças मा दर्ता भएको घरभाडा सम्झौता र भाडा रसिद (recibos de renda) वा स्थानीय Junta de Freguesia को बसोबास प्रमाणपत्र (Atestado) पेश गर्नुहोस्।',
  },
  {
    id: 'means_subsistence',
    title: 'आम्दानी प्रमाण (कामको सम्झौता, तलब स्लिप वा Finanças IRS)',
    explanation:
      'न्यूनतम पारिश्रमिक बराबरको आम्दानी देखाउन कामको सम्झौता, पछिल्लो ३ महिनाको तलब रसिद वा स्वतन्त्र काम (recibos verdes / IRS) विवरण राख्नुहोस्।',
  },
  {
    id: 'criminal_record',
    title: 'प्रहरी चारित्रिक प्रमाणपत्र (Apostille सहित) + पोर्चुगल जाँच सहमति',
    explanation:
      'गृह देशको प्रहरी रिपोर्ट Apostille वा दूतावास प्रमाणीकरण र पोर्चुगिज अनुवाद सहित हुनुपर्छ, साथै पोर्चुगिज रेकर्ड जाँच सहमति फारम चाहिन्छ।',
  },
  {
    id: 'health_coverage',
    title: 'स्वास्थ्य बीमा / सेवा (SNS Utente नम्बर वा निजी स्वास्थ्य बीमा)',
    explanation:
      'स्थानीय स्वास्थ्य केन्द्र (Centro de Saúde) को SNS Número de Utente कागज वा पोर्चुगलमा मान्य निजी स्वास्थ्य बीमा पत्र पेश गर्नुहोस्।',
  },
];

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    brandName: 'Saathi Portugal',
    tabs: {
      home: 'Home',
      housing: 'Housing',
      services: 'Services',
      prices: 'Prices',
      profile: 'Profile',
    },
    common: {
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving...',
      submit: 'Submit',
      submitting: 'Submitting...',
      loading: 'Loading...',
      stageBadge: (stage) => `Stage ${stage} Preview`,
      comingNext: 'Upcoming Module',
      allCities: 'All Cities',
      openSection: 'Open',
      goToProfile: 'Open Profile',
      signInRequired: 'Please sign in on the Profile tab to save to your account.',
    },
    cities: {
      Lisbon: 'Lisbon',
      Porto: 'Porto',
      Braga: 'Braga',
      Faro: 'Faro',
      Setúbal: 'Setúbal',
      Coimbra: 'Coimbra',
      Other: 'Other',
    },
    roles: {
      'Regular Member': 'Regular Member',
      'Verified Lawyer': 'Verified Lawyer',
      'Verified Driver': 'Verified Driver',
      'Local Technician/Tradesperson': 'Local Technician / Tradesperson',
      'Landlord/Employer': 'Landlord / Employer',
    },
    verificationStatuses: {
      unverified: 'Unverified',
      pending: 'Pending Review',
      verified: 'Verified',
      rejected: 'Rejected',
    },
    home: {
      greetingNamed: (name) => `Namaste, ${name}`,
      greetingGuest: 'Welcome to Saathi Portugal',
      heroSubtitle:
        'Trusted community support, AIMA preparation, and verified local connections across Portugal.',
      heroActionSignIn: 'Sign in or Register',
      heroActionProfile: 'My Verification & City',
      quickActionsTitle: 'Quick Actions',
      quickActions: {
        aimaChecklist: {
          title: 'AIMA Checklist',
          subtitle: 'Interactive residency document tracker',
        },
        findLawyers: {
          title: 'Find Lawyers',
          subtitle: 'OA-registered immigration counsel',
        },
        bookRide: {
          title: 'Book AIMA Ride',
          subtitle: 'Verified community driver trips',
        },
        findRoom: {
          title: 'Find a Room',
          subtitle: 'Explore Lisbon, Porto & Braga',
        },
        comparePrices: {
          title: 'Compare Grocery Prices',
          subtitle: 'Continente, Lidl, Aldi & more',
        },
      },
      safetyTitle: 'Safety Reminder: Avoid Unofficial Middlemen',
      safetyBody:
        'AIMA appointments and NIF registrations cannot be bought through informal agents. Never pay cash or hand over original passports to unverified brokers. Always verify a lawyer’s Ordem dos Advogados number first.',
      safetyAction: 'Check Verified Lawyers',
      announcementsTitle: 'Urgent Community Announcements',
      announcementsSubtitle: 'Live bulletins from Saathi Portugal',
      announcementsEmpty:
        'No urgent bulletins posted right now. Check back soon for AIMA and municipal updates.',
      announcementsError: 'Unable to load announcements right now.',
      urgencyLabels: {
        urgent: 'Urgent',
        advisory: 'Advisory',
        update: 'Update',
      },
      adminPublishBtn: 'Post Bulletin',
      adminSeedBtn: 'Add Initial Bulletins',
      adminSeedDone: 'Initial bulletins published.',
      publishModalTitle: 'Publish Community Announcement',
      publishFields: {
        titleEn: 'Title (English)',
        titlePt: 'Title (Portuguese)',
        titleNe: 'Title (Nepali)',
        bodyEn: 'Message (English)',
        bodyPt: 'Message (Portuguese)',
        bodyNe: 'Message (Nepali)',
        city: 'Target City',
        urgency: 'Urgency Level',
      },
    },
    housing: {
      headerTitle: 'Housing & Jobs',
      headerSubtitle: 'Verified rooms, lease guidance, and local job opportunities.',
      stageLabel: 'Stage 3 Module',
      cityFilterLabel: 'Filter by Portuguese city',
      previewCardTitle: (city) => `${city} Community Preview`,
      previewCardBody:
        'Verified room listings with formal Finanças contracts (recibos de renda) and direct employer job posts are rolling out in Stage 3.',
      housingFocus: 'Rental Contract Check',
      jobsFocus: 'Regional Work Demand',
      cityNotes: {
        All: {
          housingTip: 'Always ask for a registered Finanças rental receipt (recibo de renda) for AIMA address proof.',
          jobsTip: 'Hospitality, logistics, agriculture, and construction openings across major districts.',
          avgRoomRange: '€320 – €650 / mo',
        },
        Lisbon: {
          housingTip: 'High demand in Arroios, Martim Moniz, and Sintra line; verify landlord NIF before deposits.',
          jobsTip: 'Strong demand in tourism, food delivery, retail, and multilingual customer support.',
          avgRoomRange: '€450 – €680 / mo',
        },
        Porto: {
          housingTip: 'Check metro-connected parishes like Campanhã, Paranhos, and Vila Nova de Gaia.',
          jobsTip: 'Steady hiring in hospitality, warehouse logistics, and light manufacturing.',
          avgRoomRange: '€360 – €540 / mo',
        },
        Braga: {
          housingTip: 'Family-friendly flats available near Gualtar and São Vicente with lower deposits.',
          jobsTip: 'Growing textile, tech support, and civil construction employment.',
          avgRoomRange: '€290 – €440 / mo',
        },
        Faro: {
          housingTip: 'Watch out for seasonal summer-only leases; confirm 12-month contracts in writing.',
          jobsTip: 'Algarve hotels, restaurants, and seasonal resort operations hire year-round.',
          avgRoomRange: '€350 – €550 / mo',
        },
        Setúbal: {
          housingTip: 'Popular ferry and Fertagus rail commuter hub with accessible T1/T2 rentals.',
          jobsTip: 'Port logistics, automotive assembly, and hospitality roles along the peninsula.',
          avgRoomRange: '€320 – €480 / mo',
        },
      },
      setPreferredCityCta: 'Set my city in Profile',
    },
    services: {
      headerTitle: 'Services & Legal',
      headerSubtitle:
        'Interactive AIMA document checklists, OA-verified immigration lawyers, and regional AIMA transport.',
      subTabs: {
        aimaChecklist: 'AIMA Checklist',
        lawyers: 'Verified Lawyers',
        transport: 'AIMA Rides',
        trades: 'Local Trades',
      },
      checklist: {
        routeLabel: 'Residency Application Path',
        routes: {
          first_permit: 'First Residence Permit (Work / D-Visa)',
          renewal: 'Residence Card Renewal',
          family_reunification: 'Family Reunification (Reagrupamento Familiar)',
          cplp: 'CPLP Residence Permit',
        },
        progressText: (done, total) => `${done} of ${total} documents ready`,
        savedSyncNote: 'Synced with your account in Firestore',
        guestSyncNote: 'Sign in & verify email on Profile to save checklist progress across devices',
        resetRouteBtn: 'Reset Checklist',
        expandHint: 'Tap explanation to expand',
        itemsByRoute: {
          first_permit: [
            ...CORE_CHECKLIST_EN,
            {
              id: 'ss_6months',
              title: 'Segurança Social Contribution Extract (Extrato de Remunerações)',
              explanation:
                'Download your latest contribution history from Segurança Social Direta showing active employer or independent worker payments.',
            },
            {
              id: 'tax_debt_free',
              title: 'Finanças & Segurança Social Non-Debt Declarations',
              explanation:
                'Request Certidão de Não Dívida online from both Portal das Finanças and Segurança Social Direta within 30 days of your appointment.',
            },
          ],
          renewal: [
            ...CORE_CHECKLIST_EN,
            {
              id: 'expiring_card',
              title: 'Current / Expiring Residence Card (Título de Residência)',
              explanation:
                'Bring your original plastic residence card plus front-and-back photocopies for card replacement.',
            },
            {
              id: 'tax_debt_free',
              title: 'Updated Finanças & Segurança Social Non-Debt Declarations',
              explanation:
                'Ensure both tax and social security accounts show zero overdue debts before your renewal desk visit.',
            },
          ],
          family_reunification: [
            ...CORE_CHECKLIST_EN,
            {
              id: 'family_ties_proof',
              title: 'Apostilled Marriage or Birth Certificate proving family relationship',
              explanation:
                'Must be issued recently, legalized with a Hague Apostille (or Portuguese Consulate), and officially translated into Portuguese.',
            },
            {
              id: 'sponsor_card',
              title: 'Sponsor’s Valid Portuguese Residence Card & Tax Household Proof',
              explanation:
                'Include copies of the sponsoring resident’s Título de Residência and recent IRS declaration confirming capacity to support dependents.',
            },
          ],
          cplp: [
            ...CORE_CHECKLIST_EN,
            {
              id: 'cplp_portal_cert',
              title: 'CPLP Residence Certificate & Digital Portal Receipt',
              explanation:
                'Print your issued Certificado de Autorização de Residência CPLP along with the AIMA digital portal fee payment receipt.',
            },
          ],
        },
      },
      lawyers: {
        directoryTitle: 'Verified Immigration Lawyer Directory',
        directorySubtitle:
          'Confirm every lawyer’s active Cédula Profissional directly on the Ordem dos Advogados portal before paying fees.',
        cityFilterAll: 'All Cities',
        cedulaLabel: 'OA Cédula',
        verifyOnOaBtn: 'Verify on OA Portal',
        oaModalTitle: 'How to Verify a Lawyer on Ordem dos Advogados',
        oaModalBody:
          'Every licensed lawyer in Portugal holds a unique Cédula Profissional issued by the Ordem dos Advogados (OA). Confirm active ("Ativo") status before booking:',
        oaModalSteps: [
          'Copy the Cédula Profissional number shown on the card (for example, 67185P).',
          'Open the official OA directory search at portal.oa.pt -> Pesquisar Advogados.',
          'Enter the Cédula number and confirm the lawyer’s name, city, and "Em exercício" (Active) status match.',
        ],
        oaPortalLinkLabel: 'Official Portal: portal.oa.pt',
        requestConsultationBtn: 'Request Consultation',
        modalTitle: (lawyerName) => `Consultation with ${lawyerName}`,
        modalSubtitle:
          'Your request is saved privately in Firestore so you can track confirmation.',
        nameLabel: 'Your Full Name',
        namePlaceholder: 'e.g. Suman Gurung',
        whatsappLabel: 'WhatsApp Number',
        whatsappPlaceholder: '+351 912 345 678',
        issueLabel: 'Visa / AIMA Issue Summary',
        issuePlaceholder:
          'Briefly describe your residency path, pending AIMA process, or document question',
        dateLabel: 'Preferred Date',
        submitBookingBtn: 'Send Consultation Request',
        bookingSuccessMsg: 'Consultation request saved to Firestore.',
        myBookingsTitle: 'Your Consultation Requests',
        bookingStatusPending: 'Pending Confirmation',
        syncSamplesBtn: 'Save Sample Directory to Firestore',
      },
      rides: {
        safetyBanner:
          'Official AIMA appointments are free and cannot be bought. Only book rides with verified community drivers.',
        boardTitle: 'AIMA Center Transport & Ride-Sharing',
        boardSubtitle:
          'Shared round-trip rides with community-vetted drivers for regional AIMA appointments.',
        previewDriverToggleLabel: 'Preview Driver Mode',
        postRideBtn: 'Post a Ride',
        driverBadgeVerified: 'Verified Driver',
        driverBadgePreview: 'Preview Driver',
        seatsLeft: (count) => `${count} ${count === 1 ? 'seat' : 'seats'} left`,
        fullBadge: 'Full',
        perSeatLabel: 'per seat',
        reserveSeatBtn: 'Reserve Seat',
        reservedBadge: 'Seat Reserved',
        syncSamplesBtn: 'Load Sample Rides in Firestore',
        modalTitle: 'Post an AIMA Center Trip',
        modalSubtitle:
          'Publish departure details, vehicle info, available seats, and shared fuel/toll cost.',
        departureLabel: 'Departure Point',
        departurePlaceholder: 'e.g. Lisbon (Martim Moniz)',
        destinationLabel: 'Destination AIMA Center',
        destinationPlaceholder: 'e.g. Setúbal AIMA',
        dateLabel: 'Trip Date',
        timeLabel: 'Departure Time',
        vehicleLabel: 'Vehicle Model',
        vehiclePlaceholder: 'e.g. Renault Megane Estate (Silver)',
        seatsLabel: 'Available Seats',
        costLabel: 'Cost per Seat (€)',
        publishRideBtn: 'Publish Ride',
        ridePostedMsg: 'Ride published to the community board.',
        seatReservedMsg: 'Seat reserved and confirmed in Firestore.',
        emptyRides: 'No upcoming rides published yet.',
      },
    },
    prices: {
      headerTitle: 'Supermarket Prices',
      headerSubtitle: 'Track weekly staple prices across major Portuguese chains.',
      stageLabel: 'Stage 5 Module',
      storesTitle: 'Supported Portuguese Supermarkets',
      selectStorePrompt: 'Tap a supermarket chain to preview sample staple prices:',
      basketTitle: (store) => `${store} — Sample Weekly Staples`,
      basketNote: 'Illustrative baseline for Stage 5 live community price crowdsourcing.',
      staples: {
        rice: 'Basmati / Agulha Rice',
        oliveOil: 'Olive Oil (Azeite)',
        milk: 'UHT Milk (Leite Meio-Gordo)',
        lentils: 'Dried Lentils (Lentilhas)',
        bread: 'Fresh Bakery Loaf (Pão)',
      },
      unitLabels: {
        kg1: '1 kg',
        ml750: '750 ml',
        l1: '1 L',
        g500: '500 g',
        unit: '1 unit',
      },
    },
    profile: {
      headerTitle: 'Member Profile',
      headerSubtitle: 'Manage your Portugal city, contact info, and provider verification.',
      authTitle: 'Sign in to Saathi Portugal',
      authSubtitle:
        'Save your city in Portugal, receive tailored notices, or apply for service provider verification.',
      continueWithGoogle: 'Continue with Google',
      orDivider: 'or with email',
      modeSignIn: 'Sign In',
      modeCreateAccount: 'Create Account',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Aarav Shrestha',
      signInBtn: 'Sign In',
      createAccountBtn: 'Create Account',
      signOutBtn: 'Sign Out',
      verifyEmailBannerTitle: 'Verify your email to save profile & apply',
      verifyEmailBannerBody:
        'We sent a confirmation link to your email address. Open that link, then tap Refresh Status below.',
      resendVerifyBtn: 'Resend Link',
      refreshStatusBtn: 'Refresh Status',
      verifyEmailSentMsg: 'Verification link sent. Please check your inbox.',
      verificationCardTitle: 'Account Verification Status',
      verificationHints: {
        unverified: 'Standard unverified member. Service providers can apply with NIF or registration ID.',
        pending: 'Your NIF / professional registration is under admin review.',
        verified: 'Your identity and provider credentials are verified by Saathi Portugal.',
        rejected: 'Your previous verification application was not approved. Update your NIF or registration details to re-apply.',
      },
      applyVerificationBtn: 'Apply for Verification',
      updateVerificationBtn: 'Update Verification Details',
      formTitle: 'Personal & Community Details',
      phoneLabel: 'Phone / WhatsApp Number',
      phonePlaceholder: '+351 912 345 678',
      cityLabel: 'Current City in Portugal',
      roleLabel: 'Account Role',
      saveProfileBtn: 'Save Profile',
      profileSavedMsg: 'Profile saved to Firestore.',
      validationNameRequired: 'Please enter your full name.',
      validationNifInvalid: 'Enter a valid NIF or registration number (4–40 letters/digits).',
      modalTitle: 'Service Provider Verification',
      modalSubtitle:
        'Submit your Portuguese NIF or professional registration number for admin review.',
      nifLabel: 'NIF or Professional Registration Number',
      nifPlaceholder: 'e.g. 245890123 or OA-54120L',
      providerRoleLabel: 'Provider Category',
      notesLabel: 'Credentials or Service Area (Optional)',
      notesPlaceholder: 'e.g. Ordem dos Advogados cédula, TVDE license, or city coverage',
      requestSubmittedMsg: 'Verification request submitted for admin review.',
      adminPanelTitle: 'Admin Verification Queue',
      adminPanelEmpty: 'No pending verification requests.',
      openAdminPanelBtn: 'Admin Panel',
      openAdminPanelHint: 'Moderate verifications, scam flags, prices & urgent alerts.',
      approveBtn: 'Approve',
      rejectBtn: 'Reject',
      priceContributorBadge: 'Community Price Contributor',
    },
  },
  pt: {
    brandName: 'Saathi Portugal',
    tabs: {
      home: 'Início',
      housing: 'Casas',
      services: 'Serviços',
      prices: 'Preços',
      profile: 'Perfil',
    },
    common: {
      close: 'Fechar',
      cancel: 'Cancelar',
      save: 'Guardar',
      saving: 'A guardar...',
      submit: 'Submeter',
      submitting: 'A submeter...',
      loading: 'A carregar...',
      stageBadge: (stage) => `Prévia Fase ${stage}`,
      comingNext: 'Módulo Futuro',
      allCities: 'Todas as Cidades',
      openSection: 'Abrir',
      goToProfile: 'Abrir Perfil',
      signInRequired: 'Inicie sessão no separador Perfil para guardar na sua conta.',
    },
    cities: {
      Lisbon: 'Lisboa',
      Porto: 'Porto',
      Braga: 'Braga',
      Faro: 'Faro',
      Setúbal: 'Setúbal',
      Coimbra: 'Coimbra',
      Other: 'Outra',
    },
    roles: {
      'Regular Member': 'Membro Regular',
      'Verified Lawyer': 'Advogado Verificado',
      'Verified Driver': 'Motorista Verificado',
      'Local Technician/Tradesperson': 'Técnico / Profissional Local',
      'Landlord/Employer': 'Senhorio / Empregador',
    },
    verificationStatuses: {
      unverified: 'Não Verificado',
      pending: 'Em Análise',
      verified: 'Verificado',
      rejected: 'Rejeitado',
    },
    home: {
      greetingNamed: (name) => `Olá, ${name}`,
      greetingGuest: 'Bem-vindo ao Saathi Portugal',
      heroSubtitle:
        'Apoio comunitário de confiança, preparação para a AIMA e contactos locais verificados em Portugal.',
      heroActionSignIn: 'Entrar ou Registar',
      heroActionProfile: 'Verificação e Cidade',
      quickActionsTitle: 'Acesso Rápido',
      quickActions: {
        aimaChecklist: {
          title: 'Lista AIMA',
          subtitle: 'Lista interativa de documentos',
        },
        findLawyers: {
          title: 'Advogados',
          subtitle: 'Inscritos na Ordem dos Advogados',
        },
        bookRide: {
          title: 'Boleia AIMA',
          subtitle: 'Viagens com motoristas verificados',
        },
        findRoom: {
          title: 'Procurar Quarto',
          subtitle: 'Lisboa, Porto, Braga e mais',
        },
        comparePrices: {
          title: 'Comparar Preços',
          subtitle: 'Continente, Lidl, Aldi e mais',
        },
      },
      safetyTitle: 'Alerta de Segurança: Evite Intermediários Informais',
      safetyBody:
        'Agendamentos na AIMA e registos de NIF não se compram através de agentes informais. Nunca pague em dinheiro nem entregue passaportes originais a desconhecidos. Confirme sempre o número da Ordem dos Advogados.',
      safetyAction: 'Ver Advogados Verificados',
      announcementsTitle: 'Avisos Urgentes da Comunidade',
      announcementsSubtitle: 'Comunicados em tempo real do Saathi Portugal',
      announcementsEmpty:
        'Sem avisos urgentes neste momento. Volte em breve para atualizações da AIMA e municípios.',
      announcementsError: 'Não foi possível carregar os avisos neste momento.',
      urgencyLabels: {
        urgent: 'Urgente',
        advisory: 'Aviso',
        update: 'Atualização',
      },
      adminPublishBtn: 'Publicar Aviso',
      adminSeedBtn: 'Carregar Avisos Iniciais',
      adminSeedDone: 'Avisos iniciais publicados.',
      publishModalTitle: 'Publicar Aviso Comunitário',
      publishFields: {
        titleEn: 'Título (Inglês)',
        titlePt: 'Título (Português)',
        titleNe: 'Título (Nepali)',
        bodyEn: 'Mensagem (Inglês)',
        bodyPt: 'Mensagem (Português)',
        bodyNe: 'Mensagem (Nepali)',
        city: 'Cidade Alvo',
        urgency: 'Nível de Urgência',
      },
    },
    housing: {
      headerTitle: 'Habitação e Emprego',
      headerSubtitle: 'Quartos verificados, apoio ao arrendamento e ofertas de trabalho.',
      stageLabel: 'Módulo Fase 3',
      cityFilterLabel: 'Filtrar por cidade em Portugal',
      previewCardTitle: (city) => `Prévia em ${city}`,
      previewCardBody:
        'Anúncios de quartos com contrato registado nas Finanças (recibos de renda) e vagas diretas de emprego chegam na Fase 3.',
      housingFocus: 'Verificação de Contrato',
      jobsFocus: 'Procura de Emprego Local',
      cityNotes: {
        All: {
          housingTip: 'Peça sempre recibo de renda eletrónico nas Finanças para comprovar morada na AIMA.',
          jobsTip: 'Oportunidades em hotelaria, logística, agricultura e construção civil em todo o país.',
          avgRoomRange: '€320 – €650 / mês',
        },
        Lisbon: {
          housingTip: 'Forte procura em Arroios, Martim Moniz e Linha de Sintra; confirme o NIF do senhorio.',
          jobsTip: 'Grande procura em turismo, entregas, retalho e apoio ao cliente multilingue.',
          avgRoomRange: '€450 – €680 / mês',
        },
        Porto: {
          housingTip: 'Considere zonas com metro como Campanhã, Paranhos e Vila Nova de Gaia.',
          jobsTip: 'Contratação constante em restauração, armazéns e indústria ligeira.',
          avgRoomRange: '€360 – €540 / mês',
        },
        Braga: {
          housingTip: 'Apartamentos familiares acessíveis junto a Gualtar e São Vicente.',
          jobsTip: 'Crescimento em têxtil, suporte técnico e construção.',
          avgRoomRange: '€290 – €440 / mês',
        },
        Faro: {
          housingTip: 'Atenção a contratos apenas de verão; exija contrato escrito de 12 meses.',
          jobsTip: 'Hotéis e restauração no Algarve contratam durante todo o ano.',
          avgRoomRange: '€350 – €550 / mês',
        },
        Setúbal: {
          housingTip: 'Boa ligação por comboio Fertagus e barco com rendas mais acessíveis.',
          jobsTip: 'Logística portuária, indústria automóvel e restauração na península.',
          avgRoomRange: '€320 – €480 / mês',
        },
      },
      setPreferredCityCta: 'Definir cidade no Perfil',
    },
    services: {
      headerTitle: 'Serviços e Apoio Legal',
      headerSubtitle:
        'Lista interativa de documentos AIMA, advogados inscritos na Ordem e transporte regional.',
      subTabs: {
        aimaChecklist: 'Lista AIMA',
        lawyers: 'Advogados',
        transport: 'Boleias AIMA',
        trades: 'Técnicos Locais',
      },
      checklist: {
        routeLabel: 'Tipo de Processo de Residência',
        routes: {
          first_permit: 'Primeira Autorização de Residência (Trabalho / Visto D)',
          renewal: 'Renovação de Cartão de Residência',
          family_reunification: 'Reagrupamento Familiar',
          cplp: 'Autorização de Residência CPLP',
        },
        progressText: (done, total) => `${done} de ${total} documentos prontos`,
        savedSyncNote: 'Guardado na sua conta no Firestore',
        guestSyncNote: 'Inicie sessão no Perfil para guardar o progresso entre dispositivos',
        resetRouteBtn: 'Reiniciar Lista',
        expandHint: 'Toque para ver explicação',
        itemsByRoute: {
          first_permit: [
            ...CORE_CHECKLIST_PT,
            {
              id: 'ss_6months',
              title: 'Extrato de Remunerações da Segurança Social',
              explanation:
                'Descarregue na Segurança Social Direta o histórico recente de descontos como trabalhador por conta de outrem ou independente.',
            },
            {
              id: 'tax_debt_free',
              title: 'Declarações de Não Dívida (Finanças e Segurança Social)',
              explanation:
                'Emita a Certidão de Não Dívida online no Portal das Finanças e na Segurança Social Direta com menos de 30 dias.',
            },
          ],
          renewal: [
            ...CORE_CHECKLIST_PT,
            {
              id: 'expiring_card',
              title: 'Título de Residência Atual / A Caducar',
              explanation:
                'Traga o cartão físico original e cópia da frente e verso para substituição.',
            },
            {
              id: 'tax_debt_free',
              title: 'Declarações Atualizadas de Situação Regularizada',
              explanation:
                'Garanta que não existem dívidas pendentes nas Finanças nem na Segurança Social antes do atendimento.',
            },
          ],
          family_reunification: [
            ...CORE_CHECKLIST_PT,
            {
              id: 'family_ties_proof',
              title: 'Certidão de Casamento ou Nascimento apostilada',
              explanation:
                'Documento recente, com Apostila de Haia (ou legalização consular) e tradução certificada para português.',
            },
            {
              id: 'sponsor_card',
              title: 'Título de Residência do Reagrupante e Prova de Rendimentos (IRS)',
              explanation:
                'Inclua cópias do cartão de residência do familiar em Portugal e nota de liquidação de IRS.',
            },
          ],
          cplp: [
            ...CORE_CHECKLIST_PT,
            {
              id: 'cplp_portal_cert',
              title: 'Certificado CPLP e Comprovativo do Portal AIMA',
              explanation:
                'Imprima o Certificado de Autorização de Residência CPLP emitido e o respetivo comprovativo de pagamento.',
            },
          ],
        },
      },
      lawyers: {
        directoryTitle: 'Diretório de Advogados Verificados',
        directorySubtitle:
          'Confirme sempre a Cédula Profissional ativa no portal da Ordem dos Advogados antes de efetuar pagamentos.',
        cityFilterAll: 'Todas as Cidades',
        cedulaLabel: 'Cédula OA',
        verifyOnOaBtn: 'Verificar no Portal OA',
        oaModalTitle: 'Como Verificar na Ordem dos Advogados',
        oaModalBody:
          'Todos os advogados em Portugal têm uma Cédula Profissional única emitida pela Ordem dos Advogados (OA). Confirme o estado "Ativo" antes de agendar:',
        oaModalSteps: [
          'Copie o número da Cédula Profissional indicado no cartão (ex: 67185P).',
          'Aceda ao diretório oficial em portal.oa.pt -> Pesquisar Advogados.',
          'Introduza a cédula e confirme se o nome, comarca e estado "Em exercício" coincidem.',
        ],
        oaPortalLinkLabel: 'Portal Oficial: portal.oa.pt',
        requestConsultationBtn: 'Pedir Consulta',
        modalTitle: (lawyerName) => `Consulta com ${lawyerName}`,
        modalSubtitle:
          'O seu pedido é guardado de forma privada no Firestore para acompanhamento.',
        nameLabel: 'Nome Completo',
        namePlaceholder: 'ex. Suman Gurung',
        whatsappLabel: 'Número de WhatsApp',
        whatsappPlaceholder: '+351 912 345 678',
        issueLabel: 'Resumo da Questão (Visto / AIMA)',
        issuePlaceholder:
          'Descreva brevemente o seu processo, tipo de autorização ou dúvida documental',
        dateLabel: 'Data Preferida',
        submitBookingBtn: 'Enviar Pedido de Consulta',
        bookingSuccessMsg: 'Pedido de consulta guardado no Firestore.',
        myBookingsTitle: 'Os Seus Pedidos de Consulta',
        bookingStatusPending: 'Aguarda Confirmação',
        syncSamplesBtn: 'Guardar Diretório Exemplo no Firestore',
      },
      rides: {
        safetyBanner:
          'Os agendamentos oficiais na AIMA são gratuitos e não podem ser comprados. Reserve viagens apenas com motoristas verificados da comunidade.',
        boardTitle: 'Transporte e Boleias para Centros AIMA',
        boardSubtitle:
          'Viagens partilhadas de ida e volta com motoristas verificados para atendimentos regionais.',
        previewDriverToggleLabel: 'Modo Motorista (Prévia)',
        postRideBtn: 'Publicar Viagem',
        driverBadgeVerified: 'Motorista Verificado',
        driverBadgePreview: 'Motorista (Prévia)',
        seatsLeft: (count) => `${count} ${count === 1 ? 'lugar disponível' : 'lugares disponíveis'}`,
        fullBadge: 'Lotado',
        perSeatLabel: 'por lugar',
        reserveSeatBtn: 'Reservar Lugar',
        reservedBadge: 'Lugar Reservado',
        syncSamplesBtn: 'Carregar Viagens Exemplo no Firestore',
        modalTitle: 'Publicar Viagem para Centro AIMA',
        modalSubtitle:
          'Indique local de partida, destino AIMA, viatura, lugares disponíveis e valor por lugar.',
        departureLabel: 'Ponto de Partida',
        departurePlaceholder: 'ex. Lisboa (Martim Moniz)',
        destinationLabel: 'Centro AIMA de Destino',
        destinationPlaceholder: 'ex. AIMA Setúbal',
        dateLabel: 'Data da Viagem',
        timeLabel: 'Hora de Partida',
        vehicleLabel: 'Modelo da Viatura',
        vehiclePlaceholder: 'ex. Renault Megane Carrinha (Prata)',
        seatsLabel: 'Lugares Disponíveis',
        costLabel: 'Custo por Lugar (€)',
        publishRideBtn: 'Publicar Viagem',
        ridePostedMsg: 'Viagem publicada no mural comunitário.',
        seatReservedMsg: 'Lugar reservado e confirmado no Firestore.',
        emptyRides: 'Ainda não existem viagens publicadas.',
      },
    },
    prices: {
      headerTitle: 'Preços de Supermercado',
      headerSubtitle: 'Compare preços semanais de produtos essenciais em Portugal.',
      stageLabel: 'Módulo Fase 5',
      storesTitle: 'Supermercados Portugueses Suportados',
      selectStorePrompt: 'Toque num supermercado para ver exemplos de preços:',
      basketTitle: (store) => `${store} — Cabaz Base Semanal`,
      basketNote: 'Valores ilustrativos da Fase 5 para comparação colaborativa.',
      staples: {
        rice: 'Arroz Basmati / Agulha',
        oliveOil: 'Azeite Virgem Extra',
        milk: 'Leite Meio-Gordo UHT',
        lentils: 'Lentilhas Secas',
        bread: 'Pão Fresco de Padaria',
      },
      unitLabels: {
        kg1: '1 kg',
        ml750: '750 ml',
        l1: '1 L',
        g500: '500 g',
        unit: '1 un.',
      },
    },
    profile: {
      headerTitle: 'Perfil de Membro',
      headerSubtitle: 'Gira a sua cidade em Portugal, contacto e pedido de verificação.',
      authTitle: 'Entrar no Saathi Portugal',
      authSubtitle:
        'Guarde a sua cidade em Portugal, receba avisos locais ou peça verificação profissional.',
      continueWithGoogle: 'Continuar com Google',
      orDivider: 'ou com e-mail',
      modeSignIn: 'Entrar',
      modeCreateAccount: 'Criar Conta',
      emailLabel: 'Endereço de E-mail',
      emailPlaceholder: 'nome@exemplo.pt',
      passwordLabel: 'Palavra-passe',
      passwordPlaceholder: 'Mínimo 6 caracteres',
      fullNameLabel: 'Nome Completo',
      fullNamePlaceholder: 'ex. Aarav Shrestha',
      signInBtn: 'Entrar',
      createAccountBtn: 'Criar Conta',
      signOutBtn: 'Terminar Sessão',
      verifyEmailBannerTitle: 'Confirme o seu e-mail para guardar e pedir verificação',
      verifyEmailBannerBody:
        'Enviámos uma ligação de confirmação para o seu e-mail. Abra a ligação e toque em Atualizar Estado.',
      resendVerifyBtn: 'Reenviar Ligação',
      refreshStatusBtn: 'Atualizar Estado',
      verifyEmailSentMsg: 'Ligação de verificação enviada. Verifique a sua caixa de entrada.',
      verificationCardTitle: 'Estado de Verificação',
      verificationHints: {
        unverified: 'Membro padrão não verificado. Prestadores podem submeter NIF ou registo profissional.',
        pending: 'O seu NIF ou registo profissional está em análise pela administração.',
        verified: 'A sua identidade e credenciais foram verificadas pelo Saathi Portugal.',
        rejected: 'O seu pedido anterior foi rejeitado. Atualize o NIF ou registo para voltar a submeter.',
      },
      applyVerificationBtn: 'Pedir Verificação',
      updateVerificationBtn: 'Atualizar Pedido',
      formTitle: 'Dados Pessoais e Comunidade',
      phoneLabel: 'Telefone / WhatsApp',
      phonePlaceholder: '+351 912 345 678',
      cityLabel: 'Cidade Atual em Portugal',
      roleLabel: 'Tipo de Conta',
      saveProfileBtn: 'Guardar Perfil',
      profileSavedMsg: 'Perfil guardado no Firestore.',
      validationNameRequired: 'Por favor, introduza o seu nome completo.',
      validationNifInvalid: 'Introduza um NIF ou número de registo válido (4–40 caracteres).',
      modalTitle: 'Verificação de Prestador de Serviços',
      modalSubtitle:
        'Submeta o seu NIF português ou número de registo profissional para revisão.',
      nifLabel: 'NIF ou Número de Registo Profissional',
      nifPlaceholder: 'ex. 245890123 ou OA-54120L',
      providerRoleLabel: 'Categoria Profissional',
      notesLabel: 'Notas ou Área de Serviço (Opcional)',
      notesPlaceholder: 'ex. Cédula da Ordem dos Advogados, licença TVDE ou zona de atuação',
      requestSubmittedMsg: 'Pedido de verificação enviado para análise.',
      adminPanelTitle: 'Fila de Verificação (Admin)',
      adminPanelEmpty: 'Sem pedidos pendentes neste momento.',
      openAdminPanelBtn: 'Painel Admin',
      openAdminPanelHint: 'Moderar verificações, denúncias, preços e alertas urgentes.',
      approveBtn: 'Aprovar',
      rejectBtn: 'Rejeitar',
      priceContributorBadge: 'Contribuidor de Preços',
    },
  },
  ne: {
    brandName: 'साथी पोर्चुगल',
    tabs: {
      home: 'गृह',
      housing: 'आवास',
      services: 'सेवा',
      prices: 'मूल्य',
      profile: 'प्रोफाइल',
    },
    common: {
      close: 'बन्द गर्नुहोस्',
      cancel: 'रद्द गर्नुहोस्',
      save: 'सुरक्षित गर्नुहोस्',
      saving: 'सुरक्षित हुँदै...',
      submit: 'पेश गर्नुहोस्',
      submitting: 'पेश हुँदै...',
      loading: 'लोड हुँदै...',
      stageBadge: (stage) => `चरण ${stage} पूर्वावलोकन`,
      comingNext: 'आगामी सेवा',
      allCities: 'सबै शहरहरू',
      openSection: 'खोल्नुहोस्',
      goToProfile: 'प्रोफाइल खोल्नुहोस्',
      signInRequired: 'आफ्नो खातामा सुरक्षित गर्न कृपया प्रोफाइलमा लग-इन गर्नुहोस्।',
    },
    cities: {
      Lisbon: 'लिस्बन',
      Porto: 'पोर्टो',
      Braga: 'ब्रागा',
      Faro: 'फारो',
      Setúbal: 'सेतुबल',
      Coimbra: 'कोइम्ब्रा',
      Other: 'अन्य',
    },
    roles: {
      'Regular Member': 'सामान्य सदस्य',
      'Verified Lawyer': 'प्रमाणित वकिल',
      'Verified Driver': 'प्रमाणित चालक',
      'Local Technician/Tradesperson': 'स्थानीय प्राविधिक / मिस्त्री',
      'Landlord/Employer': 'घरधनी / रोजगारदाता',
    },
    verificationStatuses: {
      unverified: 'अप्रमाणित',
      pending: 'समीक्षामा',
      verified: 'प्रमाणित',
      rejected: 'अस्वीकृत',
    },
    home: {
      greetingNamed: (name) => `नमस्ते, ${name}`,
      greetingGuest: 'साथी पोर्चुगलमा स्वागत छ',
      heroSubtitle:
        'पोर्चुगलमा बसोबास गर्ने समुदायका लागि भरपर्दो सहयोग, AIMA तयारी र प्रमाणित स्थानीय सम्पर्कहरू।',
      heroActionSignIn: 'लग-इन वा दर्ता गर्नुहोस्',
      heroActionProfile: 'मेरो प्रमाणीकरण र शहर',
      quickActionsTitle: 'छिटो पहुँच',
      quickActions: {
        aimaChecklist: {
          title: 'AIMA कागजात सूची',
          subtitle: 'अन्तरक्रियात्मक कागजात ट्र्याकर',
        },
        findLawyers: {
          title: 'वकिल खोज्नुहोस्',
          subtitle: 'OA मा दर्ता अध्यागमन वकिल',
        },
        bookRide: {
          title: 'AIMA सवारी बुक',
          subtitle: 'प्रमाणित सामुदायिक चालक यात्रा',
        },
        findRoom: {
          title: 'कोठा खोज्नुहोस्',
          subtitle: 'लिस्बन, पोर्टो, ब्रागा र अन्य',
        },
        comparePrices: {
          title: 'किराना मूल्य तुलना',
          subtitle: 'Continente, Lidl, Aldi आदि',
        },
      },
      safetyTitle: 'सुरक्षा चेतावनी: अनौपचारिक बिचौलियाबाट सावधान रहनुहोस्',
      safetyBody:
        'AIMA अपोइन्टमेन्ट र NIF दर्ता अनौपचारिक एजेन्टमार्फत किन्न सकिँदैन। अपरिचित दलाललाई नगद पैसा वा सक्कल राहदानी कहिल्यै नदिनुहोस्। वकिलको दर्ता नम्बर सधैं जाँच गर्नुहोस्।',
      safetyAction: 'प्रमाणित वकिल हेर्नुहोस्',
      announcementsTitle: 'अत्यावश्यक सामुदायिक सूचनाहरू',
      announcementsSubtitle: 'साथी पोर्चुगलबाट प्रत्यक्ष अपडेट',
      announcementsEmpty:
        'अहिले कुनै अत्यावश्यक सूचना छैन। AIMA र स्थानीय अपडेटका लागि पछि फेरि जाँच गर्नुहोस्।',
      announcementsError: 'अहिले सूचनाहरू लोड गर्न सकिएन।',
      urgencyLabels: {
        urgent: 'अत्यावश्यक',
        advisory: 'सावधानी',
        update: 'अपडेट',
      },
      adminPublishBtn: 'सूचना प्रकाशन',
      adminSeedBtn: 'प्रारम्भिक सूचना थप्नुहोस्',
      adminSeedDone: 'प्रारम्भिक सूचनाहरू प्रकाशित भए।',
      publishModalTitle: 'सामुदायिक सूचना प्रकाशित गर्नुहोस्',
      publishFields: {
        titleEn: 'शीर्षक (अंग्रेजी)',
        titlePt: 'शीर्षक (पोर्चुगिज)',
        titleNe: 'शीर्षक (नेपाली)',
        bodyEn: 'सन्देश (अंग्रेजी)',
        bodyPt: 'सन्देश (पोर्चुगिज)',
        bodyNe: 'सन्देश (नेपाली)',
        city: 'लक्षित शहर',
        urgency: 'प्राथमिकता स्तर',
      },
    },
    housing: {
      headerTitle: 'आवास र रोजगारी',
      headerSubtitle: 'प्रमाणित कोठा, भाडा सम्झौता जानकारी र स्थानीय रोजगारी अवसर।',
      stageLabel: 'चरण ३ मोड्युल',
      cityFilterLabel: 'पोर्चुगलको शहर अनुसार छान्नुहोस्',
      previewCardTitle: (city) => `${city} समुदाय पूर्वावलोकन`,
      previewCardBody:
        'Finanças मा दर्ता भएको आधिकारिक भाडा सम्झौता (recibo de renda) सहितका कोठा र प्रत्यक्ष रोजगारी चरण ३ मा खुल्नेछ।',
      housingFocus: 'भाडा सम्झौता जाँच',
      jobsFocus: 'क्षेत्रीय कामको माग',
      cityNotes: {
        All: {
          housingTip: 'AIMA ठेगाना प्रमाणका लागि सधैं Finanças को आधिकारिक भाडा रसिद (recibo de renda) माग्नुहोस्।',
          jobsTip: 'होटल, लजिस्टिक्स, कृषि र निर्माण क्षेत्रमा देशभर कामका अवसर।',
          avgRoomRange: '€320 – €650 / महिना',
        },
        Lisbon: {
          housingTip: 'Arroios, Martim Moniz र सिन्त्रा लाइनमा उच्च माग; बैना दिनुअघि घरधनीको NIF जाँच गर्नुहोस्।',
          jobsTip: 'पर्यटन, डेलिभरी, खुद्रा पसल र बहुभाषिक सेवामा धेरै माग।',
          avgRoomRange: '€450 – €680 / महिना',
        },
        Porto: {
          housingTip: 'Campanhã, Paranhos र Gaia जस्ता मेट्रो नजिकका क्षेत्र उपयुक्त छन्।',
          jobsTip: 'रेस्टुरेन्ट, गोदाम र साना उद्योगमा नियमित रोजगारी।',
          avgRoomRange: '€360 – €540 / महिना',
        },
        Braga: {
          housingTip: 'Gualtar र São Vicente क्षेत्रमा परिवारका लागि सहज फ्ल्याट उपलब्ध छन्।',
          jobsTip: 'कपडा उद्योग, प्रविधि सहयोग र निर्माण क्षेत्रमा अवसर।',
          avgRoomRange: '€290 – €440 / महिना',
        },
        Faro: {
          housingTip: 'गर्मीयामका छोटो सम्झौताबाट बच्नुहोस्; १२ महिनाको लिखित सम्झौता पक्का गर्नुहोस्।',
          jobsTip: 'अल्गार्भका होटल र रिसोर्टहरूमा वर्षभरि कामको अवसर।',
          avgRoomRange: '€350 – €550 / महिना',
        },
        Setúbal: {
          housingTip: 'Fertagus रेल र फेरी सुविधा भएको किफायती क्षेत्र।',
          jobsTip: 'बन्दरगाह लजिस्टिक्स, कारखाना र होटल क्षेत्रमा काम।',
          avgRoomRange: '€320 – €480 / महिना',
        },
      },
      setPreferredCityCta: 'प्रोफाइलमा शहर सेट गर्नुहोस्',
    },
    services: {
      headerTitle: 'सेवा र कानुनी सहयोग',
      headerSubtitle:
        'AIMA कागजात ट्र्याकर, प्रमाणित अध्यागमन वकिल निर्देशिका र क्षेत्रीय यात्रा सुविधा।',
      subTabs: {
        aimaChecklist: 'AIMA सूची',
        lawyers: 'प्रमाणित वकिल',
        transport: 'AIMA सवारी',
        trades: 'स्थानीय प्राविधिक',
      },
      checklist: {
        routeLabel: 'आवास अनुमति (Residency) मार्ग छान्नुहोस्',
        routes: {
          first_permit: 'पहिलो आवास अनुमति (काम / D-Visa)',
          renewal: 'आवास कार्ड नवीकरण (Renewal)',
          family_reunification: 'परिवार पुनर्मिलन (Reagrupamento Familiar)',
          cplp: 'CPLP आवास अनुमति',
        },
        progressText: (done, total) => `${total} मध्ये ${done} कागजात तयार`,
        savedSyncNote: 'तपाईंको खातामा Firestore मा सुरक्षित गरिएको',
        guestSyncNote: 'प्रगति सुरक्षित गर्न प्रोफाइलमा लग-इन र इमेल प्रमाणित गर्नुहोस्',
        resetRouteBtn: 'सूची रिसेट गर्नुहोस्',
        expandHint: 'विस्तृत जानकारी हेर्न थिच्नुहोस्',
        itemsByRoute: {
          first_permit: [
            ...CORE_CHECKLIST_NE,
            {
              id: 'ss_6months',
              title: 'Segurança Social योगदान विवरण (Extrato de Remunerações)',
              explanation:
                'Segurança Social Direta बाट रोजगारदाता वा स्वतन्त्र कामदारको पछिल्लो योगदान इतिहास डाउनलोड गरी प्रिन्ट गर्नुहोस्।',
            },
            {
              id: 'tax_debt_free',
              title: 'Finanças र Segurança Social कर बाँकी नरहेको प्रमाणपत्र',
              explanation:
                'अपोइन्टमेन्टको ३० दिनभित्र दुवै पोर्टलबाट Certidão de Não Dívida निकाल्नुहोस्।',
            },
          ],
          renewal: [
            ...CORE_CHECKLIST_NE,
            {
              id: 'expiring_card',
              title: 'हालको / म्याद सकिँदै गरेको आवास कार्ड (Título de Residência)',
              explanation:
                'कार्ड नवीकरणका लागि सक्कल प्लास्टिक कार्ड र अगाडि-पछाडिको प्रतिलिपि लैजानुहोस्।',
            },
            {
              id: 'tax_debt_free',
              title: 'अद्यावधिक Finanças र सामाजिक सुरक्षा कर चुक्ता प्रमाण',
              explanation:
                'नवीकरण अघिसम्म कुनै कर वा सामाजिक सुरक्षा बक्यौता नरहेको निश्चित गर्नुहोस्।',
            },
          ],
          family_reunification: [
            ...CORE_CHECKLIST_NE,
            {
              id: 'family_ties_proof',
              title: 'नाता प्रमाणित गर्ने Apostille विवाह वा जन्म दर्ता प्रमाणपत्र',
              explanation:
                'हालै जारी गरिएको, Hague Apostille र आधिकारिक पोर्चुगिज अनुवाद सहितको प्रमाणपत्र चाहिन्छ।',
            },
            {
              id: 'sponsor_card',
              title: 'प्रायोजकको पोर्चुगिज आवास कार्ड र IRS कर विवरण',
              explanation:
                'पोर्चुगलमा रहेका परिवार सदस्यको कार्ड प्रतिलिपि र आर्थिक क्षमता देखाउने IRS प्रमाण संलग्न गर्नुहोस्।',
            },
          ],
          cplp: [
            ...CORE_CHECKLIST_NE,
            {
              id: 'cplp_portal_cert',
              title: 'CPLP आवास प्रमाणपत्र र डिजिटल पोर्टल रसिद',
              explanation:
                'AIMA पोर्टलबाट जारी गरिएको CPLP प्रमाणपत्र र शुल्क भुक्तानी रसिद प्रिन्ट गर्नुहोस्।',
            },
          ],
        },
      },
      lawyers: {
        directoryTitle: 'प्रमाणित अध्यागमन वकिल निर्देशिका',
        directorySubtitle:
          'शुल्क तिर्नुअघि प्रत्येक वकिलको सक्रिय Cédula Profissional नम्बर Ordem dos Advogados पोर्टलमा जाँच गर्नुहोस्।',
        cityFilterAll: 'सबै शहरहरू',
        cedulaLabel: 'OA दर्ता नं.',
        verifyOnOaBtn: 'OA पोर्टलमा जाँच',
        oaModalTitle: 'Ordem dos Advogados मा वकिल कसरी जाँच गर्ने',
        oaModalBody:
          'पोर्चुगलमा प्रत्येक इजाजतपत्र प्राप्त वकिलको छुट्टै OA Cédula Profissional नम्बर हुन्छ। परामर्श अघि सक्रिय अवस्था ("Ativo") जाँच गर्नुहोस्:',
        oaModalSteps: [
          'कार्डमा देखाइएको Cédula नम्बर कपी गर्नुहोस् (जस्तै: 67185P)।',
          'आधिकारिक वेबसाइट portal.oa.pt -> Pesquisar Advogados खोल्नुहोस्।',
          'नम्बर राखी वकिलको नाम, शहर र "Em exercício" (सक्रिय) अवस्था मिल्छ कि जाँच गर्नुहोस्।',
        ],
        oaPortalLinkLabel: 'आधिकारिक पोर्टल: portal.oa.pt',
        requestConsultationBtn: 'परामर्श अनुरोध गर्नुहोस्',
        modalTitle: (lawyerName) => `${lawyerName} सँग परामर्श`,
        modalSubtitle:
          'तपाईंको अनुरोध सुरक्षित रूपमा Firestore मा बचत गरिन्छ।',
        nameLabel: 'तपाईंको पूरा नाम',
        namePlaceholder: 'उदा. सुमन गुरुङ',
        whatsappLabel: 'WhatsApp नम्बर',
        whatsappPlaceholder: '+351 912 345 678',
        issueLabel: 'भिसा / AIMA विषयको संक्षिप्त विवरण',
        issuePlaceholder:
          'आफ्नो आवास प्रक्रिया, बाँकी रहेको AIMA निवेदन वा कागजात समस्या छोटकरीमा लेख्नुहोस्',
        dateLabel: 'पसन्दीदा मिति',
        submitBookingBtn: 'परामर्श अनुरोध पठाउनुहोस्',
        bookingSuccessMsg: 'परामर्श अनुरोध Firestore मा सुरक्षित भयो।',
        myBookingsTitle: 'तपाईंका परामर्श अनुरोधहरू',
        bookingStatusPending: 'पुष्टिको पर्खाइमा',
        syncSamplesBtn: 'नमूना निर्देशिका Firestore मा सुरक्षित गर्नुहोस्',
      },
      rides: {
        safetyBanner:
          'आधिकारिक AIMA अपोइन्टमेन्टहरू निःशुल्क हुन्छन् र किन्न मिल्दैन। केवल प्रमाणित सामुदायिक चालकहरूसँग मात्र यात्रा बुक गर्नुहोस्।',
        boardTitle: 'AIMA केन्द्र यातायात र सवारी साझेदारी',
        boardSubtitle:
          'टाढाका AIMA कार्यालयहरूमा जान प्रमाणित सामुदायिक चालकहरूसँग साझा यात्रा।',
        previewDriverToggleLabel: 'चालक पूर्वावलोकन मोड',
        postRideBtn: 'यात्रा पोस्ट गर्नुहोस्',
        driverBadgeVerified: 'प्रमाणित चालक',
        driverBadgePreview: 'चालक (पूर्वावलोकन)',
        seatsLeft: (count) => `${count} सिट बाँकी`,
        fullBadge: 'पूरा भरिएको',
        perSeatLabel: 'प्रति सिट',
        reserveSeatBtn: 'सिट सुरक्षित गर्नुहोस्',
        reservedBadge: 'सिट सुरक्षित भयो',
        syncSamplesBtn: 'नमूना यात्राहरू Firestore मा लोड गर्नुहोस्',
        modalTitle: 'AIMA केन्द्र यात्रा प्रकाशित गर्नुहोस्',
        modalSubtitle:
          'प्रस्थान स्थान, गन्तव्य AIMA केन्द्र, गाडी विवरण, सिट संख्या र प्रति सिट खर्च लेख्नुहोस्।',
        departureLabel: 'प्रस्थान स्थान',
        departurePlaceholder: 'उदा. लिस्बन (Martim Moniz)',
        destinationLabel: 'गन्तव्य AIMA केन्द्र',
        destinationPlaceholder: 'उदा. Setúbal AIMA',
        dateLabel: 'यात्रा मिति',
        timeLabel: 'प्रस्थान समय',
        vehicleLabel: 'गाडीको मोडल',
        vehiclePlaceholder: 'उदा. Renault Megane Estate (Silver)',
        seatsLabel: 'उपलब्ध सिट संख्या',
        costLabel: 'प्रति सिट खर्च (€)',
        publishRideBtn: 'यात्रा प्रकाशित गर्नुहोस्',
        ridePostedMsg: 'यात्रा सामुदायिक बोर्डमा प्रकाशित भयो।',
        seatReservedMsg: 'सिट सुरक्षित भयो र Firestore मा दर्ता गरियो।',
        emptyRides: 'अहिले कुनै आगामी यात्रा प्रकाशित छैन।',
      },
    },
    prices: {
      headerTitle: 'सुपरमार्केट मूल्य',
      headerSubtitle: 'पोर्चुगलका प्रमुख स्टोरहरूको साप्ताहिक किराना मूल्य तुलना।',
      stageLabel: 'चरण ५ मोड्युल',
      storesTitle: 'समर्थित पोर्चुगिज सुपरमार्केटहरू',
      selectStorePrompt: 'नमूना किराना मूल्य हेर्न स्टोर छान्नुहोस्:',
      basketTitle: (store) => `${store} — साप्ताहिक आधारभूत सामग्री`,
      basketNote: 'चरण ५ समुदाय मूल्य तुलनाका लागि नमूना सूची।',
      staples: {
        rice: 'बासमती / अगुल्हा चामल',
        oliveOil: 'ओलिभ आयल (Azeite)',
        milk: 'दूध (Leite Meio-Gordo)',
        lentils: 'दाल / मसुरो (Lentilhas)',
        bread: 'ताजा पाउरोटी (Pão)',
      },
      unitLabels: {
        kg1: '१ केजी',
        ml750: '७५० मि.लि.',
        l1: '१ लि.',
        g500: '५०० ग्राम',
        unit: '१ थान',
      },
    },
    profile: {
      headerTitle: 'सदस्य प्रोफाइल',
      headerSubtitle: 'पोर्चुगलको शहर, सम्पर्क विवरण र सेवा प्रमाणीकरण व्यवस्थापन गर्नुहोस्।',
      authTitle: 'साथी पोर्चुगलमा लग-इन गर्नुहोस्',
      authSubtitle:
        'आफ्नो शहर सुरक्षित गर्नुहोस्, स्थानीय सूचना पाउनुहोस् वा सेवा प्रदायक प्रमाणीकरणका लागि आवेदन दिनुहोस्।',
      continueWithGoogle: 'Google बाट जारी राख्नुहोस्',
      orDivider: 'वा इमेलबाट',
      modeSignIn: 'लग-इन',
      modeCreateAccount: 'खाता खोल्नुहोस्',
      emailLabel: 'इमेल ठेगाना',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'कम्तिमा ६ अक्षर',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'उदा. आरव श्रेष्ठ',
      signInBtn: 'लग-इन गर्नुहोस्',
      createAccountBtn: 'खाता खोल्नुहोस्',
      signOutBtn: 'लग-आउट',
      verifyEmailBannerTitle: 'प्रोफाइल सुरक्षित गर्न इमेल प्रमाणित गर्नुहोस्',
      verifyEmailBannerBody:
        'तपाईंको इमेलमा प्रमाणीकरण लिङ्क पठाइएको छ। लिङ्क खोलेपछि तलको स्थिति ताजा गर्नुहोस्।',
      resendVerifyBtn: 'लिङ्क फेरि पठाउनुहोस्',
      refreshStatusBtn: 'स्थिति ताजा गर्नुहोस्',
      verifyEmailSentMsg: 'प्रमाणीकरण लिङ्क पठाइयो। कृपया इमेल जाँच गर्नुहोस्।',
      verificationCardTitle: 'खाता प्रमाणीकरण स्थिति',
      verificationHints: {
        unverified: 'सामान्य अप्रमाणित सदस्य। सेवा प्रदायकले NIF वा दर्ता नम्बर बुझाएर आवेदन दिन सक्नुहुन्छ।',
        pending: 'तपाईंको NIF / पेशागत दर्ता नम्बर व्यवस्थापकको समीक्षामा छ।',
        verified: 'तपाईंको पहिचान र पेशागत विवरण साथी पोर्चुगलद्वारा प्रमाणित भइसकेको छ।',
        rejected: 'तपाईंको अघिल्लो आवेदन स्वीकृत भएन। NIF वा दर्ता विवरण सच्याएर पुनः आवेदन दिन सक्नुहुन्छ।',
      },
      applyVerificationBtn: 'प्रमाणीकरणका लागि आवेदन दिनुहोस्',
      updateVerificationBtn: 'विवरण अद्यावधिक गर्नुहोस्',
      formTitle: 'व्यक्तिगत र सामुदायिक विवरण',
      phoneLabel: 'फोन / WhatsApp नम्बर',
      phonePlaceholder: '+351 912 345 678',
      cityLabel: 'पोर्चुगलको हालको शहर',
      roleLabel: 'खाताको भूमिका',
      saveProfileBtn: 'प्रोफाइल सुरक्षित गर्नुहोस्',
      profileSavedMsg: 'प्रोफाइल Firestore मा सुरक्षित भयो।',
      validationNameRequired: 'कृपया आफ्नो पूरा नाम लेख्नुहोस्।',
      validationNifInvalid: 'मान्य NIF वा दर्ता नम्बर लेख्नुहोस् (४–४० अक्षर/अंक)।',
      modalTitle: 'सेवा प्रदायक प्रमाणीकरण',
      modalSubtitle:
        'व्यवस्थापक समीक्षाका लागि आफ्नो पोर्चुगिज NIF वा पेशागत दर्ता नम्बर पेश गर्नुहोस्।',
      nifLabel: 'NIF वा पेशागत दर्ता नम्बर',
      nifPlaceholder: 'उदा. 245890123 वा OA-54120L',
      providerRoleLabel: 'सेवा श्रेणी',
      notesLabel: 'थप विवरण वा कार्यक्षेत्र (ऐच्छिक)',
      notesPlaceholder: 'उदा. वकिल दर्ता नम्बर, TVDE लाइसेन्स वा सेवा क्षेत्र',
      requestSubmittedMsg: 'प्रमाणीकरण अनुरोध समीक्षाका लागि पठाइयो।',
      adminPanelTitle: 'प्रमाणीकरण समीक्षा सूची (Admin)',
      adminPanelEmpty: 'समीक्षाका लागि कुनै अनुरोध बाँकी छैन।',
      openAdminPanelBtn: 'प्रशासक प्यानल',
      openAdminPanelHint: 'प्रमाणीकरण, ठगी उजुरी, मूल्य र अत्यावश्यक सूचना व्यवस्थापन।',
      approveBtn: 'स्वीकृत गर्नुहोस्',
      rejectBtn: 'अस्वीकृत गर्नुहोस्',
      priceContributorBadge: 'सामुदायिक मूल्य योगदानकर्ता',
    },
  },
};
