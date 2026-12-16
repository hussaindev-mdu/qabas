import { Seo } from '../components/Seo'
import { Hero } from '../components/Hero'
import { WorkSection } from '../components/sections/Work'
import { WhySection } from '../components/sections/Why'
import { ServicesList } from '../components/sections/ServicesList'
import { ProcessSection } from '../components/sections/Process'
import { PackagesSection } from '../components/sections/Packages'
import { FounderSection } from '../components/sections/Founder'
import { FaqSection } from '../components/sections/Faq'
import { FinalCta } from '../components/sections/FinalCta'

export default function Home() {
  return (
    <>
      <Seo page="home" />
      <Hero />
      <WorkSection />
      <WhySection />
      <ServicesList />
      <ProcessSection />
      <PackagesSection />
      <FounderSection />
      <FaqSection />
      <FinalCta />
    </>
  )
}
