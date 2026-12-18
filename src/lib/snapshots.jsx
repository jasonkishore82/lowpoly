import { Component, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { createRoot, extend } from '@react-three/fiber'
import { Center } from '@react-three/drei'
import { defaultParams } from '../models'
import FitToSize from './FitToSize'
import { exportGLB } from './exporters'

/**
 * Offscreen rendering for the gallery. One hidden WebGL renderer turns each model into a
 * still image (so cards are plain <img>s that scroll without lag) and builds a model on
 * demand for .glb download. Jobs run one at a time; the newest request goes first so the
 * cards on screen fill in before the ones scrolled past.
 */

extend(THREE)

const W = 512
const H = 384
const urls = new Map() // model id -> data URL of its thumbnail
const waiting = new Map() // model id -> { model, resolvers }
const stack = [] // job ids, newest last
let busy = false
let rootPromise = null

function getRoot() {
  if (!rootPromise) {
    rootPromise = (async () => {
      const canvas = document.createElement('canvas')
      canvas.width = W
      canvas.height = H
      const root = createRoot(canvas)
      await root.configure({
        size: { width: W, height: H, top: 0, left: 0 },
        dpr: 1,
        frameloop: 'never',
        gl: { antialias: true, alpha: true, preserveDrawingBuffer: true },
        camera: { position: [2.6, 2.0, 2.6], fov: 35, near: 0.1, far: 50 },
      })
      return root
    })()
  }
  return rootPromise
}

class Catch extends Component {
  componentDidCatch(error) { this.props.onError(error) }
  static getDerivedStateFromError() { return { failed: true } }
  state = { failed: false }
  render() { return this.state.failed ? null : this.props.children }
}

/** Calls onReady with its group after every child has mounted and laid out. */
function Ready({ onReady, children }) {
  const ref = useRef()
  useEffect(() => { onReady(ref.current) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <group ref={ref}>{children}</group>
}

let mountKey = 0
/** Replaces the offscreen scene with `element`; resolves with its root group. */
async function mount(element) {
  const root = await getRoot()
  let store
  const group = await new Promise((resolve, reject) => {
    store = root.render(
      <Catch key={++mountKey} onError={reject}>
        <Ready onReady={resolve}>{element}</Ready>
      </Catch>,
    )
  })
  return { group, state: store.getState() }
}

const idle = () => new Promise((r) => (window.requestIdleCallback
  ? requestIdleCallback(() => r(), { timeout: 120 })
  : setTimeout(r, 16)))

/** Renders one model to a WebP data URL. Also used by tools/thumbs to pre-render at build time. */
export async function renderThumbnail(model) {
  const { Component: Model } = model
  const { state } = await mount(
    <>
      <hemisphereLight args={['#ffffff', '#5a5a70', 1.1]} />
      <directionalLight position={[5, 8, 4]} intensity={1.8} />
      <FitToSize>
        <Center top><Model {...defaultParams(model)} /></Center>
      </FitToSize>
    </>,
  )
  const { gl, scene, camera } = state
  camera.aspect = W / H
  camera.updateProjectionMatrix()
  camera.lookAt(0, 0.7, 0)
  gl.setClearColor(0x000000, 0)
  gl.render(scene, camera)
  // Synchronous encode (a few ms at this size); async toBlob can stall in background tabs.
  return gl.domElement.toDataURL('image/webp', 0.9)
}

const downloads = [] // [model, resolve, reject], served before any thumbnail

async function exportModel(model) {
  const { Component: Model } = model
  const { group } = await mount(<Center top><Model {...defaultParams(model)} /></Center>)
  await exportGLB(group, `${model.id}.glb`)
}

/** Single worker: the offscreen scene only ever holds one job. */
async function pump() {
  if (busy) return
  busy = true
  while (downloads.length || stack.length) {
    if (downloads.length) {
      const [model, resolve, reject] = downloads.shift()
      try { await exportModel(model); resolve() } catch (err) { reject(err) }
      continue
    }
    const id = stack.pop()
    const job = waiting.get(id)
    if (!job) continue
    waiting.delete(id)
    try {
      const url = await renderThumbnail(job.model)
      urls.set(id, url)
      job.resolvers.forEach(([res]) => res(url))
    } catch (err) {
      console.error(`[thumbnail: ${job.model.name}]`, err)
      job.resolvers.forEach(([, rej]) => rej(err))
    }
    await idle() // give scrolling and input a frame between renders
  }
  busy = false
}

// Thumbnails pre-rendered by `npm run thumbs` (also run before every build). Production uses
// these and only renders in the browser for a model that has none. The dev server always
// renders live, so a model you are editing never shows a stale picture.
const prerendered = import.meta.env.DEV ? {} : Object.fromEntries(
  Object.entries(import.meta.glob('../assets/thumbs/*.webp', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.split('/').pop().replace(/\.webp$/, ''), url]),
)

/** Thumbnail URL if it is pre-rendered or already rendered, else undefined. */
export const cachedThumbnail = (id) => prerendered[id] ?? urls.get(id)

/** Resolves with the thumbnail's image URL. */
export function requestThumbnail(model) {
  const ready = cachedThumbnail(model.id)
  if (ready) return Promise.resolve(ready)
  return new Promise((resolve, reject) => {
    const job = waiting.get(model.id)
    if (job) job.resolvers.push([resolve, reject])
    else waiting.set(model.id, { model, resolvers: [[resolve, reject]] })
    const i = stack.indexOf(model.id)
    if (i !== -1) stack.splice(i, 1)
    stack.push(model.id)
    pump()
  })
}

/** Drops a queued thumbnail that is no longer on screen (it is requested again when it is). */
export function cancelThumbnail(id) {
  waiting.delete(id)
}

/** Builds the model at its default parameters and real size, and downloads it as .glb. */
export function downloadModel(model) {
  return new Promise((resolve, reject) => {
    downloads.push([model, resolve, reject])
    pump()
  })
}
