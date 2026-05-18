import { heroui } from "@heroui/react";

export default heroui({
  defaultTheme: "light",

  themes: {
    light: {
      colors: {
        primary: {
          DEFAULT: "#409EDB",
          foreground: "#FFFFFF",
        },
      },
      layout: {
        hoverOpacity: 1,
        radius: {
          small: "0.25rem",
          medium: "0.375rem",
          large: "0.5rem",
        },
      },
    },
  },
});
