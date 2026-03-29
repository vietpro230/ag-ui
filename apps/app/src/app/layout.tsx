import "./globals.css";
import "@copilotkit/react-core/v2/styles.css";
import { Providers } from "@/components/Providers";

export const metadata = {
  title: "Rail Inspection AG-UI",
  description: "AI-assisted rail inspection report editor",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
