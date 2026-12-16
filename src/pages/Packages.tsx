import { Seo } from '../components/Seo'
import { PageHead } from '../components/PageHead'
import { useLang } from '../i18n/context'
import { PackagesSection, CompareTable } from '../components/sections/Packages'
import { FinalCta } from '../components/sections/FinalCta'

export default function Packages() {
  const { t } = useLang()
  return (
    <>
      <Seo page="packages" />
      <PageHead kicker={t.packages.kicker} title={t.packages.pageH1} intro={t.packages.pageIntro} />
      <PackagesSection />
      <section className="section section--tight" aria-labelledby="cmp-h">
        <div className="wrap">
          <h2 className="h2" id="cmp-h">{t.packages.compare}</h2>
          <CompareTable />
          <p className="fine">{t.packages.vatNote}</p>
        </div>
      </section>
      <FinalCta />
    </>
  )
}
