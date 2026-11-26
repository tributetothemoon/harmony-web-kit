import { Link, Outlet } from "react-router";
import { chapters, useCurrentChapter } from "~/lib/chapters";

/** 모든 장 페이지를 감싸는 레이아웃: 본문 조판 + 이전/다음 장 이동 */
export default function ChapterLayout() {
  const { index: i } = useCurrentChapter();
  const prev = i > 0 ? chapters[i - 1] : undefined;
  const next = i >= 0 && i < chapters.length - 1 ? chapters[i + 1] : undefined;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <article className="prose max-w-none prose-h1:text-3xl prose-h2:mt-12">
        <Outlet />
      </article>

      <nav
        aria-label="장 이동"
        className="mt-16 flex justify-between gap-4 border-t border-line pt-6 text-sm"
      >
        {prev ? (
          <Link to={`/${prev.slug}`} className="text-soft hover:text-ink">
            ← {prev.num}장. {prev.title}
          </Link>
        ) : (
          <Link to="/" className="text-soft hover:text-ink">
            ← 처음으로
          </Link>
        )}
        {next && (
          <Link to={`/${next.slug}`} className="text-right text-soft hover:text-ink">
            {next.num}장. {next.title} →
          </Link>
        )}
      </nav>
    </main>
  );
}
