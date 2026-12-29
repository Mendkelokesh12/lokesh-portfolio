'use client'

import { useEffect, useRef } from 'react'
import { createStage } from '@/lib/threeStage'

export default function AmbientGrid() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    return createStage(el, ({ THREE, scene, camera }) => {
      camera.position.set(0, 0.6, 6)

      const readThemeColors = () => {
        const cs = getComputedStyle(document.documentElement)
        return {
          accent: cs.getPropertyValue('--color-accent').trim() || '#78beff',
          bg: cs.getPropertyValue('--color-bg').trim() || '#0b0b0b',
        }
      }
      const initial = readThemeColors()

      const lines: number[] = []
      for (let x = -14; x <= 14; x += 1) lines.push(x, -1.6, -16, x, -1.6, 4)
      for (let z = -16; z <= 4; z += 1) lines.push(-14, -1.6, z, 14, -1.6, z)
      const gridGeo = new THREE.BufferGeometry()
      gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3))
      const gridMat = new THREE.LineBasicMaterial({ color: initial.accent, transparent: true, opacity: 0.14 })
      const grid = new THREE.LineSegments(gridGeo, gridMat)
      scene.add(grid)
      const fog = new THREE.Fog(initial.bg, 4, 17)
      scene.fog = fog

      const themeObs = new MutationObserver(() => {
        const next = readThemeColors()
        gridMat.color.set(next.accent)
        fog.color.set(next.bg)
      })
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

      const dust: number[] = []
      for (let i = 0; i < 260; i++) {
        // Deterministic scatter, so every visit looks the same.
        const f = (n: number) => (Math.sin(i * n) * 43758.5453) % 1
        dust.push(f(12.9898) * 9, f(78.233) * 3.2 + 0.4, f(39.425) * 5 - 2)
      }
      const dustGeo = new THREE.BufferGeometry()
      dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dust, 3))
      const motes = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#c8cdd4', size: 0.022, transparent: true, opacity: 0.55 }))
      scene.add(motes)

      return {
        frame: ({ time, pointer }) => {
          grid.position.z = (time * 0.18) % 1
          motes.position.y = Math.sin(time * 0.25) * 0.12
          motes.rotation.y = Math.sin(time * 0.08) * 0.08
          camera.position.x = pointer.x * 0.25
        },
        dispose: () => {
          themeObs.disconnect()
        },
      }
    }, { fov: 50 })
  }, [])

  return (
    <div
      ref={host}
      className="ag absolute inset-0 [-webkit-mask:radial-gradient(75%_75%_at_50%_50%,#000_40%,transparent_100%)] [mask:radial-gradient(75%_75%_at_50%_50%,#000_40%,transparent_100%)]"
    />
  )
}
