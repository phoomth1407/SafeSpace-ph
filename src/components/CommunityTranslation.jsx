import React, { useEffect, useId, useRef, useState } from "react";
import { Languages, Loader2 } from "lucide-react";

const MAX_SEGMENT_BYTES = 440;

function byteLength(value) {
  return new TextEncoder().encode(value).length;
}

function graphemes(value) {
  if (typeof Intl.Segmenter === "function") {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

function splitLine(line) {
  if (!line || byteLength(line) <= MAX_SEGMENT_BYTES) return [line];
  const parts = [];
  let remaining = line;
  while (remaining && byteLength(remaining) > MAX_SEGMENT_BYTES) {
    const chars = graphemes(remaining);
    let bytes = 0;
    let limit = 0;
    let preferred = 0;
    for (let index = 0; index < chars.length; index += 1) {
      const nextBytes = byteLength(chars[index]);
      if (bytes + nextBytes > MAX_SEGMENT_BYTES) break;
      bytes += nextBytes;
      limit = index + 1;
      if (/\s|[.!?。！？、，；：]/u.test(chars[index])) preferred = index + 1;
    }
    const cut = preferred > Math.floor(limit * 0.6) ? preferred : limit;
    if (!cut) break;
    parts.push(chars.slice(0, cut).join("").trim());
    remaining = chars.slice(cut).join("").trimStart();
  }
  if (remaining) parts.push(remaining.trim());
  return parts.filter(Boolean);
}

function splitForTranslation(value, source) {
  const lines = value.split("\n");
  const chunkSeparator = source === "th" ? " " : "";
  const segments = [];

  lines.forEach((line, lineIndex) => {
    const lineChunks = splitLine(line);
    if (!lineChunks.length) {
      if (lineIndex < lines.length - 1) segments.push({ text: "", separatorAfter: "\n" });
      return;
    }

    lineChunks.forEach((chunk, chunkIndex) => {
      const isLastChunk = chunkIndex === lineChunks.length - 1;
      const hasNextLine = lineIndex < lines.length - 1;
      segments.push({
        text: chunk,
        separatorAfter: isLastChunk ? (hasNextLine ? "\n" : "") : chunkSeparator,
      });
    });
  });

  return segments;
}
function decodeEntities(value) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
}

function languageCounts(value) {
  const thai = (value.match(/[\u0E00-\u0E7F]/gu) || []).length;
  const latin = (value.match(/[A-Za-z]/gu) || []).length;
  return { thai, latin };
}

async function translateOnDevice(text, sourceLanguage, targetLanguage, signal) {
  const browserTranslator = globalThis.Translator;
  if (!browserTranslator) return "";

  const languages = { sourceLanguage, targetLanguage };
  try {
    // Use an existing language pack so translating a post never starts a model download.
    if (await browserTranslator.availability(languages) !== "available") return "";
    const translator = await browserTranslator.create({ ...languages, signal });
    try {
      return await translator.translate(text, { signal });
    } finally {
      translator.destroy();
    }
  } catch (error) {
    if (signal.aborted) throw error;
    return "";
  }
}

export default function CommunityTranslation({ text = "", lang = "en" }) {
  const [translated, setTranslated] = useState("");
  const [visible, setVisible] = useState(true);
  const [usedOnDevice, setUsedOnDevice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const controllerRef = useRef(null);
  const disclosureId = useId();

  const target = lang === "en" ? "en" : "th";
  const { thai, latin } = languageCounts(text);
  const source = thai > latin ? "th" : "en";
  const needsTranslation = Boolean(text.trim()) && thai + latin > 0 && source !== target;
  const targetName = target === "en" ? "English" : "ไทย";

  useEffect(() => {
    controllerRef.current?.abort();
    setTranslated("");
    setUsedOnDevice(false);
    setVisible(true);
    setLoading(false);
    setProgress(null);
    setError("");
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [text, target]);

  if (!needsTranslation) return null;

  const translateWholeText = async () => {
    if (translated) {
      setVisible((current) => !current);
      setError("");
      return;
    }

    const requestController = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = requestController;
    setLoading(true);
    setError("");

    try {
      const onDevice = await translateOnDevice(text, source, target, requestController.signal);
      if (requestController.signal.aborted) return;
      if (onDevice?.trim()) {
        setUsedOnDevice(true);
        setTranslated(onDevice);
        setVisible(true);
        return;
      }

      const segments = splitForTranslation(text, source);
      const total = segments.filter((segment) => segment.text).length;
      let chunkIndex = 0;
      let translatedText = "";
      for (const segment of segments) {
        if (!segment.text) {
          translatedText += segment.separatorAfter;
          continue;
        }

        chunkIndex += 1;
        setProgress({ current: chunkIndex, total });
        const params = new URLSearchParams({
          q: segment.text,
          langpair: source === "th" ? "th|en" : "en|th",
        });
        const response = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`, {
          signal: requestController.signal,
          credentials: "omit",
          referrerPolicy: "no-referrer",
          headers: { Accept: "application/json" },
        });
        let result;
        try {
          result = await response.json();
        } catch {
          throw new Error("unavailable");
        }

        const detail = String(result?.responseDetails || "");
        if (!response.ok || Number(result?.responseStatus) !== 200 || !result?.responseData?.translatedText) {
          if (/quota|daily|limit|too many/i.test(detail)) throw new Error("quota");
          throw new Error("unavailable");
        }
        translatedText += decodeEntities(result.responseData.translatedText) + segment.separatorAfter;
      }

      if (controllerRef.current === requestController) {
        setTranslated(translatedText);
        setVisible(true);
      }
    } catch (translateError) {
      if (requestController.signal.aborted || controllerRef.current !== requestController) return;
      setError(translateError?.message === "quota"
        ? (lang === "en" ? "The free translation limit has been reached. Please try again later." : "ถึงขีดจำกัดการแปลฟรีแล้ว กรุณาลองใหม่ภายหลัง")
        : (lang === "en" ? "The translation service is unavailable right now. Please try again later." : "บริการแปลภาษาใช้งานไม่ได้ในขณะนี้ กรุณาลองใหม่ภายหลัง"));
    } finally {
      if (controllerRef.current === requestController) {
        setLoading(false);
        setProgress(null);
        controllerRef.current = null;
      }
    }
  };

  const buttonText = loading
    ? (lang === "en" ? "Translating full text…" : "กำลังแปลทั้งข้อความ…")
    : translated
      ? (visible ? (lang === "en" ? "Hide translation" : "ซ่อนคำแปล") : (lang === "en" ? "Show translation" : "แสดงคำแปล"))
      : (lang === "en" ? "Translate full text" : "แปลทั้งข้อความ");

  return <div className="mt-2">
    <button
      type="button"
      onClick={translateWholeText}
      disabled={loading}
      aria-expanded={Boolean(translated && visible)}
      aria-describedby={translated ? undefined : disclosureId}
      className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-sky-500/25 bg-sky-500/5 px-3 py-1.5 text-xs font-semibold text-sky-800 transition hover:border-sky-400/60 hover:bg-sky-500/10 hover:text-sky-950 dark:text-sky-200 dark:hover:text-white disabled:cursor-wait disabled:opacity-70"
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Languages className="h-3.5 w-3.5" aria-hidden="true" />}
      {buttonText}
    </button>
    {!translated && <p id={disclosureId} className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
      {lang === "en"
        ? "Uses your browser’s translator when ready. Otherwise, MyMemory receives the post text and may keep it."
        : "ใช้ตัวแปลภาษาในเบราว์เซอร์เมื่อพร้อมใช้งาน มิฉะนั้น MyMemory จะได้รับข้อความในโพสต์และอาจเก็บไว้"}
    </p>}
    {loading && progress && <span className="ml-2 text-[10px] text-slate-500" role="status">{progress.current}/{progress.total}</span>}
    {error && <p role="status" className="mt-2 text-xs text-rose-400">{error}</p>}
    {translated && visible && <div className="mt-2 rounded-xl border border-sky-500/15 bg-sky-500/5 p-3">
      <p lang={target} className="whitespace-pre-wrap text-xs leading-relaxed text-slate-200">{translated}</p>
      <span className="mt-2 block text-[10px] text-slate-500">
        {usedOnDevice
          ? (lang === "en" ? `On-device translation · ${targetName}` : `แปลบนอุปกรณ์ · ${targetName}`)
          : (lang === "en" ? `Machine translation · MyMemory · ${targetName}` : `แปลอัตโนมัติ · MyMemory · ${targetName}`)}
      </span>
    </div>}
  </div>;
}
