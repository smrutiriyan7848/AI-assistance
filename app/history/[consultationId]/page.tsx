"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { PrescriptionCard } from "@/components/prescription-card";
import { useAuth } from "@/components/auth-provider";
import { getPatientConsultation } from "@/lib/consultations/api";
import { exportElementToPdf } from "@/lib/consultations/pdf";
import type { ConsultationRecord } from "@/lib/types/consultation";
import { useTranslations } from "@/lib/use-translations";

interface HistoryDetailPageProps {
  params: Promise<{ consultationId: string }>;
}

function HistoryDetailPageContent({
  params,
}: HistoryDetailPageProps) {
  const { locale } = useTranslations();
  const { user, loading: authLoading, error: authError } = useAuth();
  const [consultationId, setConsultationId] = useState<string | null>(null);
  const [consultation, setConsultation] = useState<ConsultationRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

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
    if (authLoading || !consultationId) return;
    if (!user?.uid) {
      setLoading(false);
      setError(authError ?? "Anonymous authentication is unavailable.");
      return;
    }
    const activeUserId = String(user.uid);
    const activeConsultationId = String(consultationId);

    let cancelled = false;

    async function loadConsultation() {
      try {
        const data = await getPatientConsultation(
          activeUserId,
          activeConsultationId
        );
        if (!cancelled) {
          setConsultation(data.consultation);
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
    const interval = window.setInterval(() => {
      void loadConsultation();
    }, 10000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [consultationId, user?.uid, authLoading, authError]);

  const prescriptionSource = useMemo(() => {
    if (!consultation) return null;
    return consultation.status === "approved" && consultation.approvedSnapshot
      ? consultation.approvedSnapshot
      : consultation.doctorDraft;
  }, [consultation]);

  async function handleDownload() {
    if (!consultationId || !cardRef.current || consultation?.status !== "approved") {
      return;
    }

    await exportElementToPdf(
      cardRef.current,
      `zeevaan-prescription-${consultationId}.pdf`
    );
  }

  return (
    <div className="min-h-dvh bg-[#090b10] text-white">
      <AppHeader
        title="Consultation Detail"
        subtitle="Patient history"
        mode="patient"
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8">
        <Link
          href={`/history?lang=${locale}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-orange-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to history
        </Link>

        {loading && (
          <div className="flex min-h-[260px] items-center justify-center rounded-[28px] border border-white/10 bg-white/[0.04]">
            <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[28px] border border-red-400/20 bg-red-500/10 p-6 text-sm text-red-100">
            {error}
          </div>
        )}

        {!loading && consultation && prescriptionSource && (
          <>
            <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
                <h2 className="text-lg font-bold text-white">Patient summary</h2>
                <div className="mt-4 space-y-2 text-sm text-gray-300">
                  <p>
                    <span className="font-semibold text-white">Patient:</span>{" "}
                    {consultation.patient.name}
                  </p>
                  <p>
                    <span className="font-semibold text-white">Age:</span>{" "}
                    {consultation.patient.age}
                  </p>
                  <p>
                    <span className="font-semibold text-white">Gender:</span>{" "}
                    {consultation.patient.gender}
                  </p>
                  <p>
                    <span className="font-semibold text-white">Status:</span>{" "}
                    {consultation.status}
                  </p>
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-gray-400">
                    Q&A Summary
                  </h3>
                  <div className="mt-3 space-y-3">
                    {consultation.questionnaire.qaItems.map((item) => (
                      <div
                        key={item.key}
                        className="rounded-2xl border border-white/10 bg-black/20 p-4"
                      >
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500">
                          {item.question}
                        </p>
                        <p className="mt-2 text-sm text-gray-200">{item.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div ref={cardRef}>
                <PrescriptionCard
                  patientName={consultation.patient.name}
                  patientAge={consultation.patient.age}
                  condition={prescriptionSource.condition}
                  symptoms={prescriptionSource.symptoms}
                  medicines={prescriptionSource.medicines}
                  injections={prescriptionSource.injections}
                  labTests={prescriptionSource.labTests}
                  investigations={prescriptionSource.investigations}
                  painSite={prescriptionSource.painSite ?? undefined}
                  status={consultation.status}
                  doctorName={consultation.approval.doctorName}
                  doctorQualification={consultation.approval.doctorQualification}
                  doctorRegistrationNumber={consultation.approval.doctorRegistrationNumber}
                  approvedAt={consultation.approval.approvedAt}
                  downloadEnabled={consultation.status === "approved"}
                  onDownload={handleDownload}
                  approvalMessage={
                    consultation.status === "approved"
                      ? undefined
                      : "This prescription is waiting for doctor approval."
                  }
                />
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function HistoryDetailPage(props: HistoryDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#090b10]">
          <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
        </div>
      }
    >
      <HistoryDetailPageContent {...props} />
    </Suspense>
  );
}
