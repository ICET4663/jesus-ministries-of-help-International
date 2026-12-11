import type { Metadata } from "next";

// The dashboard depends on the signed-in user, so it is rendered per request.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | House of Help Dashboard" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-dvh bg-[#f7f3ee]">{children}</div>;
}
