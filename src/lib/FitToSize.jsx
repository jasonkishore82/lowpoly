import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { countStats } from './exporters'

const _box = new THREE.Box3()
const _size = new THREE.Vector3()

/**
 * Scales its children so their largest dimension is `size` units and lifts
 * them so the group sits on y = 0. Deterministic, so a fixed camera frames
 * every model the same way (drei's <Bounds> fits before a lazily mounted
 * <View> knows its size, which zoomed the thumbnails in). Reports the
 * triangle count once the model is built.
 */
export default function FitToSize({ size = 1.6, onStats, children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const g = ref.current
    g.scale.setScalar(1)
    g.position.set(0, 0, 0)
    g.updateWorldMatrix(true, true)
    _box.setFromObject(g)
    if (_box.isEmpty()) return
    _box.getSize(_size)
    const s = size / Math.max(_size.x, _size.y, _size.z, 1e-6)
    g.scale.setScalar(s)
    g.position.y = -_box.min.y * s
    onStats?.(countStats(g))
  })
  return <group ref={ref}>{children}</group>
}
