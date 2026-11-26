export type ThemePref = "system" | "light" | "dark";

export const THEME_KEY = "theme";

/**
 * 첫 화면이 그려지기 전에 <head>에서 실행되는 스크립트 (깜빡임 방지).
 * 저장된 값이 없으면 시스템 설정을 따릅니다.
 */
export const themeInitScript = `(() => {
  try {
    const p = localStorage.getItem("${THEME_KEY}");
    const dark = p === "dark" || (p !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch {}
})();`;

export function readPref(): ThemePref {
  try {
    const p = localStorage.getItem(THEME_KEY);
    return p === "light" || p === "dark" ? p : "system";
  } catch {
    return "system";
  }
}

export function applyPref(pref: ThemePref) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {}
  const dark = pref === "dark" || (pref === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
