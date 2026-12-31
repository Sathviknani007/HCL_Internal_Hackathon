import { Navbar } from '../components/Navbar.tsx'
import { HeroSection } from '../components/HeroSection.tsx'
import { CardShowcaseSection } from '../components/CardShowcaseSection.tsx'
import { HowItWorksSection } from '../components/HowItWorksSection.tsx'
import { BenefitsSection } from '../components/BenefitsSection.tsx'
import { FaqSection } from '../components/FaqSection.tsx'
import { Footer } from '../components/Footer.tsx'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#202B3C]">
      <Navbar />
      <main>
        <HeroSection />
        <CardShowcaseSection />
        <HowItWorksSection />
        <BenefitsSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  )
}
