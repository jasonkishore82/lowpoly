import { useEffect, useState } from 'react'
import { models } from './models'
import Gallery from './components/Gallery'
import ModelViewer from './components/ModelViewer'

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  const id = hash.startsWith('#/model/') ? decodeURIComponent(hash.slice(8)) : null
  const model = id ? models.find((m) => m.id === id) : null

  const open = (modelId) => { window.location.hash = `/model/${modelId}` }
  const home = () => { window.location.hash = '/' }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={home}>
          <span className="logo" aria-hidden />
          <span>Low Poly Library</span>
        </button>
        <span className="muted">{models.length} models</span>
      </header>
      {model
        ? <ModelViewer key={model.id} model={model} onBack={home} />
        : <Gallery onSelect={open} />}
    </div>
  )
}
