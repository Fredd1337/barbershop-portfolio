import localFont from "next/font/local";
import styles from "./urban-theme.module.css";

const textFont = localFont({
  src: [
    { path: "./fonts/e-Ukraine-Regular.otf", weight: "400" },
    { path: "./fonts/e-Ukraine-Medium.otf", weight: "500" },
  ],
  variable: "--site-text-font",
});

const headingFont = localFont({
  src: "./fonts/e-UkraineHead-Regular.otf",
  weight: "400",
  variable: "--site-heading-font",
});

export const urbanTheme = `${styles.theme} ${textFont.variable} ${headingFont.variable}`;
