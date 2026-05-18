import { cn } from "@heroui/react";

export function RootContainer({ children, className = "" }) {
  return <div className={cn("w-full flex flex-col gap-8 ", className)}>{children}</div>;
}
