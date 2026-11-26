import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import remarkGfm from "remark-gfm";
import { defineConfig } from "vite";
import { basePath } from "./base-path.ts";

export default defineConfig({
  base: basePath,
  plugins: [
    // MDX는 reactRouter()보다 먼저 변환되어야 MDX 파일을 라우트 모듈로 쓸 수 있습니다.
    { enforce: "pre", ...mdx({ remarkPlugins: [remarkGfm], providerImportSource: "@mdx-js/react" }) },
    tailwindcss(),
    reactRouter(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  optimizeDeps: {
    // 소리(smplr)와 악보(abcjs)는 처음 쓸 때 동적 import로 불러옵니다. 미리 번들해 두지 않으면
    // 개발 서버가 첫 클릭 때에야 이 의존성을 발견해 다시 최적화하면서, 진행 중이던 요청이
    // "504 Outdated Optimize Dep"로 실패하고 페이지가 새로고침됩니다.
    include: ["smplr", "abcjs"],
  },
});
