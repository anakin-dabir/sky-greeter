import { cn } from "@heroui/react";
import { Button } from "./Button";

export function ThemeButton({ className = "", fit = false, children, onClick, loading, disabled, size = "md", as, to = "", ...props }) {
  return (
    <Button
      onClick={onClick}
      fit={fit}
      disabled={disabled}
      loading={loading}
      className={cn("btn-secondary-dark text-white !transition-colors !duration-500", className)}
      size={size}
      as={as}
      to={to}
      {...props}
    >
      {children}
    </Button>
  );
}
