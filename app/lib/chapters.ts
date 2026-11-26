import { useLocation } from "react-router";
import chapters from "~/content/chapters.json";

export type Chapter = (typeof chapters)[number];
export { chapters };

/** 지금 보고 있는 장 (홈 등 장 페이지가 아니면 undefined) */
export function useCurrentChapter(): { chapter?: Chapter; index: number } {
  const { pathname } = useLocation();
  const index = chapters.findIndex((c) => pathname.replace(/\/$/, "").endsWith(`/${c.slug}`));
  return { chapter: chapters[index], index };
}
