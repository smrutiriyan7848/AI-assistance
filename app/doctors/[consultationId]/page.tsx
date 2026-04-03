"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { EditableMedicationList } from "@/components/editable-medication-list";
import { EditableStringList } from "@/components/editable-string-list";
import { PrescriptionCard } from "@/components/prescription-card";
import {
  approveConsultation,
  getDoctorConsultation,
  updateDoctorDraft,
} from "@/lib/consultations/api";
import type {
  ConsultationRecord,
  DoctorDraftUpdateInput,
} from "@/lib/types/consultation";
import { useTranslations } from "@/lib/use-translations";

interface DoctorDetailPageProps {
  params: Promise<{ consultationId: string }>;
}

function DoctorDetailPageContent({ params }: DoctorDetailPageProps) {
  const { locale } = useTranslations();
  const [consultationId, setConsultationId] = useState<string | null>(null);
  const [consultation, setConsultation] = useState<ConsultationRecord | null>(null);
  const [draft, setDraft] = useState<DoctorDraftUpdateInput | null>(null);
  const [doctorName, setDoctorName] = useState("");
  const [doctorQualification, setDoctorQualification] = useState("");
  const [doctorRegistrationNumber, setDoctorRegistrationNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void params.then((value) => {
      if (!cancelled) setConsultationId(value.consultationId);
    });

    return () => {
      cancelled = true;
    };
  }, [params]);

  useEffect(() => {
    if (!consultationId) return;
    const activeConsultationId = consultationId;

    let cancelled = false;

    async function loadConsultation() {
      try {
        setLoading(true);
        const data = await getDoctorConsultation(activeConsultationId);
        if (!cancelled) {
          setConsultation(data.consultation);
          setDraft({
            condition: data.consultation.doctorDraft.condition,
            symptoms: data.consultation.doctorDraft.symptoms,
            medicines: data.consultation.doctorDraft.medicines,
            injections: data.consultation.doctorDraft.injections,
            labTests: data.consultation.doctorDraft.labTests,
            investigations: data.consultation.doctorDraft.investigations,
            doctorNotes: data.consultation.doctorDraft.doctorNotes,
            painSite: data.consultation.doctorDraft.painSite,
          });
          setDoctorName(data.consultation.approval.doctorName ?? "");
          setDoctorQualification(data.consultation.approval.doctorQualification ?? "");
          setDoctorRegistrationNumber(
            data.consultation.approval.doctorRegistrationNumber ?? ""
          );
          setError(null);
        }
      } catch (detailError) {
        if (!cancelled) {
          setError(
            detailError instanceof Error
              ? detailError.message
              : "Failed to load consultation."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadConsultation();

    return () => {
      cancelled = true;
    };
  }, [consultationId]);

  const isReadOnly = consultation?.status === "approved";

  const previewData = useMemo(() => {
    if (!consultation || !draft) return null;
    if (consultation.status === "approved" && consultation.approvedSnapshot) {
      return consultation.approvedSnapshot;
    }
    return draft;
  }, [consultation, draft]);

  async function handleSaveDraft() {
    if (!consultationId || !draft || isReadOnly) return;
    try {
      setSaving(true);
      setSuccessMessage(null);
      const data = await updateDoctorDraft(consultationId, draft);
      setConsultation(data.consultation);
      setDraft({
        condition: data.consultation.doctorDraft.condition,
        symptoms: data.consultation.doctorDraft.symptoms,
        medicines: data.consultation.doctorDraft.medicines,
        injections: data.consultation.doctorDraft.injections,
        labTests: data.consultation.doctorDraft.labTests,
        investigations: data.consultation.doctorDraft.investigations,
        doctorNotes: data.consultation.doctorDraft.doctorNotes,
        painSite: data.consultation.doctorDraft.painSite,
      });
      setSuccessMessage("Doctor draft saved.");
      setError(null);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Failed to save draft."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    if (!consultationId || isReadOnly) return;
    if (!doctorName.trim()) {
      setError("Doctor name is required before approval.");
      return;
    }
    if (!doctorQualification.trim()) {
      setError("Doctor qualification is required before approval.");
      return;
    }
    if (!doctorRegistrationNumber.trim()) {
      setError("Doctor registration number is required before approval.");
      return;
    }

    try {
      setApproving(true);
      setSuccessMessage(null);

      if (draft) {
        const saved = await updateDoctorDraft(consultationId, draft);
        setConsultation(saved.consultation);
      }

      const data = await approveConsultation(
        consultationId,
        doctorName,
        doctorQualification,
        doctorRegistrationNumber
      );
      setConsultation(data.consultation);
      setSuccessMessage("Consultation approved successfully.");
      setError(null);
    } catch (approveError) {
      setError(
        approveError instanceof Error
          ? approveError.message
          : "Failed to approve consultation."
      );
    } finally {
      setApproving(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#f8f3ee] text-gray-900 dark:bg-[#090b10] dark:text-white">
      <AppHeader
        title="Doctor Review"
        subtitle="Internal review queue"
        mode="doctor"
      />
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
        <Link
          href={`/doctors?lang=${locale}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#ff6b00] dark:text-orange-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to doctor queue
        </Link>

        {loading && (
          <div className="flex min-h-[260px] items-center justify-center rounded-[28px] border border-black/10 bg-white/75 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
            <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[28px] border border-red-400/30 bg-red-500/10 p-6 text-sm text-red-700 dark:border-red-400/20 dark:text-red-100">
            {error}
          </div>
        )}

        {!loading && successMessage && (
          <div className="rounded-[28px] border border-green-400/30 bg-green-500/10 p-6 text-sm text-green-800 dark:border-green-400/20 dark:text-green-100">
            {successMessage}
          </div>
        )}

        {!loading && consultation && draft && previewData && (
          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-6">
              <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Patient + Q&A summary
                </h2>
                <div className="mt-4 grid gap-3 text-sm text-gray-700 dark:text-gray-300">
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Patient:
                    </span>{" "}
                    {consultation.patient.name}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Age:
                    </span>{" "}
                    {consultation.patient.age}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Gender:
                    </span>{" "}
                    {consultation.patient.gender}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Condition:
                    </span>{" "}
                    {consultation.questionnaire.summary.conditionLabel}
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  {consultation.questionnaire.qaItems.map((item) => (
                    <div
                      key={item.key}
                      className="rounded-2xl border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-black/20"
                    >
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500">
                        {item.question}
                      </p>
                      <p className="mt-2 text-sm text-gray-800 dark:text-gray-200">
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Original AI output
                </h2>
                <div className="mt-4 space-y-3 text-sm text-gray-700 dark:text-gray-300">
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Condition:
                    </span>{" "}
                    {consultation.aiGenerated.condition}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Symptoms:
                    </span>{" "}
                    {consultation.aiGenerated.symptoms.join(", ") || "None"}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Lab tests:
                    </span>{" "}
                    {consultation.aiGenerated.labTests.join(", ") || "None"}
                  </p>
                  <p>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Investigations:
                    </span>{" "}
                    {consultation.aiGenerated.investigations.join(", ") || "None"}
                  </p>
                </div>
              </section>
            </div>

            <div className="space-y-6">
              <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
                <div className="flex flex-col gap-6">
                  <div className="grid gap-4">
                    <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                      <label className="text-sm font-bold uppercase tracking-[0.18em] text-gray-600 dark:text-gray-300">
                        Doctor name
                      </label>
                      <input
                        value={doctorName}
                        onChange={(event) => setDoctorName(event.target.value)}
                        disabled={isReadOnly}
                        placeholder="Dr. Name"
                        className="mt-3 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-sm font-bold uppercase tracking-[0.18em] text-gray-600 dark:text-gray-300">
                          Qualification
                        </label>
                        <input
                          value={doctorQualification}
                          onChange={(event) => setDoctorQualification(event.target.value)}
                          disabled={isReadOnly}
                          placeholder="MBBS"
                          className="mt-3 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
                        />
                      </div>

                      <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                        <label className="text-sm font-bold uppercase tracking-[0.18em] text-gray-600 dark:text-gray-300">
                          Registration no.
                        </label>
                        <input
                          value={doctorRegistrationNumber}
                          onChange={(event) =>
                            setDoctorRegistrationNumber(event.target.value)
                          }
                          disabled={isReadOnly}
                          placeholder="12345"
                          className="mt-3 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
                        />
                      </div>
                    </div>

                    <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                      <label className="text-sm font-bold uppercase tracking-[0.18em] text-gray-600 dark:text-gray-300">
                        Condition
                      </label>
                      <input
                        value={draft.condition}
                        onChange={(event) =>
                          setDraft((current) =>
                            current
                              ? { ...current, condition: event.target.value }
                              : current
                          )
                        }
                        disabled={isReadOnly}
                        placeholder="Condition"
                        className="mt-3 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
                      />
                    </div>

                    <div className="rounded-[24px] border border-black/10 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
                      <label className="text-sm font-bold uppercase tracking-[0.18em] text-gray-600 dark:text-gray-300">
                        Doctor notes
                      </label>
                      <textarea
                        value={draft.doctorNotes}
                        onChange={(event) =>
                          setDraft((current) =>
                            current
                              ? { ...current, doctorNotes: event.target.value }
                              : current
                          )
                        }
                        disabled={isReadOnly}
                        placeholder="Add notes for the patient"
                        className="mt-3 min-h-28 w-full rounded-2xl border border-black/10 bg-white/80 px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:text-gray-500 dark:border-white/10 dark:bg-black/20 dark:text-white dark:placeholder:text-gray-500 dark:disabled:text-gray-400"
                      />
                    </div>

                    <EditableStringList
                      title="Symptoms"
                      values={draft.symptoms}
                      placeholder="Symptom summary"
                      onChange={(values) =>
                        setDraft((current) => (current ? { ...current, symptoms: values } : current))
                      }
                      readOnly={isReadOnly}
                    />
                    <EditableMedicationList
                      title="Medicines"
                      values={draft.medicines}
                      onChange={(values) =>
                        setDraft((current) => (current ? { ...current, medicines: values } : current))
                      }
                      readOnly={isReadOnly}
                    />
                    <EditableMedicationList
                      title="Injections"
                      values={draft.injections}
                      onChange={(values) =>
                        setDraft((current) => (current ? { ...current, injections: values } : current))
                      }
                      readOnly={isReadOnly}
                    />
                    <EditableStringList
                      title="Lab Tests"
                      values={draft.labTests}
                      placeholder="Lab test"
                      onChange={(values) =>
                        setDraft((current) => (current ? { ...current, labTests: values } : current))
                      }
                      readOnly={isReadOnly}
                    />
                    <EditableStringList
                      title="Investigations"
                      values={draft.investigations}
                      placeholder="Investigation"
                      onChange={(values) =>
                        setDraft((current) =>
                          current ? { ...current, investigations: values } : current
                        )
                      }
                      readOnly={isReadOnly}
                    />
                  </div>

                  {!isReadOnly && (
                    <div className="sticky bottom-6 z-10 flex flex-col gap-3 rounded-[24px] border border-black/10 bg-white/85 p-4 shadow-sm backdrop-blur-xl md:flex-row dark:border-white/10 dark:bg-[rgba(9,11,16,0.92)] dark:shadow-none">
                      <button
                        type="button"
                        onClick={handleSaveDraft}
                        disabled={saving || approving}
                        className="flex-1 rounded-full border border-black/10 bg-white px-4 py-3 text-sm font-bold text-gray-800 transition-colors hover:bg-orange-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                      >
                        {saving ? "Saving..." : "Save draft"}
                      </button>
                      <button
                        type="button"
                        onClick={handleApprove}
                        disabled={saving || approving}
                        className="flex-1 rounded-full bg-[#ff6b00] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#ea5f00] disabled:opacity-50"
                      >
                        {approving ? "Approving..." : "Approve prescription"}
                      </button>
                    </div>
                  )}
                </div>
              </section>

              <PrescriptionCard
                patientName={consultation.patient.name}
                patientAge={consultation.patient.age}
                condition={previewData.condition}
                symptoms={previewData.symptoms}
                medicines={previewData.medicines}
                injections={previewData.injections}
                labTests={previewData.labTests}
                investigations={previewData.investigations}
                painSite={previewData.painSite ?? undefined}
                status={consultation.status}
                doctorName={consultation.approval.doctorName}
                doctorQualification={consultation.approval.doctorQualification}
                doctorRegistrationNumber={consultation.approval.doctorRegistrationNumber}
                approvedAt={consultation.approval.approvedAt}
                downloadEnabled={false}
                approvalMessage={
                  consultation.status === "approved"
                    ? undefined
                    : "This preview is still under doctor review."
                }
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function DoctorDetailPage(props: DoctorDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#f8f3ee] dark:bg-[#090b10]">
          <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
        </div>
      }
    >
      <DoctorDetailPageContent {...props} />
    </Suspense>
  );
}
