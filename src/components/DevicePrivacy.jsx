import React, { useState } from "react";
import { Eraser } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { clearDeviceData } from "@/lib/devicePrivacy";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DevicePrivacy({ onClear }) {
  const { lang } = useTranslation();
  const en = lang === "en";
  const [status, setStatus] = useState("");
  const clear = () => {
    const complete = clearDeviceData();
    onClear();
    setStatus(complete ? "done" : "failed");
  };

  return (
    <section className="space-y-3 rounded-3xl border border-slate-200 bg-white/90 p-6 dark:border-slate-700 dark:bg-slate-900/80 md:p-8">
      <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
        <Eraser className="h-5 w-5 text-violet-600 dark:text-violet-300" aria-hidden="true" />
        {en ? "Shared-device privacy" : "ความเป็นส่วนตัวเมื่อใช้เครื่องร่วมกัน"}
      </h2>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {en ? "Remove local assessment results and drafts, guest mood entries and your weekly goal. Your account history stays online. Sign out separately before leaving a shared device."
          : "ล้างผลและแบบประเมินที่ทำค้างไว้ในเบราว์เซอร์นี้ อารมณ์ที่บันทึกในโหมดผู้เยี่ยมชม และเป้าหมายรายสัปดาห์ ประวัติในบัญชีจะยังอยู่ กรุณาออกจากระบบก่อนส่งต่อเครื่อง"}
      </p>
      <AlertDialog>
        <AlertDialogTrigger className="min-h-11 rounded-xl border border-violet-300 px-4 py-2 text-sm font-semibold text-violet-800 hover:bg-violet-50 dark:text-violet-200 dark:hover:bg-violet-950">
          {en ? "Clear my data on this device" : "ล้างข้อมูลของฉันในอุปกรณ์นี้"}
        </AlertDialogTrigger>
        <AlertDialogContent overlayClassName="z-[140] bg-slate-950/45 backdrop-blur-sm" className="z-[150] max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>{en ? "Clear local wellbeing data?" : "ล้างข้อมูลสุขภาวะในเบราว์เซอร์นี้หรือไม่"}</AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed text-slate-600 dark:text-slate-300">
              {en ? "This permanently removes local results, drafts, guest moods and goals for everyone using this browser profile. Unclaimed guest scores can no longer be linked to an account here. Account data, sign-in status and previously shared scores stay unchanged."
                : "ระบบจะลบผลประเมิน แบบประเมินที่ทำค้างไว้ อารมณ์ของผู้เยี่ยมชม และเป้าหมายในเครื่องของทุกคนที่ใช้โปรไฟล์เบราว์เซอร์นี้อย่างถาวร คะแนนผู้เยี่ยมชมที่ยังไม่ได้เชื่อมกับบัญชีจะเชื่อมภายหลังไม่ได้ ข้อมูลในบัญชี สถานะการเข้าสู่ระบบ และคะแนนที่แชร์ไปแล้วจะไม่เปลี่ยนแปลง"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">{en ? "Cancel" : "ยกเลิก"}</AlertDialogCancel>
            <AlertDialogAction className="min-h-11 bg-rose-700 text-white hover:bg-rose-800" onClick={clear}>
              {en ? "Clear local data" : "ยืนยันการล้างข้อมูล"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {status === "done" && <p role="status" className="text-sm text-emerald-800 dark:text-emerald-300">{en ? "Local wellbeing data cleared." : "ล้างข้อมูลสุขภาวะในเครื่องแล้ว"}</p>}
      {status === "failed" && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{en ? "Some data may remain. Clear site data in your browser settings and close other tabs." : "อาจมีข้อมูลเหลืออยู่ โปรดล้างข้อมูลเว็บไซต์ในการตั้งค่าเบราว์เซอร์และปิดแท็บอื่น ๆ"}</p>}
    </section>
  );
}
