import React, { useEffect } from "react";
import { Activity, RotateCcw } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { usePerformanceSettings } from "@/lib/performanceSettings";

export default function FrameTiming() {
  const { lang } = useTranslation();
  const en = lang === "en";
  const { samples, startTiming, restartTiming, reducedMotion } = usePerformanceSettings();
  useEffect(() => { startTiming(); }, [startTiming]);

  const rows = [
    ["background", en ? "Background" : "พื้นหลัง", en ? "Measuring…" : "กำลังวัด…"],
    ["scroll", en ? "Scrolling" : "การเลื่อน", en ? "Scroll to measure" : "เลื่อนหน้าเพื่อวัด"],
    ["transition", en ? "Page changes" : "เปลี่ยนหน้า", en ? "Open another page" : "เปิดหน้าอื่นเพื่อวัด"],
  ];

  return (
    <section aria-labelledby="frame-timing-title" className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4 text-sm text-slate-700 dark:border-sky-400/15 dark:bg-slate-800/70 dark:text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 id="frame-timing-title" className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <Activity aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
          {en ? "Frame timing on this device" : "เวลาแสดงผลต่อเฟรมบนอุปกรณ์นี้"}
        </h3>
        {!reducedMotion && (
          <button type="button" onClick={restartTiming} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-700 dark:bg-slate-900 dark:text-sky-200 dark:hover:bg-sky-900">
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            {en ? "Measure again" : "วัดอีกครั้ง"}
          </button>
        )}
      </div>
      {reducedMotion ? (
        <p className="mt-2 text-xs leading-relaxed">
          {en ? "Measurement is paused while Reduce motion is enabled on this device." : "หยุดวัดชั่วคราวเนื่องจากอุปกรณ์นี้เปิดโหมดลดการเคลื่อนไหว"}
        </p>
      ) : (
        <>
          <dl className="my-2 divide-y divide-sky-100 dark:divide-slate-700" aria-live="polite">
            {rows.map(([key, label, hint]) => (
              <div key={key} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-2">
                <dt>{label}</dt>
                <dd className="text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
                  {samples[key] ? `${samples[key].fps} fps · p95 ${samples[key].p95} ms` : hint}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {en ? "Scroll, then visit another page and come back. 95% of frame intervals are at or below the p95 value. These estimates stay on this device."
              : "ลองเลื่อนหน้า แล้วเปิดหน้าอื่นและกลับมา 95% ของช่วงเวลาระหว่างเฟรมจะไม่เกินค่า p95 ค่าประมาณเหล่านี้อยู่ในอุปกรณ์นี้เท่านั้น"}
          </p>
        </>
      )}
    </section>
  );
}
