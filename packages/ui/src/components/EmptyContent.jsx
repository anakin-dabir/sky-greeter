import { cn } from "@heroui/react";
import { ShowChildren } from "./ShowChildren";
import { ThemeButton } from "./ThemeButton";

/**
 * @param {object} props
 * @param {string} props.heading
 * @param {string} [props.description]
 * @param {string} [props.buttonText]
 * @param {import("react").ElementType} [props.buttonAs]
 * @param {string} [props.buttonHref]
 * @param {any} [props.buttonCallback]
 * @param {string} [props.containerClassName]
 * @param {string} [props.headingClassName]
 * @param {string} [props.descriptionClassName]
 * @returns {import("react").ReactNode}
 */
export function EmptyContent({
  headingClassName,
  descriptionClassName,
  containerClassName,
  heading,
  description = "",
  buttonText = "",
  buttonCallback,
  buttonAs,
  buttonHref,
}) {
  return (
    <div className={cn("flex flex-col gap-4 items-center justify-center text-center", containerClassName)}>
      <div className="flex flex-col">
        <div className={cn("text-xl font-bold text-gray-700", headingClassName)}>{heading}</div>
        <div hidden={!description} className={cn("text-gray-500", descriptionClassName)}>
          {description}
        </div>
      </div>
      <ShowChildren ef={buttonText}>
        <ThemeButton fit onClick={buttonCallback} as={buttonAs} to={buttonHref}>
          {buttonText}
        </ThemeButton>
      </ShowChildren>
    </div>
  );
}
