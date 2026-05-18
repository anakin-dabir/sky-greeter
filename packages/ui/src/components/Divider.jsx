import { cn, Divider as HeroUiDivider } from "@heroui/react";

export function Divider({ className = "" }) {
  return <HeroUiDivider className={cn("bg-gray-200", className)} />;
}
