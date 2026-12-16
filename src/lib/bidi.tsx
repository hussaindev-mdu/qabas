import { Fragment } from 'react'

/** Wrap phone numbers / digits runs in <bdi dir="ltr"> so they render correctly inside RTL sentences. */
export function Bidi({ text }: { text: string }) {
  const parts = text.split(/(\+?\d[\d\s-]{3,}\d)/g)
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <bdi key={i} dir="ltr">{p}</bdi> : <Fragment key={i}>{p}</Fragment>))}
    </>
  )
}
