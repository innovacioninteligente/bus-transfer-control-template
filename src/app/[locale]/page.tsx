import { LandingHero } from "@/components/landing/landing-hero";
import { FeaturesGrid } from "@/components/landing/features-grid";
import { TurnkeySection } from "@/components/landing/turnkey-section";
import { TimeTrackingSection } from "@/components/landing/time-tracking-section";
import { BrilliantPlanSection } from "@/components/landing/brilliant-plan-section";
import Header from "@/components/layout/header";
import { useTranslations } from 'next-intl';
import { JsonLd } from "@/components/seo/json-ld";

import { Footer } from "@/components/layout/footer";

export default function Home() {
  const t = useTranslations('Index.Footer');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Bus Transfer Control',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR'
    },
    description: 'All-in-one management software for bus fleets in Spain.',
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-background">
      <JsonLd data={jsonLd} />
      <Header />
      <main className="flex-1">
        <LandingHero />
        <FeaturesGrid />
        <TurnkeySection />
        <TimeTrackingSection />
        <BrilliantPlanSection />
      </main>
      <Footer />
    </div>
  );
}
