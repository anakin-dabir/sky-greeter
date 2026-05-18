import { cn, Spinner } from "@heroui/react";
import { LOADER_CONTAINER_HEIGHT_CLASSNAME } from "../config";

export function PageLoader({ className = "" }) {
  return (
    <div className={cn("flex items-center justify-center", LOADER_CONTAINER_HEIGHT_CLASSNAME, className)}>
      <Spinner size="lg" />
    </div>
  );
}
