"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useRouter } from "next/navigation";
import { Clock, Mic, ArrowUp, RefreshCw, Volume2 } from "lucide-react";
import { ChatMessage } from "@/components/chat-message";
import { InteractiveBodyMap } from "@/components/interactive-body-map";
import { DiagnosticPossibilities } from "@/components/diagnostic-possibilities";
import { RecoveryPlan } from "@/components/recovery-plan";
import { PrescriptionCard } from "@/components/prescription-card";
import { ZeevaanLogo } from "@/components/zeevaan-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguagePicker } from "@/components/language-picker";
import { useTranslations } from "@/lib/use-translations";
import { useTTS, TTS_STORAGE_KEYS } from "@/lib/use-tts";
import { TTSSettings } from "@/components/tts-settings";
import { useAuth } from "@/components/auth-provider";
import { createConsultation } from "@/lib/consultations/api";
import type {
  ConsultationApproval,
  ConsultationStatus,
  CreateConsultationInput,
  PrescriptionItem,
} from "@/lib/types/consultation";

/* ─────────────────────────  Types  ───────────────────────── */

type Stage =
  | "ask-name"
  | "ask-age"
  | "ask-gender"
  | "disease"
  | "fever-flow"
  | "abdominal-pain-flow"
  | "vomiting-flow"
  | "oral-ulcer-flow"
  | "cough-only-flow"
  | "constipation-flow"
  | "injury-flow"
  | "pain-flow"
  | "complete";

type FeverStep =
  | "duration"
  | "medication-taken"
  | "common-cold"
  | "cold-severity"
  | "cough"
  | "cough-type"
  | "body-pain"
  | "headache"
  | "throat-pain"
  | "weakness"
  | "gastritis"
  | "gastritis-severity"
  | "fever-profile-test";

type AbdominalPainStep =
  | "pain-location"
  | "associated-vomiting"
  | "associated-nausea"
  | "associated-headache"
  | "associated-headreeling"
  | "associated-chest-pain"
  | "associated-bloating"
  | "pain-severity"
  | "pain-persists";

type VomitingSeverity = "mild" | "severe" | null;
type PainStep = "swelling" | "burning-tingling";

interface FeverAnswers {
  duration: "<5days" | ">5days" | null;
  medicationTaken: boolean | null;
  commonCold: boolean | null;
  coldSeverity: "mild" | "moderate" | "severe" | null;
  cough: boolean | null;
  coughType: "wet" | "dry" | null;
  bodyPain: boolean | null;
  headache: boolean | null;
  throatPain: boolean | null;
  weakness: boolean | null;
  feverProfileTest: boolean | null;
  gastritis: boolean | null;
  gastritisSeverity: "mild" | "moderate" | "severe" | null;
}

interface AbdominalPainAnswers {
  painLocation: string | null;
  vomiting: boolean | null;
  nausea: boolean | null;
  headache: boolean | null;
  headreeling: boolean | null;
  chestPain: boolean | null;
  bloating: boolean | null;
  painSeverity: "mild" | "moderate" | "severe" | null;
  painPersists: boolean | null;
}

interface PainAnswers {
  swelling: boolean | null;
  burningTingling: boolean | null;
}

interface BubbleChip {
  label: string;
  value: string;
}

type ChipSetId =
  | "yesNo"
  | "duration"
  | "severity"
  | "severity2"
  | "coughType"
  | "gender"
  | "disease"
  | "abdominalRegion"
  | "painSeverity"
  | "vomitingSeverity";

interface BubbleMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  chips?: BubbleChip[];
  widget?: "body-map" | "diagnostics" | "recovery" | "prescription";
  widgetProps?: Record<string, unknown>;
  /** When set, message text is resolved from t(textKey, textVars) at render time so it reacts to locale. */
  textKey?: string;
  textVars?: Record<string, string>;
  /** When set, chips are resolved from getChipsForSet(chipSet, t) at render time so they react to locale. */
  chipSet?: ChipSetId;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onend: ((this: SpeechRecognitionLike, ev: Event) => unknown) | null;
  onerror: ((this: SpeechRecognitionLike, ev: SpeechRecognitionErrorEventLike) => unknown) | null;
  onresult: ((this: SpeechRecognitionLike, ev: SpeechRecognitionEventLike) => unknown) | null;
  onstart: ((this: SpeechRecognitionLike, ev: Event) => unknown) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionConstructorLike {
  new (): SpeechRecognitionLike;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructorLike;
    webkitSpeechRecognition?: SpeechRecognitionConstructorLike;
  }
}

function toPrescriptionItems(
  items: PrescriptionMedicine[]
): PrescriptionItem[] {
  return items.map((item) => ({
    id: item.key,
    name: item.name,
    dosage: item.dosage,
    timing: item.timing,
  }));
}

function yesNoAnswerLabel(value: boolean | null, t: TFunc) {
  if (value === true) return t("chips_yes");
  if (value === false) return t("chips_no");
  return t("chips_skip");
}

function buildFeverQuestionnaire(
  answers: FeverAnswers,
  conditionLabel: string,
  symptoms: string[],
  t: TFunc
): CreateConsultationInput["questionnaire"] {
  return {
    rawAnswers: answers as unknown as Record<string, unknown>,
    qaItems: [
      { key: "duration", question: t("messages.feverDuration"), answer: answers.duration === ">5days" ? t("chips_more5days") : t("chips_less5days") },
      { key: "medicationTaken", question: t("messages.medicationTaken"), answer: yesNoAnswerLabel(answers.medicationTaken, t) },
      { key: "commonCold", question: t("messages.commonColdQ"), answer: yesNoAnswerLabel(answers.commonCold, t) },
      ...(answers.commonCold ? [{ key: "coldSeverity", question: t("messages.coldSeverity"), answer: answers.coldSeverity ?? "" }] : []),
      { key: "cough", question: t("messages.cough"), answer: yesNoAnswerLabel(answers.cough, t) },
      ...(answers.cough ? [{ key: "coughType", question: t("messages.coughType"), answer: answers.coughType ?? "" }] : []),
      { key: "bodyPain", question: t("messages.bodyPain"), answer: yesNoAnswerLabel(answers.bodyPain, t) },
            { key: "headache", question: t("messages.headache"), answer: yesNoAnswerLabel(answers.headache, t) },
            { key: "throatPain", question: t("messages.throatPain"), answer: yesNoAnswerLabel(answers.throatPain, t) },
      { key: "weakness", question: t("messages.weakness"), answer: yesNoAnswerLabel(answers.weakness, t) },
                  { key: "gastritis", question: t("messages.gastritis"), answer: yesNoAnswerLabel(answers.gastritis, t) },
      ...(answers.gastritis ? [{ key: "gastritisSeverity", question: t("messages.gastritisSeverity"), answer: answers.gastritisSeverity ?? "" }] : []),
      { key: "feverProfileTest", question: t("messages.feverProfileRecommended"), answer: yesNoAnswerLabel(answers.feverProfileTest, t) },
    ].filter((item) => item.answer),
    summary: {
      conditionLabel,
      symptoms,
      painSite: null,
    },
  };
}

function buildAbdominalQuestionnaire(
  answers: AbdominalPainAnswers,
  conditionLabel: string,
  symptoms: string[],
  t: TFunc
): CreateConsultationInput["questionnaire"] {
  return {
    rawAnswers: answers as unknown as Record<string, unknown>,
    qaItems: [
      { key: "painLocation", question: t("messages.showDiscomfort"), answer: answers.painLocation ?? "" },
      { key: "vomiting", question: t("messages.painVomiting"), answer: yesNoAnswerLabel(answers.vomiting, t) },
      { key: "nausea", question: t("messages.painNausea"), answer: yesNoAnswerLabel(answers.nausea, t) },
      { key: "headache", question: t("messages.painHeadache"), answer: yesNoAnswerLabel(answers.headache, t) },
      { key: "headreeling", question: t("messages.painHeadReeling"), answer: yesNoAnswerLabel(answers.headreeling, t) },
      { key: "chestPain", question: t("messages.painChest"), answer: yesNoAnswerLabel(answers.chestPain, t) },
      { key: "bloating", question: t("messages.painBloating"), answer: yesNoAnswerLabel(answers.bloating, t) },
      { key: "painSeverity", question: t("messages.painSeverityRate"), answer: answers.painSeverity ?? "" },
      { key: "painPersists", question: t("messages.painPersists"), answer: yesNoAnswerLabel(answers.painPersists, t) },
    ].filter((item) => item.answer),
    summary: {
      conditionLabel,
      symptoms,
      painSite: answers.painLocation,
    },
  };
}

/* ─────────────────────────  Chip builders (take t for i18n)  ───────────────────────── */

type TFunc = (key: string, vars?: Record<string, string>) => string;

function getYesNoChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_yes"), value: "yes" },
    { label: t("chips_no"), value: "no" },
    { label: t("chips_skip"), value: "skip" },
  ];
}
function getDurationChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_less5days"), value: "<5days" },
    { label: t("chips_more5days"), value: ">5days" },
  ];
}
function getSeverityChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_mild"), value: "mild" },
    { label: t("chips_moderate"), value: "moderate" },
    { label: t("chips_severe"), value: "severe" },
  ];
}
function getSeverity2Chips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_mild"), value: "mild" },
    { label: t("chips_moderate"), value: "moderate" },
  ];
}
function getCoughTypeChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_wet"), value: "wet" },
    { label: t("chips_dry"), value: "dry" },
  ];
}
function getGenderChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_male"), value: "male" },
    { label: t("chips_female"), value: "female" },
    { label: t("chips_other"), value: "other" },
  ];
}
function getDiseaseChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_fever"), value: "fever" },
    { label: t("chips_commonCold"), value: "common cold" },
    { label: t("chips_cough"), value: "cough" },
    { label: t("chips_vomiting"), value: "vomiting" },
    { label: t("chips_toothPain"), value: "tooth pain" },
    { label: t("chips_oralUlcer"), value: "oral sore ulcer" },
    { label: t("chips_constipation"), value: "constipation" },
    { label: t("chips_injury"), value: "injury" },
    { label: t("chips_earPain"), value: "ear pain" },
    { label: t("chips_pain"), value: "pain" },
    { label: t("chips_abdominalPain"), value: "abdominal pain" },
  ];
}
function getAbdominalRegionChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_rightHypochondrium"), value: "right-hypochondrium" },
    { label: t("chips_epigastric"), value: "epigastric" },
    { label: t("chips_leftHypochondrium"), value: "left-hypochondrium" },
    { label: t("chips_rightLumbar"), value: "right-lumbar" },
    { label: t("chips_umbilical"), value: "umbilical" },
    { label: t("chips_leftLumbar"), value: "left-lumbar" },
    { label: t("chips_rightIliac"), value: "right-iliac" },
    { label: t("chips_hypogastrium"), value: "hypogastrium" },
    { label: t("chips_leftIliac"), value: "left-iliac" },
  ];
}
function getPainSeverityChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_mildGastritis"), value: "mild" },
    { label: t("chips_moderate"), value: "moderate" },
    { label: t("chips_severe"), value: "severe" },
  ];
}
function getVomitingSeverityChips(t: TFunc): BubbleChip[] {
  return [
    { label: t("chips_mild"), value: "mild" },
    { label: t("chips_severe"), value: "severe" },
  ];
}

function getChipsForSet(chipSet: ChipSetId, t: TFunc): BubbleChip[] {
  switch (chipSet) {
    case "yesNo": return getYesNoChips(t);
    case "duration": return getDurationChips(t);
    case "severity": return getSeverityChips(t);
    case "severity2": return getSeverity2Chips(t);
    case "coughType": return getCoughTypeChips(t);
    case "gender": return getGenderChips(t);
    case "disease": return getDiseaseChips(t);
    case "abdominalRegion": return getAbdominalRegionChips(t);
    case "painSeverity": return getPainSeverityChips(t);
    case "vomitingSeverity": return getVomitingSeverityChips(t);
    default: return [];
  }
}

const EMPTY_FEVER: FeverAnswers = {
  duration: null, medicationTaken: null, commonCold: null, coldSeverity: null,
  cough: null, coughType: null, bodyPain: null,
  headache: null, throatPain: null, weakness: null,
  feverProfileTest: null,
  gastritis: null, gastritisSeverity: null,
};

const EMPTY_ABDOMEN: AbdominalPainAnswers = {
  painLocation: null, vomiting: null, nausea: null, headache: null,
  headreeling: null, chestPain: null, bloating: null, painSeverity: null,
  painPersists: null,
};

const EMPTY_PAIN: PainAnswers = {
  swelling: null,
  burningTingling: null,
};

/* ─────────────────────────  Helpers  ───────────────────────── */

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function parseYesNo(value: string): boolean | null {
  const v = value.toLowerCase().trim();
  if (/^(yes|y|ha|haan|sure|ok|okay|yeah|yep)$/.test(v)) return true;
  if (/^(no|n|nah|nope|skip|dont know|don't know|not sure|pata nahi)$/.test(v)) return false;
  return null;
}

function parseSeverity(value: string): "mild" | "moderate" | "severe" | null {
  const v = value.toLowerCase().trim();
  if (v.includes("mild")) return "mild";
  if (v.includes("moderate")) return "moderate";
  if (v.includes("severe")) return "severe";
  return null;
}

function parseDuration(value: string): "<5days" | ">5days" | null {
  const v = value.toLowerCase().trim();
  if (v.includes("<") || v.includes("less") || v === "<5days" || /^[1-4]\s*day/.test(v)) return "<5days";
  if (v.includes(">") || v.includes("more") || v === ">5days" || v.includes("week") || /^[5-9]\s*day/.test(v) || v.includes("10")) return ">5days";
  return null;
}

function parseCoughType(value: string): "wet" | "dry" | null {
  const v = value.toLowerCase().trim();
  if (v.includes("wet")) return "wet";
  if (v.includes("dry")) return "dry";
  return null;
}

function parseAbdominalRegion(value: string): string | null {
  const v = value.toLowerCase().trim();
  const regionMap: Record<string, string> = {
    "right-hypochondrium": "Right Hypochondrium", epigastric: "Epigastric Region",
    "left-hypochondrium": "Left Hypochondrium", "right-lumbar": "Right Lumbar",
    umbilical: "Umbilical Region", "left-lumbar": "Left Lumbar",
    "right-iliac": "Right Iliac Region", hypogastrium: "Hypogastrium",
    "left-iliac": "Left Iliac Region",
  };
  if (regionMap[v]) return regionMap[v];
  for (const [key, label] of Object.entries(regionMap)) {
    if (v.includes(key.replace("-", " ")) || v.includes(label.toLowerCase())) return label;
  }
  if (v.includes("epigast") || v.includes("upper middle")) return "Epigastric Region";
  if (v.includes("umbili") || v.includes("navel")) return "Umbilical Region";
  if (v.includes("hypogast") || v.includes("lower middle")) return "Hypogastrium";
  if (v.includes("right") && v.includes("upper")) return "Right Hypochondrium";
  if (v.includes("left") && v.includes("upper")) return "Left Hypochondrium";
  if (v.includes("right") && v.includes("lower")) return "Right Iliac Region";
  if (v.includes("left") && v.includes("lower")) return "Left Iliac Region";
  return null;
}

function matchesDisease(input: string): string | null {
  const v = input.toLowerCase().trim();
  if (v.includes("fever")) return "fever";
  if (v.includes("cold") || v.includes("urti") || v.includes("running nose") || v.includes("sneez") || v.includes("nasal")) return "common-cold";
  if (v.includes("headache")) return "headache";
  if (v.includes("abdomi") || v.includes("stomach") || v.includes("gastri") || v.includes("tummy") || v.includes("pain abdomen")) return "abdominal-pain";
  if (v.includes("cough")) return "cough";
  if (v.includes("joint pain") || v.includes("myalgia") || v.includes("generalized body pain") || v.includes("body pain") || v.includes("heel pain") || v.includes("shoulder pain") || v.includes("back pain") || v === "pain") return "pain";
  if (v.includes("throat")) return "throat-pain";
  if (v.includes("vomit")) return "vomiting";
  if (v.includes("tooth") || v.includes("dental") || v.includes("teeth") || v.includes("toothache")) return "tooth-pain";
  if (v.includes("oral") || v.includes("ulcer") || v.includes("mouth sore") || v.includes("mouth ulcer") || v.includes("canker")) return "oral-ulcer";
  if (v.includes("constipation") || v.includes("constipated") || v.includes("hard stool") || v.includes("not passing stool")) return "constipation";
  if (v.includes("injury") || v.includes("wound") || v.includes("cut") || v.includes("trauma") || v.includes("hurt")) return "injury";
  if (v.includes("ear pain") || v.includes("earache") || v.includes("otitis") || v.includes("ear infection") || v.includes("otitis media")) return "ear-pain";
  if (v.includes("weak")) return "weakness";
  return null;
}

/* ────────────  Fever step navigation  ──────────── */

function getNextFeverStep(currentStep: FeverStep, answers: FeverAnswers): FeverStep | "done" {
  switch (currentStep) {
    case "duration": return "medication-taken";
    case "medication-taken": return "common-cold";
    case "common-cold": return answers.commonCold ? "cold-severity" : "cough";
    case "cold-severity": return "cough";
    case "cough": return answers.cough ? "cough-type" : "body-pain";
    case "cough-type": return "body-pain";
    case "body-pain": return "headache";
    case "headache": return "throat-pain";
    case "throat-pain": return "weakness";
    case "weakness": return "gastritis";
    case "gastritis": return answers.gastritis ? "gastritis-severity" : answers.duration ? "fever-profile-test" : "done";
    case "gastritis-severity": return answers.duration ? "fever-profile-test" : "done";
    case "fever-profile-test": return "done";
    default: return "done";
  }
}

function getNextAbdomenStep(currentStep: AbdominalPainStep, answers: AbdominalPainAnswers): AbdominalPainStep | "done" {
  switch (currentStep) {
    case "pain-location": return "associated-vomiting";
    case "associated-vomiting": return "associated-nausea";
    case "associated-nausea": return "associated-headache";
    case "associated-headache": return "associated-headreeling";
    case "associated-headreeling": return "associated-chest-pain";
    case "associated-chest-pain": return "associated-bloating";
    case "associated-bloating": return "pain-severity";
    case "pain-severity": return answers.painSeverity === "severe" ? "pain-persists" : "done";
    case "pain-persists": return "done";
    default: return "done";
  }
}

/* ─────────────────────────  Prescription Builders  ───────────────────────── */

interface PrescriptionMedicine { name: string; dosage: string; timing: string; key: string; }

function buildMedicines(answers: FeverAnswers): PrescriptionMedicine[] {
  const meds: PrescriptionMedicine[] = [];
  const usedKeys = new Set<string>();
  const add = (name: string, dosage: string, timing: string, key: string) => {
    const k = key.toLowerCase(); if (usedKeys.has(k)) return; usedKeys.add(k); meds.push({ name, dosage, timing, key: k });
  };
  const hasAnySymptom = answers.commonCold || answers.cough || answers.bodyPain || answers.headache || answers.throatPain || answers.weakness;
  if (hasAnySymptom || answers.duration != null) {
    if (answers.gastritis && answers.gastritisSeverity === "severe") { add("Tab Pantoprazole + Levosulpride", "Once daily", "Before food", "pantoprazole"); add("Syrup Sucralfate O 10ml", "Thrice daily", "Before food", "sucralfate"); }
    else if (answers.gastritis && answers.gastritisSeverity === "moderate") { add("Tab Pantoprazole DSR", "Once daily", "Before food", "pantoprazole"); add("Syrup Sucralfate O 10ml", "Thrice daily", "Before food", "sucralfate"); }
    else { add("Tab Pantoprazole DSR", "Once daily", "Before food", "pantoprazole"); }
  }
  if (answers.duration === ">5days") { add("Tab Paracetamol 650", "Thrice daily", "After food", "paracetamol"); add("Tab Azithromycin 500", "Once daily", "Before food", "azithromycin"); }
  else if (answers.duration === "<5days") { add("Tab Paracetamol 650", "SOS", "After food", "paracetamol"); }
  if (answers.commonCold) {
    if (answers.coldSeverity === "mild") add("Tab Montelukast + Levocetirizine", "Once daily", "Before food", "montelukast");
    else if (answers.coldSeverity === "moderate") { add("Tab Montelukast + Fexofenadine 120", "Once daily", "Before food", "montelukast"); add("Oxymetazoline Nasal Drop", "Twice daily", "", "oxymetazoline"); }
    else if (answers.coldSeverity === "severe") { add("Tab Fexofenadine 180", "Once daily", "Before food", "fexofenadine"); add("Oxymetazoline Nasal Drop", "Twice daily", "", "oxymetazoline"); }
  }
  if (answers.cough) { add(answers.coughType === "wet" ? "Cough Syrup (Expectorant)" : "Cough Syrup", "10ml thrice daily", "After food", "cough-syrup"); }
  if (answers.bodyPain) add("Tab Diclofenac SP", "SOS", "After food", "diclofenac-sp");
  if (answers.throatPain) { add("Tab Amoxicillin + Potassium Clavulanate 625", "Thrice daily", "After food", "amoxicillin"); add("Chlorhexidine Mouth Gargle", "Twice daily", "", "chlorhexidine"); }
  if (answers.weakness) add("Tab Vitamin B Complex", "Once daily", "After food", "vitamin-b");
  if (hasAnySymptom) add("Tab Vitamin C", "Once daily", "After food", "vitamin-c");
  return meds;
}

function buildLabTests(answers: FeverAnswers): string[] {
  if (!answers.duration) return [];
  return ["CBC", "WIDAL", "MP – ICT", "URINE Routine microscopy", "DENGUE NS1", "CRP", "ESR"];
}

function buildAbdominalMedicines(answers: AbdominalPainAnswers) {
  const injections: PrescriptionMedicine[] = [
    { name: "Inj. Pantoprazole", dosage: "IV STAT", timing: "Immediately", key: "inj-panto" },
    { name: "Inj. Ondansetron (Ondem)", dosage: "IV STAT", timing: "Immediately", key: "inj-ondem" },
  ];
  if (answers.painSeverity === "mild") {
    injections.push({ name: "Inj. Drotaverine", dosage: "IM STAT", timing: "Immediately", key: "inj-drotaverine" });
  } else if (answers.painSeverity === "moderate") {
    injections.push({ name: "Inj. Tramadol", dosage: "IM STAT", timing: "Immediately", key: "inj-tramadol" });
  } else if (answers.painSeverity === "severe") {
    injections.push({ name: "Inj. Tramadol in 100ml NS", dosage: "STAT", timing: "Immediately", key: "inj-tramadol-drip" });
  }
  const oral: PrescriptionMedicine[] = [
    { name: "Tab Pantoprazole DSR", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-dsr" },
    { name: "Tab Ondansetron (8)", dosage: "SOS", timing: "Before food", key: "tab-ondansetron-8" },
    { name: "Tab Drotaverine (80)", dosage: "SOS", timing: "After food", key: "tab-drotaverine-80" },
    { name: "Syrup Antacid", dosage: "10ml twice daily", timing: "After food", key: "syrup-antacid" },
  ];
  return { injections, oral };
}

/* ═══════════════════════  Component  ═══════════════════════ */

function ChatPage() {
  const router = useRouter();
  const { locale, t } = useTranslations();
  const isOdia = locale === "or";
  const { user, loading: authLoading, error: authError } = useAuth();
  const [stage, setStage] = useState<Stage>("ask-name");
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<BubbleMessage[]>([]);
  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [patientGender, setPatientGender] = useState("");
  const [currentConsultationId, setCurrentConsultationId] = useState<string | null>(null);
  const [currentConsultationStatus, setCurrentConsultationStatus] =
    useState<ConsultationStatus | null>(null);
  const [currentConsultationApproval, setCurrentConsultationApproval] =
    useState<ConsultationApproval>({
      approvedAt: null,
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
    });
  const [consultationSaveError, setConsultationSaveError] = useState<string | null>(
    null
  );
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [autoReadEnabled, setAutoReadEnabled] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem(TTS_STORAGE_KEYS.autoRead) === "true";
    } catch {
      return false;
    }
  });
  const [streamVisibleLength, setStreamVisibleLength] = useState(0);
  const [ttsSettingsOpen, setTtsSettingsOpen] = useState(false);
  const [ttsRate, setTtsRate] = useState(() => {
    if (typeof window === "undefined") return 1;
    try {
      const v = localStorage.getItem(TTS_STORAGE_KEYS.rate);
      if (v == null) return 1;
      const n = Number.parseFloat(v);
      return Number.isFinite(n) && n >= 0.5 && n <= 2 ? n : 1;
    } catch {
      return 1;
    }
  });
  const [ttsPitch, setTtsPitch] = useState(() => {
    if (typeof window === "undefined") return 1;
    try {
      const v = localStorage.getItem(TTS_STORAGE_KEYS.pitch);
      if (v == null) return 1;
      const n = Number.parseFloat(v);
      return Number.isFinite(n) && n >= 0.5 && n <= 2 ? n : 1;
    } catch {
      return 1;
    }
  });

  const { speak, speakWithWordBoundaries, cancel: cancelTTS } = useTTS(locale, { rate: ttsRate, pitch: ttsPitch });

  useEffect(() => {
    if (!isOdia || !autoReadEnabled) return;
    cancelTTS();
    setAutoReadEnabled(false);
    setTtsSettingsOpen(false);
    try {
      localStorage.setItem(TTS_STORAGE_KEYS.autoRead, "false");
    } catch {}
  }, [isOdia, autoReadEnabled, cancelTTS]);

  const [feverStep, setFeverStep] = useState<FeverStep>("duration");
  const [feverAnswers, setFeverAnswers] = useState<FeverAnswers>({ ...EMPTY_FEVER });

  const [abdomenStep, setAbdomenStep] = useState<AbdominalPainStep>("pain-location");
  const [abdomenAnswers, setAbdomenAnswers] = useState<AbdominalPainAnswers>({ ...EMPTY_ABDOMEN });
  const [vomitingSeverity, setVomitingSeverity] = useState<VomitingSeverity>(null);
  const [painStep, setPainStep] = useState<PainStep>("swelling");
  const [painAnswers, setPainAnswers] = useState<PainAnswers>({ ...EMPTY_PAIN });
  const [, setOralUlcerRecurring] = useState<boolean | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const addMsg = useCallback(
    (
      role: "assistant" | "user",
      text: string,
      chips?: BubbleChip[],
      widget?: BubbleMessage["widget"],
      widgetProps?: Record<string, unknown>,
      opts?: { textKey?: string; textVars?: Record<string, string>; chipSet?: ChipSetId }
    ) => {
      setMessages((m) => [
        ...m,
        {
          id: createId(role),
          role,
          text,
          chips,
          widget,
          widgetProps,
          textKey: opts?.textKey,
          textVars: opts?.textVars,
          chipSet: opts?.chipSet,
        },
      ]);
    },
    []
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const lastAssistantMessageId = messages.filter((m) => m.role === "assistant").pop()?.id ?? null;
  const lastAssistantMessageIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (lastAssistantMessageId !== lastAssistantMessageIdRef.current) {
      lastAssistantMessageIdRef.current = lastAssistantMessageId;
      if (lastAssistantMessageId != null) cancelTTS();
      setStreamVisibleLength(0);
    }
  }, [lastAssistantMessageId, cancelTTS]);

  useEffect(() => {
    if (!autoReadEnabled || !lastAssistantMessageId) {
      setStreamVisibleLength(0);
      return;
    }
    const lastMsg = messages.filter((m) => m.role === "assistant").pop();
    if (!lastMsg || lastMsg.widget) {
      setStreamVisibleLength(0);
      return;
    }
    const displayText =
      lastMsg.textKey != null
        ? lastMsg.textKey.includes("|")
          ? lastMsg.textKey
              .split("|")
              .map((k) => t(k.trim(), lastMsg.textVars))
              .join("")
          : t(lastMsg.textKey, lastMsg.textVars)
        : lastMsg.text;
    if (typeof displayText !== "string" || !displayText.trim()) {
      setStreamVisibleLength(0);
      return;
    }
    setStreamVisibleLength(0);
    const cleanup = speakWithWordBoundaries(
      displayText,
      (charIndex) => setStreamVisibleLength(charIndex),
      () => setStreamVisibleLength(displayText.length)
    );
    return () => {
      cleanup();
      setStreamVisibleLength(0);
    };
  }, [autoReadEnabled, lastAssistantMessageId, messages, t, speakWithWordBoundaries]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-IN";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setSpeechError(null);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        transcript += event.results[index][0]?.transcript ?? "";
      }

      setInputValue(transcript.trimStart());
    };

    recognition.onerror = (event) => {
      setIsListening(false);

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setSpeechError("Microphone permission was blocked.");
        return;
      }

      if (event.error === "no-speech") {
        setSpeechError("No speech detected. Try again.");
        return;
      }

      setSpeechError("Voice input failed. Try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    speechRecognitionRef.current = recognition;
    setIsSpeechSupported(true);

    return () => {
      recognition.onstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.stop();
      speechRecognitionRef.current = null;
    };
  }, []);

  // Start conversation on mount
  useEffect(() => {
    if (messages.length === 0) {
      addMsg("assistant", t("messages.welcome"), undefined, undefined, undefined, { textKey: "messages.welcome" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ════════ Fever question prompts ════════ */

  const askFeverQuestion = useCallback((step: FeverStep, answers: FeverAnswers) => {
    const key = answers.duration === ">5days" ? "messages.feverProfileLong" : "messages.feverProfileRecommended";
    switch (step) {
      case "duration": addMsg("assistant", t("messages.feverDuration"), getDurationChips(t), undefined, undefined, { textKey: "messages.feverDuration", chipSet: "duration" }); break;
      case "medication-taken": addMsg("assistant", t("messages.medicationTaken"), getYesNoChips(t), undefined, undefined, { textKey: "messages.medicationTaken", chipSet: "yesNo" }); break;
      case "common-cold": addMsg("assistant", t("messages.commonColdQ"), getYesNoChips(t), undefined, undefined, { textKey: "messages.commonColdQ", chipSet: "yesNo" }); break;
      case "cold-severity": addMsg("assistant", t("messages.coldSeverity"), getSeverityChips(t), undefined, undefined, { textKey: "messages.coldSeverity", chipSet: "severity" }); break;
      case "cough": addMsg("assistant", t("messages.cough"), getYesNoChips(t), undefined, undefined, { textKey: "messages.cough", chipSet: "yesNo" }); break;
      case "cough-type": addMsg("assistant", t("messages.coughType"), getCoughTypeChips(t), undefined, undefined, { textKey: "messages.coughType", chipSet: "coughType" }); break;
      case "body-pain": addMsg("assistant", t("messages.bodyPain"), getYesNoChips(t), undefined, undefined, { textKey: "messages.bodyPain", chipSet: "yesNo" }); break;
      case "headache": addMsg("assistant", t("messages.headache"), getYesNoChips(t), undefined, undefined, { textKey: "messages.headache", chipSet: "yesNo" }); break;
      case "throat-pain": addMsg("assistant", t("messages.throatPain"), getYesNoChips(t), undefined, undefined, { textKey: "messages.throatPain", chipSet: "yesNo" }); break;
      case "weakness": addMsg("assistant", t("messages.weakness"), getYesNoChips(t), undefined, undefined, { textKey: "messages.weakness", chipSet: "yesNo" }); break;
      case "gastritis": addMsg("assistant", t("messages.gastritis"), getYesNoChips(t), undefined, undefined, { textKey: "messages.gastritis", chipSet: "yesNo" }); break;
      case "gastritis-severity": addMsg("assistant", t("messages.gastritisSeverity"), getSeverityChips(t), undefined, undefined, { textKey: "messages.gastritisSeverity", chipSet: "severity" }); break;
      case "fever-profile-test":
        addMsg("assistant", t(key), getYesNoChips(t), undefined, undefined, { textKey: key, chipSet: "yesNo" });
        break;
    }
  }, [addMsg, t]);

  /* ════════ Abdomen question prompts ════════ */

  const askAbdomenQuestion = useCallback((step: AbdominalPainStep) => {
    switch (step) {
      case "pain-location": addMsg("assistant", t("messages.showDiscomfort"), undefined, "body-map", { mode: "abdomen" }, { textKey: "messages.showDiscomfort" }); break;
      case "associated-vomiting": addMsg("assistant", t("messages.painVomiting"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painVomiting", chipSet: "yesNo" }); break;
      case "associated-nausea": addMsg("assistant", t("messages.painNausea"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painNausea", chipSet: "yesNo" }); break;
      case "associated-headache": addMsg("assistant", t("messages.painHeadache"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painHeadache", chipSet: "yesNo" }); break;
      case "associated-headreeling": addMsg("assistant", t("messages.painHeadReeling"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painHeadReeling", chipSet: "yesNo" }); break;
      case "associated-chest-pain": addMsg("assistant", t("messages.painChest"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painChest", chipSet: "yesNo" }); break;
      case "associated-bloating": addMsg("assistant", t("messages.painBloating"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painBloating", chipSet: "yesNo" }); break;
      case "pain-severity": addMsg("assistant", t("messages.painSeverityRate"), getPainSeverityChips(t), undefined, undefined, { textKey: "messages.painSeverityRate", chipSet: "painSeverity" }); break;
      case "pain-persists": addMsg("assistant", t("messages.painPersists"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painPersists", chipSet: "yesNo" }); break;
    }
  }, [addMsg, t]);

  const persistConsultation = useCallback(
    async (payload: CreateConsultationInput) => {
      if (authLoading) {
        throw new Error("Anonymous sign-in is still starting. Please try again.");
      }

      if (!user?.uid) {
        throw new Error(
          authError ?? "Anonymous sign-in failed. Consultation was not saved."
        );
      }

      const response = await createConsultation(user.uid, payload);
      setCurrentConsultationId(response.consultationId);
      setCurrentConsultationStatus(response.status);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
      setConsultationSaveError(null);
      return response;
    },
    [user?.uid, authLoading, authError]
  );

  /* ════════ Complete flows ════════ */

  const completeFeverFlow = useCallback(async (answers: FeverAnswers) => {
    const medicines = buildMedicines(answers);
    const labTests = buildLabTests(answers);
    const symptoms: string[] = [];
    if (answers.duration != null) symptoms.push("Fever");
    if (answers.commonCold) symptoms.push(`Common Cold (${answers.coldSeverity ?? ""})`);
    if (answers.cough) symptoms.push(`Cough (${answers.coughType ?? ""})`);
    if (answers.bodyPain) symptoms.push("Body Pain");
    if (answers.headache) symptoms.push("Headache");
    if (answers.throatPain) symptoms.push("Throat Pain");
    if (answers.weakness) symptoms.push("Weakness");
    if (answers.gastritis) symptoms.push(`Gastritis (${answers.gastritisSeverity ?? ""})`);

    const conditionStr = answers.duration ? `Fever (${answers.duration === ">5days" ? "> 5 days" : "< 5 days"})` : "Common Cold / Other Symptoms";
    const questionnaire = buildFeverQuestionnaire(answers, conditionStr, symptoms, t);
    const aiGenerated = {
      condition: conditionStr,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests,
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";

    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: {
          name: patientName,
          age: patientAge,
          gender: patientGender,
        },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? `${saveError.message} This preview is local only.`
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
    }

    addMsg("assistant", t("messages.herePrescription"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition: conditionStr,
      symptoms,
      medicines: aiGenerated.medicines,
      labTests: labTests.length > 0 ? labTests : undefined,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.herePrescription" });

    addMsg("assistant", t("messages.hereRecovery"), undefined, "recovery", undefined, { textKey: "messages.hereRecovery" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeVomitingFlow = useCallback(async (severity: Exclude<VomitingSeverity, null>) => {
    const condition = severity === "severe" ? "Vomiting - Severe" : "Vomiting - Mild";
    const symptoms = [severity === "severe" ? "Severe Vomiting" : "Mild Vomiting"];
    const injections: PrescriptionMedicine[] =
      severity === "severe"
        ? [
            { name: "Inj Pantoprazole", dosage: "IV STAT", timing: "Immediately", key: "inj-pantoprazole-vomit" },
            { name: "Inj Ondansetrone", dosage: "IV STAT", timing: "Immediately", key: "inj-ondansetrone-vomit" },
          ]
        : [];
    const medicines: PrescriptionMedicine[] =
      severity === "mild"
        ? [
            { name: "Tab Pantoprazole", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-vomit" },
            { name: "Tab Ondansetrone", dosage: "Thrice daily", timing: "Before food", key: "tab-ondansetrone-vomit" },
            { name: "ORS", dosage: "Frequent sips", timing: "Throughout the day", key: "ors-vomit" },
          ]
        : [];

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { vomitingSeverity: severity },
      qaItems: [
        { key: "vomitingSeverity", question: t("messages.vomitingSeverity"), answer: severity },
      ],
      summary: {
        conditionLabel: condition,
        symptoms,
        painSite: null,
      },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: toPrescriptionItems(injections),
      labTests: [] as string[],
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";

    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: {
          name: patientName,
          age: patientAge,
          gender: patientGender,
        },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? `${saveError.message} This preview is local only.`
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      injections: aiGenerated.injections.length > 0 ? aiGenerated.injections : undefined,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeCoughOnlyFlow = useCallback(async (coughType: Exclude<FeverAnswers["coughType"], null>) => {
    const condition = coughType === "dry" ? "Dry Cough" : "Wet Cough";
    const symptoms = [condition];
    const medicines: PrescriptionMedicine[] =
      coughType === "dry"
        ? [
            {
              name: "Syrup Dexamethorphan, Chlorpheniramine, Phenylephrine",
              dosage: "10ml thrice daily",
              timing: "After food",
              key: "syp-dextro-chloro-pheny-cough",
            },
          ]
        : [
            {
              name: "Syrup Acebrophyline, Terbutaline",
              dosage: "10ml thrice daily",
              timing: "After food",
              key: "syp-acebro-terbutaline-cough",
            },
          ];

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { condition: "cough", coughType },
      qaItems: [{ key: "coughType", question: t("messages.coughType"), answer: coughType }],
      summary: { conditionLabel: condition, symptoms, painSite: null },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests: [] as string[],
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";
    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: { name: patientName, age: patientAge, gender: patientGender },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? saveError.message + " This preview is local only."
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({ approvedAt: null, doctorName: null, doctorQualification: null, doctorRegistrationNumber: null });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeConstipationFlow = useCallback(async (isSevere: boolean) => {
    const condition = isSevere ? "Severe Constipation" : "Constipation";
    const symptoms = [condition];
    const medicines: PrescriptionMedicine[] = [
      { name: "Syp Lactulose", dosage: "30ml once daily", timing: "After dinner", key: "syp-lactulose-constipation" },
      ...(isSevere
        ? [{ name: "PC enema", dosage: "Per rectal", timing: "As advised", key: "pc-enema-constipation" }]
        : []),
    ];

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { condition: "constipation", severe: isSevere },
      qaItems: [{ key: "severe", question: t("messages.constipationSevereQ"), answer: isSevere ? t("chips_yes") : t("chips_no") }],
      summary: { conditionLabel: condition, symptoms, painSite: null },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests: [] as string[],
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";
    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: { name: patientName, age: patientAge, gender: patientGender },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? saveError.message + " This preview is local only."
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({ approvedAt: null, doctorName: null, doctorQualification: null, doctorRegistrationNumber: null });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeInjuryFlow = useCallback(async (severity: Exclude<ReturnType<typeof parseSeverity>, null>) => {
    const condition = `${severity.charAt(0).toUpperCase() + severity.slice(1)} Injury`;
    const symptoms = [condition];
    const baseInjections: PrescriptionMedicine[] = [
      { name: "Inj TT", dosage: "1 amp IM STAT", timing: "Immediately", key: "inj-tt-injury" },
      { name: "Inj Pantoprazole", dosage: "IV STAT", timing: "Immediately", key: "inj-pantoprazole-injury-stat" },
      { name: "Inj Diclofenac", dosage: "IM STAT", timing: "Immediately", key: "inj-diclofenac-injury-stat" },
    ];

    const planBySeverity: Record<string, { medicines: PrescriptionMedicine[]; injections: PrescriptionMedicine[] }> = {
      mild: {
        medicines: [
          { name: "Tab Pantoprazole DSR", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-dsr-injury-mild" },
          { name: "Tab Cefixime 200", dosage: "Twice daily", timing: "After food", key: "tab-cefixime-200-injury-mild" },
          { name: "Tab Diclofenac", dosage: "Twice daily", timing: "After food", key: "tab-diclofenac-injury-mild" },
          { name: "Povidone", dosage: "Apply twice daily", timing: "After cleaning", key: "povidone-injury-mild" },
        ],
        injections: baseInjections,
      },
      moderate: {
        medicines: [
          { name: "Tab Pantoprazole DSR", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-dsr-injury-moderate" },
          { name: "Tab Linezolid 600", dosage: "Twice daily", timing: "After food", key: "tab-linezolid-600-injury-moderate" },
          { name: "Tab Diclofenac", dosage: "Twice daily", timing: "After food", key: "tab-diclofenac-injury-moderate" },
          { name: "Povidone", dosage: "Apply twice daily", timing: "After cleaning", key: "povidone-injury-moderate" },
        ],
        injections: baseInjections,
      },
      severe: {
        medicines: [
          { name: "Tab Diclofenac", dosage: "Twice daily", timing: "After food", key: "tab-diclofenac-injury-severe" },
          { name: "Mupirocin ointment", dosage: "Apply twice daily", timing: "After cleaning", key: "mupirocin-injury-severe" },
        ],
        injections: [
          { name: "Inj TT", dosage: "1 amp IM STAT", timing: "Immediately", key: "inj-tt-injury-severe" },
          { name: "Inj Pantoprazole", dosage: "IV once daily before food 5days", timing: "Before food", key: "inj-pantoprazole-injury-severe" },
          { name: "Inj Ceftriaxone 1g", dosage: "IV twice daily after food 5days", timing: "After food", key: "inj-ceftriaxone-injury-severe" },
          { name: "Inj Diclofenac", dosage: "IM SOS", timing: "As needed", key: "inj-diclofenac-injury-severe" },
        ],
      },
    };

    const selected = planBySeverity[severity] ?? planBySeverity.mild;

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { condition: "injury", severity },
      qaItems: [{ key: "severity", question: t("messages.injurySeverityQ"), answer: severity }],
      summary: { conditionLabel: condition, symptoms, painSite: null },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(selected.medicines),
      injections: toPrescriptionItems(selected.injections),
      labTests: [] as string[],
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";
    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: { name: patientName, age: patientAge, gender: patientGender },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? saveError.message + " This preview is local only."
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({ approvedAt: null, doctorName: null, doctorQualification: null, doctorRegistrationNumber: null });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      injections: aiGenerated.injections,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeEarPainFlow = useCallback(async () => {
    const severity = "moderate" as const;
    const condition = "Otitis Media";
    const symptoms = ["Ear Pain", "Otitis Media"];

    const medicines: PrescriptionMedicine[] = [
      { name: "Tab Pantoprazole DSR", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-dsr-ear" },
      { name: "Tab Diclofenac SP", dosage: "Twice daily", timing: "After food", key: "tab-diclofenac-sp-ear" },
      { name: "Tab Amoxicilline + Potassium Clavulanate", dosage: "Thrice daily", timing: "After food", key: "tab-amox-clav-ear" },
      { name: "Tab Montelukast + Levocetrizine", dosage: "Once daily", timing: "Before food", key: "tab-montelukast-levocet-ear" },
      { name: "Oxymetazoline nasal drop/spray", dosage: "Twice daily", timing: "As advised", key: "oxymetazoline-ear" },
    ];
    const investigations = ["ENT Consultant"];

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { condition: "ear-pain", diagnosis: "otitis-media", severity },
      qaItems: [
        { key: "condition", question: "Primary complaint", answer: "Ear Pain" },
        { key: "diagnosis", question: "Clinical impression", answer: "Otitis Media" },
      ],
      summary: {
        conditionLabel: condition,
        symptoms,
        painSite: null,
      },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests: [] as string[],
      investigations,
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";

    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: {
          name: patientName,
          age: patientAge,
          gender: patientGender,
        },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? saveError.message + " This preview is local only."
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      investigations,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeToothPainFlow = useCallback(async () => {
    const condition = "Tooth Pain";
    const symptoms = ["Tooth Pain"];
    const medicines: PrescriptionMedicine[] = [
      { name: "Tab Pantoprazole DSR", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-dsr-tooth" },
      { name: "Tab Ketorolac DT", dosage: "Twice daily", timing: "After food", key: "tab-ketorolac-dt-tooth" },
      { name: "Tab Amoxicilline + Potassium Clavulanate", dosage: "Thrice daily", timing: "After food", key: "tab-amox-clav-tooth" },
      { name: "Chlorhexidine mouth gargle", dosage: "Twice daily", timing: "After food", key: "chlorhexidine-mouth-gargle-tooth" },
    ];
    const investigations = ["Dental Consultant"];

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { condition: "tooth-pain" },
      qaItems: [{ key: "condition", question: "Primary complaint", answer: "Tooth Pain" }],
      summary: {
        conditionLabel: condition,
        symptoms,
        painSite: null,
      },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests: [] as string[],
      investigations,
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";

    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: {
          name: patientName,
          age: patientAge,
          gender: patientGender,
        },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? `${saveError.message} This preview is local only.`
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      investigations,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeOralUlcerFlow = useCallback(async (isRecurring: boolean) => {
    const condition = isRecurring ? "Recurring Oral Ulcer" : "Oral Sore/Ulcer";
    const symptoms = [isRecurring ? "Recurring Oral ulcers" : "Oral Sore/Ulcer"];
    const medicines: PrescriptionMedicine[] = isRecurring
      ? [
          { name: "Tab Pantoprazole DSR", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-dsr-oral-ulcer" },
          { name: "Tab Vitamin B Complex", dosage: "Once daily", timing: "After food", key: "tab-vit-b-oral-ulcer" },
          { name: "Tab Vitamin C", dosage: "Once daily", timing: "After food", key: "tab-vit-c-oral-ulcer" },
          { name: "Tab Amoxicilline + Potassium Clavulanate", dosage: "Thrice daily", timing: "After food", key: "tab-amox-clav-oral-ulcer" },
          { name: "Chlorhexidine mouth gargle", dosage: "Twice daily", timing: "After food", key: "chlorhexidine-mouth-gargle-oral-ulcer" },
          { name: "Triamcinolone oral gel", dosage: "Apply twice daily", timing: "After food", key: "triamcinolone-oral-gel-recurring" },
        ]
      : [
          { name: "Tab Vitamin B Complex", dosage: "Once daily", timing: "After food", key: "tab-vit-b-oral-sore" },
          { name: "Tab Vitamin C", dosage: "Once daily", timing: "After food", key: "tab-vit-c-oral-sore" },
          { name: "Triamcinolone oral gel", dosage: "Apply twice daily", timing: "After food", key: "triamcinolone-oral-gel" },
        ];

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: { condition: "oral-ulcer", recurring: isRecurring },
      qaItems: [
        { key: "condition", question: "Primary complaint", answer: "Oral Sore/Ulcer" },
        { key: "recurring", question: t("messages.recurringOralUlcer"), answer: isRecurring ? t("chips_yes") : t("chips_no") },
      ],
      summary: {
        conditionLabel: condition,
        symptoms,
        painSite: null,
      },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests: [] as string[],
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";

    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: {
          name: patientName,
          age: patientAge,
          gender: patientGender,
        },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? `${saveError.message} This preview is local only.`
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completePainFlow = useCallback(async (answers: PainAnswers) => {
    const isNeuropathy = answers.burningTingling === true;
    const hasSwelling = answers.swelling === true;
    const condition = isNeuropathy
      ? "Neuropathy Pain"
      : hasSwelling
        ? "Pain and swelling"
        : "Normal Pain";

    const symptoms: string[] = ["Pain"];
    if (hasSwelling) symptoms.push("Swelling");
    if (isNeuropathy) symptoms.push("Burning/Tingling");

    const medicines: PrescriptionMedicine[] = [
      { name: "Tab Pantoprazole", dosage: "Once daily", timing: "Before food", key: "tab-pantoprazole-pain" },
      { name: "Tab Diclofenac SP", dosage: "Twice daily", timing: "After food", key: "tab-diclofenac-sp-pain" },
      { name: "Tab Calcium D3", dosage: "Once daily", timing: "After food", key: "tab-calcium-d3-pain" },
      { name: "Diclofenac gel", dosage: "Apply twice daily", timing: "After cleaning", key: "diclofenac-gel-pain" },
    ];

    if (!isNeuropathy && hasSwelling) {
      medicines.splice(3, 0, { name: "Tab Trypsine Chymotrypsine", dosage: "Thrice daily", timing: "Before food", key: "tab-trypsine-chymotrypsine-pain" });
    }

    if (isNeuropathy) {
      medicines.splice(3, 0,
        { name: "Tab Gabapentin 100 + Nortriptyline 10", dosage: "Once daily", timing: "After food", key: "tab-gabapentin-nortriptyline-pain" },
        { name: "Vitamin D3", dosage: "Once week", timing: "After food", key: "vitamin-d3-weekly-pain" }
      );
    }

    const questionnaire: CreateConsultationInput["questionnaire"] = {
      rawAnswers: answers as unknown as Record<string, unknown>,
      qaItems: [
        { key: "swelling", question: t("messages.painSwellingQ"), answer: yesNoAnswerLabel(answers.swelling, t) },
        { key: "burningTingling", question: t("messages.painBurningTinglingQ"), answer: yesNoAnswerLabel(answers.burningTingling, t) },
      ],
      summary: {
        conditionLabel: condition,
        symptoms,
        painSite: null,
      },
    };

    const aiGenerated = {
      condition,
      symptoms,
      medicines: toPrescriptionItems(medicines),
      injections: [] as PrescriptionItem[],
      labTests: [] as string[],
      investigations: [] as string[],
      doctorNotes: "",
      painSite: null,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";
    try {
      await persistConsultation({
        flowType: "fever",
        locale,
        patient: { name: patientName, age: patientAge, gender: patientGender },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? saveError.message + " This preview is local only."
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({ approvedAt: null, doctorName: null, doctorQualification: null, doctorRegistrationNumber: null });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms,
      medicines: aiGenerated.medicines,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  const completeAbdomenFlow = useCallback(async (answers: AbdominalPainAnswers) => {
    const { injections, oral } = buildAbdominalMedicines(answers);
    const associatedSymptoms: string[] = [];
    if (answers.vomiting) associatedSymptoms.push("Vomiting");
    if (answers.nausea) associatedSymptoms.push("Nausea");
    if (answers.headache) associatedSymptoms.push("Headache");
    if (answers.headreeling) associatedSymptoms.push("Head Reeling");
    if (answers.chestPain) associatedSymptoms.push("Chest Pain");
    if (answers.bloating) associatedSymptoms.push("Bloating / Fullness");

    const severityLabel = answers.painSeverity === "severe" ? "Severe" : answers.painSeverity === "moderate" ? "Moderate" : "Mild (Gastritis)";

    const investigationList = ["X-Ray Erect Abdomen", "Ultrasound Abdomen & Pelvis"];
    if (answers.painSeverity === "severe") investigationList.push("Surgery Specialist Consultation");
    const condition = `Pain Abdomen — ${severityLabel}`;
    const questionnaire = buildAbdominalQuestionnaire(
      answers,
      condition,
      associatedSymptoms,
      t
    );
    const aiGenerated = {
      condition,
      symptoms: associatedSymptoms,
      medicines: toPrescriptionItems(oral),
      injections: toPrescriptionItems(injections),
      labTests: [] as string[],
      investigations: investigationList,
      doctorNotes: "",
      painSite: answers.painLocation,
    };

    let approvalMessage = "Saved to history. Waiting for doctor approval.";

    try {
      await persistConsultation({
        flowType: "abdominal-pain",
        locale,
        patient: {
          name: patientName,
          age: patientAge,
          gender: patientGender,
        },
        questionnaire,
        aiGenerated,
      });
    } catch (saveError) {
      approvalMessage =
        saveError instanceof Error
          ? `${saveError.message} This preview is local only.`
          : "Failed to save consultation. This preview is local only.";
      setConsultationSaveError(approvalMessage);
      setCurrentConsultationId(null);
      setCurrentConsultationStatus(null);
      setCurrentConsultationApproval({
        approvedAt: null,
        doctorName: null,
        doctorQualification: null,
        doctorRegistrationNumber: null,
      });
    }

    addMsg("assistant", t("messages.hereTreatment"), undefined, "prescription", {
      patientName,
      patientAge,
      patientGender,
      condition,
      symptoms: associatedSymptoms,
      medicines: aiGenerated.medicines,
      injections: aiGenerated.injections,
      investigations: investigationList,
      painSite: answers.painLocation,
      status: "pending",
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
      approvedAt: null,
      downloadEnabled: false,
      approvalMessage,
    }, { textKey: "messages.hereTreatment" });

    setStage("complete");
  }, [addMsg, t, locale, patientName, patientAge, patientGender, persistConsultation]);

  /* ════════ Body Map confirm handler ════════ */

  const handleBodyMapConfirm = useCallback((bodyPart: string) => {
    if (stage !== "abdominal-pain-flow" || abdomenStep !== "pain-location") return;

    addMsg("user", bodyPart);

    const updatedAnswers = { ...abdomenAnswers, painLocation: bodyPart };
    setAbdomenAnswers(updatedAnswers);

    addMsg("assistant", t("messages.notedPainIn", { region: bodyPart }), undefined, undefined, undefined, { textKey: "messages.notedPainIn", textVars: { region: bodyPart } });

    const nextStep = getNextAbdomenStep("pain-location", updatedAnswers);
    if (nextStep === "done") {
      completeAbdomenFlow(updatedAnswers);
      return;
    }
    setAbdomenStep(nextStep);
    askAbdomenQuestion(nextStep);
  }, [stage, abdomenStep, abdomenAnswers, addMsg, t, askAbdomenQuestion, completeAbdomenFlow]);

  /* ═══════════════  Main Input Handler  ═══════════════ */

  const handleUserInput = useCallback((rawValue: string) => {
    const userText = rawValue.trim();
    if (!userText) return;

    speechRecognitionRef.current?.stop();
    setIsListening(false);
    addMsg("user", userText);
    setInputValue("");
    setSpeechError(null);

    /* Stage: Ask Name */
    if (stage === "ask-name") {
      setPatientName(userText);
      setStage("ask-age");
      addMsg("assistant", t("messages.niceToMeet", { name: userText }) + t("messages.askAge"), undefined, undefined, undefined, { textKey: "messages.niceToMeet|messages.askAge", textVars: { name: userText } });
      return;
    }

    /* Stage: Ask Age */
    if (stage === "ask-age") {
      const ageNum = Number.parseInt(userText.replace(/[^0-9]/g, ""), 10);
      if (Number.isNaN(ageNum) || ageNum <= 0 || ageNum > 150) {
        addMsg("assistant", t("messages.pleaseValidAge"), undefined, undefined, undefined, { textKey: "messages.pleaseValidAge" });
        return;
      }
      setPatientAge(String(ageNum));
      setStage("ask-gender");
      addMsg("assistant", t("messages.gotItAge", { age: String(ageNum) }), getGenderChips(t), undefined, undefined, { textKey: "messages.gotItAge", textVars: { age: String(ageNum) }, chipSet: "gender" });
      return;
    }

    /* Stage: Ask Gender */
    if (stage === "ask-gender") {
      const g = userText.toLowerCase().trim();
      if (!["male", "female", "other"].includes(g)) {
        addMsg("assistant", t("messages.pleaseSelectGender"), getGenderChips(t), undefined, undefined, { textKey: "messages.pleaseSelectGender", chipSet: "gender" });
        return;
      }
      setPatientGender(g.charAt(0).toUpperCase() + g.slice(1));
      setStage("disease");
      addMsg("assistant", t("messages.thankYouProblem", { name: patientName }), getDiseaseChips(t), undefined, undefined, { textKey: "messages.thankYouProblem", textVars: { name: patientName }, chipSet: "disease" });
      return;
    }

    /* Stage: Disease Selection */
    if (stage === "disease") {
      const disease = matchesDisease(userText);

      if (disease === "abdominal-pain") {
        setAbdomenStep("pain-location");
        setAbdomenAnswers({ ...EMPTY_ABDOMEN });
        setStage("abdominal-pain-flow");
        askAbdomenQuestion("pain-location");
        return;
      }

      if (disease === "fever" || disease === null) {
        setFeverStep("duration");
        setFeverAnswers({ ...EMPTY_FEVER });
        setStage("fever-flow");
        askFeverQuestion("duration", EMPTY_FEVER);
        return;
      }

      if (disease === "common-cold") {
        const initAnswers = { ...EMPTY_FEVER, commonCold: true };
        setFeverAnswers(initAnswers);
        setFeverStep("cold-severity");
        setStage("fever-flow");
        addMsg("assistant", t("messages.notedCommonCold"), undefined, undefined, undefined, { textKey: "messages.notedCommonCold" });
        askFeverQuestion("cold-severity", initAnswers);
        return;
      }

      if (disease === "cough") {
        setStage("cough-only-flow");
        addMsg("assistant", t("messages.notedCough"), undefined, undefined, undefined, { textKey: "messages.notedCough" });
        addMsg("assistant", t("messages.coughType"), getCoughTypeChips(t), undefined, undefined, { textKey: "messages.coughType", chipSet: "coughType" });
        return;
      }

      if (disease === "constipation") {
        setStage("constipation-flow");
        addMsg("assistant", t("messages.notedConstipation"), undefined, undefined, undefined, { textKey: "messages.notedConstipation" });
        addMsg("assistant", t("messages.constipationSevereQ"), getYesNoChips(t), undefined, undefined, { textKey: "messages.constipationSevereQ", chipSet: "yesNo" });
        return;
      }

      if (disease === "injury") {
        setStage("injury-flow");
        addMsg("assistant", t("messages.notedInjury"), undefined, undefined, undefined, { textKey: "messages.notedInjury" });
        addMsg("assistant", t("messages.injurySeverityQ"), getSeverityChips(t), undefined, undefined, { textKey: "messages.injurySeverityQ", chipSet: "severity" });
        return;
      }

      if (disease === "ear-pain") {
        addMsg("assistant", t("messages.notedEarPain"), undefined, undefined, undefined, { textKey: "messages.notedEarPain" });
        completeEarPainFlow();
        return;
      }

      if (disease === "pain") {
        setPainStep("swelling");
        setPainAnswers({ ...EMPTY_PAIN });
        setStage("pain-flow");
        addMsg("assistant", t("messages.notedPainFlow"), undefined, undefined, undefined, { textKey: "messages.notedPainFlow" });
        addMsg("assistant", t("messages.painSwellingQ"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painSwellingQ", chipSet: "yesNo" });
        return;
      }

      if (disease === "vomiting") {
        setVomitingSeverity(null);
        setStage("vomiting-flow");
        addMsg("assistant", t("messages.notedVomiting"), undefined, undefined, undefined, { textKey: "messages.notedVomiting" });
        addMsg("assistant", t("messages.vomitingSeverity"), getVomitingSeverityChips(t), undefined, undefined, { textKey: "messages.vomitingSeverity", chipSet: "vomitingSeverity" });
        return;
      }

      if (disease === "tooth-pain") {
        addMsg("assistant", t("messages.notedToothPain"), undefined, undefined, undefined, { textKey: "messages.notedToothPain" });
        completeToothPainFlow();
        return;
      }

      if (disease === "oral-ulcer") {
        setOralUlcerRecurring(null);
        setStage("oral-ulcer-flow");
        addMsg("assistant", t("messages.notedOralUlcer"), undefined, undefined, undefined, { textKey: "messages.notedOralUlcer" });
        addMsg("assistant", t("messages.recurringOralUlcer"), getYesNoChips(t), undefined, undefined, { textKey: "messages.recurringOralUlcer", chipSet: "yesNo" });
        return;
      }

      setFeverStep("duration");
      setFeverAnswers({ ...EMPTY_FEVER });
      setStage("fever-flow");
      addMsg("assistant", t("messages.notedFeverAlong", { symptom: userText }), undefined, undefined, undefined, { textKey: "messages.notedFeverAlong", textVars: { symptom: userText } });
      askFeverQuestion("duration", EMPTY_FEVER);
      return;
    }

    /* Stage: Fever Flow */
    if (stage === "fever-flow") {
      const updatedAnswers = { ...feverAnswers };

      switch (feverStep) {
        case "duration": { const d = parseDuration(userText); if (!d) { addMsg("assistant", t("messages.pleaseDuration"), getDurationChips(t), undefined, undefined, { textKey: "messages.pleaseDuration", chipSet: "duration" }); return; } updatedAnswers.duration = d; break; }
        case "medication-taken": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.medicationTaken = yn; if (updatedAnswers.duration === ">5days" && yn) addMsg("assistant", t("messages.feverProfileAdvise"), undefined, undefined, undefined, { textKey: "messages.feverProfileAdvise" }); break; }
        case "common-cold": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.commonCold = yn; break; }
        case "cold-severity": { const s = parseSeverity(userText); if (!s) { addMsg("assistant", t("messages.pleaseSeverity"), getSeverityChips(t), undefined, undefined, { textKey: "messages.pleaseSeverity", chipSet: "severity" }); return; } updatedAnswers.coldSeverity = s; break; }
        case "cough": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.cough = yn; break; }
        case "cough-type": { const ct = parseCoughType(userText); if (!ct) { addMsg("assistant", t("messages.pleaseWetDry"), getCoughTypeChips(t), undefined, undefined, { textKey: "messages.pleaseWetDry", chipSet: "coughType" }); return; } updatedAnswers.coughType = ct; break; }
        case "body-pain": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.bodyPain = yn; break; }
        case "headache": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.headache = yn; break; }
        case "throat-pain": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.throatPain = yn; break; }
        case "weakness": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.weakness = yn; break; }
        case "gastritis": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.gastritis = yn; break; }
        case "gastritis-severity": { const s = parseSeverity(userText); if (!s) { addMsg("assistant", t("messages.pleaseSeverity"), getSeverityChips(t), undefined, undefined, { textKey: "messages.pleaseSeverity", chipSet: "severity" }); return; } updatedAnswers.gastritisSeverity = s; break; }
        case "fever-profile-test": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.feverProfileTest = yn; break; }
        default: return;
      }

      setFeverAnswers(updatedAnswers);
      const nextStep = getNextFeverStep(feverStep, updatedAnswers);
      if (nextStep === "done") { completeFeverFlow(updatedAnswers); return; }
      setFeverStep(nextStep);
      askFeverQuestion(nextStep, updatedAnswers);
    }

    /* Stage: Vomiting Flow */
    if (stage === "vomiting-flow") {
      const severity = parseSeverity(userText);
      if (severity !== "mild" && severity !== "severe") {
        addMsg("assistant", t("messages.pleaseVomitingSeverity"), getVomitingSeverityChips(t), undefined, undefined, { textKey: "messages.pleaseVomitingSeverity", chipSet: "vomitingSeverity" });
        return;
      }
      setVomitingSeverity(severity);
      completeVomitingFlow(severity);
      return;
    }

    /* Stage: Oral Ulcer Flow */
    if (stage === "oral-ulcer-flow") {
      const recurring = parseYesNo(userText);
      if (recurring === null) {
        addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" });
        return;
      }
      setOralUlcerRecurring(recurring);
      completeOralUlcerFlow(recurring);
      return;
    }

    /* Stage: Cough Only Flow */
    if (stage === "cough-only-flow") {
      const ct = parseCoughType(userText);
      if (!ct) {
        addMsg("assistant", t("messages.pleaseWetDry"), getCoughTypeChips(t), undefined, undefined, { textKey: "messages.pleaseWetDry", chipSet: "coughType" });
        return;
      }
      completeCoughOnlyFlow(ct);
      return;
    }

    /* Stage: Constipation Flow */
    if (stage === "constipation-flow") {
      const severe = parseYesNo(userText);
      if (severe === null) {
        addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" });
        return;
      }
      completeConstipationFlow(severe);
      return;
    }

    /* Stage: Injury Flow */
    if (stage === "injury-flow") {
      const severity = parseSeverity(userText);
      if (!severity) {
        addMsg("assistant", t("messages.pleaseSeverity"), getSeverityChips(t), undefined, undefined, { textKey: "messages.pleaseSeverity", chipSet: "severity" });
        return;
      }
      completeInjuryFlow(severity);
      return;
    }

    /* Stage: Pain Flow */
    if (stage === "pain-flow") {
      const updatedAnswers = { ...painAnswers };
      if (painStep === "swelling") {
        const yn = parseYesNo(userText);
        if (yn === null) {
          addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" });
          return;
        }
        updatedAnswers.swelling = yn;
        setPainAnswers(updatedAnswers);
        setPainStep("burning-tingling");
        addMsg("assistant", t("messages.painBurningTinglingQ"), getYesNoChips(t), undefined, undefined, { textKey: "messages.painBurningTinglingQ", chipSet: "yesNo" });
        return;
      }

      const yn = parseYesNo(userText);
      if (yn === null) {
        addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" });
        return;
      }
      updatedAnswers.burningTingling = yn;
      setPainAnswers(updatedAnswers);
      completePainFlow(updatedAnswers);
      return;
    }

    /* Stage: Abdominal Pain Flow */
    if (stage === "abdominal-pain-flow") {
      const updatedAnswers = { ...abdomenAnswers };

      switch (abdomenStep) {
        case "pain-location": { const r = parseAbdominalRegion(userText); if (!r) { addMsg("assistant", t("messages.pleaseAbdominalRegion"), getAbdominalRegionChips(t), undefined, undefined, { textKey: "messages.pleaseAbdominalRegion", chipSet: "abdominalRegion" }); return; } updatedAnswers.painLocation = r; addMsg("assistant", t("messages.notedPainIn", { region: r }), undefined, undefined, undefined, { textKey: "messages.notedPainIn", textVars: { region: r } }); break; }
        case "associated-vomiting": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.vomiting = yn; break; }
        case "associated-nausea": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.nausea = yn; break; }
        case "associated-headache": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.headache = yn; break; }
        case "associated-headreeling": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.headreeling = yn; break; }
        case "associated-chest-pain": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.chestPain = yn; break; }
        case "associated-bloating": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.bloating = yn; break; }
        case "pain-severity": { const s = parseSeverity(userText); if (!s) { addMsg("assistant", t("messages.pleaseSeverity"), getPainSeverityChips(t), undefined, undefined, { textKey: "messages.pleaseSeverity", chipSet: "painSeverity" }); return; } updatedAnswers.painSeverity = s; if (s === "severe") addMsg("assistant", t("messages.severePainNoted"), undefined, undefined, undefined, { textKey: "messages.severePainNoted" }); break; }
        case "pain-persists": { const yn = parseYesNo(userText); if (yn === null) { addMsg("assistant", t("messages.pleaseYesNo"), getYesNoChips(t), undefined, undefined, { textKey: "messages.pleaseYesNo", chipSet: "yesNo" }); return; } updatedAnswers.painPersists = yn; if (yn) addMsg("assistant", t("messages.persistentSeverePain"), undefined, undefined, undefined, { textKey: "messages.persistentSeverePain" }); break; }
        default: return;
      }

      setAbdomenAnswers(updatedAnswers);
      const nextStep = getNextAbdomenStep(abdomenStep, updatedAnswers);
      if (nextStep === "done") { completeAbdomenFlow(updatedAnswers); return; }
      setAbdomenStep(nextStep);
      askAbdomenQuestion(nextStep);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, feverStep, feverAnswers, vomitingSeverity, painStep, painAnswers, abdomenStep, abdomenAnswers, patientName, patientAge, t, addMsg, askFeverQuestion, askAbdomenQuestion, completeFeverFlow, completeVomitingFlow, completeToothPainFlow, completeOralUlcerFlow, completeCoughOnlyFlow, completeConstipationFlow, completeInjuryFlow, completeEarPainFlow, completePainFlow, completeAbdomenFlow]);

  const handleStartNewChat = useCallback(() => {
    speechRecognitionRef.current?.stop();
    setIsListening(false);
    setSpeechError(null);
    setCurrentConsultationId(null);
    setCurrentConsultationStatus(null);
    setCurrentConsultationApproval({
      approvedAt: null,
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
    });
    setConsultationSaveError(null);
    setMessages([]);
    setInputValue("");
    setPatientName("");
    setPatientAge("");
    setPatientGender("");
    setFeverStep("duration");
    setFeverAnswers({ ...EMPTY_FEVER });
    setAbdomenStep("pain-location");
    setAbdomenAnswers({ ...EMPTY_ABDOMEN });
    setVomitingSeverity(null);
    setPainStep("swelling");
    setPainAnswers({ ...EMPTY_PAIN });
    setOralUlcerRecurring(null);
    setStage("ask-name");
    setTimeout(() => {
      addMsg("assistant", t("messages.welcome"), undefined, undefined, undefined, { textKey: "messages.welcome" });
    }, 100);
  }, [addMsg, t]);

  const handleMicClick = useCallback(() => {
    const recognition = speechRecognitionRef.current;

    if (!recognition) {
      setSpeechError("Voice input is not supported in this browser.");
      return;
    }

    setSpeechError(null);

    if (isListening) {
      recognition.stop();
      return;
    }

    try {
      recognition.start();
    } catch {
      setSpeechError("Microphone is already starting. Try again in a moment.");
    }
  }, [isListening]);

  const placeholder = (() => {
    if (isListening) return t("placeholder.listening");
    if (stage === "ask-name") return t("placeholder.name");
    if (stage === "ask-age") return t("placeholder.age");
    if (stage === "ask-gender") return t("placeholder.gender");
    if (stage === "disease") return t("placeholder.disease");
    if (stage === "fever-flow") {
      if (feverStep === "duration") return t("placeholder.duration");
      if (feverStep === "cold-severity" || feverStep === "gastritis-severity") return t("placeholder.severity3");
      if (feverStep === "cough-type") return t("placeholder.coughType");
      return t("placeholder.yesNo");
    }
    if (stage === "abdominal-pain-flow") {
      if (abdomenStep === "pain-location") return t("placeholder.regionAbove");
      if (abdomenStep === "pain-severity") return t("placeholder.severity3");
      return t("placeholder.yesNo");
    }
    if (stage === "vomiting-flow") return t("placeholder.vomitingSeverity");
    if (stage === "oral-ulcer-flow") return t("placeholder.yesNo");
    if (stage === "cough-only-flow") return t("placeholder.coughType");
    if (stage === "constipation-flow") return t("placeholder.yesNo");
    if (stage === "injury-flow") return t("placeholder.severity3");
    if (stage === "pain-flow") return t("placeholder.yesNo");
    return t("placeholder.typeHere");
  })();

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#f8f3ee]/70 text-gray-900 font-sans dark:bg-transparent dark:text-gray-100">
      {/* Header */}
      <header className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-black/5 bg-white/75 px-4 backdrop-blur-xl sm:px-6 dark:border-white/10 dark:bg-black/25">
        <div className="flex items-center gap-3">
          <ZeevaanLogo size={32} />
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-gray-900 sm:text-xl dark:text-white">Zeevaan</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.24em] text-gray-400 sm:inline dark:text-gray-500">
              Clinical Assistant
            </span>
          </div>
          <div className={`flex items-center gap-0.5 rounded-full border border-black/10 bg-white/80 px-1.5 py-1 dark:border-white/10 dark:bg-white/5 ${isOdia ? "hidden" : ""}`}> 
            <button
              type="button"
              onClick={() => {
                if (autoReadEnabled) cancelTTS();
                const next = !autoReadEnabled;
                setAutoReadEnabled(next);
                try {
                  localStorage.setItem(TTS_STORAGE_KEYS.autoRead, next ? "true" : "false");
                } catch {}
              }}
              title={t("header.readAloud")}
              className={`rounded-full p-2 transition-colors ${
                autoReadEnabled
                  ? "bg-orange-50 text-[#ff6b00] dark:bg-orange-500/15"
                  : "text-gray-400 hover:bg-orange-50 hover:text-[#ff6b00] dark:hover:bg-white/10"
              }`}
              aria-label={t("header.readAloud")}
              aria-pressed={autoReadEnabled}
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <TTSSettings
              open={ttsSettingsOpen}
              onOpenChange={setTtsSettingsOpen}
              rate={ttsRate}
              pitch={ttsPitch}
              onRateChange={setTtsRate}
              onPitchChange={setTtsPitch}
              triggerClassName="rounded-full p-2 text-gray-400 transition-colors hover:bg-orange-50 hover:text-[#ff6b00] dark:hover:bg-white/10 [&_svg]:h-4 [&_svg]:w-4"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguagePicker compactOnMobile />
          <ThemeToggle compactOnMobile />
          <button type="button" onClick={handleStartNewChat} className="hidden text-gray-400 transition-colors hover:text-gray-800 md:block dark:hover:text-white">
             <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 transition-colors hover:bg-orange-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10">
                <RefreshCw className="w-4 h-4" /> <span className="text-xs font-bold text-gray-600 dark:text-gray-200">{t("header.newChat")}</span>
             </div>
          </button>
          <button
            type="button"
            onClick={() => router.push(`/history?lang=${locale}`)}
            className="text-gray-400 transition-colors hover:text-gray-800 dark:hover:text-white"
            aria-label={t("header.history")}
          >
             <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3 py-1.5 dark:border-white/10 dark:bg-white/5">
                <Clock className="h-4 w-4" />
                <span className="hidden text-xs font-bold text-gray-600 sm:inline dark:text-gray-200">{t("header.history")}</span>
             </div>
          </button>
        </div>
      </header>

      {stage !== "complete" && (
        <button
          type="button"
          onClick={handleStartNewChat}
          className="absolute bottom-32 right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#ff6b00] text-white shadow-[0_20px_50px_-20px_rgba(255,107,0,0.85)] transition-all hover:scale-[1.03] hover:bg-[#eb5f00] md:hidden"
          aria-label={t("header.newChat")}
          title={t("header.newChat")}
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      )}

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto w-full pb-44 scroll-smooth sm:pb-40">
        {authError && (
          <div className="mx-auto mt-6 w-full max-w-4xl rounded-[24px] border border-red-400/20 bg-red-500/10 px-5 py-4 text-sm text-red-100">
            {authError}
          </div>
        )}
        <div className="flex flex-col items-center justify-center py-6">
           <span className="rounded-full border border-black/5 bg-white/80 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-gray-400 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-white/5 dark:text-gray-500">
             {t("header.today")}
           </span>
        </div>

        <div className="space-y-2">
          {messages.map((message) => {
            const displayText = message.textKey
              ? message.textKey.includes("|")
                ? message.textKey
                    .split("|")
                    .map((k) => t(k.trim(), message.textVars))
                    .join("")
                : t(message.textKey, message.textVars)
              : message.text;
            const displayChips =
              message.chipSet && message.role === "assistant"
                ? getChipsForSet(message.chipSet, t)
                : message.chips;
            const isLastAssistant = message.id === lastAssistantMessageId;
            const streaming = message.role === "assistant" && isLastAssistant && !message.widget;
            const syncTTS = streaming && autoReadEnabled;
            const handleStreamComplete = () => {
              if (isLastAssistant && autoReadEnabled && typeof displayText === "string" && !syncTTS) speak(displayText);
            };
            return (
            <React.Fragment key={message.id}>
              <ChatMessage
                role={message.role}
                text={displayText}
                avatarGender={patientGender}
                avatarName={patientName}
                streaming={streaming}
                onStreamComplete={handleStreamComplete}
                streamVisibleLength={syncTTS ? streamVisibleLength : undefined}
              >
                {/* Chips */}
                {displayChips && message.role === "assistant" && stage !== "complete" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {displayChips.map((chip) => (
                      <button
                        key={`${message.id}-${chip.value}`}
                        type="button"
                        onClick={() => handleUserInput(chip.value)}
                        className="rounded-full border border-[#f3ccab] bg-[#fff6ee] px-4 py-2 text-xs font-semibold text-[#7d3d09] transition hover:bg-[#ffe8d6] hover:shadow-sm active:scale-95 disabled:opacity-40 dark:border-orange-400/20 dark:bg-orange-500/10 dark:text-orange-100 dark:hover:bg-orange-500/20"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}
              </ChatMessage>

              {/* Widgets rendered after the message */}
              {message.widget === "body-map" && (
                <div className="max-w-4xl mx-auto px-4 md:px-8 mb-4">
                  <InteractiveBodyMap
                    title={(message.widgetProps?.title as string) || t("widget.painArea")}
                    mode={(message.widgetProps?.mode as "full-body" | "abdomen") || "full-body"}
                    isInteractive={stage === "abdominal-pain-flow" && abdomenStep === "pain-location"}
                    onConfirm={handleBodyMapConfirm}
                  />
                </div>
              )}
              {message.widget === "diagnostics" && (
                <div className="max-w-4xl mx-auto px-4 md:px-8 mb-4">
                  <DiagnosticPossibilities
                    title={(message.widgetProps?.title as string) || t("widget.condition")}
                    matchScore={(message.widgetProps?.matchScore as number) || 85}
                    otherConditions={(message.widgetProps?.otherConditions as Array<{ name: string; match: number }>) || []}
                  />
                </div>
              )}
              {message.widget === "prescription" && (
                <div className="max-w-4xl mx-auto px-4 md:px-8 mb-4">
                  <PrescriptionCard
                    patientName={(message.widgetProps?.patientName as string) || ""}
                    patientAge={(message.widgetProps?.patientAge as string) || ""}
                    condition={(message.widgetProps?.condition as string) || ""}
                    symptoms={(message.widgetProps?.symptoms as string[]) || []}
                    medicines={(message.widgetProps?.medicines as PrescriptionItem[]) || []}
                    injections={(message.widgetProps?.injections as PrescriptionItem[]) || undefined}
                    labTests={(message.widgetProps?.labTests as string[]) || undefined}
                    investigations={(message.widgetProps?.investigations as string[]) || undefined}
                    painSite={(message.widgetProps?.painSite as string) || undefined}
                    status={(message.widgetProps?.status as ConsultationStatus) || "pending"}
                    doctorName={(message.widgetProps?.doctorName as string | null) || currentConsultationApproval.doctorName}
                    doctorQualification={
                      (message.widgetProps?.doctorQualification as string | null) ||
                      currentConsultationApproval.doctorQualification
                    }
                    doctorRegistrationNumber={
                      (message.widgetProps?.doctorRegistrationNumber as string | null) ||
                      currentConsultationApproval.doctorRegistrationNumber
                    }
                    approvedAt={(message.widgetProps?.approvedAt as number | null) || currentConsultationApproval.approvedAt}
                    downloadEnabled={Boolean(message.widgetProps?.downloadEnabled)}
                    approvalMessage={(message.widgetProps?.approvalMessage as string | undefined) ?? consultationSaveError ?? undefined}
                  />
                </div>
              )}
              {message.widget === "recovery" && (
                <div className="max-w-4xl mx-auto px-4 md:px-8 mb-4">
                  <RecoveryPlan />
                </div>
              )}
            </React.Fragment>
            );
          })}

          <div ref={messagesEndRef} className="h-10" />
        </div>
      </main>
      

      {/* Bottom Input Area */}
      <div className="pointer-events-none absolute bottom-0 left-0 flex w-full flex-col items-center bg-gradient-to-t from-[#f8f3ee] via-[#f8f3ee]/95 to-transparent px-4 pt-16 pb-6 dark:from-[#090b10] dark:via-[#090b10]/96">
        <div className="w-full max-w-3xl relative pointer-events-auto">
          {stage === "complete" ? (
            <div className="space-y-3">
              <div className="flex gap-3">
                <button type="button" onClick={handleStartNewChat} className="flex-1 rounded-full border-2 border-orange-100 bg-white py-4 text-sm font-bold text-[#ff6b00] shadow-md transition-all hover:bg-orange-50 dark:border-orange-400/20 dark:bg-white/5 dark:text-orange-100 dark:hover:bg-white/10">
                  {t("header.startNewChat")}
                </button>
              </div>
              {(currentConsultationId || consultationSaveError) && (
                <p className="text-center text-[10.5px] font-semibold tracking-wide text-gray-400/80 dark:text-gray-500">
                  {consultationSaveError
                    ? consultationSaveError
                    : `Consultation ${currentConsultationId} is ${currentConsultationStatus ?? "pending"} and available in History.`}
                </p>
              )}
            </div>
          ) : (
            <div className="relative">
              {isListening && (
                <div className="pointer-events-none absolute -top-12 left-5 z-10 flex items-center gap-3 rounded-full border border-red-400/25 bg-[rgba(120,16,16,0.75)] px-3 py-2 text-[11px] font-semibold text-red-50 shadow-[0_18px_36px_-22px_rgba(239,68,68,0.8)] backdrop-blur-xl">
                  <span className="voice-dot" />
                  <span>Listening for your voice</span>
                  <span className="voice-bars" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                  </span>
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleUserInput(inputValue);
                }}
                className="flex w-full items-end gap-2 sm:gap-0 sm:items-center"
              >
                <div
                  className={`flex min-w-0 flex-1 items-center rounded-full border-2 bg-white/95 p-2 pl-4 pr-2 transition-all sm:pl-6 sm:pr-3 ${
                    isListening
                      ? "border-red-400/40 shadow-[0_0_0_1px_rgba(248,113,113,0.18),0_14px_50px_-20px_rgba(239,68,68,0.6)] dark:border-red-400/35 dark:shadow-[0_0_0_1px_rgba(248,113,113,0.14),0_22px_70px_-26px_rgba(127,29,29,0.95)]"
                      : "border-orange-50/80 shadow-[0_8px_40px_-12px_rgba(255,107,0,0.15)] focus-within:shadow-[0_8px_40px_-12px_rgba(255,107,0,0.25)] dark:border-white/10 dark:shadow-[0_18px_60px_-24px_rgba(0,0,0,0.75)]"
                  } dark:bg-[rgba(15,18,26,0.9)]`}
                >
                  <input
                    type="text"
                    placeholder={placeholder}
                    className="min-w-0 flex-1 border-none bg-transparent text-[15px] font-medium text-gray-800 outline-none placeholder:text-gray-400 dark:text-gray-100 dark:placeholder:text-gray-500"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                  <div className="flex items-center gap-1 sm:gap-2 sm:pr-2">
                    <button
                      type="button"
                      onClick={handleMicClick}
                      className={`rounded-full p-2.5 transition-colors ${
                        isListening
                          ? "voice-button-active bg-red-500 text-white hover:bg-red-600"
                          : "text-gray-400 hover:bg-orange-50 hover:text-[#ff6b00] dark:hover:bg-white/10"
                      } ${!isSpeechSupported ? "opacity-50" : ""}`}
                      aria-label={isListening ? "Stop voice input" : "Start voice input"}
                      aria-pressed={isListening}
                      disabled={!isSpeechSupported}
                    >
                      <span className="relative flex h-[18px] w-[18px] items-center justify-center">
                        {isListening && (
                          <>
                            <span className="voice-ring" />
                            <span className="voice-ring voice-ring-delay" />
                          </>
                        )}
                        <Mic className={`relative z-[1] h-[18px] w-[18px] ${isListening ? "voice-mic" : ""}`} />
                      </span>
                    </button>
                    <button
                      type="submit"
                      disabled={!inputValue.trim()}
                      className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff6b00] text-white shadow-md transition-all hover:bg-[#eb5f00] hover:shadow-lg active:scale-95 disabled:opacity-50 sm:flex"
                    >
                      <ArrowUp className="h-[18px] w-[18px] stroke-[2.5]" />
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff6b00] text-white shadow-md transition-all hover:bg-[#eb5f00] hover:shadow-lg active:scale-95 disabled:opacity-50 sm:hidden"
                >
                  <ArrowUp className="h-[18px] w-[18px] stroke-[2.5]" />
                </button>
              </form>
            </div>
          )}
          <div className="text-center mt-3">
            <p className="text-[10.5px] font-semibold tracking-wide text-gray-400/80 dark:text-gray-500">
              {speechError
                ? speechError
                : isListening
                  ? "Listening to your voice. Tap the mic again to stop."
                  : isSpeechSupported
                    ? "Voice input is available. Tap the mic to dictate."
                    : "Voice input is available only in supported browsers."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#f8f3ee] dark:bg-[#090b10]">
          <span className="text-sm text-gray-500">Loading...</span>
        </div>
      }
    >
      <ChatPage />
    </Suspense>
  );
}






