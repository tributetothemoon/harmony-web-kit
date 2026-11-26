import type { ReactNode } from "react";

interface Props {
  caption: string;
  /** 그림 컴포넌트. 비어 있으면 아직 옮기지 않은 그림으로 보고 자리 표시를 그립니다. */
  children?: ReactNode;
}

export function Figure({ caption, children }: Props) {
  return (
    <figure className="my-8">
      {children ?? (
        <div className="not-prose flex h-32 items-center justify-center rounded-lg border border-dashed border-line bg-paper-tint text-sm text-muted">
          그림 준비 중
        </div>
      )}
      <figcaption className="mt-2 text-center">{caption}</figcaption>
    </figure>
  );
}
