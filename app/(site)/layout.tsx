import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSiteName } from "@/lib/seo";

export const revalidate = 300;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const siteName = getSiteName();
  return (
    <div className="flex min-h-screen flex-col">
      <Header siteName={siteName} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
