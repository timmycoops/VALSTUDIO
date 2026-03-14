import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";
import { SessionProvider } from "@/components/session-provider";

export const metadata: Metadata = {
  title: "MealWeek - Weekly Recipe Planner",
  description:
    "Plan your weekly dinners, discover new recipes, and generate shopping lists. No more standing around at the shops with no plan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 font-sans">
        <SessionProvider>
          <Nav />
          <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
