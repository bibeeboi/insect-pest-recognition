import { BentoSection } from "@/components/landing/BentoSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingNav } from "@/components/landing/LandingNav";

export default function HomePage() {
  return (
    <div className="landing-bg relative">
      <LandingNav />
      <main>
        <HeroSection />
        <BentoSection />
      </main>
      <LandingFooter />
    </div>
  );
}
