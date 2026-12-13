import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

function download(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function exportGLB(object, filename) {
  const result = await new GLTFExporter().parseAsync(object, { binary: true })
  download(new Blob([result], { type: 'model/gltf-binary' }), filename)
}

export function exportPNG(canvas, filename) {
  canvas.toBlob((blob) => blob && download(blob, filename), 'image/png')
}

/** Triangle + mesh count of everything under an Object3D. */
export function countStats(object) {
  let triangles = 0
  let vertices = 0
  let meshes = 0
  object.traverse((o) => {
    if (!o.isMesh || !o.geometry) return
    meshes++
    const g = o.geometry
    triangles += (g.index ? g.index.count : g.attributes.position.count) / 3
    vertices += g.attributes.position.count
  })
  return { triangles: Math.round(triangles), vertices, meshes }
}
