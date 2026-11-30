import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="site lowercase">
      <Navigation />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </div>
  );
}
