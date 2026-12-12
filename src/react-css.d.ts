import "react";

declare module "react" {
  interface CSSProperties {
    [variable: `--focus-${string}`]: string | number;
  }
}
