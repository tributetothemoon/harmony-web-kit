import type { Config } from "@react-router/dev/config";
import { basePath } from "./base-path.ts";

export default {
  // 런타임 서버 없이 정적 파일로만 배포합니다. 모든 라우트를 빌드 때 HTML로 미리 만듭니다.
  ssr: false,
  prerender: true,
  basename: basePath,
} satisfies Config;
