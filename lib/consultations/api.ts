"use client";

import {
  get,
  orderByChild,
  push,
  query,
  ref,
  set,
  update,
  equalTo,
} from "firebase/database";
import { getFirebaseClientDatabase } from "@/lib/firebase/client";
import type {
  ApprovedSnapshot,
  ConsultationRecord,
  CreateConsultationInput,
  DoctorDraft,
  DoctorDraftUpdateInput,
  DoctorQueueResponse,
  GeneratedPrescription,
  PrescriptionItem,
} from "@/lib/types/consultation";

function createEntityId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeMedicationItem(item: Partial<PrescriptionItem>, prefix: string): PrescriptionItem {
  return {
    id: item.id?.trim() || createEntityId(prefix),
    name: item.name?.trim() || "Unnamed item",
    dosage: item.dosage?.trim() || "",
    timing: item.timing?.trim() || "",
  };
}

function normalizeGeneratedPrescription(
  data: Partial<GeneratedPrescription>,
  prefix = "med"
): GeneratedPrescription {
  return {
    condition: data.condition?.trim() || "",
    symptoms: Array.isArray(data.symptoms)
      ? data.symptoms.map((item) => String(item).trim()).filter(Boolean)
      : [],
    medicines: Array.isArray(data.medicines)
      ? data.medicines.map((item) => normalizeMedicationItem(item, `${prefix}_medicine`))
      : [],
    injections: Array.isArray(data.injections)
      ? data.injections.map((item) => normalizeMedicationItem(item, `${prefix}_injection`))
      : [],
    labTests: Array.isArray(data.labTests)
      ? data.labTests.map((item) => String(item).trim()).filter(Boolean)
      : [],
    investigations: Array.isArray(data.investigations)
      ? data.investigations.map((item) => String(item).trim()).filter(Boolean)
      : [],
    doctorNotes: data.doctorNotes?.trim() || "",
    painSite: data.painSite?.trim() || null,
  };
}

function normalizeDoctorDraft(data: Partial<DoctorDraft>) {
  return {
    ...normalizeGeneratedPrescription(data, "doctor"),
    lastEditedAt: typeof data.lastEditedAt === "number" ? data.lastEditedAt : null,
  };
}

function normalizeApprovedSnapshot(
  data: Partial<ApprovedSnapshot> | null
): ApprovedSnapshot | null {
  if (
    !data ||
    typeof data.approvedAt !== "number" ||
    !data.doctorName ||
    !data.doctorQualification ||
    !data.doctorRegistrationNumber
  ) {
    return null;
  }

  return {
    ...normalizeGeneratedPrescription(data, "approved"),
    approvedAt: data.approvedAt,
    doctorName: data.doctorName,
    doctorQualification: data.doctorQualification,
    doctorRegistrationNumber: data.doctorRegistrationNumber,
  };
}

function normalizeConsultationRecord(record: unknown): ConsultationRecord | null {
  if (!record || typeof record !== "object") return null;
  const value = record as Record<string, unknown>;
  if (typeof value.id !== "string" || typeof value.userId !== "string") return null;

  return {
    id: value.id,
    userId: value.userId,
    status: value.status === "approved" ? "approved" : "pending",
    flowType: value.flowType === "abdominal-pain" ? "abdominal-pain" : "fever",
    locale: value.locale === "hi" || value.locale === "or" ? value.locale : "en",
    createdAt: typeof value.createdAt === "number" ? value.createdAt : Date.now(),
    updatedAt: typeof value.updatedAt === "number" ? value.updatedAt : Date.now(),
    patient: (value.patient as ConsultationRecord["patient"]) ?? {
      name: "",
      age: "",
      gender: "",
    },
    questionnaire: (value.questionnaire as ConsultationRecord["questionnaire"]) ?? {
      rawAnswers: {},
      qaItems: [],
      summary: {
        conditionLabel: "",
        symptoms: [],
        painSite: null,
      },
    },
    aiGenerated: normalizeGeneratedPrescription(
      value.aiGenerated as Partial<GeneratedPrescription>,
      "ai"
    ),
    doctorDraft: normalizeDoctorDraft(value.doctorDraft as Partial<DoctorDraft>),
    approval: (() => {
      const raw = value.approval as Partial<ConsultationRecord["approval"]> | null;
      if (!raw) {
        return {
          approvedAt: null,
          doctorName: null,
          doctorQualification: null,
          doctorRegistrationNumber: null,
        };
      }
      return {
        approvedAt: typeof raw.approvedAt === "number" ? raw.approvedAt : null,
        doctorName: typeof raw.doctorName === "string" ? raw.doctorName : null,
        doctorQualification:
          typeof raw.doctorQualification === "string" ? raw.doctorQualification : null,
        doctorRegistrationNumber:
          typeof raw.doctorRegistrationNumber === "string"
            ? raw.doctorRegistrationNumber
            : null,
      };
    })(),
    approvedSnapshot: normalizeApprovedSnapshot(
      value.approvedSnapshot as Partial<ApprovedSnapshot> | null
    ),
  };
}

async function getConsultationSnapshot(consultationId: string) {
  const database = getFirebaseClientDatabase();
  const snapshot = await get(ref(database, `consultations/${consultationId}`));
  return normalizeConsultationRecord(snapshot.val());
}

export async function createConsultation(
  userId: string,
  payload: CreateConsultationInput
) {
  const database = getFirebaseClientDatabase();
  const nodeRef = push(ref(database, "consultations"));
  const consultationId = nodeRef.key ?? createEntityId("c");
  const now = Date.now();
  const aiGenerated = normalizeGeneratedPrescription(payload.aiGenerated, "ai");

  const record: ConsultationRecord = {
    id: consultationId,
    userId,
    status: "pending",
    flowType: payload.flowType,
    locale: payload.locale,
    createdAt: now,
    updatedAt: now,
    patient: payload.patient,
    questionnaire: payload.questionnaire,
    aiGenerated,
    doctorDraft: {
      ...aiGenerated,
      lastEditedAt: now,
    },
    approval: {
      approvedAt: null,
      doctorName: null,
      doctorQualification: null,
      doctorRegistrationNumber: null,
    },
    approvedSnapshot: null,
  };

  await Promise.all([
    set(ref(database, `consultations/${consultationId}`), record),
    set(ref(database, `userConsultationIndex/${userId}/${consultationId}`), true),
  ]);

  return { consultationId, status: "pending" as const };
}

export async function getConsultationHistory(userId: string) {
  const database = getFirebaseClientDatabase();
  const snapshot = await get(
    query(ref(database, "consultations"), orderByChild("userId"), equalTo(userId))
  );

  const consultations = Object.values(
    (snapshot.val() as Record<string, unknown> | null) ?? {}
  )
    .map((item) => normalizeConsultationRecord(item))
    .filter((item): item is ConsultationRecord => Boolean(item))
    .sort((left, right) => right.createdAt - left.createdAt);

  return { consultations };
}

export async function getPatientConsultation(userId: string, consultationId: string) {
  const consultation = await getConsultationSnapshot(consultationId);
  if (!consultation || consultation.userId !== userId) {
    throw new Error("Consultation not found.");
  }

  return { consultation };
}

export async function getDoctorQueue(): Promise<DoctorQueueResponse> {
  const database = getFirebaseClientDatabase();
  const snapshot = await get(ref(database, "consultations"));
  const records = Object.values(
    (snapshot.val() as Record<string, unknown> | null) ?? {}
  )
    .map((item) => normalizeConsultationRecord(item))
    .filter((item): item is ConsultationRecord => Boolean(item));

  return {
    pending: records
      .filter((item) => item.status === "pending")
      .sort((left, right) => right.createdAt - left.createdAt),
    approved: records
      .filter((item) => item.status === "approved")
      .sort(
        (left, right) =>
          (right.approval.approvedAt ?? right.updatedAt) -
          (left.approval.approvedAt ?? left.updatedAt)
      ),
  };
}

export async function getDoctorConsultation(consultationId: string) {
  const consultation = await getConsultationSnapshot(consultationId);
  if (!consultation) throw new Error("Consultation not found.");
  return { consultation };
}

export async function updateDoctorDraft(
  consultationId: string,
  payload: DoctorDraftUpdateInput
) {
  const existing = await getConsultationSnapshot(consultationId);
  if (!existing) throw new Error("Consultation not found.");
  if (existing.status === "approved") {
    throw new Error("Approved consultations are read-only.");
  }

  const now = Date.now();
  const database = getFirebaseClientDatabase();
  await update(ref(database, `consultations/${consultationId}`), {
    doctorDraft: {
      ...normalizeGeneratedPrescription(payload, "doctor"),
      lastEditedAt: now,
    },
    updatedAt: now,
  });

  const consultation = await getConsultationSnapshot(consultationId);
  if (!consultation) throw new Error("Consultation not found.");
  return { consultation };
}

export async function approveConsultation(
  consultationId: string,
  doctorName: string,
  doctorQualification: string,
  doctorRegistrationNumber: string
) {
  const trimmedDoctorName = doctorName.trim();
  if (!trimmedDoctorName) throw new Error("Doctor name is required.");
  const trimmedQualification = doctorQualification.trim();
  if (!trimmedQualification) throw new Error("Doctor qualification is required.");
  const trimmedRegNumber = doctorRegistrationNumber.trim();
  if (!trimmedRegNumber) throw new Error("Doctor registration number is required.");

  const existing = await getConsultationSnapshot(consultationId);
  if (!existing) throw new Error("Consultation not found.");
  if (existing.status === "approved") {
    throw new Error("Consultation is already approved.");
  }

  const now = Date.now();
  const approvedSnapshot: ApprovedSnapshot = {
    ...normalizeGeneratedPrescription(existing.doctorDraft, "approved"),
    approvedAt: now,
    doctorName: trimmedDoctorName,
    doctorQualification: trimmedQualification,
    doctorRegistrationNumber: trimmedRegNumber,
  };

  const database = getFirebaseClientDatabase();
  await update(ref(database, `consultations/${consultationId}`), {
    status: "approved",
    updatedAt: now,
    approval: {
      approvedAt: now,
      doctorName: trimmedDoctorName,
      doctorQualification: trimmedQualification,
      doctorRegistrationNumber: trimmedRegNumber,
    },
    approvedSnapshot,
  });

  const consultation = await getConsultationSnapshot(consultationId);
  if (!consultation) throw new Error("Consultation not found.");

  return {
    status: "approved" as const,
    approvedAt: now,
    doctorName: trimmedDoctorName,
    consultation,
  };
}
