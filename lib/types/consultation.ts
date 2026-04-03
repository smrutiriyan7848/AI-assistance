export type ConsultationStatus = "pending" | "approved";
export type ConsultationFlowType = "fever" | "abdominal-pain";
export type ConsultationLocale = "en" | "hi" | "or";

export interface PatientProfile {
  name: string;
  age: string;
  gender: string;
}

export interface QuestionnaireQAItem {
  key: string;
  question: string;
  answer: string;
}

export interface QuestionnaireSummary {
  conditionLabel: string;
  symptoms: string[];
  painSite: string | null;
}

export interface QuestionnaireData {
  rawAnswers: Record<string, unknown>;
  qaItems: QuestionnaireQAItem[];
  summary: QuestionnaireSummary;
}

export interface PrescriptionItem {
  id: string;
  name: string;
  dosage: string;
  timing: string;
}

export interface GeneratedPrescription {
  condition: string;
  symptoms: string[];
  medicines: PrescriptionItem[];
  injections: PrescriptionItem[];
  labTests: string[];
  investigations: string[];
  doctorNotes: string;
  painSite: string | null;
}

export interface DoctorDraft extends GeneratedPrescription {
  lastEditedAt: number | null;
}

export interface ApprovedSnapshot extends GeneratedPrescription {
  approvedAt: number;
  doctorName: string;
  doctorQualification: string;
  doctorRegistrationNumber: string;
}

export interface ConsultationApproval {
  approvedAt: number | null;
  doctorName: string | null;
  doctorQualification: string | null;
  doctorRegistrationNumber: string | null;
}

export interface ConsultationRecord {
  id: string;
  userId: string;
  status: ConsultationStatus;
  flowType: ConsultationFlowType;
  locale: ConsultationLocale;
  createdAt: number;
  updatedAt: number;
  patient: PatientProfile;
  questionnaire: QuestionnaireData;
  aiGenerated: GeneratedPrescription;
  doctorDraft: DoctorDraft;
  approval: ConsultationApproval;
  approvedSnapshot: ApprovedSnapshot | null;
}

export interface CreateConsultationInput {
  flowType: ConsultationFlowType;
  locale: ConsultationLocale;
  patient: PatientProfile;
  questionnaire: QuestionnaireData;
  aiGenerated: GeneratedPrescription;
}

export interface DoctorDraftUpdateInput {
  condition: string;
  symptoms: string[];
  medicines: PrescriptionItem[];
  injections: PrescriptionItem[];
  labTests: string[];
  investigations: string[];
  doctorNotes: string;
  painSite: string | null;
}

export interface DoctorQueueResponse {
  pending: ConsultationRecord[];
  approved: ConsultationRecord[];
}

