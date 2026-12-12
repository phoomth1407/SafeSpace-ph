import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

export default function PageNotFound() {
  const { lang, t } = useTranslation();
  const en = lang === "en";

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <div className="max-w-md space-y-5">
        <p className="text-7xl font-light text-slate-500 dark:text-slate-400">404</p>
        <h1 className="text-2xl font-medium">{en ? "Page not found" : "ไม่พบหน้านี้"}</h1>
        <p className="text-slate-600 dark:text-slate-400">
          {en ? "This SafeSpace link may be out of date." : "ลิงก์ SafeSpace นี้อาจหมดอายุหรือมีการเปลี่ยนแปลง"}
        </p>
        <Link to="/" replace className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-white hover:bg-sky-800">
          <Home className="h-4 w-4" aria-hidden="true" />
          {t("nav.home")}
        </Link>
      </div>
    </main>
  );
}
