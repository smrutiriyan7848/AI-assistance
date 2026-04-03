"use client";

import React from "react";
import {
  AlertTriangle,
  Pill,
  Syringe,
  TestTubes,
  ScanLine,
  FileText,
  CalendarDays,
  User,
  ShieldCheck,
  Download,
  Stethoscope,
} from "lucide-react";
import { useTranslations } from "@/lib/use-translations";
import { ConsultationStatusBadge } from "@/components/consultation-status-badge";
import type {
  ConsultationStatus,
  PrescriptionItem,
} from "@/lib/types/consultation";

export interface PrescriptionCardProps {
  patientName: string
  patientAge: string
  condition: string
  symptoms: string[]
  medicines: PrescriptionItem[]
  injections?: PrescriptionItem[]
  labTests?: string[]
  investigations?: string[]
  painSite?: string
  status?: ConsultationStatus
  doctorName?: string | null
  doctorQualification?: string | null
  doctorRegistrationNumber?: string | null
  approvedAt?: number | null
  downloadEnabled?: boolean
  onDownload?: () => void
  approvalMessage?: string
}

export function PrescriptionCard({
  patientName,
  patientAge,
  condition,
  symptoms,
  medicines,
  injections,
  labTests,
  investigations,
  painSite,
  status = "pending",
  doctorName,
  doctorQualification,
  doctorRegistrationNumber,
  approvedAt,
  downloadEnabled = false,
  onDownload,
  approvalMessage,
}: PrescriptionCardProps) {
  const { t } = useTranslations();
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const approvedDate = approvedAt
    ? new Date(approvedAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  const isApproved = status === "approved";
  const hasDoctorSignature =
    isApproved &&
    Boolean(doctorName?.trim()) &&
    Boolean(doctorQualification?.trim()) &&
    Boolean(doctorRegistrationNumber?.trim());
  const statusMessage =
    approvalMessage ??
    (isApproved
      ? doctorName
        ? `Approved by ${doctorName}${approvedDate ? ` on ${approvedDate}` : ""}.`
        : "Approved by doctor."
      : "Download will be enabled after doctor approval.");
  const footerMessage = isApproved
    ? t("prescription.disclaimer")
    : "Waiting for doctor approval before this prescription can be downloaded.";

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-[28px] border border-gray-100 bg-white shadow-[0_8px_30px_-12px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-[rgba(15,18,26,0.9)] dark:shadow-[0_24px_70px_-34px_rgba(0,0,0,0.95)]">
      {/* Header gradient bar */}
      <div className="h-2 bg-gradient-to-r from-[#ff6b00] via-[#ff8c3a] to-[#ffb574]" />

      {/* Title section */}
      <div className="px-6 md:px-8 pt-6 pb-5">
        <div className="flex items-center justify-between mb-5 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#ff6b00] to-[#e85000] flex items-center justify-center text-white shadow-md">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
                {t("prescription.title")}
              </h2>
              <p className="mt-0.5 text-[11px] font-semibold text-gray-400 dark:text-gray-500">
                {t("prescription.aiGenerated")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isApproved && (
              <div className="flex items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-3 py-1.5 dark:border-green-400/20 dark:bg-green-500/10">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600 dark:text-green-300" />
                <span className="text-[10px] font-bold tracking-wide text-green-700 dark:text-green-300">
                  {t("prescription.verified")}
                </span>
              </div>
            )}
            <ConsultationStatusBadge status={status} />
          </div>
        </div>

        <div className="mb-5 grid gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-4 dark:border-white/10 dark:bg-white/[0.04] md:grid-cols-[1fr_auto] md:items-stretch">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500 dark:text-gray-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              {isApproved ? "Doctor Approval" : "Approval Status"}
            </div>
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-200">
              {statusMessage}
            </p>
          </div>

          {hasDoctorSignature && (
            <div className="rounded-xl border border-gray-100 bg-white px-4 py-3 text-right dark:border-white/10 dark:bg-[rgba(9,11,16,0.6)]">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-gray-400 dark:text-gray-500">
                Doctor Signature
              </p>
              <div className="mt-2">
                <p className="text-sm font-extrabold text-gray-900 dark:text-white">
                  {doctorName}
                </p>
                <p className="text-[12px] font-semibold text-gray-600 dark:text-gray-300">
                  {doctorQualification} - ({doctorRegistrationNumber})
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Patient info grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-gray-50 bg-gray-50/80 px-3.5 py-2.5 dark:border-white/5 dark:bg-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <User className="w-3 h-3 text-gray-400 dark:text-gray-500" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {t("prescription.patient")}
              </span>
            </div>
            <span className="text-sm font-bold text-gray-900 dark:text-white">{patientName}</span>
          </div>
          <div className="rounded-xl border border-gray-50 bg-gray-50/80 px-3.5 py-2.5 dark:border-white/5 dark:bg-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[10px]">🎂</span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {t("prescription.age")}
              </span>
            </div>
            <span className="text-sm font-bold text-gray-900 dark:text-white">{patientAge} yrs</span>
          </div>
          <div className="rounded-xl border border-gray-50 bg-gray-50/80 px-3.5 py-2.5 dark:border-white/5 dark:bg-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <CalendarDays className="w-3 h-3 text-gray-400 dark:text-gray-500" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {t("prescription.date")}
              </span>
            </div>
            <span className="text-sm font-bold text-gray-900 dark:text-white">{dateStr}</span>
          </div>
          <div className="rounded-xl border border-gray-50 bg-gray-50/80 px-3.5 py-2.5 dark:border-white/5 dark:bg-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <Stethoscope className="w-3 h-3 text-gray-400 dark:text-gray-500" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                {t("prescription.condition")}
              </span>
            </div>
            <span className="block truncate text-sm font-bold text-gray-900 dark:text-white">{condition}</span>
          </div>
        </div>

        {/* Pain site if present */}
        {painSite && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-orange-100 bg-orange-50/80 px-4 py-2.5 dark:border-orange-400/20 dark:bg-orange-500/10">
            <span className="text-sm">📍</span>
            <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400">{t("prescription.siteOfPain")}</span>
            <span className="text-[12px] font-bold text-[#ff6b00]">{painSite}</span>
          </div>
        )}
      </div>

      {/* Symptoms */}
      {symptoms.length > 0 && (
        <div className="px-6 md:px-8 pb-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm">🔍</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              {t("prescription.reportedSymptoms")}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {symptoms.map((s, i) => (
              <span
                key={i}
                className="inline-flex items-center rounded-full border border-[#fde4cc] bg-[#fff6ee] px-3 py-1.5 text-[11px] font-bold text-[#9a4e10] transition-all hover:bg-[#fff0e0] hover:shadow-sm dark:border-orange-400/20 dark:bg-orange-500/10 dark:text-orange-100 dark:hover:bg-orange-500/20"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mx-6 h-px bg-gray-100 md:mx-8 dark:bg-white/10" />

      {/* Injections section (abdominal pain) */}
      {injections && injections.length > 0 && (
        <div className="px-6 md:px-8 py-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 dark:bg-red-500/10">
              <Syringe className="w-3.5 h-3.5 text-red-500 dark:text-red-300" />
            </div>
            <span className="text-[13px] font-bold text-gray-900 dark:text-white">
              {t("prescription.injections")}
            </span>
            {/* <span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
              IMMEDIATE
            </span> */}
          </div>
          <div className="space-y-2">
            {injections.map((med, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl border border-red-100/60 bg-red-50/50 px-4 py-3 transition-colors hover:bg-red-50 dark:border-red-400/15 dark:bg-red-500/10 dark:hover:bg-red-500/15"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-[10px] font-bold text-red-600 dark:bg-red-500/20 dark:text-red-200">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block truncate text-[13px] font-bold text-gray-900 dark:text-white">
                    {med.name}
                  </span>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    {med.dosage}
                    {med.timing ? ` • ${med.timing}` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 h-px bg-gray-100 dark:bg-white/10" />
        </div>
      )}

      {/* Medicines section */}
      {medicines.length > 0 && (
        <div className="px-6 md:px-8 py-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ffefe6] dark:bg-orange-500/10">
              <Pill className="w-3.5 h-3.5 text-[#ff6b00]" />
            </div>
            <span className="text-[13px] font-bold text-gray-900 dark:text-white">
              {injections ? t("prescription.oralMeds") : t("prescription.prescribedMeds")}
            </span>
            <span className="ml-auto text-[10px] font-bold text-gray-400 dark:text-gray-500">
              {medicines.length} {t("prescription.items")}
            </span>
          </div>

          <div className="space-y-2">
            {medicines.map((med, i) => (
              <div
                key={i}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  i % 2 === 0
                    ? "border border-gray-50 bg-gray-50/60 dark:border-white/5 dark:bg-white/5"
                    : "border border-gray-100/60 bg-white dark:border-white/10 dark:bg-white/[0.03]"
                } hover:bg-orange-50/40 dark:hover:bg-orange-500/10`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffefe6] text-[10px] font-bold text-[#ff6b00] dark:bg-orange-500/10">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block truncate text-[13px] font-bold text-gray-900 dark:text-white">
                    {med.name}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                      {med.dosage}
                    </span>
                    {med.timing && (
                      <>
                        <span className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                        <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                          {med.timing}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lab Tests */}
      {labTests && labTests.length > 0 && (
        <>
          <div className="mx-6 h-px bg-gray-100 md:mx-8 dark:bg-white/10" />
          <div className="px-6 md:px-8 py-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                <TestTubes className="w-3.5 h-3.5 text-blue-500 dark:text-blue-300" />
              </div>
              <span className="text-[13px] font-bold text-gray-900 dark:text-white">
                {t("prescription.labTests")}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {labTests.map((test, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 rounded-xl border border-blue-100/50 bg-blue-50/50 px-3.5 py-2.5 transition-colors hover:bg-blue-50 dark:border-blue-400/15 dark:bg-blue-500/10 dark:hover:bg-blue-500/15"
                >
                  <div className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-500/20">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-200">{i + 1}</span>
                  </div>
                  <span className="text-[12px] font-bold text-gray-700 dark:text-gray-100">{test}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Investigations */}
      {investigations && investigations.length > 0 && (
        <>
          <div className="mx-6 h-px bg-gray-100 md:mx-8 dark:bg-white/10" />
          <div className="px-6 md:px-8 py-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-500/10">
                <ScanLine className="w-3.5 h-3.5 text-purple-500 dark:text-purple-300" />
              </div>
              <span className="text-[13px] font-bold text-gray-900 dark:text-white">
                {t("prescription.investigations")}
              </span>
            </div>
            <div className="space-y-2">
              {investigations.map((inv, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 rounded-xl border border-purple-100/50 bg-purple-50/50 px-3.5 py-2.5 transition-colors hover:bg-purple-50 dark:border-purple-400/15 dark:bg-purple-500/10 dark:hover:bg-purple-500/15"
                >
                  <div className="flex h-5 w-5 items-center justify-center rounded-md bg-purple-100 dark:bg-purple-500/20">
                    <span className="text-[10px] font-bold text-purple-600 dark:text-purple-200">{i + 1}</span>
                  </div>
                  <span className="text-[12px] font-bold text-gray-700 dark:text-gray-100">{inv}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Footer */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-5 sm:flex-row sm:gap-0 md:px-8 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
            {footerMessage}
          </span>
        </div>
        <button
          type="button"
          onClick={onDownload}
          disabled={!downloadEnabled}
          className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition-colors hover:bg-white hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-gray-100 dark:hover:bg-white/10"
        >
          <Download className="w-3.5 h-3.5" /> {t("prescription.savePdf")}
        </button>
      </div>
    </div>
  )
}
