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

      // Nagpur marker: bright core, soft radial glow, static ring, and pulsing radar beacon.
      const nagpurPos = toXyz(21.1458, 79.0882, R * 1.015)
      const nagpurVec = new THREE.Vector3(nagpurPos[0], nagpurPos[1], nagpurPos[2])
      const nagpurNormal = nagpurVec.clone().normalize()

      const glowCanvas = document.createElement('canvas')
      glowCanvas.width = 64
      glowCanvas.height = 64
      const gctx = glowCanvas.getContext('2d')
      if (gctx) {
        const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 32)
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
        grad.addColorStop(0.32, 'rgba(255, 255, 255, 0.7)')
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)')
        gctx.fillStyle = grad
        gctx.fillRect(0, 0, 64, 64)
      }
      const glowTex = new THREE.CanvasTexture(glowCanvas)
      const glowMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: initial.accent,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      })
      const nagpurGlow = new THREE.Sprite(glowMat)
      nagpurGlow.position.copy(nagpurVec)
      nagpurGlow.scale.set(0.42, 0.42, 1)
      globe.add(nagpurGlow)

      const nagpurCore = points(toXyz(21.1458, 79.0882, R * 1.022), '#ffffff', 0.11, 1)
      globe.add(nagpurCore)

      const staticRingMat = new THREE.MeshBasicMaterial({
        color: initial.accent,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
      const staticRing = new THREE.Mesh(new THREE.RingGeometry(0.065, 0.09, 40), staticRingMat)
      staticRing.position.copy(nagpurNormal.clone().multiplyScalar(R * 1.018))
      staticRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nagpurNormal)
      globe.add(staticRing)

      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: initial.accent,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      })
      const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.105, 40), pulseRingMat)
      pulseRing.position.copy(nagpurNormal.clone().multiplyScalar(R * 1.02))
      pulseRing.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nagpurNormal)
      globe.add(pulseRing)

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
        glowMat.color.set(next.accent)
        staticRingMat.color.set(next.accent)
        pulseRingMat.color.set(next.accent)
      }
      const themeObs = new MutationObserver(syncTheme)
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

      const start = (-79.0882 * Math.PI) / 180 // Nagpur faces the camera first.
      return {
        frame: ({ time, pointer }) => {
          globe.rotation.y = start + time * 0.045
          satellite.rotation.y = -time * 0.35
          world.rotation.x = 0.28 + pointer.y * 0.08
          world.rotation.y = pointer.x * 0.12

          const pulse = (time * 0.55) % 1
          const scale = 1 + pulse * 2.8
          pulseRing.scale.set(scale, scale, 1)
          pulseRingMat.opacity = (1 - pulse) * 0.85

          const glowPulse = 0.38 + Math.sin(time * 2.6) * 0.06
          nagpurGlow.scale.set(glowPulse, glowPulse, 1)
        },
        resize: (w, h) => {
          const aspect = Math.max(0.55, w / h)
          camera.position.z = Math.max(6.8, 7.6 / aspect)
        },
        dispose: () => {
          themeObs.disconnect()
          glowTex.dispose()
          glowMat.dispose()
        },
      }
    }, { fov: 40, z: 7.4 })
  }, [])

  return <div ref={host} className="og absolute inset-0" />
}
