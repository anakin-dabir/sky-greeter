import { Button, cn } from "@heroui/react";
import { ToastProvider } from "@heroui/toast";

export function NotificationProvider() {
  return (
    <ToastProvider
      placement="top-right"
      toastOffset={10}
      toastProps={{
        timeout: 2000,
        shouldShowTimeoutProgress: true,
        shadow: "lg",
        classNames: {
          base: cn(["bg-white", "border border-l-8 rounded-md rounded-l-none", "flex flex-col items-start", "border-l-primary"]),
          icon: "w-6 h-6 fill-current",
          progressIndicator: "bg-gray-500",
        },
      }}
    />
  );
}
