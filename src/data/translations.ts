export type Language = 'urdu' | 'hindi' | 'english';

export interface TranslationContent {
  announcement: string;
  brandName: string;
  nav: {
    accounts: string;
    videos: string;
    payouts: string;
    curriculum: string;
    reviews: string;
    enroll: string;
  };
  headerCta: string;
  hero: {
    kicker: string;
    headlinePrefix: string;
    headlineHighlight: string;
    headlineSuffix: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    regionJumpLabel: string;
    jumpPakistan: string;
    jumpInternational: string;
    proofBar: Array<{ value: string; label: string }>;
    heroVideoTitle: string;
    heroVideoMeta: string;
    tapSound: string;
    muteSound: string;
  };
  accounts: {
    kicker: string;
    title: string;
    subtitle: string;
    visitPage: string;
    followersLabel: string;
    viewsLabel: string;
  };
  videos: {
    kicker: string;
    title: string;
    subtitle: string;
    unmute: string;
    mute: string;
    viewsTag: string;
    sourceHint: string;
  };
  payouts: {
    kicker: string;
    title: string;
    subtitle: string;
    zoomHint: string;
    closePreview: string;
    uploadCustomLabel: string;
    resetImageLabel: string;
  };
  curriculum: {
    kicker: string;
    title: string;
    subtitle: string;
    moduleLabel: string;
    modules: Array<{
      number: string;
      title: string;
      summary: string;
      tools: string;
    }>;
  };
  reviews: {
    kicker: string;
    title: string;
    subtitle: string;
    visitAccount: string;
  };
  checkout: {
    kicker: string;
    title: string;
    subtitle: string;
    filterAll: string;
    filterPakistan: string;
    filterInternational: string;
    pakistan: {
      badge: string;
      title: string;
      subtitle: string;
      priceLabel: string;
      priceValue: string;
      priceNote: string;
      paymentMethods: string;
      features: string[];
      nameLabel: string;
      namePlaceholder: string;
      handleLabel: string;
      handlePlaceholder: string;
      deviceLabel: string;
      deviceOptions: string[];
      ctaButton: string;
      copyButton: string;
      copiedLabel: string;
    };
    international: {
      badge: string;
      title: string;
      subtitle: string;
      priceLabel: string;
      priceValue: string;
      priceNote: string;
      paymentMethods: string;
      features: string[];
      nameLabel: string;
      namePlaceholder: string;
      countryLabel: string;
      countryPlaceholder: string;
      handleLabel: string;
      handlePlaceholder: string;
      deviceLabel: string;
      deviceOptions: string[];
      ctaButton: string;
      copyButton: string;
      copiedLabel: string;
    };
  };
  footer: {
    officialTitle: string;
    disclaimer: string;
    copyright: string;
  };
  support: {
    title: string;
    description: string;
    number: string;
  };
  leadModal: {
    kicker: string;
    title: string;
    subtitle: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    countryLabel: string;
    countryPlaceholder: string;
    otherCountryOption: string;
    customCountryPlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    whatsappLabel: string;
    whatsappPlaceholder: string;
    dialCodeHint: string;
    ctaButton: string;
    errors: {
      fullNameRequired: string;
      countryRequired: string;
      cityRequired: string;
      whatsappRequired: string;
      whatsappInvalid: string;
    };
  };
  stickyBar: {
    pakistanCta: string;
    internationalCta: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationContent> = {
  urdu: {
    announcement: 'Batch Open · Pakistan & International Students Ke Liye Separate Enrollment',
    brandName: 'AI Viral Studio',
    nav: {
      accounts: 'Accounts',
      videos: 'Videos',
      payouts: 'Payouts',
      curriculum: 'Course',
      reviews: 'Reviews',
      enroll: 'Enroll',
    },
    headerCta: 'Buy Now',
    hero: {
      kicker: 'Official Creator Network · 4 Pages · Crores of Organic Views',
      headlinePrefix: 'Humari Tarah ',
      headlineHighlight: 'Viral AI Videos',
      headlineSuffix: ' Banao Aur Har Mahine Kamao',
      subheadline:
        'Comments aur DMs mein sab poochte hain ke @motupatlucrazeofficial aur @motupatluvibesofficial ki 3D AI videos kaise banti hain. Is complete practical course mein aap prompt se lekar viral editing aur TikTok monetization tak sab kuch seekhenge — mobile ya PC dono par.',
      primaryCta: 'Apna Region Chunein & Buy Karein',
      secondaryCta: 'Live Viral Videos Dekhein',
      regionJumpLabel: 'Direct Apne Mulk Ka Section Dekhein:',
      jumpPakistan: '🇵🇰 Pakistan Only',
      jumpInternational: '🌍 International (Other Countries)',
      proofBar: [
        { value: '120M+', label: 'Total Network Views' },
        { value: '4 Pages', label: 'Verified Viral Accounts' },
        { value: 'PKR & USD', label: 'Monthly Creator Payouts' },
        { value: 'Mobile + PC', label: '100% Practical Workflow' },
      ],
      heroVideoTitle: 'Viral Bazaar Chase AI Episode',
      heroVideoMeta: '14.8M Views · @motupatlucrazeofficial',
      tapSound: 'Tap for Sound',
      muteSound: 'Mute Audio',
    },
    accounts: {
      kicker: 'Network Proof · Real Active Pages',
      title: 'Humare Official Viral Accounts',
      subtitle:
        'Koi fake claims nahi — ye humare chalte hue official TikTok aur Facebook pages hain jahan har roz lakho aur croro views aate hain.',
      visitPage: 'Account Dekhein',
      followersLabel: 'Followers',
      viewsLabel: 'Total Views',
    },
    videos: {
      kicker: 'Chalti Hui Videos · Live Examples',
      title: 'Aisi AI Videos Banana Seekhein',
      subtitle:
        'Neeche chalne wali har video humare exact AI prompt, consistent character aur viral SFX workflow se banayi gayi hai. Sound on karke quality check karein.',
      unmute: 'Sound On',
      mute: 'Mute',
      viewsTag: 'Organic Views',
      sourceHint: 'Real-time Looping Preview',
    },
    payouts: {
      kicker: 'Monthly Monetization Proof',
      title: 'Hamare Students Ki Payments ka Proof',
      subtitle:
        'Month 1 ki shuruwat se lekar latest monthly creator rewards payout tak — consistency aur sahi niche ke sath har mahine growth dekhein.',
      zoomHint: 'Tap karke full screenshot zoom karein',
      closePreview: 'Close Karein',
      uploadCustomLabel: 'Custom Screenshot Test Karein',
      resetImageLabel: 'Original Wapas Lagayein',
    },
    curriculum: {
      kicker: 'Step-by-Step Practical Training',
      title: 'Course Mein Kya Kya Seekhne Ko Milega',
      subtitle:
        'Zero se pro level tak 6 focused modules — Urdu aur Hindi mein aasaan explanation taake beginner bhi pehle week mein apni pehli viral video upload kar sake.',
      moduleLabel: 'Module',
      modules: [
        {
          number: '01',
          title: 'AI Video Tools & Mobile/PC Setup',
          summary:
            'Best free aur paid AI video generators, smartphone aur laptop setup, aur bina high-end PC ke fast rendering workflow.',
          tools: 'Mobile App + Cloud AI Tools',
        },
        {
          number: '02',
          title: 'Character Consistency Prompts (Secret Formula)',
          summary:
            'Har scene mein Motu-Patlu style characters ka face, kapde aur expression bilkul same rakhne ke exact copy-paste prompts.',
          tools: 'Prompt Blueprints · Scene Control',
        },
        {
          number: '03',
          title: 'Desi Comedy Script & Viral Story Hooks',
          summary:
            'Pehle 2 seconds mein viewer ko rokne wale comedy plots, suspense twists aur high-retention 9:16 story structures.',
          tools: 'Hook Templates · Storyboarding',
        },
        {
          number: '04',
          title: 'AI Voiceover, Lip-Sync & Cartoon SFX',
          summary:
            'Funny desi voice cloning, comic whoosh/pop sound effects, aur background music layering jo videos ko shareable banati hai.',
          tools: 'Voice AI · SFX Pack Included',
        },
        {
          number: '05',
          title: 'Viral Editing, Captions & Export Settings',
          summary:
            'CapCut aur mobile editing tricks, snappy cuts, eye-catching Urdu/Hindi subtitles, aur crisp 1080p 60fps export settings.',
          tools: 'CapCut Presets · 60fps Export',
        },
        {
          number: '06',
          title: 'TikTok, IG & FB Growth + Monetization',
          summary:
            'Upload timing, hashtag strategy, US/UK Monetized TikTok account guide (Pakistan se kaise chalayein), aur payout withdrawal setup.',
          tools: 'Creator Rewards · Withdrawal Guide',
        },
      ],
    },
    reviews: {
      kicker: 'Verified Buyers & Active Pages',
      title: 'Students Aur Buyers Ke Real Reviews',
      subtitle:
        'Course lene ke baad students ne apne khud ke AI cartoon pages shuru kiye aur views hasil kiye. Unke handles aur feedback neeche dekhein.',
      visitAccount: 'Profile Dekhein',
    },
    checkout: {
      kicker: 'Enrollment · Instant WhatsApp Access',
      title: 'Apna Region Chunein Aur WhatsApp Par Buy Karein',
      subtitle:
        'Pakistan aur International students ke liye alag payment methods aur direct WhatsApp support available hai. Apne mulk wala card select karein.',
      filterAll: 'Dono Regions Dekhein',
      filterPakistan: 'Pakistan',
      filterInternational: '🌍 International',
      pakistan: {
        badge: '🇵🇰 Pakistan Only',
        title: 'Pakistan Enrollment',
        subtitle: 'Sirf Pakistan mein rehne wale creators aur students ke liye.',
        priceLabel: 'Course Fee (One-Time)',
        priceValue: 'PKR 1,999',
        priceNote: 'Lifetime Access + Prompt Pack + Character Pack',
        paymentMethods: 'JazzCash · Easypaisa · Bank Transfer',
        features: [
          'Complete 6-Module Urdu/Hindi Video Course',
          'Character Consistency Prompt Library (Copy-Paste)',
          'Monetized TikTok Account Setup Guide',
          'Direct WhatsApp Support & Review',
        ],
        nameLabel: 'Aapka Naam',
        namePlaceholder: 'Jaise: Hamza Ali',
        handleLabel: 'Aapka WhatsApp Phone Number',
        handlePlaceholder: '0300 1234567',
        deviceLabel: 'Aap Kaunsa Device Use Karte Hain?',
        deviceOptions: ['Android Mobile', 'iPhone (iOS)', 'Laptop / PC'],
        ctaButton: 'Buy WhatsApp',
        copyButton: 'Message Copy Karein',
        copiedLabel: 'Copied!',
      },
      international: {
        badge: '🌍 International',
        title: 'International Enrollment',
        subtitle: 'UAE, Saudi Arabia, UK, USA, Europe, India aur baqi sab countries ke liye.',
        priceLabel: 'Global Fee (One-Time)',
        priceValue: '$7.99 USD',
        priceNote: 'Instant Global Access + All Prompts & Updates',
        paymentMethods: 'Card · PayPal · Wise · Binance Pay · UPI / Remitly',
        features: [
          'Full 6-Module Course (Urdu / Hindi / English Subtitles)',
          'Global Creator Rewards & Multi-Platform Strategy',
          'Ready-to-Use Prompts, Voice & SFX Resource Pack',
          'Priority International WhatsApp Onboarding',
        ],
        nameLabel: 'Your Full Name',
        namePlaceholder: 'e.g. Tariq Mahmood / Rohan Verma',
        countryLabel: 'Your Country',
        countryPlaceholder: 'e.g. UAE, Saudi Arabia, UK, India, USA',
        handleLabel: 'Your WhatsApp Number',
        handlePlaceholder: '+971 50 123 4567',
        deviceLabel: 'Primary Editing Device',
        deviceOptions: ['Android Mobile', 'iPhone (iOS)', 'Laptop / PC'],
        ctaButton: 'Buy Gumroad',
        copyButton: 'Copy Message',
        copiedLabel: 'Copied!',
      },
    },
    footer: {
      officialTitle: 'Official Network Pages',
      disclaimer:
        'Disclaimer: Course mein sikhaye gaye AI workflows educational aur skill-building purpose ke liye hain. Earnings aur views aapki consistency, creativity aur platform policies par depend karte hain.',
      copyright: '© 2026 AI Viral Studio. All rights reserved.',
    },
    support: {
      title: 'Our WhatsApp Support',
      description:
        'For any questions, any help, or if you want to ask anything, please feel free to ask and contact our customer support number.',
      number: '+923376579269',
    },
    leadModal: {
      kicker: 'AI Viral Studio · Quick Entry',
      title: 'Watch Live Viral Videos & Course Details',
      subtitle: 'Enter your correct details once to unlock the website',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Hamza Ali / Rohan Verma',
      countryLabel: 'Country',
      countryPlaceholder: 'Select your country',
      otherCountryOption: 'Other',
      customCountryPlaceholder: 'Enter your country name',
      cityLabel: 'City',
      cityPlaceholder: 'e.g. Lahore, Karachi, Dubai, Delhi',
      whatsappLabel: 'WhatsApp Phone Number',
      whatsappPlaceholder: '300 1234567',
      dialCodeHint: '',
      ctaButton: 'Continue to Website',
      errors: {
        fullNameRequired: 'Please enter your full name.',
        countryRequired: 'Please select or enter your country.',
        cityRequired: 'Please enter your city name.',
        whatsappRequired: 'Please enter your WhatsApp phone number.',
        whatsappInvalid: 'Please enter a valid WhatsApp number (7–15 digits).',
      },
    },
    stickyBar: {
      pakistanCta: '🇵🇰 Buy Pakistan',
      internationalCta: '🌍 Buy International',
    },
  },

  hindi: {
    announcement: 'बैच शुरू · पाकिस्तान और इंटरनेशनल स्टूडेंट्स के लिए अलग एनरोलमेंट',
    brandName: 'AI Viral Studio',
    nav: {
      accounts: 'अकाउंट्स',
      videos: 'वीडियो',
      payouts: 'पेआउट्स',
      curriculum: 'कोर्स',
      reviews: 'रिव्यूज़',
      enroll: 'जॉइन करें',
    },
    headerCta: 'अभी खरीदें',
    hero: {
      kicker: 'ऑफिशियल क्रिएटर नेटवर्क · 4 पेजेस · करोड़ों ऑर्गेनिक व्यूज़',
      headlinePrefix: 'हमारी तरह ',
      headlineHighlight: 'वायरल AI वीडियो',
      headlineSuffix: ' बनाएं और हर महीने कमाएं',
      subheadline:
        'कमेंट्स और DM में सब पूछते हैं कि @motupatlucrazeofficial और @motupatluvibesofficial की 3D AI वीडियो कैसे बनती हैं। इस प्रैक्टिकल कोर्स में आप AI प्रॉम्प्ट से लेकर वायरल एडिटिंग और मोनेटाइज़ेशन तक सब कुछ सीखेंगे — मोबाइल या PC दोनों पर।',
      primaryCta: 'अपना रीजन चुनें और WhatsApp पर खरीदें',
      secondaryCta: 'लाइव वायरल वीडियो देखें',
      regionJumpLabel: 'सीधे अपने देश का सेक्शन चुनें:',
      jumpPakistan: '🇵🇰 केवल पाकिस्तान',
      jumpInternational: '🌍 इंटरनेशनल (अन्य देश)',
      proofBar: [
        { value: '120M+', label: 'कुल नेटवर्क व्यूज़' },
        { value: '4 पेजेस', label: 'वेरिफाइड वायरल अकाउंट्स' },
        { value: 'PKR / USD', label: 'मासिक क्रिएटर पेआउट्स' },
        { value: 'मोबाइल + PC', label: '100% प्रैक्टिकल वर्कफ़्लो' },
      ],
      heroVideoTitle: 'वायरल बाज़ार चेज़ AI एपिसोड',
      heroVideoMeta: '14.8M व्यूज़ · @motupatlucrazeofficial',
      tapSound: 'साउंड ऑन करें',
      muteSound: 'साउंड बंद करें',
    },
    accounts: {
      kicker: 'नेटवर्क प्रूफ · असली एक्टिव पेजेस',
      title: 'हमारे ऑफिशियल वायरल अकाउंट्स',
      subtitle:
        'कोई झूठे दावे नहीं — ये हमारे असली चलते हुए TikTok और Facebook पेजेस हैं जिन पर रोज़ाना लाखों और करोड़ों व्यूज़ आते हैं।',
      visitPage: 'अकाउंट देखें',
      followersLabel: 'फॉलोअर्स',
      viewsLabel: 'कुल व्यूज़',
    },
    videos: {
      kicker: 'चलती हुई वीडियो · लाइव सैंपल्स',
      title: 'ऐसी वायरल AI वीडियो बनाना सीखें',
      subtitle:
        'नीचे चल रही हर वीडियो हमारे सटीक AI प्रॉम्प्ट, कैरेक्टर कंसिस्टेंसी और वायरल साउंड इफेक्ट्स से बनाई गई है। साउंड ऑन करके क्वालिटी देखें।',
      unmute: 'साउंड ऑन',
      mute: 'म्यूट',
      viewsTag: 'ऑर्गेनिक व्यूज़',
      sourceHint: 'लाइव लूपिंग प्रीव्यू',
    },
    payouts: {
      kicker: 'मंथली मोनेटाइज़ेशन प्रूफ',
      title: 'हमारे स्टूडेंट्स की पेमेंट्स का प्रूफ',
      subtitle:
        'पहले महीने की शुरुआत से लेकर लेटेस्ट मंथली क्रिएटर रिवॉर्ड्स पेआउट तक — सही स्ट्रैटेजी और कंसिस्टेंसी के साथ हर महीने ग्रोथ देखें।',
      zoomHint: 'पूरा स्क्रीनशॉट ज़ूम करने के लिए टैप करें',
      closePreview: 'बंद करें',
      uploadCustomLabel: 'कस्टम स्क्रीनशॉट टेस्ट करें',
      resetImageLabel: 'ओरिजिनल वापस लाएं',
    },
    curriculum: {
      kicker: 'स्टेप-बाय-स्टेप प्रैक्टिकल ट्रेनिंग',
      title: 'कोर्स में आप क्या-क्या सीखेंगे',
      subtitle:
        'ज़ीरो से प्रो लेवल तक 6 आसान मॉड्यूल — सरल हिंदी और उर्दू में समझाया गया ताकि कोई भी नया क्रिएटर पहले ही हफ्ते में अपनी वीडियो पोस्ट कर सके।',
      moduleLabel: 'मॉड्यूल',
      modules: [
        {
          number: '01',
          title: 'AI वीडियो टूल्स और मोबाइल/PC सेटअप',
          summary:
            'सबसे बेहतरीन फ्री और पेड AI वीडियो टूल्स, स्मार्टफोन और लैपटॉप सेटअप, और बिना महंगे कंप्यूटर के तेज़ रेंडरिंग।',
          tools: 'मोबाइल ऐप + क्लाउड AI टूल्स',
        },
        {
          number: '02',
          title: 'कैरेक्टर कंसिस्टेंसी प्रॉम्प्ट्स (सीक्रेट फॉर्मूला)',
          summary:
            'हर सीन में मोटू-पतलू स्टाइल कैरेक्टर्स का चेहरा, कपड़े और एक्सप्रेशन एक जैसा रखने के कॉपी-पेस्ट प्रॉम्प्ट्स।',
          tools: 'प्रॉम्प्ट ब्लूप्रिंट्स · सीन कंट्रोल',
        },
        {
          number: '03',
          title: 'देसी कॉमेडी स्क्रिप्ट और वायरल हुक्स',
          summary:
            'पहले 2 सेकंड में व्यूअर को रोकने वाले मज़ेदार प्लॉट्स, ट्विस्ट और हाई-रिटेंशन 9:16 शॉर्ट स्टोरी स्ट्रक्चर।',
          tools: 'हुक टेम्पलेट्स · स्टोरीबोर्डिंग',
        },
        {
          number: '04',
          title: 'AI वॉइसओवर, लिप-सिंक और कार्टून SFX',
          summary:
            'मज़ेदार देसी वॉइस क्लोनिंग, कॉमिक साउंड इफेक्ट्स और बैकग्राउंड म्यूज़िक मिक्सिंग जो वीडियो को शेयर करने लायक बनाती है।',
          tools: 'वॉइस AI · SFX बंडल शामिल',
        },
        {
          number: '05',
          title: 'वायरल एडिटिंग, कैप्शन और एक्सपोर्ट सेटिंग्स',
          summary:
            'CapCut और मोबाइल एडिटिंग ट्रिक्स, तेज़ कट्स, आकर्षक हिंदी/उर्दू सबटाइटल्स और क्रिस्प 1080p 60fps एक्सपोर्ट।',
          tools: 'CapCut प्रीसेट्स · 60fps एक्सपोर्ट',
        },
        {
          number: '06',
          title: 'TikTok, Reels और Facebook मोनेटाइज़ेशन',
          summary:
            'सही अपलोड टाइमिंग, हैशटैग स्ट्रैटेजी, मोनेटाइज़्ड अकाउंट सेटअप गाइड और पेआउट बैंक में निकालने का पूरा तरीका।',
          tools: 'क्रिएटर रिवॉर्ड्स · पेआउट गाइड',
        },
      ],
    },
    reviews: {
      kicker: 'वेरिफाइड बायर्स और एक्टिव पेजेस',
      title: 'स्टूडेंट्स और बायर्स के असली रिव्यूज़',
      subtitle:
        'कोर्स जॉइन करने के बाद स्टूडेंट्स ने अपने खुद के AI कार्टून पेजेस शुरू किए और लाखों व्यूज़ पाए। उनके अकाउंट हैंडल और अनुभव देखें।',
      visitAccount: 'अकाउंट देखें',
    },
    checkout: {
      kicker: 'एनरोलमेंट · तुरंत WhatsApp एक्सेस',
      title: 'अपना रीजन चुनें और WhatsApp पर खरीदें',
      subtitle:
        'पाकिस्तान और इंटरनेशनल (भारत, UAE, सऊदी, UK, USA आदि) स्टूडेंट्स के लिए अलग-अलग पेमेंट ऑप्शन और सीधा WhatsApp सपोर्ट उपलब्ध है।',
      filterAll: 'दोनों रीजन देखें',
      filterPakistan: 'पाकिस्तान',
      filterInternational: '🌍 इंटरनेशनल',
      pakistan: {
        badge: '🇵🇰 केवल पाकिस्तान',
        title: 'पाकिस्तान एनरोलमेंट',
        subtitle: 'सिर्फ पाकिस्तान में रहने वाले क्रिएटर्स और स्टूडेंट्स के लिए।',
        priceLabel: 'कोर्स फीस (वन-टाइम)',
        priceValue: 'PKR 1,999',
        priceNote: 'लाइफटाइम एक्सेस + प्रॉम्प्ट पैक + कैरेक्टर पैक',
        paymentMethods: 'JazzCash · Easypaisa · बैंक ट्रांसफर',
        features: [
          'पूरा 6-मॉड्यूल उर्दू/हिंदी वीडियो कोर्स',
          'कैरेक्टर कंसिस्टेंसी प्रॉम्प्ट लाइब्रेरी',
          'मोनेटाइज़्ड TikTok अकाउंट सेटअप गाइड',
          'डायरेक्ट WhatsApp सपोर्ट और रिव्यू',
        ],
        nameLabel: 'आपका नाम',
        namePlaceholder: 'जैसे: हमज़ा अली',
        handleLabel: 'आपका WhatsApp फोन नंबर',
        handlePlaceholder: '0300 1234567',
        deviceLabel: 'आप कौनसा डिवाइस इस्तेमाल करते हैं?',
        deviceOptions: ['Android मोबाइल', 'iPhone (iOS)', 'लैपटॉप / PC'],
        ctaButton: 'खरीदें WhatsApp',
        copyButton: 'मैसेज कॉपी करें',
        copiedLabel: 'कॉपी हो गया!',
      },
      international: {
        badge: '🌍 इंटरनेशनल',
        title: 'इंटरनेशनल एनरोलमेंट',
        subtitle: 'भारत, UAE, सऊदी अरब, UK, USA, यूरोप और अन्य सभी देशों के लिए।',
        priceLabel: 'ग्लोबल फीस (वन-टाइम)',
        priceValue: '$7.99 USD',
        priceNote: 'तुरंत ग्लोबल एक्सेस + सभी प्रॉम्प्ट्स और अपडेट्स',
        paymentMethods: 'UPI · Card · PayPal · Wise · Binance Pay',
        features: [
          'पूरा 6-मॉड्यूल कोर्स (हिंदी / उर्दू / इंग्लिश सपोर्ट)',
          'ग्लोबल क्रिएटर रिवॉर्ड्स और मल्टी-प्लेटफॉर्म ग्रोथ',
          'रेडी-टू-यूज़ प्रॉम्प्ट्स और कार्टून SFX बंडल',
          'प्रायोरिटी इंटरनेशनल WhatsApp सपोर्ट',
        ],
        nameLabel: 'आपका पूरा नाम',
        namePlaceholder: 'जैसे: रोहन वर्मा / तारिक महमूद',
        countryLabel: 'आपका देश',
        countryPlaceholder: 'जैसे: India, UAE, Saudi Arabia, UK, USA',
        handleLabel: 'आपका WhatsApp नंबर',
        handlePlaceholder: '+91 98765 43210',
        deviceLabel: 'प्राइमरी एडिटिंग डिवाइस',
        deviceOptions: ['Android मोबाइल', 'iPhone (iOS)', 'लैपटॉप / PC'],
        ctaButton: 'खरीदें Gumroad',
        copyButton: 'मैसेज कॉपी करें',
        copiedLabel: 'कॉपी हो गया!',
      },
    },
    footer: {
      officialTitle: 'ऑफिशियल नेटवर्क पेजेस',
      disclaimer:
        'अस्वीकरण: कोर्स में सिखाए गए AI वर्कफ़्लो एजुकेशनल और स्किल-बिल्डिंग के लिए हैं। व्यूज़ और कमाई आपकी मेहनत, रेगुलर अपलोडिंग और प्लेटफॉर्म नियमों पर निर्भर करती है।',
      copyright: '© 2026 AI Viral Studio. सर्वाधिकार सुरक्षित।',
    },
    support: {
      title: 'हमारा WhatsApp सपोर्ट',
      description:
        'किसी भी सवाल, किसी भी मदद या कुछ भी पूछने के लिए बेझिझक हमारे कस्टमर सपोर्ट नंबर पर संपर्क करें।',
      number: '+923376579269',
    },
    leadModal: {
      kicker: 'AI Viral Studio · तुरंत एक्सेस',
      title: 'लाइव वायरल वीडियो और कोर्स डिटेल्स देखें',
      subtitle: 'Enter your correct details once to unlock the website',
      fullNameLabel: 'पूरा नाम (Full Name)',
      fullNamePlaceholder: 'जैसे: हमज़ा अली / रोहन वर्मा',
      countryLabel: 'देश (Country)',
      countryPlaceholder: 'अपना देश चुनें',
      otherCountryOption: 'Other (अन्य देश)',
      customCountryPlaceholder: 'अपने देश का नाम लिखें',
      cityLabel: 'शहर (City)',
      cityPlaceholder: 'जैसे: Delhi, Mumbai, Lahore, Dubai',
      whatsappLabel: 'WhatsApp फोन नंबर',
      whatsappPlaceholder: '98765 43210',
      dialCodeHint: '',
      ctaButton: 'Continue to Website',
      errors: {
        fullNameRequired: 'कृपया अपना पूरा नाम दर्ज करें।',
        countryRequired: 'कृपया अपना देश चुनें या दर्ज करें।',
        cityRequired: 'कृपया अपने शहर का नाम दर्ज करें।',
        whatsappRequired: 'कृपया अपना WhatsApp नंबर दर्ज करें।',
        whatsappInvalid: 'कृपया सही WhatsApp नंबर दर्ज करें (7–15 अंक)।',
      },
    },
    stickyBar: {
      pakistanCta: '🇵🇰 पाकिस्तान खरीदें',
      internationalCta: '🌍 इंटरनेशनल खरीदें',
    },
  },

  english: {
    announcement: 'Enrollment Open · Dedicated Checkout for Pakistan & International Creators',
    brandName: 'AI Viral Studio',
    nav: {
      accounts: 'Accounts',
      videos: 'Videos',
      payouts: 'Payouts',
      curriculum: 'Curriculum',
      reviews: 'Reviews',
      enroll: 'Enroll',
    },
    headerCta: 'Buy Now',
    hero: {
      kicker: 'Official Creator Network · 4 Pages · Tens of Millions of Views',
      headlinePrefix: 'Create ',
      headlineHighlight: 'Viral AI Videos',
      headlineSuffix: ' Like Ours & Earn Every Month',
      subheadline:
        'Every day thousands ask in comments and DMs how @motupatlucrazeofficial and @motupatluvibesofficial create 3D viral AI shorts. Learn our complete end-to-end production system — from consistent character prompts to sound design and monetization on mobile or PC.',
      primaryCta: 'Choose Region & Buy on WhatsApp',
      secondaryCta: 'Watch Live Viral Videos',
      regionJumpLabel: 'Jump Directly to Your Region:',
      jumpPakistan: '🇵🇰 Pakistan Only',
      jumpInternational: '🌍 International (Other Countries)',
      proofBar: [
        { value: '120M+', label: 'Organic Network Views' },
        { value: '4 Pages', label: 'Verified Viral Accounts' },
        { value: 'PKR & USD', label: 'Monthly Creator Payouts' },
        { value: 'Mobile + PC', label: 'Step-by-Step Workflow' },
      ],
      heroVideoTitle: 'Viral Bazaar Chase AI Episode',
      heroVideoMeta: '14.8M Views · @motupatlucrazeofficial',
      tapSound: 'Tap for Sound',
      muteSound: 'Mute Audio',
    },
    accounts: {
      kicker: 'Verified Network Reach',
      title: 'Our Official Viral Accounts',
      subtitle:
        'Transparent proof before you enroll — explore our active TikTok and Facebook pages generating millions of views every month.',
      visitPage: 'Visit Page',
      followersLabel: 'Followers',
      viewsLabel: 'Total Views',
    },
    videos: {
      kicker: 'Live Looping Previews',
      title: 'See What You Will Learn to Create',
      subtitle:
        'Each looping clip below is produced using our exact character prompt pipeline, comic timing, and layered SFX. Toggle audio to inspect the production polish.',
      unmute: 'Unmute',
      mute: 'Mute',
      viewsTag: 'Organic Views',
      sourceHint: 'Live Looping Video',
    },
    payouts: {
      kicker: 'Monthly Revenue Progression',
      title: "Proof of Our Students' Payments",
      subtitle:
        'From Month 1 validation to scaled monthly creator rewards — inspect our actual payout progression as view volume compounds.',
      zoomHint: 'Tap screenshot to inspect full screen',
      closePreview: 'Close Preview',
      uploadCustomLabel: 'Preview Custom Screenshot',
      resetImageLabel: 'Restore Original',
    },
    curriculum: {
      kicker: '6-Module Practical Blueprint',
      title: 'What You Learn Inside the Course',
      subtitle:
        'Zero fluff, built for immediate execution. Follow our proven workflow in Urdu, Hindi, or English and publish your first AI episode in days.',
      moduleLabel: 'Module',
      modules: [
        {
          number: '01',
          title: 'AI Video Stack & Mobile / PC Setup',
          summary:
            'Configure the fastest free and pro AI generation tools on Android, iPhone, or laptop without needing an expensive workstation.',
          tools: 'Mobile Workflow + Cloud AI Tools',
        },
        {
          number: '02',
          title: 'Character Consistency Prompts',
          summary:
            'Our exact prompt templates to keep character faces, outfits, proportions, and comedy expressions locked across every scene.',
          tools: 'Prompt Library · Scene Locking',
        },
        {
          number: '03',
          title: 'Viral Comedy Scripts & 2-Second Hooks',
          summary:
            'Write punchy 9:16 story arcs, visual gags, and pacing hooks engineered to hold watch time past 100% completion.',
          tools: 'Hook Frameworks · Storyboards',
        },
        {
          number: '04',
          title: 'Voiceover, Lip-Sync & Cartoon SFX',
          summary:
            'Generate expressive regional voices, comic timing pauses, and punchy sound effects that make viewers share with friends.',
          tools: 'Voice AI · Full SFX Pack',
        },
        {
          number: '05',
          title: 'Snappy Editing, Captions & 60fps Export',
          summary:
            'Master dynamic zoom cuts, readable bold captions, color punch, and crisp 1080p 60fps export settings for Reels and TikTok.',
          tools: 'CapCut Presets · Crisp Export',
        },
        {
          number: '06',
          title: 'Multi-Platform Growth & Monetization',
          summary:
            'Posting cadence, cross-posting across TikTok, Instagram, and Facebook, Creator Rewards setup, and safe payout withdrawals.',
          tools: 'Creator Rewards · Payout Setup',
        },
      ],
    },
    reviews: {
      kicker: 'Student Results & Live Pages',
      title: 'Buyer Reviews & Their Social Accounts',
      subtitle:
        'Real students who applied the workflow, launched their own AI entertainment pages, and grew active audiences.',
      visitAccount: 'View Account',
    },
    checkout: {
      kicker: 'Enrollment · Direct WhatsApp Checkout',
      title: 'Select Your Region & Buy on WhatsApp',
      subtitle:
        'Choose the enrollment card matching your location for local payment options, tailored support, and instant course delivery via WhatsApp.',
      filterAll: 'Show Both Regions',
      filterPakistan: 'Pakistan',
      filterInternational: '🌍 International',
      pakistan: {
        badge: '🇵🇰 Pakistan Only',
        title: 'Pakistan Enrollment',
        subtitle: 'Exclusive local pricing and payment methods for buyers inside Pakistan.',
        priceLabel: 'Course Fee (One-Time)',
        priceValue: 'PKR 1,999',
        priceNote: 'Lifetime Access + Prompt Pack + Character Pack',
        paymentMethods: 'JazzCash · Easypaisa · Local Bank Transfer',
        features: [
          'Complete 6-Module Video Training (Urdu / Hindi)',
          'Copy-Paste Character Consistency Prompt Pack',
          'Monetized TikTok Account Setup Guide',
          'Direct WhatsApp Support & Review',
        ],
        nameLabel: 'Your Name',
        namePlaceholder: 'e.g. Hamza Ali',
        handleLabel: 'Your WhatsApp Phone Number',
        handlePlaceholder: '0300 1234567',
        deviceLabel: 'Primary Editing Device',
        deviceOptions: ['Android Mobile', 'iPhone (iOS)', 'Laptop / PC'],
        ctaButton: 'Buy WhatsApp',
        copyButton: 'Copy Message',
        copiedLabel: 'Copied!',
      },
      international: {
        badge: '🌍 International',
        title: 'International Enrollment',
        subtitle: 'For creators in UAE, Saudi Arabia, UK, USA, Europe, India, and worldwide.',
        priceLabel: 'Global Fee (One-Time)',
        priceValue: '$7.99 USD',
        priceNote: 'Instant Worldwide Access + All Future Updates',
        paymentMethods: 'Card · PayPal · Wise · Binance Pay · UPI / Remitly',
        features: [
          'Complete 6-Module Course + Subtitles & Guides',
          'Global Creator Rewards & Multi-Platform Playbook',
          'Full Prompt Library & Cartoon SFX Bundle',
          'Priority International WhatsApp Onboarding',
        ],
        nameLabel: 'Your Full Name',
        namePlaceholder: 'e.g. Tariq Mahmood / Rohan Verma',
        countryLabel: 'Your Country',
        countryPlaceholder: 'e.g. UAE, Saudi Arabia, UK, India, USA',
        handleLabel: 'Your WhatsApp Number',
        handlePlaceholder: '+44 7700 900077',
        deviceLabel: 'Primary Editing Device',
        deviceOptions: ['Android Mobile', 'iPhone (iOS)', 'Laptop / PC'],
        ctaButton: 'Buy Gumroad',
        copyButton: 'Copy Message',
        copiedLabel: 'Copied!',
      },
    },
    footer: {
      officialTitle: 'Official Network Pages',
      disclaimer:
        'Disclaimer: The AI production workflows taught in this course are for educational and creative skill development. Results, views, and payouts depend on individual effort, consistency, and platform guidelines.',
      copyright: '© 2026 AI Viral Studio. All rights reserved.',
    },
    support: {
      title: 'Our WhatsApp Support',
      description:
        'For any questions, any help, or if you want to ask anything, please feel free to ask and contact our customer support number.',
      number: '+923376579269',
    },
    leadModal: {
      kicker: 'AI Viral Studio · Quick Entry',
      title: 'Continue to Live Video & Course',
      subtitle: 'Enter your correct details once to unlock the website',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Hamza Ali / Tariq Mahmood',
      countryLabel: 'Country',
      countryPlaceholder: 'Select your country',
      otherCountryOption: 'Other',
      customCountryPlaceholder: 'Enter your country name',
      cityLabel: 'City',
      cityPlaceholder: 'e.g. Lahore, Dubai, London, Delhi',
      whatsappLabel: 'WhatsApp Phone Number',
      whatsappPlaceholder: '300 1234567',
      dialCodeHint: '',
      ctaButton: 'Continue to Website',
      errors: {
        fullNameRequired: 'Please enter your full name.',
        countryRequired: 'Please select or enter your country.',
        cityRequired: 'Please enter your city name.',
        whatsappRequired: 'Please enter your WhatsApp phone number.',
        whatsappInvalid: 'Please enter a valid WhatsApp number (7–15 digits).',
      },
    },
    stickyBar: {
      pakistanCta: '🇵🇰 Buy Pakistan',
      internationalCta: '🌍 Buy International',
    },
  },
};
