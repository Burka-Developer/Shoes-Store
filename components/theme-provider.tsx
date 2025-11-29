'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
  React.useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem("theme");
    let theme = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    if (theme !== "light" && theme !== "dark") theme = "light";
    root.setAttribute("data-theme", theme);
  }, []);

  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
