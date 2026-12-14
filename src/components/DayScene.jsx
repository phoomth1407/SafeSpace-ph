import React, { useId } from "react";

// Sky, horizon, water, distant and near banks of the same lake.
const colors = {
  morning: ["#739df4", "#ffdaa0", "#82c4ea", "#9684bd", "#485698"],
  afternoon: ["#3999ec", "#abebff", "#40bcdc", "#4eb39f", "#207787"],
  evening: ["#7962b7", "#ff9970", "#ee7591", "#865089", "#443467"],
  night: ["#14245f", "#606bc5", "#364eae", "#333877", "#181e50"],
};

export default function DayScene({ period }) {
  const id = useId();
  const [sky, horizon, water, hills, trees] = colors[period];
  const night = period === "night";
  const daylight = period === "afternoon";
  const x = daylight ? 31 : period === "evening" ? 52 : 40;
  const y = daylight ? 16 : night ? 17 : 29;
  return (
    <svg data-period={period} viewBox="0 0 84 52" aria-hidden="true"
      className="h-10 w-auto shrink-0 overflow-hidden rounded-full shadow-sm ring-1 ring-white/80 dark:ring-white/20">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} /><stop offset=".64" stopColor={horizon} />
          <stop offset=".65" stopColor={water} /><stop offset="1" stopColor={trees} />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop stopColor="#fff5b2" /><stop offset="1" stopColor="#ffefb7" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill={`url(#${id})`} d="M0 0H84V52H0Z" />
      {night ? <>
        <path d="M44 5a11 11 0 1 0 11 15A12 12 0 0 1 44 5" fill="#fff6c6" />
        <path fill="white" d="M24 9l1 4 4 1-4 1-1 4-1-4-4-1 4-1zM59 7l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
        <circle cx="15" cy="22" r="1.4" fill="white" /><circle cx="68" cy="17" r="1" fill="white" />
      </> : <>
        <circle cx={x} cy={y} r="26" fill={`url(#${id}glow)`} />
        <circle cx={x} cy={y} r="11" fill={daylight ? "#ffce46" : "#fff5b2"} stroke="#fff7d4" strokeWidth="1.5" />
        {daylight ? <path d="M40 25a5 5 0 0 1 6-5 9 9 0 0 1 17-1 6 6 0 0 1 7 6Z M2 19a6 6 0 0 1 7-5 7 7 0 0 1 13 5Z" fill="white" /> :
          <path d="M18 15q4 0 5 3 2-4 6-4m-1-5q3 0 4 2 1-3 5-3" fill="none" stroke={trees} strokeLinecap="round" strokeWidth="1.6" />}
      </>}
      <path d="M0 19L14 23L21 21L44 34H0ZM84 18L73 20L63 27L59 26L46 34H84Z" fill={hills} />
      <path d="M0 25Q12 27 21 32L39 37H0ZM84 25L72 28L64 33L55 36H84Z" fill={trees} />
      <path d={`M${x-9} 34h18m-15 4h11m-15 4h16m-10 4h6`} fill="none" stroke={night ? "#b2cdff" : "#fff8bd"} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M0 35Q20 39 33 52H0ZM84 34Q61 40 55 52H84Z" fill={trees} />
    </svg>
  );
}
