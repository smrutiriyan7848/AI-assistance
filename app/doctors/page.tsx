"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { ConsultationStatusBadge } from "@/components/consultation-status-badge";
import { getDoctorQueue } from "@/lib/consultations/api";
import type { ConsultationRecord } from "@/lib/types/consultation";
import { useTranslations } from "@/lib/use-translations";

function DoctorsPageContent() {
  const { locale } = useTranslations();
  const [pending, setPending] = useState<ConsultationRecord[]>([]);
  const [approved, setApproved] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadQueue() {
      try {
        setLoading(true);
        const data = await getDoctorQueue();
        if (!cancelled) {
          setPending(data.pending);
          setApproved(data.approved);
          setError(null);
        }
      } catch (queueError) {
        if (!cancelled) {
          setError(
            queueError instanceof Error
              ? queueError.message
              : "Failed to load doctor queue."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadQueue();

    return () => {
      cancelled = true;
    };
  }, []);

  function renderList(title: string, items: ConsultationRecord[]) {
    return (
      <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            {title}
          </h2>
          <span className="text-sm text-gray-500">{items.length} records</span>
        </div>

        <div className="space-y-3">
          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-black/10 bg-white/60 px-4 py-4 text-sm text-gray-500 dark:border-white/10 dark:bg-black/10">
              No consultations in this section.
            </div>
          )}

          {items.map((consultation) => (
            <Link
              key={consultation.id}
              href={`/doctors/${consultation.id}?lang=${locale}`}
              className="group flex flex-col gap-4 rounded-2xl border border-black/10 bg-white/70 p-5 transition-colors hover:bg-orange-50 md:flex-row md:items-center md:justify-between dark:border-white/10 dark:bg-black/20 dark:hover:bg-black/30"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    {consultation.patient.name}
                  </h3>
                  <ConsultationStatusBadge status={consultation.status} />
                </div>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {consultation.questionnaire.summary.conditionLabel}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {consultation.patient.age} yrs • {consultation.patient.gender} •{" "}
                  {new Date(consultation.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#ff6b00] dark:text-orange-200">
                Review
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f8f3ee] text-gray-900 dark:bg-[#090b10] dark:text-white">
      <AppHeader
        title="Doctor Queue"
        subtitle="Internal review queue"
        mode="doctor"
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8">
        <section className="rounded-[28px] border border-black/10 bg-white/75 p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Doctor review dashboard
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-gray-600 dark:text-gray-400">
            Review pending consultations, adjust the generated medications or
            tests, then approve the final prescription for patient download.
          </p>
        </section>

        {loading && (
          <div className="flex min-h-[240px] items-center justify-center rounded-[28px] border border-black/10 bg-white/75 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none">
            <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-[28px] border border-red-400/30 bg-red-500/10 p-6 text-sm text-red-700 dark:border-red-400/20 dark:text-red-100">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {renderList("Pending consultations", pending)}
            {renderList("Approved consultations", approved)}
          </>
        )}
      </main>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-dvh w-full items-center justify-center bg-[#f8f3ee] dark:bg-[#090b10]">
          <LoaderCircle className="h-6 w-6 animate-spin text-orange-300" />
        </div>
      }
    >
      <DoctorsPageContent />
    </Suspense>
  );
}
