export type Locale = "en" | "hi" | "or";

export type TranslationMap = typeof en;

const en = {
  // Messages
  messages_welcome:
    "Hi! I am Zeevaan, your AI Health Assistant.\n\nBefore we begin, may I know your name?",
  messages_askAge: "How old are you? (Please enter your age)",
  messages_niceToMeet: "Nice to meet you, {{name}}! ",
  messages_pleaseValidAge: "Please enter a valid age (e.g., 25).",
  messages_gotItAge: "Got it, you are {{age}} years old. What is your gender?",
  messages_pleaseSelectGender: "Please select Male, Female, or Other.",
  messages_thankYouProblem:
    "Thank you, {{name}}! \n\nWhat problem are you facing today? You can type it or tap a quick option below.",
  messages_feverDuration:
    "Oh! You are suffering from fever. Since how many days?",
  messages_medicationTaken: "Have you taken any medication?",
  messages_commonColdQ:
    "Is it only fever or associated with common cold / running nose / sneezing?",
  messages_coldSeverity: "Is the common cold mild, moderate or severe?",
  messages_cough: "Is it associated with cough?",
  messages_coughType: "Is the cough wet or dry?",
  messages_bodyPain: "Do you have body pain / muscle pain / joint pain?",
  messages_bodyPainSeverity: "Is the body pain mild or moderate?",
  messages_headache: "Is it associated with headache?",
  messages_headacheSeverity: "Is the headache mild or moderate?",
  messages_throatPain: "Is it associated with throat pain?",
  messages_weakness: "Is it associated with weakness?",
  messages_vomiting: "Is it associated with vomiting?",
  messages_notedVomiting:
    "Noted. Let's understand your vomiting symptoms better.",
  messages_notedToothPain:
    "Noted. I will prepare treatment for your tooth pain.",
  messages_notedOralUlcer:
    "Noted. Let's plan treatment for your oral sore/ulcer.",
  messages_recurringOralUlcer:
    "Are these oral ulcers recurring?",
  messages_notedConstipation:
    "Noted. Let me check your constipation severity.",
  messages_constipationSevereQ:
    "Is the constipation severe?",
  messages_notedInjury:
    "Noted. Let me assess injury severity for treatment.",
  messages_notedEarPain:
    "Noted. Preparing treatment for ear pain (Otitis Media).",
  messages_notedPainFlow:
    "Noted. Let me understand your pain better.",
  messages_painSwellingQ:
    "Is it associated with swelling?",
  messages_painBurningTinglingQ:
    "Is it associated with burning or tingling sensation?",
  messages_injurySeverityQ:
    "Please select injury severity: Mild, Moderate, or Severe.",
  messages_vomitingSeverity: "Is your vomiting mild or severe?",
  messages_pleaseVomitingSeverity: "Please choose: Mild or Severe.",
  messages_burningMicturition:
    "Is it associated with burning micturition / urination?",
  messages_gastritis:
    "Do you have any gastric issues / acidity / stomach burning?",
  messages_gastritisSeverity:
    "Is the gastric problem mild, moderate or severe?",
  messages_feverProfileLong:
    "Since your fever is persisting for long, you must get your Fever Profile Test done. Shall I include it in your prescription?",
  messages_feverProfileRecommended:
    "Would you like to get a Fever Profile Test done? (Recommended for better diagnosis)",
  messages_showDiscomfort:
    "I understand. Could you show me exactly where you're feeling this discomfort on the model below?",
  messages_painVomiting: "Is the pain associated with vomiting?",
  messages_painNausea: "Is it associated with nausea?",
  messages_painHeadache: "Is it associated with headache?",
  messages_painHeadReeling: "Is it associated with head reeling / dizziness?",
  messages_painChest: "Is it associated with chest pain?",
  messages_painBloating: "Is it associated with bloating / fullness?",
  messages_painSeverityRate:
    "How would you rate the severity of your abdominal pain?",
  messages_painPersists:
    "Is the severe pain persisting even after initial medication / treatment?",
  messages_pleaseDuration:
    "Please choose: less than 5 days or more than 5 days.",
  messages_pleaseYesNo: "Please answer Yes, No, or Skip.",
  messages_pleaseSeverity: "Please choose: Mild, Moderate, or Severe.",
  messages_pleaseSeverity2: "Please choose: Mild or Moderate.",
  messages_pleaseWetDry: "Please choose: Wet or Dry.",
  messages_pleaseAbdominalRegion:
    "Please select an abdominal region from the options above.",
  messages_feverProfileAdvise:
    "Since your fever is persisting for more than 5 days and you are already taking medication, I strongly advise you to get a Fever Profile Test done.",
  messages_notedCommonCold:
    "Noted. Let's understand your common cold symptoms better.",
  messages_notedCough:
    "Noted. Let's understand your cough symptoms better.",
  messages_notedFeverAlong:
    "Noted! Let me also check if you have fever along with {{symptom}}. Let's go through the questions one by one.",
  messages_notedPainIn:
    "Noted — pain in the {{region}}. Let me check for associated symptoms.",
  messages_notedPainSeverity:
    "Noted — pain in the {{bodyPart}} (severity {{level}}/10). Let me check for associated symptoms.",
  messages_severePainNoted:
    "Severe pain noted. I will include stronger pain management in your treatment.",
  messages_persistentSeverePain:
    "Persistent severe pain — I will add additional pain relief medications and recommend specialist consultation.",
  messages_herePrescription: "Here is your detailed prescription:",
  messages_hereRecovery:
    "Here is a personalized recovery plan to get you back to 100%. I've also curated a care package that can be delivered by this afternoon.",
  messages_hereTreatment: "Here is your detailed treatment plan:",

  // Chips (labels only; values stay in code)
  chips_yes: "Yes",
  chips_no: "No",
  chips_skip: "Skip",
  chips_less5days: "< 5 days",
  chips_more5days: "> 5 days",
  chips_mild: "Mild",
  chips_moderate: "Moderate",
  chips_severe: "Severe",
  chips_mildGastritis: "Mild (Gastritis)",
  chips_wet: "Wet",
  chips_dry: "Dry",
  chips_male: "Male",
  chips_female: "Female",
  chips_other: "Other",
  chips_fever: "Fever",
  chips_commonCold: "Common Cold",
  chips_cough: "Cough",
  chips_vomiting: "Vomiting",
  chips_toothPain: "Tooth Pain",
  chips_oralUlcer: "Oral Sore/Ulcer",
  chips_constipation: "Constipation",
  chips_injury: "Injury",
  chips_earPain: "Ear Pain",
  chips_pain: "Pain",
  chips_abdominalPain: "Abdominal Pain",
  chips_rightHypochondrium: "Right Hypochondrium",
  chips_epigastric: "Epigastric Region",
  chips_leftHypochondrium: "Left Hypochondrium",
  chips_rightLumbar: "Right Lumbar",
  chips_umbilical: "Umbilical Region",
  chips_leftLumbar: "Left Lumbar",
  chips_rightIliac: "Right Iliac Region",
  chips_hypogastrium: "Hypogastrium",
  chips_leftIliac: "Left Iliac Region",

  // Placeholders
  placeholder_listening: "Listening...",
  placeholder_name: "Enter your name...",
  placeholder_age: "Enter your age...",
  placeholder_gender: "Male / Female / Other",
  placeholder_disease: "e.g. Fever, Common Cold, Stomach Pain...",
  placeholder_duration: "< 5 days or > 5 days",
  placeholder_severity3: "Mild / Moderate / Severe",
  placeholder_severity2: "Mild / Moderate",
  placeholder_coughType: "Wet / Dry",
  placeholder_vomitingSeverity: "Mild / Severe",
  placeholder_yesNo: "Yes / No / Skip",
  placeholder_regionAbove: "Select region above...",
  placeholder_typeHere: "Type here...",

  // Header
  header_today: "Today",
  header_newChat: "New Chat",
  header_history: "History",
  header_darkMode: "Dark Mode",
  header_lightMode: "Light Mode",
  header_startNewChat: "Start New Chat",
  header_readAloud: "Read aloud",

  // Widget / Body map
  widget_abdominalPainMap: "Abdominal Pain Map",
  widget_interactiveBodyMap: "Interactive Body Map",
  widget_painArea: "Pain Area",
  widget_condition: "Condition",
  bodyMap_bodyRegion: "Body region",
  bodyMap_abdominalRegion: "Abdominal region",

  // Recovery plan
  recovery_title: "Your Recovery Plan",
  recovery_now: "Now",
  recovery_hydrate: "Hydrate (500ml Water)",
  recovery_hydrateDesc: "Flush out toxins and keep mucous membranes moist.",
  recovery_tonight: "Tonight",
  recovery_melatonin: "Melatonin 5mg",
  recovery_melatoninDesc: "Rest is critical for immune response.",
  recovery_tomorrow: "Tomorrow 9 AM",
  recovery_symptomCheck: "Symptom Check-in",
  recovery_connectSpecialist: "Connect with a Specialist",
  recovery_recommended: "Recommended",
  recovery_kitTitle: "Zeevaan Cold Relief Kit",
  recovery_kitDesc:
    "Organic herbal tea blend, Vitamin C booster, and soothing lozenges.",
  recovery_arrivesBy: "Arrives by 4 PM Today",
  recovery_buyCarePackage: "Buy Care Package",

  // Prescription
  prescription_title: "Your Prescription",
  prescription_aiGenerated: "AI-Generated • For reference only",
  prescription_verified: "VERIFIED",
  prescription_patient: "Patient",
  prescription_age: "Age",
  prescription_date: "Date",
  prescription_condition: "Condition",
  prescription_siteOfPain: "Site of Pain:",
  prescription_reportedSymptoms: "Reported Symptoms",
  prescription_injections: "Injections (STAT)",
  prescription_oralMeds: "Oral Medications",
  prescription_prescribedMeds: "Prescribed Medicines",
  prescription_items: "items",
  prescription_labTests: "Lab Tests Advised",
  prescription_investigations: "Investigations Required",
  prescription_disclaimer:
    "This is an AI-generated suggestion. Consult a doctor before use.",
  prescription_savePdf: "Save PDF",
};

const hi: TranslationMap = {
  ...en,
  messages_welcome:
    "नमस्ते! मैं ज़ीवन हूं, आपका AI स्वास्थ्य सहायक।\n\nशुरू करने से पहले, कृपया अपना नाम बताएं?",
  messages_askAge: "आपकी उम्र क्या है? (कृपया अपनी उम्र लिखें)",
  messages_niceToMeet: "आपसे मिलकर अच्छा लगा, {{name}}! ",
  messages_pleaseValidAge: "कृपया सही उम्र लिखें (जैसे 25)।",
  messages_gotItAge: "समझ गया, आप {{age}} साल के हैं। आपका लिंग क्या है?",
  messages_pleaseSelectGender: "कृपया पुरुष, महिला या अन्य चुनें।",
  messages_thankYouProblem:
    "धन्यवाद, {{name}}! \n\nआज आपको क्या समस्या हो रही है? आप टाइप कर सकते हैं या नीचे विकल्प चुन सकते हैं।",
  messages_feverDuration: "आपको बुखार है। कितने दिनों से?",
  messages_medicationTaken: "क्या आपने कोई दवा ली है?",
  messages_pleaseYesNo: "कृपया हां, ना या छोड़ें चुनें।",
  messages_pleaseSeverity: "कृपया हल्का, मध्यम या गंभीर चुनें।",
  chips_yes: "हां",
  chips_no: "ना",
  chips_skip: "छोड़ें",
  chips_male: "पुरुष",
  chips_female: "महिला",
  chips_other: "अन्य",
  chips_fever: "बुखार",
  chips_commonCold: "जुकाम",
  chips_abdominalPain: "पेट दर्द",
  placeholder_name: "अपना नाम लिखें...",
  placeholder_age: "अपनी उम्र लिखें...",
  header_today: "आज",
  header_newChat: "नया चैट",
  header_history: "इतिहास",
  header_darkMode: "डार्क मोड",
  header_lightMode: "लाइट मोड",
  header_startNewChat: "नया चैट शुरू करें",
  recovery_title: "आपकी रिकवरी योजना",
  recovery_connectSpecialist: "विशेषज्ञ से जुड़ें",
  prescription_title: "आपका नुस्खा",
  prescription_patient: "मरीज़",
  prescription_age: "उम्र",
  prescription_date: "तारीख",
  prescription_condition: "स्थिति",
};

const or: TranslationMap = {
  ...en,
  messages_welcome:
    "ନମସ୍କାର! ମୁଁ ଜୀବନ, ଆପଣଙ୍କର AI ସ୍ୱାସ୍ଥ୍ୟ ସହାୟକ।\n\nରମ୍ଭ କରିବାପୂର୍ବରୁ, ଦୟାକରି ଆପଣଙ୍କ ନାମ କହନ୍ତୁ?",
  messages_askAge: "ଆପଣଙ୍କ ବୟସ କେତେ? (ଦୟାକରି ବୟସ ଲେଖନ୍ତୁ)",
  messages_niceToMeet: "ଆପଣଙ୍କୁ ଦେଖି ଭଲ ଲାଗିଲା, {{name}}! ",
  messages_pleaseValidAge: "ଦୟାକରି ସଠିକ୍ ବୟସ ଲେଖନ୍ତୁ (ଯେପରିକି ୨୫)।",
  messages_gotItAge: "ବୁଝିଲି, ଆପଣ {{age}} ବର୍ଷର। ଆପଣଙ୍କ ଲିଙ୍ଗ କଣ?",
  messages_pleaseSelectGender: "ଦୟାକରି ପୁରୁଷ, ମହିଳା କିମ୍ବା ଅନ୍ୟ ବାଛନ୍ତୁ।",
  messages_thankYouProblem:
    "ଧନ୍ୟବାଦ, {{name}}! \n\nଆଜି ଆପଣଙ୍କୁ କି ସମସ୍ୟା ହେଉଛି? ଆପଣ ଟାଇପ୍ କରିପାରିବେ କିମ୍ବା ତଳେ ବିକଳ୍ପ ବାଛିପାରିବେ।",
  messages_feverDuration: "ଆପଣଙ୍କୁ ଜ୍ୱର। କେତେ ଦିନରୁ?",
  messages_medicationTaken: "ଆପଣ କିଛି ଔଷଧ ନେଇଛନ୍ତି କି?",
  messages_pleaseYesNo: "ଦୟାକରି ହଁ, ନା କିମ୍ବା ଛାଡିଦିଅନ୍ତୁ ବାଛନ୍ତୁ।",
  chips_yes: "ହଁ",
  chips_no: "ନା",
  chips_skip: "ଛାଡିଦିଅନ୍ତୁ",
  chips_male: "ପୁରୁଷ",
  chips_female: "ମହିଳା",
  chips_other: "ଅନ୍ୟ",
  chips_fever: "ଜ୍ୱର",
  chips_commonCold: "ଥଣ୍ଡା",
  chips_abdominalPain: "ପେଟ ଯନ୍ତ୍ରଣା",
  placeholder_name: "ନାମ ଲେଖନ୍ତୁ...",
  placeholder_age: "ବୟସ ଲେଖନ୍ତୁ...",
  header_today: "ଆଜି",
  header_newChat: "ନୂଆ ଚାଟ୍",
  header_history: "ଇତିହାସ",
  header_darkMode: "ଡାର୍କ ମୋଡ୍",
  header_lightMode: "ଲାଇଟ୍ ମୋଡ୍",
  header_startNewChat: "ନୂଆ ଚାଟ୍ ଆରମ୍ଭ କରନ୍ତୁ",
  recovery_title: "ଆପଣଙ୍କ ପୁନରୁଦ୍ଧାର ଯୋଜନା",
  recovery_connectSpecialist: "ବିଶେଷଜ୍ଞଙ୍କ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ",
  prescription_title: "ଆପଣଙ୍କ ପ୍ରେସ୍କ୍ରିପସନ୍",
  prescription_patient: "ରୋଗୀ",
  prescription_age: "ବୟସ",
  prescription_date: "ତାରିଖ",
  prescription_condition: "ଅବସ୍ଥା",
};

export const translations: Record<Locale, TranslationMap> = { en, hi, or };

/** Get translation by dot-style key (e.g. "messages.welcome"). Supports {{var}} interpolation. */
export function getTranslation(
  locale: Locale,
  key: string,
  vars?: Record<string, string>,
): string {
  const flatKey = key.replace(/\./g, "_");
  const map = translations[locale] ?? en;
  let text =
    (map as Record<string, string>)[flatKey] ??
    (en as Record<string, string>)[flatKey] ??
    key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), v);
    }
  }
  return text;
}

