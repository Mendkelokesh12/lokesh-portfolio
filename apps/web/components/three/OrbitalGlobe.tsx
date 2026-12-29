'use client'

import { useEffect, useRef } from 'react'
import { LAND_DOTS } from '@/lib/globeLand'
import { createStage } from '@/lib/threeStage'

export default function OrbitalGlobe() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    return createStage(el, ({ THREE, scene, camera }) => {
      const R = 2
      const globe = new THREE.Group()
      const world = new THREE.Group()
      world.add(globe)
      scene.add(world)

      const points = (positions: number[], color: string, size: number, opacity: number) => {
        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        return new THREE.Points(geo, new THREE.PointsMaterial({ color, size, opacity, transparent: true, depthWrite: false }))
      }
      const toXyz = (lat: number, lon: number, r: number) => {
        const la = (lat * Math.PI) / 180
        const lo = (lon * Math.PI) / 180
        return [r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)]
      }

      const readThemeColors = () => {
        const cs = getComputedStyle(document.documentElement)
        return {
          accent: cs.getPropertyValue('--color-accent').trim() || '#78beff',
          secondary: cs.getPropertyValue('--color-accent-secondary').trim() || '#4696ff',
          bg: cs.getPropertyValue('--color-bg').trim() || '#0b0b0b',
        }
      }
      const initial = readThemeColors()

      const land: number[] = []
      for (let i = 0; i < LAND_DOTS.length; i += 2) land.push(...toXyz(LAND_DOTS[i] / 10, LAND_DOTS[i + 1] / 10, R))
      const landPoints = points(land, initial.accent, 0.022, 0.85)
      globe.add(landPoints)

      // Faint ocean halftone, evenly spread on a Fibonacci sphere.
      const sea: number[] = []
      const N = 2200
      for (let i = 0; i < N; i++) {
        const y = 1 - (2 * (i + 0.5)) / N
        const r = Math.sqrt(1 - y * y)
        const a = i * Math.PI * (3 - Math.sqrt(5))
        sea.push(Math.cos(a) * r * R, y * R, Math.sin(a) * r * R)
      }
      globe.add(points(sea, '#c8cdd4', 0.012, 0.22))

      // Dark core hides the far side so the continents read clearly.
      const coreMat = new THREE.MeshBasicMaterial({ color: initial.bg, transparent: true, opacity: 0.88 })
      globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32), coreMat))

      // Nagpur marker.
      globe.add(points(toXyz(21.15, 79.09, R * 1.01), '#fafafa', 0.09, 1))

      const ring: number[] = []
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2
        ring.push(Math.cos(a) * R * 1.45, 0, Math.sin(a) * R * 1.45)
      }
      const ringGeo = new THREE.BufferGeometry()
      ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ring, 3))
      const orbit = new THREE.Group()
      const ringMat = new THREE.LineBasicMaterial({ color: initial.secondary, transparent: true, opacity: 0.45 })
      orbit.add(new THREE.Line(ringGeo, ringMat))
      const satellite = points([R * 1.45, 0, 0], initial.accent, 0.08, 1)
      orbit.add(satellite)
      orbit.rotation.set(0.28, 0, -0.14)
      world.add(orbit)

      const syncTheme = () => {
        const next = readThemeColors()
        landPoints.material.color.set(next.accent)
        satellite.material.color.set(next.accent)
        ringMat.color.set(next.secondary)
        coreMat.color.set(next.bg)
      }
      const themeObs = new MutationObserver(syncTheme)
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

      const start = (-79.09 * Math.PI) / 180 // Nagpur faces the camera first.
      return {
        frame: ({ time, pointer }) => {
          globe.rotation.y = start + time * 0.05
          satellite.rotation.y = -time * 0.35
          world.rotation.x = 0.22 + pointer.y * 0.08
          world.rotation.y = pointer.x * 0.12
        },
        resize: (w, h) => {
          camera.position.z = w / h < 0.9 ? 10.5 : 7.4
        },
        dispose: () => {
          themeObs.disconnect()
        },
      }
    }, { fov: 40, z: 7.4 })
  }, [])

  return <div ref={host} className="og absolute inset-0" />
}
