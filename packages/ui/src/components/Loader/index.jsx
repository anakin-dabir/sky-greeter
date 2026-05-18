import { cn, Spinner as HeroUiSpinner } from "@heroui/react";

export function Loader() {
  return (
    <div className="h-screen w-full flex items-center justify-center">
      <div className="loader" />
    </div>
  );
}

export * from "./LockLoader";

/**
 *
 * @param {object} props
 * @param {string} [props.containerClassName]
 * @param {string} [props.className] - Spinner ClassName
 * @param {"lg" | "md" | "sm"} [props.size] - Spinner ClassName
 * @returns
 */
export function Spinner({ containerClassName, className, size = "lg" }) {
  return (
    <div className={cn("min-h-40", "flex items-center justify-center w-full", containerClassName)}>
      <HeroUiSpinner size={size} variant="default" className={className} />
    </div>
  );
}

export { HeroUiSpinner };
