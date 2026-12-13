import { createContext, useContext } from 'react'

/** Viewer-wide render toggles (wireframe etc.) that every model respects. */
export const RenderContext = createContext({ wireframe: false })

/** The library's standard flat-shaded material. Use it for every part. */
export function Flat({ color = '#cccccc', ...props }) {
  const { wireframe } = useContext(RenderContext)
  return (
    <meshStandardMaterial
      color={color}
      flatShading
      roughness={0.85}
      metalness={0.05}
      wireframe={wireframe}
      {...props}
    />
  )
}

/**
 * One colored piece of a model. Pass `geometry` or a geometry element as child.
 * <Part color="#f00" position={[0,1,0]}><boxGeometry args={[1,1,1]} /></Part>
 */
export function Part({ color, material, children, ...props }) {
  return (
    <mesh castShadow receiveShadow {...props}>
      {children}
      <Flat color={color} {...material} />
    </mesh>
  )
}
