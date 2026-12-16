import { useLang } from '../i18n/context'

export type PreviewKind = 'restaurant' | 'clinic' | 'realestate'

/** Everything inside is sized in em; the root's font-size is 1/64 of its own width, so the layout is identical at any size. */
function Frame({ kind, name, children }: { kind: PreviewKind; name: string; children: React.ReactNode }) {
  return (
    <div className={`sp sp--${kind}`} aria-hidden="true">
      <div className="sp__in">
        <div className="sp__chrome"><i /><i /><i /><span>{name}</span></div>
        {children}
      </div>
    </div>
  )
}

export function SitePreview({ kind, name }: { kind: PreviewKind; name: string }) {
  const { t } = useLang()
    if (kind === 'restaurant') {
    const d = t.previews.restaurant
    return (
      <Frame kind={kind} name={name}>
        <header className="sp__nav"><b>{name}</b><span>{d.nav.map((n) => <em key={n}>{n}</em>)}</span><u>{d.cta}</u></header>
        <div className="sp__body">
          <div className="sp__copy">
            <small>{d.eyebrow}</small>
            <h4>{d.h}</h4>
            <u className="sp__btn">{d.cta}</u>
          </div>
          <div className="sp__art">
            <div className="plate"><i /><i /><i /></div>
            <ul>{d.dishes.map((x, i) => <li key={x}><span>{x}</span><i /><b dir="ltr">{d.prices[i]}</b></li>)}</ul>
          </div>
        </div>
      </Frame>
    )
  }
  if (kind === 'clinic') {
    const d = t.previews.clinic
    return (
      <Frame kind={kind} name={name}>
        <header className="sp__nav"><b>{name}</b><span>{d.nav.map((n) => <em key={n}>{n}</em>)}</span><u>{d.cta}</u></header>
        <div className="sp__body">
          <div className="sp__copy">
            <small>{d.eyebrow}</small>
            <h4>{d.h}</h4>
            <div className="slots">{d.slots.map((s, i) => <span key={s}><b>{s}</b><em dir="ltr">{d.hours[i]}</em></span>)}</div>
          </div>
          <div className="sp__art"><div className="arch"><i /><i /></div></div>
        </div>
      </Frame>
    )
  }
  const d = t.previews.realestate
  return (
    <Frame kind={kind} name={name}>
      <header className="sp__nav"><b>{name}</b><span>{d.nav.map((n) => <em key={n}>{n}</em>)}</span><u>{d.cta}</u></header>
      <div className="sp__body">
        <div className="sp__copy">
          <small>{d.eyebrow}</small>
          <h4>{d.h}</h4>
          <div className="chips">{d.filters.map((f, i) => <span key={f} data-on={i === 0}>{f}</span>)}</div>
          <u className="sp__btn">{d.cta}</u>
        </div>
        <div className="sp__art">
          <div className="facade">{Array.from({ length: 12 }).map((_, i) => <i key={i} />)}</div>
          <p>{d.listing.map((x) => <span key={x}>{x}</span>)}</p>
        </div>
      </div>
    </Frame>
  )
}

/** Generic, quiet wireframes for the services that have no concept project of their own. */
export type MiniKind = 'business' | 'store' | 'landing' | 'seo' | 'maintenance'
export function MiniSite({ kind }: { kind: MiniKind }) {
  return (
    <div className={`mini mini--${kind}`} aria-hidden="true">
      <div className="mini__bar"><i /><i /><i /></div>
      {kind === 'business' && (<div className="mini__body"><b className="h" /><b className="h s" /><div className="row3"><i /><i /><i /></div><b className="btn" /></div>)}
      {kind === 'store' && (<div className="mini__body"><div className="grid4">{Array.from({ length: 8 }).map((_, i) => <span key={i}><i /><b /></span>)}</div><b className="btn" /></div>)}
      {kind === 'landing' && (<div className="mini__body c"><b className="h" /><b className="h s" /><b className="p" /><div className="form"><i /><i /><b className="btn" /></div></div>)}
      {kind === 'seo' && (<div className="mini__body"><div className="serp"><i /><b /><s /></div><div className="serp on"><i /><b /><s /></div><div className="serp"><i /><b /><s /></div></div>)}
      {kind === 'maintenance' && (<div className="mini__body"><ul className="checks">{[0, 1, 2, 3].map((i) => <li key={i}><i /><b /></li>)}</ul></div>)}
    </div>
  )
}
