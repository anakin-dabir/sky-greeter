import { addToast } from "@heroui/react";

export * from "./ToastProvider";

export const notify = {
  success(title, message) {
    addToast({
      title,
      description: message,
      severity: "success",
      // color: "success",
      // classNames: {
      //   base: "bg-white",
      //   title: "text-green-700 font-semibold",
      //   icon: "w-6 h-6 fill-current",
      // },
    });
  },
  default(title, message) {
    addToast({
      title,
      description: message,
      severity: "default",
    });
  },
};
