import { Toaster } from "react-hot-toast";

export const ToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 2000,
        className: "shadow-lg lg:mr-5 p-3.5 text-lg z-[1000]",
      }}
    />
  );
};
