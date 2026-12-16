import { useLang } from '../i18n/context'

/** Header block for inner pages (each page gets its own composition below it). */
export function PageHead({ kicker, title, intro, tone = 'paper' }: { kicker?: string; title: string; intro?: string; tone?: 'paper' | 'dark' }) {
  useLang()
  return (
    <header className={`pagehead ${tone === 'dark' ? 'on-dark' : ''}`}>
      <div className="wrap">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1 className="display pagehead__h">{title}</h1>
        {intro && <p className="lead pagehead__lead">{intro}</p>}
      </div>
    </header>
  )
}
