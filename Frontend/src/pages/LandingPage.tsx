import { Navbar } from '../components/Navbar.tsx'
import { HeroSection } from '../components/HeroSection.tsx'
import { CardShowcaseSection } from '../components/CardShowcaseSection.tsx'
import { HowItWorksSection } from '../components/HowItWorksSection.tsx'
import { PinnedCardReveal } from '../components/PinnedCardReveal.tsx'
import { BenefitsSection } from '../components/BenefitsSection.tsx'
import { FaqSection } from '../components/FaqSection.tsx'
import { Footer } from '../components/Footer.tsx'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0F1B2D] text-[#1C2635]">
      <Navbar />
      <main>
        <HeroSection />
        <CardShowcaseSection />
        <HowItWorksSection />
        <PinnedCardReveal />
        <BenefitsSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  )
}
