import { lazy, Suspense, useEffect } from 'react'
import { modelById } from './models'
import { useHash, useTheme } from './lib/hooks'
import Gallery from './components/Gallery'
import Landing from './components/Landing'
import { MoonIcon, SunIcon } from './components/icons'
import Logo from './components/Logo'
import { libraryHref } from './lib/routes'

// The viewer (orbit controls, shadows, GLB exporter) is only loaded when a model is opened.
const ModelViewer = lazy(() => import('./components/ModelViewer'))

const go = (path) => { window.location.hash = path }

/** Parses the hash route: '#/', '#/library', '#/library/<category>', '#/model/<id>'. */
function parseRoute(hash) {
  if (hash.startsWith('#/model/')) return { page: 'model', id: decodeURIComponent(hash.slice(8)) }
  if (hash === '#/library' || hash.startsWith('#/library/')) {
    const c = hash.slice(10)
    return { page: 'library', category: c ? decodeURIComponent(c) : 'All' }
  }
  return { page: 'landing' }
}

export default function App() {
  const hash = useHash()
  const [theme, toggleTheme] = useTheme()
  const route = parseRoute(hash)
  const model = route.page === 'model' ? modelById.get(route.id) : null

  // Esc returns to the library from a model page (unless typing in a field).
  useEffect(() => {
    if (route.page !== 'model') return
    const onKey = (e) => {
      if (e.key === 'Escape' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) {
        window.location.hash = libraryHref(model?.category).slice(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [route.page, model])

  useEffect(() => {
    document.title = model ? `${model.name} · Low Poly Library`
      : route.page === 'library' ? 'Library · Low Poly Library' : 'Low Poly Library'
  }, [model, route.page])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <div className={`app ${route.page === 'landing' ? 'app-fixed' : ''}`}>
      <header className="topbar">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a className="brand" href="#/" aria-label="Low Poly Library, home"><Logo /></a>
          {model && (
            <>
              <span className="crumb-sep" aria-hidden>/</span>
              <a className="crumb-link crumb-hide-sm" href={libraryHref(model.category)}>{model.category}</a>
              <span className="crumb-sep crumb-hide-sm" aria-hidden>/</span>
              <span className="crumb-current" aria-current="page">{model.name}</span>
            </>
          )}
        </nav>
        <div className="topbar-actions">
          <a className={`nav-link ${route.page === 'library' ? 'active' : ''}`} href="#/library"
            aria-current={route.page === 'library' ? 'page' : undefined}>Library</a>
          <button className="icon-btn" onClick={toggleTheme} title={`Switch to ${nextTheme} theme`} aria-label={`Switch to ${nextTheme} theme`}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </header>

      {route.page === 'model' && !model && (
        <div className="empty">
          <p className="empty-title">Model not found</p>
          <p>There is no model called “{route.id}”.</p>
          <a className="btn" href="#/library">Back to the library</a>
        </div>
      )}
      {model ? (
        <Suspense fallback={<div className="empty"><p>Loading viewer…</p></div>}>
          <ModelViewer key={model.id} model={model} theme={theme} />
        </Suspense>
      ) : route.page === 'library' ? (
        <Gallery
          category={route.category}
          onCategory={(c) => window.location.replace(libraryHref(c))}
          onSelect={(modelId) => go(`/model/${encodeURIComponent(modelId)}`)}
        />
      ) : route.page === 'landing' && <Landing />}
    </div>
  )
}
