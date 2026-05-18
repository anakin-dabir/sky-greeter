import { cn, Skeleton as HeroUiSkeleton } from "@heroui/react";

export function Skeleton({ className = "", children, loading }) {
  return (
    <HeroUiSkeleton className={cn("rounded-lg", className)} isLoaded={!loading}>
      {children}
    </HeroUiSkeleton>
  );
}
