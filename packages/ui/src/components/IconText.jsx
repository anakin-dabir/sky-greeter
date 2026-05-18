import { cn } from "@heroui/react";

/**
 * @param {object} props
 * @param {string} props.text
 * @param {number} [props.iconSize]
 * @param {import("react").ElementType} props.Icon
 * @param {string} [props.containerClassName]
 * @param {string} [props.iconClassName]
 * @param {string} [props.textClassName]
 *
 * @returns {import("react").ReactNode}
 */

export function IconText({ iconSize = 18, text, Icon, containerClassName, iconClassName, textClassName }) {
  return (
    <div hidden={!text} className={cn("flex items-center gap-2 text-gray-600 shrink-0", containerClassName)}>
      <Icon size={iconSize} className={cn("shrink-0", iconClassName)} />
      <div className={cn(textClassName)}>{text}</div>
    </div>
  );
}
