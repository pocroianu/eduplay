import { HeroSection } from './HeroSection'
import { HowItWorks } from './HowItWorks'
import { AudienceSplit } from './AudienceSplit'
import { TrustSection } from './TrustSection'
import { LandingFooter } from './LandingFooter'
import { LandingHeader } from './LandingHeader'

export function HomePage() {
  return (
    <>
      <LandingHeader />
      <main id="continut">
        <HeroSection />
        <HowItWorks />
        <AudienceSplit />
        <TrustSection />
      </main>
      <LandingFooter />
    </>
  )
}
