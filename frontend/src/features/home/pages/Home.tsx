import { AiCapabilitiesSection } from "@/features/home/components/AiCapabilitiesSection";
import { HeroSection } from "@/features/home/components/HeroSection";
import { HomeFooter } from "@/features/home/components/HomeFooter";
import { HomeNavbar } from "@/features/home/components/HomeNavbar";
import { LifecycleSection } from "@/features/home/components/LifecycleSection";
import { NumbersSection } from "@/features/home/components/NumbersSection";
import { WorkflowSection } from "@/features/home/components/WorkflowSection";

const Home = () => {
  return (
    <div className="min-h-screen bg-midnight text-snow">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-ds-pill focus:bg-lime-accent focus:px-4 focus:py-2 focus:text-ds-sm focus:font-semibold focus:text-midnight"
      >
        Skip to main content
      </a>

      <HomeNavbar />

      <main id="main-content">
        <HeroSection />
        <WorkflowSection />
        <LifecycleSection />
        <NumbersSection />
        <AiCapabilitiesSection />
      </main>

      <HomeFooter />
    </div>
  );
};

export default Home;