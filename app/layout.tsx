import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HookHub — Browse open-source Claude Code hooks",
  description:
    "A clean, browsable gallery of open-source Claude Code hooks, each linking back to its GitHub source.",
};

// Runs before paint to set the theme class on <html>, avoiding a flash of the
// wrong theme. Reads a saved choice first, then falls back to the OS setting.
const themeInit = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var isDark = stored
      ? stored === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-screen bg-[#fafafa] font-sans text-slate-800 antialiased transition-colors dark:bg-slate-950 dark:text-slate-200">
        {children}
      </body>
    </html>
  );
}
