import { lazy, Suspense } from 'react'
import { modelById, models } from './models'
import { useHash, useTheme } from './lib/hooks'
import Gallery from './components/Gallery'

// The viewer (orbit controls, shadows, GLB exporter) is only loaded when a model is opened.
const ModelViewer = lazy(() => import('./components/ModelViewer'))

const go = (path) => { window.location.hash = path }

export default function App() {
  const hash = useHash()
  const [theme, toggleTheme] = useTheme()
  const id = hash.startsWith('#/model/') ? decodeURIComponent(hash.slice(8)) : null
  const model = id ? modelById.get(id) : null

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => go('/')}>
          <span className="logo" aria-hidden />
          <span>Low Poly Library</span>
        </button>
        <div className="topbar-actions">
          <span className="muted">{models.length} models</span>
          <button className="theme-btn" onClick={toggleTheme} title="Toggle light / dark mode" aria-label="Toggle light / dark mode">
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </header>
      {id && !model && (
        <p className="empty">No model called “{id}”. <a href="#/">Back to the library</a></p>
      )}
      {model ? (
        <Suspense fallback={<p className="empty">Loading viewer…</p>}>
          <ModelViewer key={model.id} model={model} onBack={() => go('/')} />
        </Suspense>
      ) : !id && <Gallery onSelect={(modelId) => go(`/model/${modelId}`)} />}
    </div>
  )
}
