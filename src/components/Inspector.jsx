import { ResetIcon, ShuffleIcon } from './icons'

function Control({ name, spec, value, onChange }) {
  const label = spec.label ?? name
  switch (spec.type) {
    case 'color':
      return (
        <label className="field">
          <span className="field-label">{label}</span>
          <span className="color-field">
            <span className="color-chip" style={{ background: value }}>
              <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} />
            </span>
            <code>{value.toUpperCase()}</code>
          </span>
        </label>
      )
    case 'boolean':
      return (
        <label className="field">
          <span className="field-label">{label}</span>
          <input type="checkbox" className="switch" checked={value} onChange={(e) => onChange(e.target.checked)} />
        </label>
      )
    case 'seed':
      return (
        <label className="field">
          <span className="field-label">{label}</span>
          <span className="seed-field">
            <input className="input num" type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 1)} />
            <button type="button" className="icon-btn sm" title="Random seed" aria-label="Random seed"
              onClick={() => onChange(1 + Math.floor(Math.random() * 9999))}><ShuffleIcon /></button>
          </span>
        </label>
      )
    case 'select':
      return (
        <label className="field">
          <span className="field-label">{label}</span>
          <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
            {spec.options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      )
    case 'int':
    case 'number':
    default: {
      const step = spec.type === 'int' ? 1 : spec.step ?? 0.01
      const pct = spec.max > spec.min ? ((value - spec.min) / (spec.max - spec.min)) * 100 : 0
      return (
        <label className="field stacked">
          <span className="field-row">
            <span className="field-label">{label}</span>
            <code>{value}</code>
          </span>
          <input
            className="range" type="range" min={spec.min} max={spec.max} step={step} value={value}
            style={{ '--pct': `${Math.min(100, Math.max(0, pct))}%` }}
            onChange={(e) => onChange(spec.type === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value))}
          />
        </label>
      )
    }
  }
}

export function jsxSnippet(model, params) {
  const props = Object.entries(params).map(([k, v]) =>
    typeof v === 'string' ? `${k}="${v}"` : `${k}={${v}}`)
  return `import ${model.componentName} from '${model.importPath}'\n\n<${model.componentName}\n  ${props.join('\n  ')}\n/>`
}

export default function Inspector({ model, params, setParam, resetParams }) {
  const entries = Object.entries(model.params)
  return (
    <section className="section">
      <div className="section-head">
        <h2>Parameters</h2>
        {entries.length > 0 && (
          <button type="button" className="text-btn" onClick={resetParams}><ResetIcon width={14} height={14} />Reset</button>
        )}
      </div>
      {entries.length === 0 && <p className="subtle">This model has no parameters.</p>}
      <div className="fields">
        {entries.map(([name, spec]) => (
          <Control key={name} name={name} spec={spec} value={params[name]} onChange={(v) => setParam(name, v)} />
        ))}
      </div>
    </section>
  )
}
