// react-tagcloud는 자체 타입 정의를 제공하지 않을 수 있어 최소한의 타입을 직접 선언한다.
declare module "react-tagcloud" {
  import * as React from "react";

  export interface TagCloudTag {
    value: string;
    count: number;
    [key: string]: unknown;
  }

  export interface TagCloudProps {
    tags: TagCloudTag[];
    minSize?: number;
    maxSize?: number;
    shuffle?: boolean;
    disableRandomColor?: boolean;
    colorOptions?: Record<string, unknown>;
    className?: string;
    onClick?: (tag: TagCloudTag) => void;
    renderer?: (tag: TagCloudTag, size: number, color: string) => React.ReactNode;
  }

  export const TagCloud: React.FC<TagCloudProps>;
}
