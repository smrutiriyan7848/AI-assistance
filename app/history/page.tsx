"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { ConsultationStatusBadge } from "@/components/consultation-status-badge";
import { useAuth } from "@/components/auth-provider";
import { getConsultationHistory } from "@/lib/consultations/api";
import type { ConsultationRecord } from "@/lib/types/consultation";
import { useTranslations } from "@/lib/use-translations";

function HistoryPageContent() {
  const { locale } = useTranslations();
  const { user, loading: authLoading, error: authError } = useAuth();
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.uid) {
      setLoading(false);
      setError(authError ?? "Anonymous authentication is unavailable.");
      return;
    }
    const activeUserId = String(user.uid);

    let cancelled = false;

    async function loadHistory() {
      try {
        setLoading(true);
        const data = await getConsultationHistory(activeUserId);
        if (!cancelled) {
          setConsultations(data.consultations);
          setError(null);
        }
      } catch (historyError) {
        if (!cancelled) {
          setError(
            historyError instanceof Error
              ? historyError.message
              : "Failed to load consultation history."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadHistory();

    return () => {
      cancelled = true;
    };
  }, [user?.uid, authLoading, authError]);

  return (
    <div className="min-h-dvh bg-[#090b10] text-white">
      <AppHeader
        title="Patient History"
        subtitle="Saved consultations"
        mode="patient"
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8">
        <section className="rounded-[28px] border border-white/10 bg-white/[0.04] p-6">
          <h2 className="text-2xl font-bold text-white">Your consultations</h2>
          <p className="mt-2 max-w-2xl text-sm text-gray-400">
            Every completed symptom flow is saved here. Download stays locked
            until a doctor approves the prescription.
          </p>
        </section>

        {loading && (
          <div className="flex min-h-[240px] items-center justify-center rounded-[28px] border border-white/10 bg-white/[0.04]">
            <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[28px] border border-red-400/20 bg-red-500/10 p-6 text-sm text-red-100">
            {error}
          </div>
        )}

        {!loading && !error && consultations.length === 0 && (
          <div className="rounded-[28px] border border-dashed border-white/10 bg-white/[0.03] p-8 text-center">
            <h3 className="text-lg font-bold text-white">No consultations yet</h3>
            <p className="mt-2 text-sm text-gray-400">
              Complete the chat flow on the main page and your requests will
              appear here.
            </p>
          </div>
        )}

        {!loading && !error && consultations.length > 0 && (
          <div className="grid gap-4">
            {consultations.map((consultation) => {
              const createdAt = new Date(consultation.createdAt).toLocaleString(
                "en-IN",
                {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );

              return (
                <Link
                  key={consultation.id}
                  href={`/history/${consultation.id}?lang=${locale}`}
                  className="group rounded-[28px] border border-white/10 bg-white/[0.04] p-6 transition-colors hover:bg-white/[0.06]"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-white">
                          {consultation.questionnaire.summary.conditionLabel}
                        </h3>
                        <ConsultationStatusBadge status={consultation.status} />
                      </div>
                      <p className="mt-2 text-sm text-gray-400">
                        {consultation.patient.name} • {consultation.patient.age} yrs
                        • {consultation.patient.gender}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Created {createdAt}
                      </p>
                      {consultation.approval.doctorName && (
                        <p className="mt-3 text-sm font-medium text-green-300">
                          Approved by {consultation.approval.doctorName}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm font-bold text-orange-200">
                      View details
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#090b10]">
          <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
        </div>
      }
    >
      <HistoryPageContent />
    </Suspense>
  );
}
