import { Language, RouteId } from '../types';

export const LANGUAGE_OPTIONS: Array<{ code: Language; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'EN', nativeLabel: 'English' },
  { code: 'hi', label: 'हिं', nativeLabel: 'हिन्दी' },
  { code: 'gu', label: 'ગુજ', nativeLabel: 'ગુજરાતી' },
];

export interface TranslationStrings {
  brand: string;
  nav: Record<RouteId, string>;
  groups: {
    workspace: string;
    studios: string;
    manage: string;
  };
  common: {
    newProject: string;
    searchTools: string;
    searchPlaceholder: string;
    copy: string;
    copied: string;
    download: string;
    export: string;
    saveToProjects: string;
    saved: string;
    delete: string;
    edit: string;
    cancel: string;
    create: string;
    generate: string;
    generating: string;
    regenerate: string;
    reset: string;
    openTool: string;
    noResults: string;
    setupRequired: string;
    privacyTitle: string;
    privacyText: string;
    language: string;
    all: string;
    draft: string;
    inProgress: string;
    completed: string;
    idea: string;
    close: string;
    optional: string;
  };
  dashboard: {
    welcomeHeading: string;
    welcomeSub: string;
    startEditing: string;
    browseProjects: string;
    quickActionsTitle: string;
    aiToolsTitle: string;
    aiToolsSub: string;
    recentProjectsTitle: string;
    recentProjectsEmpty: string;
    recentProjectsEmptyCta: string;
    usageTitle: string;
    usageSubtitle: string;
    localStorageNote: string;
    statProjects: string;
    statGenerations: string;
    statCalendar: string;
    statLanguage: string;
  };
  toolDescriptions: Record<Exclude<RouteId, 'dashboard' | 'settings'>, string>;
}

const en: TranslationStrings = {
  brand: 'CREATORX AI',
  nav: {
    dashboard: 'Dashboard',
    'video-director': 'Video Director',
    'thumbnail-studio': 'Thumbnail Studio',
    'script-writer': 'Script Writer',
    'voiceover-studio': 'Voiceover Studio',
    'caption-studio': 'Caption Studio',
    'social-studio': 'Social Studio',
    'content-planner': 'Content Planner',
    projects: 'My Projects',
    settings: 'Settings',
  },
  groups: {
    workspace: 'Workspace',
    studios: 'Creator Studios',
    manage: 'Library',
  },
  common: {
    newProject: 'New Project',
    searchTools: 'Search tools',
    searchPlaceholder: 'Jump to a studio, tool, or page…',
    copy: 'Copy',
    copied: 'Copied',
    download: 'Download',
    export: 'Export',
    saveToProjects: 'Save to Projects',
    saved: 'Saved to Projects',
    delete: 'Delete',
    edit: 'Edit',
    cancel: 'Cancel',
    create: 'Create Project',
    generate: 'Generate',
    generating: 'Generating…',
    regenerate: 'Regenerate',
    reset: 'Reset',
    openTool: 'Open studio',
    noResults: 'No matching tools found.',
    setupRequired: 'Setup required',
    privacyTitle: 'Privacy notice',
    privacyText:
      'Uploaded videos, audio, and images are processed temporarily on the server solely to fulfill your request and are not saved to disk or retained in AI history. Your projects and calendar stay locally in your browser.',
    language: 'Language',
    all: 'All',
    draft: 'Draft',
    inProgress: 'In Progress',
    completed: 'Completed',
    idea: 'Idea',
    close: 'Close',
    optional: 'optional',
  },
  dashboard: {
    welcomeHeading: 'Create studio-grade videos without the guesswork',
    welcomeSub:
      'Direct raw footage, craft YouTube thumbnails and Reel covers, write multilingual scripts, synthesize voiceovers, format SRT captions, and plan every upload in one focused workspace.',
    startEditing: 'Open Video Director',
    browseProjects: 'My Projects',
    quickActionsTitle: 'Quick actions',
    aiToolsTitle: 'AI Creator Studios',
    aiToolsSub: 'Every studio supports English, Hindi, and Gujarati workflows.',
    recentProjectsTitle: 'Recent projects',
    recentProjectsEmpty:
      'You have no saved projects yet. Create one now or save output from any studio.',
    recentProjectsEmptyCta: 'Create first project',
    usageTitle: 'Workspace activity',
    usageSubtitle: 'Local usage counts recorded in this browser',
    localStorageNote: 'Stored locally in your browser · No subscription required',
    statProjects: 'Saved projects',
    statGenerations: 'AI runs',
    statCalendar: 'Planned items',
    statLanguage: 'Active language',
  },
  toolDescriptions: {
    'video-director':
      'Upload raw clips for frame-aware cut timelines, transitions, captions, and music direction.',
    'thumbnail-studio':
      'Design YouTube thumbnails and Instagram covers with presets, uploads, and AI concepts.',
    'script-writer':
      'Write YouTube videos, Shorts, Reels, storytelling, educational, and motivational scripts.',
    'voiceover-studio':
      'Convert scripts into natural WAV voiceovers in English, Hindi, and Gujarati.',
    'caption-studio':
      'Transcribe uploaded audio or segment scripts into ready-to-import SRT subtitles.',
    'social-studio':
      'Generate YouTube titles, descriptions, Instagram captions, hashtags, and posting plans.',
    'content-planner':
      'Build a weekly content calendar and track ideas from draft to completion.',
    projects: 'Organize, edit, search, and delete all saved creator deliverables locally.',
  },
};

const hi: TranslationStrings = {
  brand: 'CREATORX AI',
  nav: {
    dashboard: 'डैशबोर्ड',
    'video-director': 'वीडियो डायरेक्टर',
    'thumbnail-studio': 'थंबनेल स्टूडियो',
    'script-writer': 'स्क्रिप्ट राइटर',
    'voiceover-studio': 'वॉइसओवर स्टूडियो',
    'caption-studio': 'कैप्शन स्टूडियो',
    'social-studio': 'सोशल स्टूडियो',
    'content-planner': 'कंटेंट प्लानर',
    projects: 'मेरे प्रोजेक्ट्स',
    settings: 'सेटिंग्स',
  },
  groups: {
    workspace: 'वर्कस्पेस',
    studios: 'क्रिएटर स्टूडियो',
    manage: 'लाइब्रेरी',
  },
  common: {
    newProject: 'नया प्रोजेक्ट',
    searchTools: 'टूल्स खोजें',
    searchPlaceholder: 'स्टूडियो या टूल खोजें…',
    copy: 'कॉपी करें',
    copied: 'कॉपी हो गया',
    download: 'डाउनलोड',
    export: 'एक्सपोर्ट',
    saveToProjects: 'प्रोजेक्ट में सेव करें',
    saved: 'सेव हो गया',
    delete: 'हटाएं',
    edit: 'बदलें',
    cancel: 'रद्द करें',
    create: 'प्रोजेक्ट बनाएं',
    generate: 'जेनरेट करें',
    generating: 'तैयार हो रहा है…',
    regenerate: 'फिर से बनाएं',
    reset: 'रीसेट',
    openTool: 'स्टूडियो खोलें',
    noResults: 'कोई मिलता हुआ टूल नहीं मिला।',
    setupRequired: 'सेटअप आवश्यक है',
    privacyTitle: 'गोपनीयता सूचना',
    privacyText:
      'अपलोड किए गए वीडियो, ऑडियो और इमेज केवल आपके अनुरोध को पूरा करने के लिए अस्थायी रूप से प्रोसेस होते हैं और डिस्क पर सेव नहीं किए जाते। आपके प्रोजेक्ट्स आपके ब्राउज़र में लोकली सेव रहते हैं।',
    language: 'भाषा',
    all: 'सभी',
    draft: 'ड्राफ्ट',
    inProgress: 'चालू है',
    completed: 'पूरा हुआ',
    idea: 'आइडिया',
    close: 'बंद करें',
    optional: 'वैकल्पिक',
  },
  dashboard: {
    welcomeHeading: 'बिना अनुमान के स्टूडियो-क्वालिटी वीडियो बनाएं',
    welcomeSub:
      'रॉ वीडियो डायरेक्ट करें, YouTube थंबनेल और Instagram कवर डिज़ाइन करें, बहुभाषी स्क्रिप्ट लिखें, वॉइसओवर बनाएं, SRT कैप्शन तैयार करें और हफ्ते भर की पोस्टिंग प्लान करें।',
    startEditing: 'वीडियो डायरेक्टर खोलें',
    browseProjects: 'मेरे प्रोजेक्ट्स',
    quickActionsTitle: 'त्वरित कार्य',
    aiToolsTitle: 'AI क्रिएटर स्टूडियो',
    aiToolsSub: 'हर स्टूडियो अंग्रेज़ी, हिंदी और गुजराती में काम करता है।',
    recentProjectsTitle: 'हाल के प्रोजेक्ट्स',
    recentProjectsEmpty:
      'अभी कोई प्रोजेक्ट सेव नहीं है। नया बनाएं या किसी भी स्टूडियो का परिणाम सेव करें।',
    recentProjectsEmptyCta: 'पहला प्रोजेक्ट बनाएं',
    usageTitle: 'वर्कस्पेस गतिविधि',
    usageSubtitle: 'इस ब्राउज़र में दर्ज लोकल उपयोग आंकड़े',
    localStorageNote: 'ब्राउज़र में लोकली सेव · कोई सब्सक्रिप्शन आवश्यक नहीं',
    statProjects: 'सेव प्रोजेक्ट्स',
    statGenerations: 'AI रन',
    statCalendar: 'प्लान किए आइटम',
    statLanguage: 'सक्रिय भाषा',
  },
  toolDescriptions: {
    'video-director':
      'कट्स, ट्रांज़िशन, कैप्शन और म्यूज़िक दिशा के साथ टाइमस्टैम्प एडिटिंग प्लान बनाएं।',
    'thumbnail-studio':
      'प्रीसेट, अपलोड और AI कॉन्सेप्ट्स के साथ YouTube थंबनेल और Instagram कवर बनाएं।',
    'script-writer':
      'YouTube वीडियो, Shorts, Reels, स्टोरीटेलिंग और एजुकेशनल स्क्रिप्ट लिखें।',
    'voiceover-studio':
      'अंग्रेज़ी, हिंदी और गुजराती में स्क्रिप्ट को प्राकृतिक WAV वॉइसओवर में बदलें।',
    'caption-studio':
      'ऑडियो ट्रांसक्राइब करें या स्क्रिप्ट को SRT सबटाइटल में बदलें।',
    'social-studio':
      'YouTube टाइटल, डिस्क्रिप्शन, Instagram कैप्शन, हैशटैग और पोस्टिंग प्लान बनाएं।',
    'content-planner':
      'साप्ताहिक कंटेंट कैलेंडर बनाएं और ड्राफ्ट से पूरा होने तक ट्रैक करें।',
    projects: 'अपने सभी सेव किए गए प्रोजेक्ट्स देखें, एडिट करें और व्यवस्थित करें।',
  },
};

const gu: TranslationStrings = {
  brand: 'CREATORX AI',
  nav: {
    dashboard: 'ડેશબોર્ડ',
    'video-director': 'વિડિયો ડિરેક્ટર',
    'thumbnail-studio': 'થંબનેલ સ્ટુડિયો',
    'script-writer': 'સ્ક્રિપ્ટ રાઇટર',
    'voiceover-studio': 'વૉઇસઓવર સ્ટુડિયો',
    'caption-studio': 'કેપ્શન સ્ટુડિયો',
    'social-studio': 'સોશિયલ સ્ટુડિયો',
    'content-planner': 'કન્ટેન્ટ પ્લાનર',
    projects: 'મારા પ્રોજેક્ટ્સ',
    settings: 'સેટિંગ્સ',
  },
  groups: {
    workspace: 'વર્કસ્પેસ',
    studios: 'ક્રિએટર સ્ટુડિયો',
    manage: 'લાઇબ્રેરી',
  },
  common: {
    newProject: 'નવો પ્રોજેક્ટ',
    searchTools: 'ટૂલ્સ શોધો',
    searchPlaceholder: 'સ્ટુડિયો અથવા ટૂલ શોધો…',
    copy: 'કોપી કરો',
    copied: 'કોપી થયું',
    download: 'ડાઉનલોડ',
    export: 'એક્સપોર્ટ',
    saveToProjects: 'પ્રોજેક્ટમાં સેવ કરો',
    saved: 'સેવ થયું',
    delete: 'કાઢી નાખો',
    edit: 'ફેરફાર કરો',
    cancel: 'રદ કરો',
    create: 'પ્રોજેક્ટ બનાવો',
    generate: 'જનરેટ કરો',
    generating: 'તૈયાર થઈ રહ્યું છે…',
    regenerate: 'ફરીથી બનાવો',
    reset: 'રીસેટ',
    openTool: 'સ્ટુડિયો ખોલો',
    noResults: 'કોઈ મેળ ખાતું ટૂલ મળ્યું નથી.',
    setupRequired: 'સેટઅપ જરૂરી છે',
    privacyTitle: 'ગોપનીયતા સૂચના',
    privacyText:
      'અપલોડ કરેલા વિડિયો, ઓડિયો અને ઇમેજ ફક્ત તમારી વિનંતી પૂર્ણ કરવા માટે અસ્થાયી રૂપે પ્રોસેસ થાય છે અને ડિસ્ક પર સેવ થતા નથી. તમારા પ્રોજેક્ટ્સ તમારા બ્રાઉઝરમાં લોકલી સેવ રહે છે.',
    language: 'ભાષા',
    all: 'બધા',
    draft: 'ડ્રાફ્ટ',
    inProgress: 'ચાલુ છે',
    completed: 'પૂર્ણ',
    idea: 'આઇડિયા',
    close: 'બંધ કરો',
    optional: 'વૈકલ્પિક',
  },
  dashboard: {
    welcomeHeading: 'સ્ટુડિયો-ગ્રેડ વિડિયો સરળતાથી બનાવો',
    welcomeSub:
      'રો વિડિયો ડિરેક્ટ કરો, YouTube થંબનેલ અને Instagram કવર ડિઝાઇન કરો, ગુજરાતી/હિન્દી/અંગ્રેજી સ્ક્રિપ્ટ લખો, વૉઇસઓવર બનાવો, SRT કેપ્શન તૈયાર કરો અને સાપ્તાહિક પ્લાન બનાવો.',
    startEditing: 'વિડિયો ડિરેક્ટર ખોલો',
    browseProjects: 'મારા પ્રોજેક્ટ્સ',
    quickActionsTitle: 'ઝડપી કાર્યો',
    aiToolsTitle: 'AI ક્રિએટર સ્ટુડિયો',
    aiToolsSub: 'દરેક સ્ટુડિયો અંગ્રેજી, હિન્દી અને ગુજરાતીમાં ઉપલબ્ધ છે.',
    recentProjectsTitle: 'તાજેતરના પ્રોજેક્ટ્સ',
    recentProjectsEmpty:
      'હજી કોઈ પ્રોજેક્ટ સેવ નથી. નવો બનાવો અથવા કોઈપણ સ્ટુડિયોનું પરિણામ સેવ કરો.',
    recentProjectsEmptyCta: 'પહેલો પ્રોજેક્ટ બનાવો',
    usageTitle: 'વર્કસ્પેસ પ્રવૃત્તિ',
    usageSubtitle: 'આ બ્રાઉઝરમાં નોંધાયેલ લોકલ ઉપયોગ આંકડા',
    localStorageNote: 'બ્રાઉઝરમાં લોકલી સેવ · કોઈ સબ્સ્ક્રિપ્શન જરૂરી નથી',
    statProjects: 'સેવ પ્રોજેક્ટ્સ',
    statGenerations: 'AI રન',
    statCalendar: 'પ્લાન કરેલા આઇટમ',
    statLanguage: 'સક્રિય ભાષા',
  },
  toolDescriptions: {
    'video-director':
      'કટ્સ, ટ્રાન્ઝિશન, કેપ્શન અને મ્યુઝિક સૂચનો સાથે ટાઇમસ્ટેમ્પ એડિટિંગ પ્લાન બનાવો.',
    'thumbnail-studio':
      'પ્રીસેટ્સ, અપલોડ અને AI કોન્સેપ્ટ્સ સાથે YouTube થંબનેલ અને Instagram કવર બનાવો.',
    'script-writer':
      'YouTube વિડિયો, Shorts, Reels, સ્ટોરીટેલિંગ અને એજ્યુકેશનલ સ્ક્રિપ્ટ લખો.',
    'voiceover-studio':
      'અંગ્રેજી, હિન્દી અને ગુજરાતીમાં સ્ક્રિપ્ટને કુદરતી WAV વૉઇસઓવરમાં ફેરવો.',
    'caption-studio':
      'ઓડિયો ટ્રાન્સક્રાઇબ કરો અથવા સ્ક્રિપ્ટને SRT સબટાઇટલમાં બદલો.',
    'social-studio':
      'YouTube ટાઇટલ, ડિસ્ક્રિપ્શન, Instagram કેપ્શન, હેશટેગ અને પોસ્ટિંગ પ્લાન બનાવો.',
    'content-planner':
      'સાપ્તાહિક કન્ટેન્ટ કેલેન્ડર બનાવો અને ડ્રાફ્ટથી પૂર્ણ થવા સુધી ટ્રેક કરો.',
    projects: 'તમારા બધા સેવ કરેલા પ્રોજેક્ટ્સ જુઓ, સંપાદિત કરો અને ગોઠવો.',
  },
};

const TRANSLATIONS: Record<Language, TranslationStrings> = { en, hi, gu };

export function getTranslations(lang: Language): TranslationStrings {
  return TRANSLATIONS[lang] || en;
}

export const WEEKDAYS: Record<Language, string[]> = {
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  hi: ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'],
  gu: ['સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ', 'રવિ'],
};
