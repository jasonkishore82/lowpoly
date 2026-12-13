import { useState } from 'react'

function Control({ name, spec, value, onChange }) {
  const label = spec.label ?? name
  switch (spec.type) {
    case 'color':
      return (
        <label className="control row">
          <span>{label}</span>
          <span className="color-input">
            <code>{value}</code>
            <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
          </span>
        </label>
      )
    case 'boolean':
      return (
        <label className="control row">
          <span>{label}</span>
          <input type="checkbox" className="toggle" checked={value} onChange={(e) => onChange(e.target.checked)} />
        </label>
      )
    case 'seed':
      return (
        <label className="control row">
          <span>{label}</span>
          <span className="seed">
            <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 1)} />
            <button type="button" className="btn small" onClick={() => onChange(1 + Math.floor(Math.random() * 9999))}>Shuffle</button>
          </span>
        </label>
      )
    case 'select':
      return (
        <label className="control row">
          <span>{label}</span>
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {spec.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      )
    case 'int':
    case 'number':
    default: {
      const step = spec.type === 'int' ? 1 : spec.step ?? 0.01
      return (
        <label className="control">
          <span className="row"><span>{label}</span><code>{value}</code></span>
          <input
            type="range" min={spec.min} max={spec.max} step={step} value={value}
            onChange={(e) => onChange(spec.type === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value))}
          />
        </label>
      )
    }
  }
}

function jsxSnippet(model, params) {
  const props = Object.entries(params).map(([k, v]) =>
    typeof v === 'string' ? `${k}="${v}"` : `${k}={${v}}`)
  return `import ${model.componentName} from '${model.importPath}'\n\n<${model.componentName}\n  ${props.join('\n  ')}\n/>`
}

export default function Inspector({ model, params, setParam, resetParams }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(jsxSnippet(model, params))
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }
  const entries = Object.entries(model.params)
  return (
    <section className="panel">
      <div className="panel-head">
        <h3>Parameters</h3>
        <button className="btn small ghost" onClick={resetParams}>Reset</button>
      </div>
      {entries.length === 0 && <p className="muted small">This model has no parameters.</p>}
      {entries.map(([name, spec]) => (
        <Control key={name} name={name} spec={spec} value={params[name]} onChange={(v) => setParam(name, v)} />
      ))}
      <button className="btn wide" onClick={copy}>{copied ? 'Copied!' : 'Copy JSX'}</button>
    </section>
  )
}
