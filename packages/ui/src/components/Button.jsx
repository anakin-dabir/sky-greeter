import { Button as HeroButton, Spinner, cn } from "@heroui/react";

/**
 *
 * @param {object} props
 * @param {() => void} props.onClick
 * @param {"faded" | "solid" | "shadow" | "flat" | "bordered" | "light" | "ghost"} props.variant
 * @param {"primary" | "default" | "secondary" | "success" | "warning" | "danger"} props.color
 * @param {string} [props.className]
 * @param {import("react").ReactElement} [props.startContent]
 * @param {"lg" | "md" | "sm"} [props.size]
 * @param {boolean} [props.isIconOnly]
 * @param {boolean} [props.loading]
 * @param {boolean} [props.disabled]
 * @param {import("react").ElementType} [props.as]
 * @param {string} [props.to]
 * @param {boolean} [props.fit]
 */

export function Button({
  onClick,
  fit = false,
  children,
  disabled = false,
  loading = false,
  shadow = false,
  startContent,
  endContent,
  color = "primary",
  variant = "",
  textClass = "",
  size = "lg",
  className = "",
  as,
  to = "",
  isIconOnly = false,
  state,
  ...rest
}) {
  return (
    <HeroButton
      as={as}
      to={to}
      state={state}
      onPress={onClick}
      isIconOnly={isIconOnly}
      isLoading={loading}
      disabled={disabled || loading}
      spinnerPlacement="end"
      spinner={<Spinner color={loading || (disabled && "default-900")} size="sm" />}
      color={color}
      variant={variant ? variant : shadow ? "shadow" : "solid"}
      size={size}
      startContent={startContent}
      endContent={endContent}
      className={cn(
        `${fit ? "w-fit" : "w-full"}`,
        "disabled:!bg-default-300 disabled:!text-black disabled:!cursor-default",
        "data-[pressed=true]:!scale-100",
        "text-base font-normal rounded-full",
        `${textClass}`,
        `${className}`
      )}
      {...rest}
    >
      {children}
    </HeroButton>
  );
}
