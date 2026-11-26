import { Link } from "react-router";
import Intro, { meta as introMeta } from "~/content/intro.mdx";
import { chapters } from "~/lib/chapters";

export const meta = introMeta;

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-1 text-4xl font-extrabold tracking-tight">밴드를 위한 화성학</h1>
      <p className="mb-10 text-soft">Theory of Harmony for Band · 기초편</p>

      <article className="prose max-w-none">
        <Intro />
      </article>

      <div className="mt-12 flex justify-end border-t border-line pt-6">
        <Link
          to={`/${chapters[0].slug}`}
          className="rounded-full bg-accent px-5 py-2 font-semibold text-white hover:opacity-90"
        >
          {chapters[0].num}장부터 읽기 →
        </Link>
      </div>
    </main>
  );
}
