/**
 * content/harmony-basics.md(원본 Claude Doc 내보내기)를 장별 MDX로 나눕니다.
 * 한 번만 실행하는 이관용 스크립트입니다. 이관 후에는 app/content/ 아래 MDX가 원본입니다.
 *
 *   pnpm split-chapters           # 이미 있는 파일은 건드리지 않음
 *   pnpm split-chapters --force   # 덮어쓰기
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "content/harmony-basics.md"), "utf-8");
const outDir = join(root, "app/content");
const force = process.argv.includes("--force");

interface Chapter {
  num: number;
  slug: string;
  title: string;
  file: string;
}

/** 그림 플레이스홀더 `&#91;image: 캡션\]` -> <Figure caption="캡션" /> */
function convertPlaceholders(md: string): string {
  return md.replace(/&#91;image: (.*?)\\\]/g, (_, caption: string) => {
    const c = caption.replaceAll("\\~", "~").replaceAll('"', "&quot;");
    return `<Figure caption="${c}" />`;
  });
}

/** 장 안의 제목을 한 단계씩 올림 (## -> #, ### -> ## …) */
function promoteHeadings(md: string): string {
  return md.replace(/^(#{2,6}) /gm, (_, h: string) => `${h.slice(1)} `);
}

function mdx(meta: { title: string; description: string }, body: string): string {
  const head = `export const meta = () => [\n  { title: ${JSON.stringify(meta.title)} },\n  { name: "description", content: ${JSON.stringify(meta.description)} },\n];\n`;
  return `${head}\n${convertPlaceholders(promoteHeadings(body)).trim()}\n`;
}

function write(path: string, content: string) {
  if (existsSync(path) && !force) {
    console.log(`건너뜀 (이미 있음): ${path}`);
    return;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, "utf-8");
  console.log(`작성: ${path}`);
}

const BOOK = "밴드를 위한 화성학";
const sections = src.split(/^(?=## )/m);

// 들어가며: 첫 "## 들어가며"부터 목차(# **목차**) 앞까지
const intro = sections.find((s) => s.startsWith("## 들어가며"));
if (!intro) throw new Error("'## 들어가며' 섹션을 찾지 못했습니다.");
const introBody = intro.split(/^# \*\*목차\*\*/m)[0].replace(/\n---\s*$/, "");
write(
  join(outDir, "intro.mdx"),
  mdx({ title: `${BOOK} - 기초편`, description: "밴드인을 위한 실용 화성학 기초 교재" }, introBody),
);

const chapters: Chapter[] = [];
for (const s of sections) {
  const m = s.match(/^## (\d+)장\. (.+)$/m);
  if (!m) continue;
  const num = Number(m[1]);
  const title = m[2].trim();
  const slug = `ch${num}`;
  const file = `chapters/${slug}.mdx`;
  chapters.push({ num, slug, title, file });
  write(
    join(outDir, file),
    mdx({ title: `${num}장. ${title} | ${BOOK}`, description: `${BOOK} ${num}장: ${title}` }, s),
  );
}

write(join(outDir, "chapters.json"), `${JSON.stringify(chapters, null, 2)}\n`);
console.log(`장 ${chapters.length}개 처리 완료`);
