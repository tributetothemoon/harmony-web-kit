import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { chapters } from "~/lib/chapters";

const itemClass = ({ isActive }: { isActive: boolean }) =>
  [
    "flex gap-2 rounded-md px-3 py-2 text-sm leading-snug",
    isActive ? "bg-accent-soft font-semibold text-ink" : "text-soft hover:bg-paper-tint hover:text-ink",
  ].join(" ");

/** 목차 목록. 사이드바와 모바일 서랍에서 함께 씁니다. 지금 보는 장은 NavLink가 강조(aria-current)합니다. */
export function ChapterList() {
  return (
    <ol className="space-y-0.5">
      <li>
        <NavLink to="/" end className={itemClass}>
          <span className="w-8 shrink-0" />
          들어가며
        </NavLink>
      </li>
      {chapters.map((c) => (
        <li key={c.slug}>
          <NavLink to={`/${c.slug}`} className={itemClass}>
            <span className="w-8 shrink-0 font-semibold text-accent">{c.num}장</span>
            <span>{c.title}</span>
          </NavLink>
        </li>
      ))}
    </ol>
  );
}

/** 넓은 화면(lg 이상): 왼쪽에 고정된 목차 */
export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <nav
        aria-label="목차"
        className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-8 pr-2 pl-4"
      >
        <div className="mb-2 px-3 text-xs font-semibold tracking-wider text-muted">목차</div>
        <ChapterList />
      </nav>
    </aside>
  );
}

/** 좁은 화면: ☰ 버튼을 누르면 왼쪽에서 목차 서랍이 열립니다 (Radix Dialog: 포커스 가두기, Esc로 닫기) */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // 다른 장으로 이동하면 닫기
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname이 바뀔 때만 실행합니다.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="-ml-2 rounded-md p-2 text-soft hover:text-ink lg:hidden"
        aria-label="목차 열기"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
        </svg>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 lg:hidden" />
        <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] overflow-y-auto bg-paper p-4 shadow-xl lg:hidden">
          <div className="mb-3 flex items-center justify-between px-3">
            <Dialog.Title className="text-sm font-semibold tracking-wider text-muted">목차</Dialog.Title>
            <Dialog.Close className="rounded-md p-1 text-soft hover:text-ink" aria-label="목차 닫기">
              ✕
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">장을 골라 이동합니다.</Dialog.Description>
          <nav aria-label="목차">
            <ChapterList />
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
