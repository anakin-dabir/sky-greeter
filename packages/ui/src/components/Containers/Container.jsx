import { cn, Divider } from "@heroui/react";

/**
 * @param {object} props
 * @param {string} [props.id] - div - id
 * @param {string} [props.className] - Root/Base class name
 * @param {string} [props.containerClassName] - Heading & CTA container class name
 * @param {string} [props.headingClassName] - Heading class name
 * @param {string} [props.dividerClassName] - Divider class name
 * @param {string} [props.heading] - Main heading text
 * @param {string} [props.description] - Heading description
 * @param {boolean} [props.divider] - Whether to show the divider
 * @param {import("react").ReactNode} props.children - Inner content
 * @param {import("react").ReactNode} [props.button] - Button or any CTA component to pass
 * @returns {import("react").ReactNode}
 */
export function Container({
  id,
  className = "",
  containerClassName = "",
  headingClassName = "",
  dividerClassName = "",
  heading = "",
  description = "",
  divider = false,
  children,
  button,
}) {
  return (
    <div id={id} className={cn("bg-white h-full flex flex-col gap-4", "max-sm:p-4 sm:px-4 sm:py-8", "flex-1", className)}>
      <div hidden={!heading && !description && !button} className={cn("flex flex-col gap-4 sm:flex-row sm:items-center justify-between", containerClassName)}>
        <div hidden={!heading && !description} className="flex flex-col">
          <div hidden={!heading} className={cn("text-xl font-semibold text-gray-800", headingClassName)}>
            {heading}
          </div>
          <div hidden={!description} className="text-gray-500">
            {description}
          </div>
        </div>
        {button && button}
      </div>
      <Divider hidden={!divider} className={cn(dividerClassName)} />
      {children}
    </div>
  );
}
