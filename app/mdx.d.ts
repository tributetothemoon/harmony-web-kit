// MDX 파일이 라우트 모듈로서 내보내는 meta를 타입으로 선언합니다. (기본 내보내기는 @types/mdx와 같음)
declare module "*.mdx" {
  import type { MetaDescriptor } from "react-router";
  export const meta: () => MetaDescriptor[];
  export default function MDXContent(props: import("mdx/types").MDXProps): import("react").JSX.Element;
}
