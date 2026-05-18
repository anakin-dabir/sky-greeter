import { Chip as HeroUiChip } from "@heroui/react";
import { capitalizeFirst } from "../utils";

export function Chip({ label, color = "default", variant = "filled", size = "md", className = "", status }) {
  return (
    <HeroUiChip color="success" variant="bordered" size="lg" className="bg-success-50/60 border-1 text-sm">
      {capitalizeFirst(status)}
    </HeroUiChip>
  );
}
