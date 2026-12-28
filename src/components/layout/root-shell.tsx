import "@/app/globals.css";
import { Toaster } from "@/components/ui/sonner";
import { fontClassName } from "@/lib/fonts";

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
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
