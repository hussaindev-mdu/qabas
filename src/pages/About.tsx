import { Seo } from '../components/Seo'
import { PageHead } from '../components/PageHead'
import { useLang } from '../i18n/context'
import { FounderSection } from '../components/sections/Founder'
import { FinalCta } from '../components/sections/FinalCta'
import { FlameMark } from '../components/icons'

export default function About() {
  const { t } = useLang()
  const a = t.aboutPage
  return (
    <>
      <Seo page="about" />
      <PageHead title={a.h1} />
      <section className="section section--tight about__story" aria-labelledby="story-h">
        <div className="wrap about__grid">
          <div className="about__flame" aria-hidden><FlameMark size={160} /></div>
          <div>
            <h2 className="kicker" id="story-h">{a.storyH}</h2>
            {a.story.map((p, i) => <p key={i} className={i === 0 ? 'founder__big' : 'lead'}>{p}</p>)}
          </div>
        </div>
      </section>
      <section className="section on-dark" aria-labelledby="how-h">
        <div className="wrap">
          <h2 className="h2" id="how-h">{a.howH}</h2>
          <ul className="how">{a.how.map((x) => <li key={x.h}><h3 className="h3">{x.h}</h3><p>{x.p}</p></li>)}</ul>
        </div>
      </section>
      <section className="section section--tight" aria-labelledby="honest-h">
        <div className="wrap honest__grid">
          <h2 className="h2" id="honest-h">{a.honestH}</h2>
          <p className="lead">{a.honest}</p>
        </div>
      </section>
      <FounderSection />
      <FinalCta />
    </>
  )
}
