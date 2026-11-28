import { LanguageCode } from '../types/aeroshield';

export interface TranslationBundle {
  code: LanguageCode;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  nav: {
    shield: string;
    impact: string;
    hacks: string;
    community: string;
    profile: string;
    askAi: string;
  };
  hero: {
    defenseLens: string;
    impactLens: string;
    stationLabel: string;
    whoComparison: string;
    inversionActive: string;
    inversionClear: string;
    mixingHeight: string;
    solarWindow: string;
    grapStatus: string;
    editFamily: string;
  };
  routine: {
    heading: string;
    subheading: string;
    regenerateBtn: string;
    regenerating: string;
    focusPlaceholder: string;
    diurnalTitle: string;
    diurnalNote: string;
  };
  impact: {
    heading: string;
    subheading: string;
    pmAvoided: string;
    cigarettesAvoided: string;
    emissionsSpared: string;
    treeRelief: string;
    readinessTitle: string;
  };
  hacks: {
    heading: string;
    subheading: string;
    activeInHome: string;
    markActive: string;
    materialsTitle: string;
    stepsTitle: string;
    mechanismTitle: string;
    mythTitle: string;
  };
  community: {
    heading: string;
    subheading: string;
    activeShieldsLabel: string;
    postPledgeTitle: string;
    submitPledge: string;
    cheerLabel: string;
    cheeredLabel: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    disclaimer: string;
    placeholder: string;
    send: string;
    quickPrompts: string[];
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    code: 'en',
    nativeLabel: 'English',
    dir: 'ltr',
    nav: {
      shield: 'Defense Shield',
      impact: 'Impact Lens',
      hacks: 'Hacks Lab',
      community: 'Community',
      profile: 'Family Profile',
      askAi: 'Ask AeroShield',
    },
    hero: {
      defenseLens: 'Defense Lens',
      impactLens: 'Impact Lens',
      stationLabel: 'Monitoring Station',
      whoComparison: 'WHO 24h safe limit (15 µg/m³)',
      inversionActive: 'Thermal Inversion Active (<250m smoke trap)',
      inversionClear: 'Convective Mixing Active',
      mixingHeight: 'Boundary Height',
      solarWindow: 'Solar Ventilation Window',
      grapStatus: 'Civic Alert',
      editFamily: 'Family Profile',
    },
    routine: {
      heading: 'Diurnal Smog-Wave Routine',
      subheading: 'Timed hourly around morning/evening thermal inversions and midday solar dispersion.',
      regenerateBtn: 'Regenerate with GenAI',
      regenerating: 'Adapting Routine...',
      focusPlaceholder: 'Optional today note (e.g., school morning bus, baby nap, power cut)...',
      diurnalTitle: '24-Hour Diurnal PM2.5 Curve',
      diurnalNote: 'Shaded green band marks midday solar mixing when air lifts above 350m.',
    },
    impact: {
      heading: 'Direct Impact & Exposure Calculator',
      subheading: 'Tangible particulates kept out of your family’s lungs and street-level smoke prevented today.',
      pmAvoided: 'Toxic PM2.5 Avoided',
      cigarettesAvoided: 'Passive Cigarettes Shielded',
      emissionsSpared: 'Tailpipe Exhaust Spared',
      treeRelief: 'Urban Tree Relief',
      readinessTitle: 'Clean Air Shield Readiness',
    },
    hacks: {
      heading: 'Frugal Indoor Clean-Air Hacks Lab',
      subheading: 'Evidence-backed, low-cost household defenses that work without expensive appliances.',
      activeInHome: 'Active in Our Home',
      markActive: 'Mark Active in Home',
      materialsTitle: 'Required Materials',
      stepsTitle: 'Step-by-Step Protocol',
      mechanismTitle: 'How It Works',
      mythTitle: 'Myth-Buster',
    },
    community: {
      heading: 'Neighborhood Clean Air Wall',
      subheading: 'Local families cutting winter smoke together through practical daily micro-actions.',
      activeShieldsLabel: 'Active Family Shields in Region',
      postPledgeTitle: 'Share a Household Action Pledge',
      submitPledge: 'Post Action Pledge',
      cheerLabel: 'Support',
      cheeredLabel: 'Supported',
    },
    assistant: {
      title: 'AeroShield Environmental Guide',
      subtitle: 'Grounded in your live station telemetry & household profile',
      disclaimer:
        'Environmental lifestyle hygiene guidance only — not medical prescription. Seek clinical care for acute breathlessness or wheezing.',
      placeholder: 'Ask about masks, infant safety, cooking exhaust, or ventilation...',
      send: 'Send',
      quickPrompts: [
        'Is stroller outdoor walking safe for an infant today?',
        'How should we pick and fit N95 masks for kids & seniors?',
        'How do we vent cooking smoke when outdoor AQI is high?',
        'Should we open windows during the midday solar window?',
      ],
    },
  },
  hi: {
    code: 'hi',
    nativeLabel: 'हिन्दी',
    dir: 'ltr',
    nav: {
      shield: 'सुरक्षा कवच',
      impact: 'प्रभाव मापक',
      hacks: 'घरेलू उपाय',
      community: 'समुदाय',
      profile: 'परिवार प्रोफ़ाइल',
      askAi: 'AeroShield से पूछें',
    },
    hero: {
      defenseLens: 'रक्षा दृष्टिकोण',
      impactLens: 'प्रभाव दृष्टिकोण',
      stationLabel: 'निगरानी केंद्र',
      whoComparison: 'WHO सुरक्षित सीमा (15 µg/m³)',
      inversionActive: 'थर्मल इनवर्जन सक्रिय (<250m धुंध फंसी)',
      inversionClear: 'दोपहर वायु फैलाव सक्रिय',
      mixingHeight: 'वायु परत ऊँचाई',
      solarWindow: 'दोपहर वेंटिलेशन समय',
      grapStatus: 'सरकारी चेतावनी',
      editFamily: 'परिवार सेटिंग',
    },
    routine: {
      heading: 'दैनिक स्मॉग-वेव दिनचर्या',
      subheading: 'सुबह-शाम के जहरीले धुएं और दोपहर की धूप के अनुसार परिवार की समय-सारणी।',
      regenerateBtn: 'GenAI से अपडेट करें',
      regenerating: 'योजना बन रही है...',
      focusPlaceholder: 'आज की विशेष आवश्यकता (जैसे स्कूल बस, शिशु की नींद)...',
      diurnalTitle: '24-घंटे का PM2.5 उतार-चढ़ाव',
      diurnalNote: 'हरा भाग दोपहर का सुरक्षित समय दिखाता है जब धुंध ऊपर उठती है।',
    },
    impact: {
      heading: 'प्रत्यक्ष स्वास्थ्य एवं प्रभाव कैलकुलेटर',
      subheading: 'फेफड़ों से दूर रखे गए जहरीले कण और सड़क के धुएं में आज की सीधी बचत।',
      pmAvoided: 'PM2.5 साँसों से बचाया',
      cigarettesAvoided: 'निष्क्रिय सिगरेट से बचाव',
      emissionsSpared: 'वाहन धुआँ रोका गया',
      treeRelief: 'शहरी वृक्ष राहत',
      readinessTitle: 'क्लीन एयर सुरक्षा स्कोर',
    },
    hacks: {
      heading: 'किफ़ायती घरेलू स्वच्छ-हवा प्रयोगशाला',
      subheading: 'महंगे उपकरणों के बिना घर की हवा साफ़ रखने के वैज्ञानिक और कम लागत वाले उपाय।',
      activeInHome: 'घर में लागू',
      markActive: 'घर में सक्रिय करें',
      materialsTitle: 'आवश्यक सामग्री',
      stepsTitle: 'कदम-दर-कदम विधि',
      mechanismTitle: 'वैज्ञानिक कारण',
      mythTitle: 'भ्रम निवारण',
    },
    community: {
      heading: 'मोहल्ला स्वच्छ हवा संकल्प मंच',
      subheading: 'पड़ोस के परिवार जो छोटे-छोटे कदमों से सर्दियों के धुएं को कम कर रहे हैं।',
      activeShieldsLabel: 'क्षेत्र में सक्रिय परिवार कवच',
      postPledgeTitle: 'अपना स्वच्छ हवा संकल्प साझा करें',
      submitPledge: 'संकल्प पोस्ट करें',
      cheerLabel: 'समर्थन',
      cheeredLabel: 'समर्थित',
    },
    assistant: {
      title: 'AeroShield पर्यावरण मार्गदर्शक',
      subtitle: 'आपके शहर के लाइव AQI और परिवार प्रोफ़ाइल पर आधारित',
      disclaimer:
        'यह केवल पर्यावरणीय जीवनशैली मार्गदर्शन है, चिकित्सीय सलाह नहीं। सांस की तकलीफ़ होने पर डॉक्टर से संपर्क करें।',
      placeholder: 'मास्क, शिशु सुरक्षा, रसोई वेंटिलेशन या खिड़की खोलने के बारे में पूछें...',
      send: 'भेजें',
      quickPrompts: [
        'क्या आज शिशु को स्ट्रोलर में बाहर ले जाना सुरक्षित है?',
        'बच्चों और बुजुर्गों के लिए सही N95 मास्क कैसे चुनें?',
        'बाहर अधिक स्मॉग होने पर रसोई का धुआँ कैसे निकालें?',
        'क्या दोपहर की धूप में खिड़कियाँ खोलना सुरक्षित है?',
      ],
    },
  },
  bn: {
    code: 'bn',
    nativeLabel: 'বাংলা',
    dir: 'ltr',
    nav: {
      shield: 'সুরক্ষা বলয়',
      impact: 'প্রভাব পরিমাপ',
      hacks: 'সহজ সমাধান',
      community: 'কমিউনিটি',
      profile: 'পরিবার প্রোফাইল',
      askAi: 'AeroShield-কে জিজ্ঞাসা করুন',
    },
    hero: {
      defenseLens: 'সুরক্ষা দৃষ্টিভঙ্গি',
      impactLens: 'প্রভাব দৃষ্টিভঙ্গি',
      stationLabel: 'পর্যবেক্ষণ কেন্দ্র',
      whoComparison: 'WHO নিরাপদ সীমা (15 µg/m³)',
      inversionActive: 'থার্মাল ইনভার্সন সক্রিয় (<250m ধোঁয়া আটকে আছে)',
      inversionClear: 'দুপুরের বায়ু প্রবাহ সক্রিয়',
      mixingHeight: 'বায়ু স্তরের উচ্চতা',
      solarWindow: 'দুপুরের ভেন্টিলেশন সময়',
      grapStatus: 'সতর্কতা স্তর',
      editFamily: 'পরিবার প্রোফাইল',
    },
    routine: {
      heading: 'দৈনিক স্মগ-ওয়েভ রুটিন',
      subheading: 'সকাল ও সন্ধ্যার ঘন ধোঁয়াশা এবং দুপুরের সূর্যালোক অনুযায়ী পরিবারের দৈনিক সময়সূচি।',
      regenerateBtn: 'GenAI দিয়ে পুনরায় তৈরি করুন',
      regenerating: 'রুটিন তৈরি হচ্ছে...',
      focusPlaceholder: 'আজকের বিশেষ নোট (যেমন: স্কুল বাস, শিশুর ঘুম)...',
      diurnalTitle: '২৪-ঘণ্টার PM2.5 গতিপথ',
      diurnalNote: 'সবুজ অংশ দুপুরের সেই সময় দেখায় যখন ধোঁয়াশা কিছুটা উপরে ওঠে।',
    },
    impact: {
      heading: 'সরাসরি প্রভাব ও সুরক্ষা ক্যালকুলেটর',
      subheading: 'ফুসফুস থেকে দূরে রাখা বিষাক্ত কণা এবং রাস্তার ধোঁয়া কমানোর তাৎক্ষণিক হিসাব।',
      pmAvoided: 'PM2.5 শ্বাস থেকে বাঁচানো',
      cigarettesAvoided: 'পরোক্ষ সিগারেট এড়ানো',
      emissionsSpared: 'গাড়ির ধোঁয়া রোধ',
      treeRelief: 'নগর বৃক্ষ সহায়তা',
      readinessTitle: 'পরিষ্কার বাতাস প্রস্তুতি স্কোর',
    },
    hacks: {
      heading: 'সাশ্রয়ী ঘরোয়া বিশুদ্ধ বাতাস ল্যাব',
      subheading: 'দামী যন্ত্র ছাড়াই ঘরের বাতাস নিরাপদ রাখার সহজ ও বিজ্ঞানসম্মত উপায়।',
      activeInHome: 'বাড়িতে সক্রিয়',
      markActive: 'সক্রিয় হিসাবে চিহ্নিত করুন',
      materialsTitle: 'প্রয়োজনীয় উপকরণ',
      stepsTitle: 'ধাপে ধাপে নির্দেশিকা',
      mechanismTitle: 'বৈজ্ঞানিক কার্যপদ্ধতি',
      mythTitle: 'ভ্রান্ত ধারণা নিরসন',
    },
    community: {
      heading: 'পাড়া-মহল্লা বিশুদ্ধ বাতাস দেয়াল',
      subheading: 'প্রতিবেশী পরিবারগুলো মিলে শীতের ধোঁয়া কমাতে প্রতিদিন ছোট পদক্ষেপ নিচ্ছে।',
      activeShieldsLabel: 'অঞ্চলে সক্রিয় পরিবার সুরক্ষা',
      postPledgeTitle: 'আপনার পরিবারের পদক্ষেপ শেয়ার করুন',
      submitPledge: 'অঙ্গীকার পোস্ট করুন',
      cheerLabel: 'সমর্থন',
      cheeredLabel: 'সমর্থিত',
    },
    assistant: {
      title: 'AeroShield পরিবেশ সহায়ক',
      subtitle: 'আপনার এলাকার লাইভ AQI ও পরিবারের তথ্যের ওপর ভিত্তি করে',
      disclaimer:
        'এটি কেবল পরিবেশগত জীবনযাত্রার নির্দেশিকা, চিকিৎসকের প্রেসক্রিপশন নয়। শ্বাসকষ্ট হলে ডাক্তারের পরামর্শ নিন।',
      placeholder: 'মাস্ক, শিশুর সুরক্ষা, রান্নাঘরের ধোঁয়া বা জানালা খোলা নিয়ে জিজ্ঞাসা করুন...',
      send: 'পাঠান',
      quickPrompts: [
        'আজ কি শিশুকে স্ট্রলারে বাইরে নিয়ে যাওয়া নিরাপদ?',
        'শিশু ও বয়স্কদের জন্য সঠিক N95 মাস্ক কীভাবে বাছব?',
        'বাইরে ধোঁয়াশা বেশি থাকলে রান্নাঘরের বাতাস কীভাবে পরিষ্কার রাখব?',
        'দুপুরের রোদে কি কিছুক্ষণ জানালা খোলা নিরাপদ?',
      ],
    },
  },
  ur: {
    code: 'ur',
    nativeLabel: 'اردو',
    dir: 'rtl',
    nav: {
      shield: 'حفاظتی ڈھال',
      impact: 'اثرات کا حساب',
      hacks: 'گھریلو طریقے',
      community: 'کمیونٹی',
      profile: 'خاندانی پروفائل',
      askAi: 'AeroShield سے پوچھیں',
    },
    hero: {
      defenseLens: 'حفاظتی زاویہ',
      impactLens: 'اثرات کا زاویہ',
      stationLabel: 'مانیٹرنگ اسٹیشن',
      whoComparison: 'WHO محفوظ حد (15 µg/m³)',
      inversionActive: 'تھرمل انورژن فعال (<250m دھند پھنسی ہوئی)',
      inversionClear: 'دوپہر ہوا کی گردش فعال',
      mixingHeight: 'فضائی پرت کی بلندی',
      solarWindow: 'دوپہر ہواداری کا وقت',
      grapStatus: 'شہری انتباہ',
      editFamily: 'خاندانی پروفائل',
    },
    routine: {
      heading: 'روزانہ اسموگ ویو روٹین',
      subheading: 'صبح و شام کی زہریلی دھند اور دوپہر کی دھوپ کے مطابق خاندان کا عملی شیڈول۔',
      regenerateBtn: 'GenAI سے نیا پلان بنائیں',
      regenerating: 'تیار ہو رہا ہے...',
      focusPlaceholder: 'آج کا خاص نوٹ (مثلاً اسکول وین، بچے کی نیند)...',
      diurnalTitle: '24 گھنٹے کا PM2.5 گراف',
      diurnalNote: 'سبز حصہ دوپہر کا وہ وقت دکھاتا ہے جب دھوپ سے دھواں اوپر اٹھتا ہے۔',
    },
    impact: {
      heading: 'براہِ راست اثرات اور تحفظ کیلکولیٹر',
      subheading: 'پھیپھڑوں سے بچائے گئے زہریلے ذرات اور سڑک کے دھوئیں میں آج کی بچت۔',
      pmAvoided: 'PM2.5 سانس سے بچایا',
      cigarettesAvoided: 'بالواسطہ سگریٹ سے بچاؤ',
      emissionsSpared: 'گاڑیوں کا دھواں روکا',
      treeRelief: 'شہری درختوں کی مدد',
      readinessTitle: 'صاف ہوا تیاری اسکور',
    },
    hacks: {
      heading: 'کم خرچ گھریلو صاف ہوا لیب',
      subheading: 'مہنگی مشینوں کے بغیر گھر کی ہوا صاف رکھنے کے سائنسی اور آسان طریقے۔',
      activeInHome: 'گھر میں فعال',
      markActive: 'گھر میں فعال کریں',
      materialsTitle: 'درکار اشیاء',
      stepsTitle: 'مرحلہ وار طریقہ',
      mechanismTitle: 'سائنسی اصول',
      mythTitle: 'غلط فہمی کا ازالہ',
    },
    community: {
      heading: 'محلہ صاف ہوا کمیونٹی وال',
      subheading: 'قریبی خاندان جو روزمرہ کے چھوٹے اقدامات سے سردیوں کا اسموگ کم کر رہے ہیں۔',
      activeShieldsLabel: 'علاقے میں فعال خاندانی ڈھالیں',
      postPledgeTitle: 'اپنا عملی عہد شیئر کریں',
      submitPledge: 'عہد پوسٹ کریں',
      cheerLabel: 'حمایت',
      cheeredLabel: 'حمایت شدہ',
    },
    assistant: {
      title: 'AeroShield ماحولیاتی معاون',
      subtitle: 'آپ کے شہر کے لائیو AQI اور خاندانی پروفائل پر مبنی',
      disclaimer:
        'یہ صرف ماحولیاتی طرزِ زندگی کی رہنمائی ہے، طبی نسخہ نہیں۔ سانس کی تکلیف کی صورت میں ڈاکٹر سے رجوع کریں۔',
      placeholder: 'ماسک، بچوں کی حفاظت، کچن ایگزاسٹ یا کھڑکی کھولنے کے بارے میں پوچھیں...',
      send: 'بھیجیں',
      quickPrompts: [
        'کیا آج شیر خوار بچے کو اسٹرولر میں باہر لے جانا محفوظ ہے؟',
        'بچوں اور بزرگوں کے لیے درست N95 ماسک کیسے منتخب کریں؟',
        'باہر زیادہ اسموگ میں کچن کا دھواں کیسے نکالیں؟',
        'کیا دوپہر کی دھوپ میں کھڑکیاں کھولنا محفوظ ہے؟',
      ],
    },
  },
};
