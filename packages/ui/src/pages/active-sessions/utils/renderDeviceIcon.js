import { Monitor, Smartphone, Tablet, Bot, ScanLine } from "lucide-react";

export function renderDeviceIcon(type) {
  switch (type) {
    case "mobile":
      return Smartphone;
    case "tablet":
      return Tablet;
    case "desktop":
      return Monitor;
    case "bot":
      return Bot;
    default:
      return ScanLine;
  }
}
