"use client";

import Image from "next/image";
import React from "react";
import { ShieldPlus, Moon, Clock, ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/use-translations";

export function RecoveryPlan() {
  const { t } = useTranslations();

  return (
    <div className="flex w-full max-w-3xl flex-col gap-10 rounded-[28px] border border-gray-100 bg-white p-6 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.06)] md:flex-row md:p-8 dark:border-white/10 dark:bg-[rgba(15,18,26,0.88)] dark:shadow-[0_20px_70px_-35px_rgba(0,0,0,0.9)]">
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-8">
          <div className="text-[#ff6b00]">
            <ShieldPlus className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">{t("recovery.title")}</span>
        </div>

        <div className="space-y-8 relative pl-5">
          <div className="absolute bottom-16 left-[1.95rem] top-6 w-px bg-gray-100 dark:bg-white/10" />

          <div className="relative flex gap-5">
            <div className="z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-[3px] border-[#ff6b00] bg-white shadow-sm dark:bg-[#11141d]">
              <div className="w-3.5 h-3.5 rounded bg-[#ff6b00]" />
            </div>
            <div className="pb-2">
              <span className="text-[11px] font-extrabold text-[#ff6b00] uppercase tracking-[0.1em]">{t("recovery.now")}</span>
              <h4 className="mt-1 text-base font-bold text-gray-900 dark:text-white">{t("recovery.hydrate")}</h4>
              <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-gray-400 dark:text-gray-500">{t("recovery.hydrateDesc")}</p>
            </div>
          </div>

          <div className="relative flex gap-5 opacity-60 hover:opacity-100 transition-opacity">
            <div className="z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-gray-200 bg-gray-50 text-gray-400 dark:border-white/10 dark:bg-white/5 dark:text-gray-500">
              <Moon className="w-4 h-4" />
            </div>
            <div className="pb-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-gray-400 dark:text-gray-500">{t("recovery.tonight")}</span>
              <h4 className="mt-1 text-base font-bold text-gray-600 dark:text-gray-200">{t("recovery.melatonin")}</h4>
              <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-gray-400 dark:text-gray-500">{t("recovery.melatoninDesc")}</p>
            </div>
          </div>

          <div className="relative flex gap-5 opacity-60 hover:opacity-100 transition-opacity">
            <div className="z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border-2 border-gray-200 bg-gray-50 text-gray-400 dark:border-white/10 dark:bg-white/5 dark:text-gray-500">
              <Clock className="w-4 h-4" />
            </div>
            <div className="pb-1">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-gray-400 dark:text-gray-500">{t("recovery.tomorrow")}</span>
              <h4 className="mt-1 text-base font-bold text-gray-600 dark:text-gray-200">{t("recovery.symptomCheck")}</h4>
            </div>
          </div>
        </div>

        <button className="mt-8 flex w-[240px] items-center justify-center gap-2.5 rounded-full border border-orange-200 bg-white py-3.5 text-sm font-bold text-[#ff6b00] transition-all hover:bg-orange-50 hover:shadow-sm dark:border-orange-400/20 dark:bg-white/5 dark:text-orange-100 dark:hover:bg-white/10">
          <div className="w-5 h-5 rounded flex items-center justify-center text-white bg-[#ff6b00]"><ShieldPlus className="w-3 h-3"/></div> {t("recovery.connectSpecialist")}
        </button>
      </div>

      <div className="flex w-full flex-col rounded-[24px] border border-gray-100 bg-gray-50/70 p-4 shadow-sm md:w-[280px] dark:border-white/10 dark:bg-white/5">
        <div className="group relative mb-5 aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl bg-gray-200 dark:bg-white/10">
          <Image src="https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?q=80&w=400&auto=format&fit=crop" alt="Syrup" fill sizes="(max-width: 768px) 100vw, 280px" className="object-cover w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute left-3 top-3 rounded bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#ff6b00] shadow-sm dark:bg-[#11141d]">
            {t("recovery.recommended")}
          </div>
        </div>
        <h3 className="text-[15px] font-bold text-gray-900 dark:text-white">{t("recovery.kitTitle")}</h3>
        <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-gray-500 dark:text-gray-400">{t("recovery.kitDesc")}</p>

        <div className="mt-auto pt-5 flex items-end justify-between">
          <span className="text-2xl font-extrabold text-gray-900 dark:text-white">$24.00</span>
          <span className="flex items-center gap-1 rounded bg-green-100/80 px-2 py-1.5 text-[10px] font-bold text-green-700 dark:bg-green-500/10 dark:text-green-300"><span className="text-sm border-b">🚚</span> {t("recovery.arrivesBy")}</span>
        </div>
        <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#ff6b00] py-3.5 text-[13px] font-extrabold text-white shadow-md transition-colors hover:bg-[#eb5f00] hover:shadow-lg">
          {t("recovery.buyCarePackage")} <ArrowRight className="w-4 h-4"/>
        </button>
      </div>
    </div>
  );
}
