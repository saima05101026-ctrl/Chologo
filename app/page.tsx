import { Header } from "@/components/header"
import { HeroSection } from "@/components/home/hero-section"
import { FeaturesSection } from "@/components/home/features-section"
import { HowItWorksSection } from "@/components/home/how-it-works-section"
import { PopularDestinations } from "@/components/home/popular-destinations"
import { CTASection } from "@/components/home/cta-section"
import { Footer } from "@/components/footer"


export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <PopularDestinations />
      <FeaturesSection />
      <HowItWorksSection />
      <CTASection />
      <Footer />
      
    </main>
  )
}
