export type LocaleCode = 'en' | 'fr' | 'hi' | 'es';

export interface LocaleStrings {
  code: LocaleCode;
  nativeName: string;
  eli5Badge: string;
  storyTab: string;
  predictTab: string;
  mythTab: string;
  everydayPicture: string;
  tryRightNow: string;
  stepPrefix: string;
  startLearning: string;
  learnHubHeading: string;
  learnHubSub: string;
  askAiLabel: string;
  a11yMenuLabel: string;
}

export const LOCALE_CATALOG: Record<LocaleCode, LocaleStrings> = {
  en: {
    code: 'en',
    nativeName: 'English',
    eli5Badge: 'Simple Guide (ELI5)',
    storyTab: '3-Step Picture',
    predictTab: 'Predict & Win',
    mythTab: 'Myth vs Real',
    everydayPicture: 'Everyday picture:',
    tryRightNow: 'Try this right now:',
    stepPrefix: 'Step',
    startLearning: 'Start Learning (44 Live Sims)',
    learnHubHeading: 'Formulas, Periodic Table & Glossary',
    learnHubSub: 'Plain-English ELI5 analogies, interactive formula sliders, element synthesis, and verified CERN & NASA citations.',
    askAiLabel: 'AI Physics Sim Bot',
    a11yMenuLabel: 'Accessibility, Units & Language',
  },
  fr: {
    code: 'fr',
    nativeName: 'Français (CERN)',
    eli5Badge: 'Guide Simple (ELI5)',
    storyTab: 'Image en 3 étapes',
    predictTab: 'Prédire & Gagner',
    mythTab: 'Mythe vs Réalité',
    everydayPicture: 'Image du quotidien :',
    tryRightNow: 'Essayez maintenant :',
    stepPrefix: 'Étape',
    startLearning: 'Commencer (44 Simus)',
    learnHubHeading: 'Formules, Tableau Périodique & Glossaire',
    learnHubSub: 'Analogies claires, équations interactives du CERN et de la NASA, synthèse nucléaire et références vérifiées.',
    askAiLabel: 'Assistant IA Physique',
    a11yMenuLabel: 'Accessibilité, Unités & Langue',
  },
  hi: {
    code: 'hi',
    nativeName: 'हिन्दी (Hindi)',
    eli5Badge: 'आसान भाषा गाइड (ELI5)',
    storyTab: '3-चरण चित्र',
    predictTab: 'अनुमान लगाएं',
    mythTab: 'मिथक बनाम सच',
    everydayPicture: 'सरल उदाहरण:',
    tryRightNow: 'अभी आज़माएं:',
    stepPrefix: 'चरण',
    startLearning: 'सीखना शुरू करें (44 सिम)',
    learnHubHeading: 'भौतिक सूत्र, आवर्त सारणी और शब्दावली',
    learnHubSub: 'आसान भाषा में ELI5 व्याख्या, लाइव स्लाइडर समीकरण, तत्व निर्माण और CERN/NASA प्रमाणित डेटा।',
    askAiLabel: 'AI भौतिकी बॉट',
    a11yMenuLabel: 'सुलभता, इकाइयाँ और भाषा',
  },
  es: {
    code: 'es',
    nativeName: 'Español',
    eli5Badge: 'Guía Simple (ELI5)',
    storyTab: 'Imagen en 3 pasos',
    predictTab: 'Predecir y Ganar',
    mythTab: 'Mito vs Realidad',
    everydayPicture: 'Imagen cotidiana:',
    tryRightNow: 'Pruébalo ahora:',
    stepPrefix: 'Paso',
    startLearning: 'Empezar (44 Sims)',
    learnHubHeading: 'Fórmulas, Tabla Periódica y Glosario',
    learnHubSub: 'Analogías cotidianas, fórmulas interactivas, síntesis nuclear y referencias científicas verificadas de CERN y NASA.',
    askAiLabel: 'Copiloto IA Física',
    a11yMenuLabel: 'Accesibilidad, Unidades e Idioma',
  },
};

export function getLocaleStrings(code?: LocaleCode): LocaleStrings {
  if (!code || !LOCALE_CATALOG[code]) return LOCALE_CATALOG.en;
  return LOCALE_CATALOG[code];
}
