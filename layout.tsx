import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FollowUpPro | Never miss a customer",
  description: "Simple lead and follow-up management for growing businesses."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
