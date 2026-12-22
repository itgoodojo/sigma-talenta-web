import "@/app/globals.css";
import { fontClassName } from "@/lib/fonts";

/** Shared html/body shell so each route group can own its root layout. */
export function RootShell({
  lang,
  children,
}: {
  lang: string;
  children: React.ReactNode;
}) {
  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${fontClassName} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
