import { lazy, Suspense, useEffect } from 'react'
import { modelById } from './models'
import { useHash, useTheme } from './lib/hooks'
import Gallery from './components/Gallery'
import Landing from './components/Landing'
import { MoonIcon, SunIcon } from './components/icons'
import Logo from './components/Logo'

// The viewer (orbit controls, shadows, GLB exporter) is only loaded when a model is opened.
const ModelViewer = lazy(() => import('./components/ModelViewer'))

const go = (path) => { window.location.hash = path }

export default function App() {
  const hash = useHash()
  const [theme, toggleTheme] = useTheme()
  const id = hash.startsWith('#/model/') ? decodeURIComponent(hash.slice(8)) : null
  const model = id ? modelById.get(id) : null
  const isLibrary = hash === '#/library'
  const isLanding = !id && !isLibrary

  // Esc returns to the library from a model page (unless typing in a field).
  useEffect(() => {
    if (!id) return
    const onKey = (e) => {
      if (e.key === 'Escape' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) go('/library')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [id])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <div className={`app ${isLanding ? 'app-fixed' : ''}`}>
      {!isLanding && (
      <header className="topbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a className="brand" href="#/" aria-label="Low Poly Library, home">
            <Logo />
          </a>
          {(isLibrary || model) && (
            <>
              <span className="crumb-sep" aria-hidden>/</span>
              {model ? <a className="crumb-muted crumb-link" href="#/library">Library</a> : <span className="crumb-current">Library</span>}
            </>
          )}
          {model && (
            <>
              <span className="crumb-sep" aria-hidden>/</span>
              <span className="crumb-muted">{model.category}</span>
              <span className="crumb-sep" aria-hidden>/</span>
              <span className="crumb-current" aria-current="page">{model.name}</span>
            </>
          )}
        </nav>
        <button className="icon-btn" onClick={toggleTheme} title={`Switch to ${nextTheme} theme`} aria-label={`Switch to ${nextTheme} theme`}>
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>
      )}
      {id && !model && (
        <div className="empty">
          <p>No model called “{id}”.</p>
          <a href="#/library">Back to the library</a>
        </div>
      )}
      {model ? (
        <Suspense fallback={<div className="empty"><p>Loading viewer…</p></div>}>
          <ModelViewer key={model.id} model={model} />
        </Suspense>
      ) : isLibrary ? <Gallery onSelect={(modelId) => go(`/model/${modelId}`)} />
        : !id && <Landing />}
    </div>
  )
}
