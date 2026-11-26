/**
 * GitHub Pages용 빌드 후처리.
 *
 * basename을 쓰면 React Router가 사전 렌더링한 HTML을 build/client/<repo>/ 아래에 씁니다.
 * GitHub Pages는 build/client 자체를 /<repo>/ 에 올리므로, 그 폴더를 한 단계 끌어올립니다.
 * 사전 렌더링되지 않은 경로용 SPA 대체 페이지는 404.html로 둡니다 (Pages가 없는 경로에 이 파일을 응답).
 */
import { cpSync, existsSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { basePath } from "../base-path.ts";

const client = join(import.meta.dirname, "../build/client");
const nested = join(client, basePath);

// basename이 "/"이면 대체 페이지는 __spa-fallback.html, 아니면 build/client/index.html 입니다.
const fallback = basePath === "/" ? join(client, "__spa-fallback.html") : join(client, "index.html");
if (!existsSync(fallback)) throw new Error(`SPA 대체 페이지가 없습니다: ${fallback}`);
renameSync(fallback, join(client, "404.html"));

if (basePath !== "/") {
  if (!existsSync(nested)) throw new Error(`사전 렌더링 결과가 없습니다: ${nested}`);
  cpSync(nested, client, { recursive: true });
  rmSync(join(client, basePath.split("/").filter(Boolean)[0]), { recursive: true, force: true });
}
console.log(`GitHub Pages 배포 준비 완료 (base: ${basePath})`);
