import type { ReactNode } from "react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/bitter";
import "primeicons/primeicons.css";
import "./style.css";
import "./study.css";
export const metadata = {
  title: "EducaSist | Cuaderno de práctica",
  description: "Tu banco de preguntas y simulador de fin de carrera.",
  robots: { index: false, follow: false },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#541631",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
