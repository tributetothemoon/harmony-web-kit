import { useEffect, useState } from "react";
import { applyPref, readPref, type ThemePref } from "~/lib/theme";

const ORDER: ThemePref[] = ["system", "light", "dark"];
const LABEL: Record<ThemePref, string> = { system: "시스템", light: "라이트", dark: "다크" };

export function ThemeToggle() {
  const [pref, setPref] = useState<ThemePref>("system");

  useEffect(() => setPref(readPref()), []);

  // "시스템"일 때는 OS 설정이 바뀌면 따라갑니다.
  useEffect(() => {
    if (pref !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyPref("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [pref]);

  const next = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
  return (
    <button
      type="button"
      onClick={() => {
        applyPref(next);
        setPref(next);
      }}
      className="rounded-md border border-line px-2.5 py-1 text-sm text-soft hover:text-ink"
      aria-label={`테마: ${LABEL[pref]} (눌러서 ${LABEL[next]}로 바꾸기)`}
    >
      테마: {LABEL[pref]}
    </button>
  );
}
