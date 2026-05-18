import { cn } from "@heroui/react";

export function Row({ children, className = "" }) {
  return <div className={cn("flex flex-col sm:flex-row gap-8", className)}>{children}</div>;
}
