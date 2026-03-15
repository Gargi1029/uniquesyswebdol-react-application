"use client"

import { useState } from "react"
import * as THREE from "three"
// @ts-expect-error - GLTFExporter types not available
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter"

// =============================================================================
// WAVEGUIDE SIZES - From UBS Catalog (dimensions in inches)
// Reference: UBS Catalog Revision 3.5
// =============================================================================
const WG_SIZES: Record<string, { width: number; height: number; name: string; freqRange: string }> = {
  // Standard EIA Waveguide Sizes
  wr2300: { width: 23.0, height: 11.5, name: "WR2300/WG0", freqRange: "0.32-0.49 GHz" },
  wr2100: { width: 21.0, height: 10.5, name: "WR2100/WG0A", freqRange: "0.35-0.53 GHz" },
  wr1800: { width: 18.0, height: 9.0, name: "WR1800/WG1", freqRange: "0.41-0.62 GHz" },
  wr1500: { width: 15.0, height: 7.5, name: "WR1500/WG2", freqRange: "0.49-0.75 GHz" },
  wr1150: { width: 11.5, height: 5.75, name: "WR1150/WG3", freqRange: "0.64-0.98 GHz" },
  wr975: { width: 9.75, height: 4.875, name: "WR975/WG4", freqRange: "0.75-1.15 GHz" },
  wr770: { width: 7.7, height: 3.85, name: "WR770/WG5", freqRange: "0.96-1.46 GHz" },
  wr650: { width: 6.5, height: 3.25, name: "WR650/WG6", freqRange: "1.12-1.70 GHz" },
  wr510: { width: 5.1, height: 2.55, name: "WR510/WG7", freqRange: "1.45-2.20 GHz" },
  wr430: { width: 4.3, height: 2.15, name: "WR430/WG8", freqRange: "1.72-2.61 GHz" },
  wr340: { width: 3.4, height: 1.7, name: "WR340/WG9A", freqRange: "2.20-3.30 GHz" },
  wr284: { width: 2.84, height: 1.34, name: "WR284/WG10", freqRange: "2.60-3.95 GHz" },
  wr229: { width: 2.29, height: 1.145, name: "WR229/WG11A", freqRange: "3.30-4.90 GHz" },
  wr187: { width: 1.872, height: 0.872, name: "WR187/WG12", freqRange: "3.95-5.85 GHz" },
  wr159: { width: 1.59, height: 0.795, name: "WR159/WG13", freqRange: "4.90-7.05 GHz" },
  wr137: { width: 1.372, height: 0.622, name: "WR137/WG14", freqRange: "5.85-8.20 GHz" },
  wr112: { width: 1.122, height: 0.497, name: "WR112/WG15", freqRange: "7.05-10.0 GHz" },
  wr90: { width: 0.9, height: 0.4, name: "WR90/WG16", freqRange: "8.20-12.4 GHz" },
  wr75: { width: 0.75, height: 0.375, name: "WR75/WG17", freqRange: "10.0-15.0 GHz" },
  wr62: { width: 0.622, height: 0.311, name: "WR62/WG18", freqRange: "12.4-18.0 GHz" },
  wr51: { width: 0.51, height: 0.255, name: "WR51/WG19", freqRange: "15.0-22.0 GHz" },
  wr42: { width: 0.42, height: 0.17, name: "WR42/WG20", freqRange: "18.0-26.5 GHz" },
  wr34: { width: 0.34, height: 0.17, name: "WR34/WG21", freqRange: "22.0-33.0 GHz" },
  wr28: { width: 0.28, height: 0.14, name: "WR28/WG22", freqRange: "26.5-40.0 GHz" },
}

// =============================================================================
// MATERIAL DEFINITIONS - Matching UBS Product Finishes
// =============================================================================
const createMaterial = (type: string) => {
  const materials: Record<string, THREE.MeshStandardMaterialParameters> = {
    // Metal finishes
    aluminum: { color: 0xc0c0c0, metalness: 0.85, roughness: 0.2 },
    brass: { color: 0xcd7f32, metalness: 0.85, roughness: 0.2 },
    copper: { color: 0xb87333, metalness: 0.9, roughness: 0.1 },
    stainless: { color: 0xd4d4d4, metalness: 0.95, roughness: 0.1 },
    // Plating finishes
    nickel: { color: 0xe8e8e8, metalness: 0.9, roughness: 0.15 },
    silver: { color: 0xf5f5f5, metalness: 0.95, roughness: 0.1 },
    gold: { color: 0xffd700, metalness: 0.95, roughness: 0.1 },
    cadmium: { color: 0xd4af37, metalness: 0.8, roughness: 0.25 },
    // Other materials
    black: { color: 0x0a0a0a, metalness: 0, roughness: 1 },
    absorber: { color: 0x1a1a1a, metalness: 0, roughness: 0.95 },
    silicaCarbide: { color: 0x2a2a2a, metalness: 0.3, roughness: 0.8 },
    glass: { color: 0x88ccff, metalness: 0.1, roughness: 0.1, transparent: true, opacity: 0.6 },
    flexible: { color: 0x606060, metalness: 0.6, roughness: 0.4 },
    rubber: { color: 0x303030, metalness: 0, roughness: 0.9 },
  }
  return new THREE.MeshStandardMaterial(materials[type] || materials.aluminum)
}

// =============================================================================
// GEOMETRY GENERATORS
// =============================================================================

// Rectangular Spacer/Shim
function createSpacerShim(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const blackMat = createMaterial("black")

  const bodyWidth = dims.width * 1.8 * scale
  const bodyHeight = dims.height * 1.8 * scale
  const thickness = 0.08

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth, thickness, bodyHeight), mat)
  group.add(body)

  // Aperture
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(dims.width * scale, thickness * 1.5, dims.height * scale),
    blackMat
  )
  group.add(aperture)

  // Mounting holes
  const holeRadius = 0.04
  const positions = [
    [-bodyWidth * 0.4, bodyHeight * 0.4],
    [bodyWidth * 0.4, bodyHeight * 0.4],
    [-bodyWidth * 0.4, -bodyHeight * 0.4],
    [bodyWidth * 0.4, -bodyHeight * 0.4],
  ]

  positions.forEach(([x, z]) => {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(holeRadius, holeRadius, thickness * 1.5, 16), blackMat)
    hole.position.set(x, 0, z)
    hole.rotation.x = Math.PI / 2
    group.add(hole)
  })

  return group
}

// Circular Flange (UG/CPR/CMR style)
function createCircularFlange(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const blackMat = createMaterial("black")

  const flangeRadius = dims.width * 1.2 * scale
  const thickness = 0.08

  // Main circular body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(flangeRadius, flangeRadius, thickness, 64), mat)
  body.rotation.x = Math.PI / 2
  group.add(body)

  // Inner ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(dims.width * 0.5 * scale, 0.06, 16, 48), mat)
  ring.position.y = thickness / 2
  ring.rotation.x = Math.PI / 2
  group.add(ring)

  // Aperture
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(dims.width * scale, thickness * 1.5, dims.height * scale),
    blackMat
  )
  group.add(aperture)

  // 8 mounting holes
  for (let i = 0; i < 8; i++) {
    const angle = (i * 45 * Math.PI) / 180
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, thickness * 1.5, 16), blackMat)
    hole.position.set(Math.cos(angle) * flangeRadius * 0.8, 0, Math.sin(angle) * flangeRadius * 0.8)
    hole.rotation.x = Math.PI / 2
    group.add(hole)
  }

  return group
}

// Square Flange
function createSquareFlange(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const blackMat = createMaterial("black")

  const flangeSize = dims.width * 1.6 * scale
  const thickness = 0.08

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, thickness, flangeSize), mat)
  group.add(body)

  // Aperture
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(dims.width * scale, thickness * 1.5, dims.height * scale),
    blackMat
  )
  group.add(aperture)

  // Corner holes
  const offset = flangeSize * 0.38
  const positions = [
    [-offset, offset],
    [offset, offset],
    [-offset, -offset],
    [offset, -offset],
  ]
  positions.forEach(([x, z]) => {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, thickness * 1.5, 16), blackMat)
    hole.position.set(x, 0, z)
    hole.rotation.x = Math.PI / 2
    group.add(hole)
  })

  return group
}

// Straight Waveguide
function createStraightWaveguide(wgSize: string, length = 1.5): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const blackMat = createMaterial("black")

  const wallThickness = 0.05
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale

  // Create 4 walls
  const topWall = new THREE.Mesh(new THREE.BoxGeometry(wgWidth + wallThickness * 2, wallThickness, length), mat)
  topWall.position.y = (wgHeight + wallThickness) / 2
  group.add(topWall)

  const bottomWall = new THREE.Mesh(new THREE.BoxGeometry(wgWidth + wallThickness * 2, wallThickness, length), mat)
  bottomWall.position.y = -(wgHeight + wallThickness) / 2
  group.add(bottomWall)

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, wgHeight, length), mat)
  leftWall.position.x = -(wgWidth + wallThickness) / 2
  group.add(leftWall)

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, wgHeight, length), mat)
  rightWall.position.x = (wgWidth + wallThickness) / 2
  group.add(rightWall)

  // End flanges
  const flangeWidth = wgWidth * 1.6
  const flangeHeight = wgHeight * 1.6
  const flangeThickness = 0.06

  ;[-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeWidth, flangeHeight, flangeThickness), mat)
    flange.position.z = dir * (length / 2 + flangeThickness / 2)
    group.add(flange)

    // Mounting holes
    const positions = [
      [-0.35 * flangeWidth, 0.25 * flangeHeight],
      [0.35 * flangeWidth, 0.25 * flangeHeight],
      [-0.35 * flangeWidth, -0.25 * flangeHeight],
      [0.35 * flangeWidth, -0.25 * flangeHeight],
    ]
    positions.forEach(([x, y]) => {
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, flangeThickness * 1.5, 16), blackMat)
      hole.position.set(x, y, dir * (length / 2 + flangeThickness / 2))
      group.add(hole)
    })
  })

  return group
}

// Bent Waveguide (E-bend)
function createBentWaveguide(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const wgWidth = dims.width * scale
  const bendRadius = wgWidth * 2

  // Create bend using TorusGeometry
  const bend = new THREE.Mesh(new THREE.TorusGeometry(bendRadius, wgWidth / 2, 16, 32, Math.PI / 2), mat)
  bend.rotation.x = Math.PI / 2
  group.add(bend)

  // Flanges
  const flangeSize = wgWidth * 1.5
  const flangeThickness = 0.06

  const inputFlange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  inputFlange.position.set(bendRadius, 0, -flangeThickness / 2)
  group.add(inputFlange)

  const outputFlange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  outputFlange.position.set(0, bendRadius, 0)
  outputFlange.rotation.x = -Math.PI / 2
  group.add(outputFlange)

  return group
}

// Twist Section
function createTwist(wgSize: string, angle = 90): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const length = 1.2

  // Create twisted section
  const segments = 20
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1)
    const rotation = (t * angle * Math.PI) / 180
    const z = (t - 0.5) * length

    const slice = new THREE.Mesh(new THREE.BoxGeometry(wgWidth + 0.08, wgHeight + 0.08, (length / segments) * 1.1), mat)
    slice.position.z = z
    slice.rotation.z = rotation
    group.add(slice)
  }

  // End flanges
  const flangeSize = Math.max(wgWidth, wgHeight) * 1.6
  const flangeThickness = 0.06

  const inputFlange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  inputFlange.position.z = -length / 2 - flangeThickness / 2
  group.add(inputFlange)

  const outputFlange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  outputFlange.position.z = length / 2 + flangeThickness / 2
  outputFlange.rotation.z = (angle * Math.PI) / 180
  group.add(outputFlange)

  return group
}

// Waveguide to Coax Adapter
function createAdapter(wgSize: string, type: "end-launch" | "right-angle" = "end-launch"): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const blackMat = createMaterial("black")
  const goldMat = createMaterial("gold")

  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const wallThickness = 0.05
  const wgLength = 0.6

  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, wgLength),
    mat
  )
  group.add(body)

  // Aperture
  const aperture = new THREE.Mesh(new THREE.BoxGeometry(wgWidth, wgHeight, wgLength * 1.1), blackMat)
  group.add(aperture)

  // Input flange
  const flangeSize = wgWidth * 1.6
  const flangeThickness = 0.06
  const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  flange.position.z = -wgLength / 2 - flangeThickness / 2
  group.add(flange)

  // Coax connector
  if (type === "end-launch") {
    const connector = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 32), goldMat)
    connector.position.z = wgLength / 2 + 0.15
    group.add(connector)

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 16), goldMat)
    pin.position.z = wgLength / 2 + 0.2
    group.add(pin)
  } else {
    const connector = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.25, 32), goldMat)
    connector.position.y = (wgHeight + wallThickness * 2) / 2 + 0.125
    connector.rotation.x = Math.PI / 2
    group.add(connector)
  }

  return group
}

// Directional Coupler
function createDirectionalCoupler(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const wallThickness = 0.05
  const length = 1.8

  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, length),
    mat
  )
  group.add(body)

  // Coupling arm
  const couplingLength = 0.5
  const couplingArm = new THREE.Mesh(
    new THREE.BoxGeometry(couplingLength, wgHeight + wallThickness * 2, wgWidth + wallThickness * 2),
    mat
  )
  couplingArm.position.x = (wgWidth + wallThickness * 2) / 2 + couplingLength / 2
  couplingArm.position.z = length * 0.2
  group.add(couplingArm)

  // End flanges
  const flangeSize = wgWidth * 1.5
  const flangeThickness = 0.06
  ;[-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
    flange.position.z = dir * (length / 2 + flangeThickness / 2)
    group.add(flange)
  })

  // Coupled port flange
  const coupledFlange = new THREE.Mesh(new THREE.BoxGeometry(flangeThickness, flangeSize, flangeSize), mat)
  coupledFlange.position.x = (wgWidth + wallThickness * 2) / 2 + couplingLength + flangeThickness / 2
  coupledFlange.position.z = length * 0.2
  group.add(coupledFlange)

  return group
}

// Termination/Load
function createTermination(wgSize: string, power: "low" | "medium" | "high" = "low"): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const absorbMat = createMaterial("absorber")
  const wgWidth = dims.width * scale

  let length: number, bodyWidth: number
  switch (power) {
    case "high":
      length = 1.5
      bodyWidth = wgWidth * 2
      break
    case "medium":
      length = 1.0
      bodyWidth = wgWidth * 1.5
      break
    default:
      length = 0.6
      bodyWidth = wgWidth * 1.3
  }

  // Tapered body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(bodyWidth * 0.3, bodyWidth * 0.5, length, 32), mat)
  body.rotation.x = Math.PI / 2
  body.position.z = length / 2
  group.add(body)

  // Input flange
  const flangeSize = wgWidth * 1.5
  const flangeThickness = 0.06
  const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  flange.position.z = -flangeThickness / 2
  group.add(flange)

  // Absorber
  const absorber = new THREE.Mesh(new THREE.ConeGeometry(wgWidth * 0.4, length * 0.8, 4), absorbMat)
  absorber.rotation.x = -Math.PI / 2
  absorber.position.z = length * 0.5
  group.add(absorber)

  // Cooling fins for high power
  if (power === "high") {
    for (let i = 0; i < 8; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth * 0.8, 0.02, length * 0.8), mat)
      fin.position.z = length * 0.5
      fin.position.y = (i - 4 + 0.5) * 0.08
      group.add(fin)
    }
  }

  return group
}

// Liquid Cooled Termination (Series 171)
function createLiquidCooledTermination(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const absorbMat = createMaterial("absorber")
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.3 })
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const length = 2.2

  // Main cylindrical body with internal water jacket
  const body = new THREE.Mesh(new THREE.CylinderGeometry(wgWidth * 0.7, wgWidth * 0.8, length, 32), mat)
  body.rotation.x = Math.PI / 2
  body.position.z = length / 2
  group.add(body)

  // Water cooling jacket (outer ring)
  const jacket = new THREE.Mesh(
    new THREE.TorusGeometry(wgWidth * 0.9, wgWidth * 0.15, 16, 32),
    copperMat
  )
  jacket.position.z = length * 0.4
  group.add(jacket)

  // Water inlet port
  const inletPort = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 16), copperMat)
  inletPort.position.set(wgWidth * 0.7, wgWidth * 0.5, length * 0.4)
  inletPort.rotation.z = Math.PI / 4
  group.add(inletPort)

  // Water outlet port
  const outletPort = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 16), copperMat)
  outletPort.position.set(-wgWidth * 0.7, wgWidth * 0.5, length * 0.4)
  outletPort.rotation.z = -Math.PI / 4
  group.add(outletPort)

  // Input flange (rectangular waveguide)
  const flangeSize = wgWidth * 1.6
  const flangeThickness = 0.08
  const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  flange.position.z = -flangeThickness / 2
  group.add(flange)

  // Waveguide opening
  const wgOpening = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth, wgHeight, flangeThickness + 0.01),
    new THREE.MeshStandardMaterial({ color: 0x111111 })
  )
  wgOpening.position.z = -flangeThickness / 2
  group.add(wgOpening)

  // Internal absorber wedge
  const absorber = new THREE.Mesh(new THREE.ConeGeometry(wgWidth * 0.5, length * 0.9, 4), absorbMat)
  absorber.rotation.x = -Math.PI / 2
  absorber.position.z = length * 0.55
  group.add(absorber)

  // Mounting bracket
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(flangeSize * 1.2, 0.1, 0.4), mat)
  bracket.position.y = -wgWidth * 0.9
  bracket.position.z = 0.2
  group.add(bracket)

  return group
}

// Pressure Window
function createPressureWindow(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const glassMat = createMaterial("glass")
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const length = 0.4
  const wallThickness = 0.05

  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 4, wgHeight + wallThickness * 4, length),
    mat
  )
  group.add(body)

  // Window
  const window = new THREE.Mesh(new THREE.BoxGeometry(wgWidth * 1.1, wgHeight * 1.1, 0.02), glassMat)
  group.add(window)

  // Flanges
  const flangeSize = wgWidth * 1.6
  const flangeThickness = 0.06
  ;[-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
    flange.position.z = dir * (length / 2 + flangeThickness / 2)
    group.add(flange)
  })

  return group
}

// Magic Tee
function createMagicTee(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const wallThickness = 0.05
  const armLength = 0.5

  // Central junction
  const center = new THREE.Mesh(new THREE.BoxGeometry(wgWidth * 2, wgHeight * 2, wgWidth * 2), mat)
  group.add(center)

  // Through arms
  const armGeom = new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, armLength)
  ;[-1, 1].forEach((dir) => {
    const arm = new THREE.Mesh(armGeom, mat)
    arm.position.z = dir * (wgWidth + armLength / 2)
    group.add(arm)
  })

  // E-arm (top)
  const eArm = new THREE.Mesh(new THREE.BoxGeometry(wgWidth + wallThickness * 2, armLength, wgHeight + wallThickness * 2), mat)
  eArm.position.y = wgHeight + armLength / 2
  group.add(eArm)

  // H-arm (side)
  const hArm = new THREE.Mesh(new THREE.BoxGeometry(armLength, wgHeight + wallThickness * 2, wgWidth + wallThickness * 2), mat)
  hArm.position.x = wgWidth + armLength / 2
  group.add(hArm)

  return group
}

// Power Divider
function createPowerDivider(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const wallThickness = 0.05
  const length = 1.2

  // Main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(wgWidth * 2.5, wgHeight + wallThickness * 2, length), mat)
  group.add(body)

  // Output arms
  const armLength = 0.6
  const angle = (15 * Math.PI) / 180
  ;[-1, 1].forEach((dir) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, armLength), mat)
    arm.position.x = dir * wgWidth * 0.8
    arm.position.z = length / 2 + (armLength / 2) * Math.cos(angle)
    arm.rotation.y = dir * angle
    group.add(arm)
  })

  // Input flange
  const flangeSize = wgWidth * 1.5
  const flangeThickness = 0.06
  const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
  flange.position.z = -length / 2 - flangeThickness / 2
  group.add(flange)

  return group
}

// Flexible Waveguide
function createFlexibleWaveguide(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("flexible")
  const flangeMat = createMaterial("aluminum")
  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const length = 1.5

  // Corrugated sections
  const segments = 15
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1)
    const radius = wgWidth * 0.55 + Math.sin(i * Math.PI) * 0.02
    const segment = new THREE.Mesh(new THREE.TorusGeometry(radius, wgHeight * 0.3, 8, 16), mat)
    segment.position.z = (t - 0.5) * length
    segment.rotation.y = Math.PI / 2
    group.add(segment)
  }

  // End flanges
  const flangeSize = wgWidth * 1.5
  const flangeThickness = 0.06
  ;[-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), flangeMat)
    flange.position.z = dir * (length / 2 + flangeThickness / 2)
    group.add(flange)
  })

  return group
}

// Arc Detector
function createArcDetector(wgSize: string): THREE.Group {
  const group = new THREE.Group()
  const dims = WG_SIZES[wgSize] || WG_SIZES.wr90
  const scale = 1 / dims.width

  const mat = createMaterial("aluminum")
  const blackMat = createMaterial("black")
  const goldMat = createMaterial("gold")

  const wgWidth = dims.width * scale
  const wgHeight = dims.height * scale
  const wallThickness = 0.05
  const length = 0.5

  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, length),
    mat
  )
  group.add(body)

  // Sensor housing
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 32), blackMat)
  housing.position.y = (wgHeight + wallThickness * 2) / 2 + 0.15
  group.add(housing)

  // Connector
  const connector = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.15, 16), goldMat)
  connector.position.y = (wgHeight + wallThickness * 2) / 2 + 0.35
  group.add(connector)

  // Flanges
  const flangeSize = wgWidth * 1.5
  const flangeThickness = 0.06
  ;[-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness), mat)
    flange.position.z = dir * (length / 2 + flangeThickness / 2)
    group.add(flange)
  })

  return group
}

// Hardware Kit
function createHardwareKit(): THREE.Group {
  const group = new THREE.Group()
  const mat = createMaterial("stainless")

  // Bolts
  for (let i = 0; i < 4; i++) {
    const boltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 6), mat)
    const boltShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 16), mat)
    boltHead.position.set((i % 2 - 0.5) * 0.5, 0.025, Math.floor(i / 2) * 0.4 - 0.2)
    boltShaft.position.set((i % 2 - 0.5) * 0.5, -0.1, Math.floor(i / 2) * 0.4 - 0.2)
    group.add(boltHead)
    group.add(boltShaft)
  }

  // Nuts
  for (let i = 0; i < 4; i++) {
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 6), mat)
    nut.position.set((i % 2 - 0.5) * 0.5 + 0.8, 0, Math.floor(i / 2) * 0.4 - 0.2)
    group.add(nut)
  }

  // Washers
  for (let i = 0; i < 4; i++) {
    const washer = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 16), mat)
    washer.position.set((i % 2 - 0.5) * 0.5 - 0.8, 0, Math.floor(i / 2) * 0.4 - 0.2)
    washer.rotation.x = Math.PI / 2
    group.add(washer)
  }

  return group
}

// =============================================================================
// PRODUCT CONFIGURATION
// =============================================================================

type GeometryGenerator = (wgSize: string) => THREE.Group

interface ProductConfig {
  geometries: string[]
  generator: GeometryGenerator | ((wgSize: string, geom: string) => THREE.Group)
}

const PRODUCTS: Record<string, ProductConfig> = {
  "waveguide-spacers-shims": {
    geometries: ["cover", "cpr-flat", "square-flat", "circular-flat", "cmr"],
    generator: createSpacerShim,
  },
  flanges: {
    geometries: ["ug-flange", "cpr-flange", "cmr-flange"],
    generator: (wgSize: string, geom: string) =>
      geom.includes("cpr") ? createSquareFlange(wgSize) : createCircularFlange(wgSize),
  },
  "rectangular-waveguide": {
    geometries: ["straight", "bent"],
    generator: (wgSize: string, geom: string) =>
      geom === "straight" ? createStraightWaveguide(wgSize) : createBentWaveguide(wgSize),
  },
  "twist-with-flanges": {
    geometries: ["default"],
    generator: (wgSize: string) => createTwist(wgSize, 90),
  },
  "step-twist": {
    geometries: ["default"],
    generator: (wgSize: string) => createTwist(wgSize, 45),
  },
  "transitions-flanged": {
    geometries: ["default"],
    generator: (wgSize: string) => createStraightWaveguide(wgSize, 1.0),
  },
  "adapter-waveguide-coax": {
    geometries: ["end-launch", "right-angle"],
    generator: (wgSize: string, geom: string) => createAdapter(wgSize, geom as "end-launch" | "right-angle"),
  },
  "broadwall-directional-coupler": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "cross-guide-coupler": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "dual-broadwall-directional-coupler": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "dual-cross-guide-coupler": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "loop-coupler": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "termination-low-power": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "low"),
  },
  "termination-medium-power": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "medium"),
  },
  "termination-high-power": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "high"),
  },
  "termination-low-power-precision": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "low"),
  },
  "termination-low-power-short": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "low"),
  },
  "termination-medium-power-short": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "medium"),
  },
  "termination-ram": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "high"),
  },
  "termination-liquid-cooled": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "high"),
  },
  "pressure-window": {
    geometries: ["default"],
    generator: createPressureWindow,
  },
  "pressure-inserter": {
    geometries: ["default"],
    generator: createPressureWindow,
  },
  "magic-tee": {
    geometries: ["default"],
    generator: createMagicTee,
  },
  "power-divider": {
    geometries: ["default"],
    generator: createPowerDivider,
  },
  "quadrature-hybrid-3db": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "non-isolated-combiner": {
    geometries: ["default"],
    generator: createPowerDivider,
  },
  "power-samplers": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "hardware-kits": {
    geometries: ["default"],
    generator: createHardwareKit,
  },
  "brackets-hangers-hardware": {
    geometries: ["default"],
    generator: createHardwareKit,
  },
  "twistable-flexible": {
    geometries: ["default"],
    generator: createFlexibleWaveguide,
  },
  "shorting-plates": {
    geometries: ["default"],
    generator: createSpacerShim,
  },
  "arc-detector": {
    geometries: ["default"],
    generator: createArcDetector,
  },
  "arc-detectors": {
    geometries: ["default"],
    generator: createArcDetector,
  },
  "hybrid-waveguide-l-band": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "silica-carbide": {
    geometries: ["default"],
    generator: (wgSize: string) => createTermination(wgSize, "high"),
  },
  "liquid-cooled": {
    geometries: ["default"],
    generator: (wgSize: string) => createLiquidCooledTermination(wgSize),
  },
  "broadwall-directional-coupler-alt": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
  "dual-broadwall-direction-coupler": {
    geometries: ["default"],
    generator: createDirectionalCoupler,
  },
}

// Waveguide sizes to generate - covering common frequency ranges
const WG_SIZES_TO_GENERATE = [
  "wr2300", "wr1800", "wr1500", "wr1150", "wr975", "wr770",
  "wr650", "wr510", "wr430", "wr340", "wr284", "wr229",
  "wr187", "wr159", "wr137", "wr112", "wr90", "wr75",
  "wr62", "wr51", "wr42", "wr34", "wr28"
]

// =============================================================================
// EXPORT COMPONENT
// =============================================================================

export function ModelGenerator() {
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState({ current: 0, total: 0, currentFile: "" })
  const [logs, setLogs] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<'generate' | 'create'>('create')
  
  // Form state for creating new model configuration
  const [newModelConfig, setNewModelConfig] = useState({
    name: '',
    slug: '',
    seriesNo: '',
    sku: '',
    description: '',
    productType: 'rectangular-waveguide',
    wgSize: 'wr90',
    material: 'aluminum',
    geometry: 'default',
    // Expanded configuration
    length: '1.0',
    width: '',
    height: '',
    thickness: '0.05',
    flangeType: 'square',
    mountingHoles: '4',
    finish: 'nickel',
    powerRating: 'low',
    frequencyRange: '',
    impedance: '50',
    vswr: '1.5',
    insertionLoss: '',
    couplingFactor: '',
    portConfiguration: '2-port',
    temperatureRange: '-55 to 125',
    notes: '',
    saveToLibrary: true,
    linkToProduct: false,
  })
  
  // Library state
  const [library, setLibrary] = useState<Array<{
    id: string
    name: string
    slug: string
    seriesNo: string
    productType: string
    wgSize: string
    material: string
    geometry: string
    createdAt: string
  }>>([])

  // Load library from localStorage on mount
  useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ubs-model-library')
      if (saved) {
        try {
          setLibrary(JSON.parse(saved))
        } catch (e) {
          console.error('Failed to load library:', e)
        }
      }
    }
  })

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev.slice(-100), msg])
  }

  const exportToGLB = async (group: THREE.Group, filename: string): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const exporter = new GLTFExporter()
      exporter.parse(
        group,
        (gltf: ArrayBuffer) => {
          const blob = new Blob([gltf], { type: "model/gltf-binary" })
          resolve(blob)
        },
        (error: Error) => reject(error),
        { binary: true }
      )
    })
  }

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const generateAll = async () => {
    setGenerating(true)
    setLogs([])

    const products = Object.entries(PRODUCTS)
    let totalModels = 0
    products.forEach(([, config]) => {
      totalModels += config.geometries.length * WG_SIZES_TO_GENERATE.length
    })

    setProgress({ current: 0, total: totalModels, currentFile: "" })
    let currentIndex = 0

    for (const [productSlug, config] of products) {
      addLog(`📦 Processing: ${productSlug}`)

      for (const geometry of config.geometries) {
        for (const wgSize of WG_SIZES_TO_GENERATE) {
          const filename = `${productSlug}_${geometry}_${wgSize}.glb`
          setProgress({ current: currentIndex + 1, total: totalModels, currentFile: filename })

          try {
            const group =
              config.geometries.length > 1 && typeof config.generator === "function"
                ? (config.generator as (wgSize: string, geom: string) => THREE.Group)(wgSize, geometry)
                : (config.generator as GeometryGenerator)(wgSize)

            const blob = await exportToGLB(group, filename)
            downloadBlob(blob, filename)

            addLog(`  ✅ ${filename} (${(blob.size / 1024).toFixed(1)} KB)`)
          } catch (error) {
            addLog(`  ❌ ${filename}: ${(error as Error).message}`)
          }

          currentIndex++
          await new Promise((r) => setTimeout(r, 100)) // Small delay between downloads
        }
      }
    }

    addLog(`\n✨ Generation complete! ${currentIndex} models generated.`)
    setGenerating(false)
  }

  const generateSingle = async (productSlug: string, geometry: string, wgSize: string) => {
    const config = PRODUCTS[productSlug]
    if (!config) {
      addLog(`❌ Unknown product: ${productSlug}`)
      return
    }

    try {
      const group =
        config.geometries.length > 1 && typeof config.generator === "function"
          ? (config.generator as (wgSize: string, geom: string) => THREE.Group)(wgSize, geometry)
          : (config.generator as GeometryGenerator)(wgSize)

      const filename = `${productSlug}_${geometry}_${wgSize}.glb`
      const blob = await exportToGLB(group, filename)
      downloadBlob(blob, filename)

      addLog(`✅ Downloaded: ${filename} (${(blob.size / 1024).toFixed(1)} KB)`)
    } catch (error) {
      addLog(`❌ Error: ${(error as Error).message}`)
    }
  }

  const handleCreateModel = async () => {
    if (!newModelConfig.name || !newModelConfig.slug) {
      addLog('❌ Please fill in Name and Slug fields')
      return
    }

    const config = PRODUCTS[newModelConfig.productType]
    if (!config) {
      addLog(`❌ Unknown product type: ${newModelConfig.productType}`)
      return
    }

    setGenerating(true)
    addLog(`🔧 Creating model: ${newModelConfig.name}`)

    try {
      const group = (config.generator as GeometryGenerator)(newModelConfig.wgSize)
      const filename = `${newModelConfig.slug}_${newModelConfig.geometry}_${newModelConfig.wgSize}.glb`
      const blob = await exportToGLB(group, filename)
      downloadBlob(blob, filename)

      addLog(`✅ Generated: ${filename} (${(blob.size / 1024).toFixed(1)} KB)`)

      // Save to library if checked
      if (newModelConfig.saveToLibrary) {
        const newEntry = {
          id: crypto.randomUUID(),
          name: newModelConfig.name,
          slug: newModelConfig.slug,
          seriesNo: newModelConfig.seriesNo,
          sku: newModelConfig.sku,
          productType: newModelConfig.productType,
          wgSize: newModelConfig.wgSize,
          material: newModelConfig.material,
          geometry: newModelConfig.geometry,
          length: newModelConfig.length,
          finish: newModelConfig.finish,
          powerRating: newModelConfig.powerRating,
          frequencyRange: newModelConfig.frequencyRange || WG_SIZES[newModelConfig.wgSize]?.freqRange || '',
          impedance: newModelConfig.impedance,
          vswr: newModelConfig.vswr,
          insertionLoss: newModelConfig.insertionLoss,
          couplingFactor: newModelConfig.couplingFactor,
          portConfiguration: newModelConfig.portConfiguration,
          temperatureRange: newModelConfig.temperatureRange,
          notes: newModelConfig.notes,
          createdAt: new Date().toISOString(),
        }
        
        const updatedLibrary = [...library, newEntry]
        setLibrary(updatedLibrary)
        localStorage.setItem('ubs-model-library', JSON.stringify(updatedLibrary))
        addLog(`📚 Added to library: ${newModelConfig.name}`)
      }

      // Link to product if checked and SKU provided
      if (newModelConfig.linkToProduct && newModelConfig.sku) {
        try {
          const modelPath = `/models/${filename}`
          const response = await fetch('/api/products/link-model', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sku: newModelConfig.sku,
              modelPath: modelPath,
              modelConfig: {
                name: newModelConfig.name,
                wgSize: newModelConfig.wgSize,
                material: newModelConfig.material,
                powerRating: newModelConfig.powerRating,
                frequencyRange: newModelConfig.frequencyRange || WG_SIZES[newModelConfig.wgSize]?.freqRange,
              }
            })
          })
          
          if (response.ok) {
            addLog(`🔗 Linked to product SKU: ${newModelConfig.sku}`)
          } else {
            addLog(`⚠️ Could not link to product: ${await response.text()}`)
          }
        } catch (error) {
          addLog(`⚠️ Error linking to product: ${(error as Error).message}`)
        }
      }

      // Reset form
      setNewModelConfig({
        name: '',
        slug: '',
        seriesNo: '',
        sku: '',
        description: '',
        productType: 'rectangular-waveguide',
        wgSize: 'wr90',
        material: 'aluminum',
        geometry: 'default',
        length: '1.0',
        width: '',
        height: '',
        thickness: '0.05',
        flangeType: 'square',
        mountingHoles: '4',
        finish: 'nickel',
        powerRating: 'low',
        frequencyRange: '',
        impedance: '50',
        vswr: '1.5',
        insertionLoss: '',
        couplingFactor: '',
        portConfiguration: '2-port',
        temperatureRange: '-55 to 125',
        notes: '',
        saveToLibrary: true,
        linkToProduct: false,
      })
    } catch (error) {
      addLog(`❌ Error creating model: ${(error as Error).message}`)
    }

    setGenerating(false)
  }

  const handleRemoveFromLibrary = (id: string) => {
    const updatedLibrary = library.filter(item => item.id !== id)
    setLibrary(updatedLibrary)
    localStorage.setItem('ubs-model-library', JSON.stringify(updatedLibrary))
    addLog(`🗑️ Removed from library`)
  }

  const handleRegenerateFromLibrary = async (item: typeof library[0]) => {
    const config = PRODUCTS[item.productType]
    if (!config) {
      addLog(`❌ Unknown product type: ${item.productType}`)
      return
    }

    setGenerating(true)
    try {
      const group = (config.generator as GeometryGenerator)(item.wgSize)
      const filename = `${item.slug}_${item.geometry}_${item.wgSize}.glb`
      const blob = await exportToGLB(group, filename)
      downloadBlob(blob, filename)
      addLog(`✅ Regenerated: ${filename}`)
    } catch (error) {
      addLog(`❌ Error: ${(error as Error).message}`)
    }
    setGenerating(false)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-medium mb-2" style={{ color: 'var(--admin-gray-900)' }}>3D Model Generator</h1>
        <p className="text-sm" style={{ color: 'var(--admin-gray-600)' }}>
          Create and manage GLB 3D models for UBS RF/Microwave products
        </p>
      </div>

      {/* Tabs */}
      <div className="flex mb-6" style={{ borderBottom: '1px solid var(--admin-gray-200)' }}>
        <button
          onClick={() => setActiveTab('create')}
          className="px-6 py-3 text-sm font-medium rounded-t-lg transition-all duration-200"
          style={{
            background: activeTab === 'create' ? 'var(--admin-primary)' : 'transparent',
            color: activeTab === 'create' ? 'white' : 'var(--admin-gray-600)',
            borderBottom: activeTab === 'create' ? '2px solid var(--admin-primary)' : '2px solid transparent',
            boxShadow: activeTab === 'create' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
          }}
        >
          Create New Model
        </button>
        <button
          onClick={() => setActiveTab('generate')}
          className="px-6 py-3 text-sm font-medium rounded-t-lg transition-all duration-200"
          style={{
            background: activeTab === 'generate' ? 'var(--admin-primary)' : 'transparent',
            color: activeTab === 'generate' ? 'white' : 'var(--admin-gray-600)',
            borderBottom: activeTab === 'generate' ? '2px solid var(--admin-primary)' : '2px solid transparent',
            boxShadow: activeTab === 'generate' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none'
          }}
        >
          Bulk Generate
        </button>
      </div>

      {activeTab === 'create' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Configuration Form */}
          <div className="lg:col-span-2 rounded-xl p-6" style={{
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-gray-200)',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
          }}>
            <h2 className="text-lg font-medium mb-4" style={{ color: 'var(--admin-gray-900)' }}>Model Configuration</h2>
            
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Product Name *</label>
                    <input
                      type="text"
                      value={newModelConfig.name}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Broadwall Coupler"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Slug *</label>
                    <input
                      type="text"
                      value={newModelConfig.slug}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                      placeholder="e.g., broadwall-coupler"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Series Number</label>
                    <input
                      type="text"
                      value={newModelConfig.seriesNo}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, seriesNo: e.target.value }))}
                      placeholder="e.g., S141"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>SKU / Part Number</label>
                    <input
                      type="text"
                      value={newModelConfig.sku}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, sku: e.target.value }))}
                      placeholder="e.g., 108-WR90-AL"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                </div>
              </div>

              {/* Product Type & Geometry */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Product Type & Geometry</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Product Type</label>
                    <select
                      value={newModelConfig.productType}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, productType: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      <optgroup label="Waveguides">
                        <option value="rectangular-waveguide">Rectangular Waveguide</option>
                        <option value="twist-with-flanges">Twist (with Flanges)</option>
                        <option value="transitions-flanged">Transitions (Flanged)</option>
                        <option value="step-twist">Step Twist</option>
                        <option value="twistable-flexible">Twistable Flexible</option>
                      </optgroup>
                      <optgroup label="Flanges & Components">
                        <option value="flanges">Flanges</option>
                        <option value="waveguide-spacers-shims">Spacers and Shims</option>
                        <option value="shorting-plates">Shorting Plates</option>
                        <option value="pressure-window">Pressure Window</option>
                      </optgroup>
                      <optgroup label="Couplers">
                        <option value="broadwall-directional-coupler">Broadwall Directional Coupler</option>
                        <option value="dual-broadwall-directional-coupler">Dual Broadwall Coupler</option>
                        <option value="cross-guide-coupler">Cross Guide Coupler</option>
                        <option value="dual-cross-guide-coupler">Dual Cross Guide Coupler</option>
                        <option value="loop-coupler">Loop Coupler</option>
                      </optgroup>
                      <optgroup label="Splitters & Combiners">
                        <option value="magic-tee">Magic Tee</option>
                        <option value="power-divider">Power Divider</option>
                        <option value="quadrature-hybrid-3db">Quadrature Hybrid 3dB</option>
                      </optgroup>
                      <optgroup label="Terminations">
                        <option value="termination-low-power-precision">Termination (Low Power)</option>
                        <option value="termination-medium-power">Termination (Medium Power)</option>
                        <option value="termination-high-power">Termination (High Power)</option>
                        <option value="liquid-cooled">Liquid Cooled Termination</option>
                      </optgroup>
                      <optgroup label="Adapters">
                        <option value="adapter-waveguide-coax">Waveguide to Coax Adapter</option>
                      </optgroup>
                      <optgroup label="Other">
                        <option value="arc-detectors">Arc Detector</option>
                        <option value="hardware-kits">Hardware Kit</option>
                      </optgroup>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Waveguide Size</label>
                    <select
                      value={newModelConfig.wgSize}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, wgSize: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      {Object.entries(WG_SIZES).map(([key, value]) => (
                        <option key={key} value={key}>
                          {value.name} ({value.freqRange})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Physical Dimensions */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Physical Dimensions</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Length (inches)</label>
                    <input
                      type="text"
                      value={newModelConfig.length}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, length: e.target.value }))}
                      placeholder="1.0"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Width (inches)</label>
                    <input
                      type="text"
                      value={newModelConfig.width}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, width: e.target.value }))}
                      placeholder="Auto"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Height (inches)</label>
                    <input
                      type="text"
                      value={newModelConfig.height}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, height: e.target.value }))}
                      placeholder="Auto"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Wall Thickness</label>
                    <input
                      type="text"
                      value={newModelConfig.thickness}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, thickness: e.target.value }))}
                      placeholder="0.05"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Flange Type</label>
                    <select
                      value={newModelConfig.flangeType}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, flangeType: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      <option value="square">Square</option>
                      <option value="circular">Circular (UG/CPR)</option>
                      <option value="cover">Cover Flange</option>
                      <option value="none">No Flange</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Mounting Holes</label>
                    <input
                      type="text"
                      value={newModelConfig.mountingHoles}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, mountingHoles: e.target.value }))}
                      placeholder="4"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                </div>
              </div>

              {/* Materials & Finish */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Materials & Finish</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Base Material</label>
                    <select
                      value={newModelConfig.material}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, material: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      <option value="aluminum">Aluminum</option>
                      <option value="brass">Brass</option>
                      <option value="copper">Copper</option>
                      <option value="stainless">Stainless Steel</option>
                      <option value="flexible">Flexible (Rubber)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Surface Finish</label>
                    <select
                      value={newModelConfig.finish}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, finish: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      <option value="nickel">Nickel Plated</option>
                      <option value="silver">Silver Plated</option>
                      <option value="gold">Gold Plated</option>
                      <option value="cadmium">Cadmium Plated</option>
                      <option value="black">Black (Painted)</option>
                      <option value="none">None (As-machined)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Electrical Specifications */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Electrical Specifications</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Power Rating</label>
                    <select
                      value={newModelConfig.powerRating}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, powerRating: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      <option value="low">Low (≤100W)</option>
                      <option value="medium">Medium (100W-1kW)</option>
                      <option value="high">High (≥1kW)</option>
                      <option value="liquid-cooled">Liquid Cooled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Impedance (Ω)</label>
                    <input
                      type="text"
                      value={newModelConfig.impedance}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, impedance: e.target.value }))}
                      placeholder="50"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>VSWR (max)</label>
                    <input
                      type="text"
                      value={newModelConfig.vswr}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, vswr: e.target.value }))}
                      placeholder="1.5"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Frequency Range</label>
                    <input
                      type="text"
                      value={newModelConfig.frequencyRange}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, frequencyRange: e.target.value }))}
                      placeholder={WG_SIZES[newModelConfig.wgSize]?.freqRange || "Auto from WG size"}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Insertion Loss (dB)</label>
                    <input
                      type="text"
                      value={newModelConfig.insertionLoss}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, insertionLoss: e.target.value }))}
                      placeholder="0.1"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Coupling Factor (dB)</label>
                    <input
                      type="text"
                      value={newModelConfig.couplingFactor}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, couplingFactor: e.target.value }))}
                      placeholder="20"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                </div>
              </div>

              {/* Port Configuration & Environment */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Port Configuration & Environment</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Port Configuration</label>
                    <select
                      value={newModelConfig.portConfiguration}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, portConfiguration: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    >
                      <option value="1-port">1-Port (Termination)</option>
                      <option value="2-port">2-Port (Through)</option>
                      <option value="3-port">3-Port (Coupler/Tee)</option>
                      <option value="4-port">4-Port (Hybrid)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Temperature Range (°C)</label>
                    <input
                      type="text"
                      value={newModelConfig.temperatureRange}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, temperatureRange: e.target.value }))}
                      placeholder="-55 to 125"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                </div>
              </div>

              {/* Description & Notes */}
              <div>
                <h3 className="text-sm font-semibold mb-3 pb-2" style={{ 
                  color: 'var(--admin-primary)', 
                  borderBottom: '1px solid var(--admin-gray-200)' 
                }}>Description & Notes</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Description</label>
                    <textarea
                      value={newModelConfig.description}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Brief product description..."
                      rows={2}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none resize-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--admin-gray-700)' }}>Technical Notes</label>
                    <textarea
                      value={newModelConfig.notes}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Additional technical notes, special features, or manufacturing details..."
                      rows={2}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none resize-none transition-all duration-200"
                      style={{
                        border: '1px solid var(--admin-gray-300)',
                        background: 'var(--admin-background)',
                        color: 'var(--admin-gray-900)'
                      }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--admin-primary)'}
                      onBlur={(e) => e.target.style.borderColor = 'var(--admin-gray-300)'}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 pt-4" style={{ borderTop: '1px solid var(--admin-gray-200)' }}>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="saveToLibrary"
                      checked={newModelConfig.saveToLibrary}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, saveToLibrary: e.target.checked }))}
                      className="w-4 h-4 rounded"
                      style={{
                        accentColor: 'var(--admin-primary)'
                      }}
                    />
                    <label htmlFor="saveToLibrary" className="text-sm" style={{ color: 'var(--admin-gray-700)' }}>Save to library for future regeneration</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="linkToProduct"
                      checked={newModelConfig.linkToProduct}
                      onChange={(e) => setNewModelConfig(prev => ({ ...prev, linkToProduct: e.target.checked }))}
                      className="w-4 h-4 rounded"
                      style={{
                        accentColor: 'var(--admin-primary)'
                      }}
                    />
                    <label htmlFor="linkToProduct" className="text-sm" style={{ color: 'var(--admin-gray-700)' }}>
                      Link to product by SKU
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleCreateModel}
                  disabled={generating || !newModelConfig.name || !newModelConfig.slug}
                  className="w-full px-4 py-3 rounded-lg font-medium disabled:opacity-50 transition-all duration-200"
                  style={{
                    background: 'var(--admin-primary)',
                    color: 'white',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {generating ? 'Generating...' : '🚀 Generate & Download 3D Model'}
                </button>
              </div>
            </div>
          </div>

          {/* Library */}
          <div className="rounded-xl p-6" style={{
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-gray-200)',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
          }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium" style={{ color: 'var(--admin-gray-900)' }}>Model Library</h2>
              <span className="text-sm" style={{ color: 'var(--admin-gray-600)' }}>{library.length} models</span>
            </div>
            
            {library.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--admin-gray-500)' }}>
                <span className="material-symbols-outlined text-4xl mb-2 block opacity-50">view_in_ar</span>
                <p>No models in library yet</p>
                <p className="text-sm">Create a model to add it here</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {library.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg" style={{
                    background: 'var(--admin-gray-50)',
                    border: '1px solid var(--admin-gray-200)'
                  }}>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate" style={{ color: 'var(--admin-gray-900)' }}>{item.name}</p>
                      <p className="text-xs" style={{ color: 'var(--admin-gray-600)' }}>
                        {item.seriesNo && `${item.seriesNo} • `}
                        {WG_SIZES[item.wgSize]?.name || item.wgSize} • {item.productType}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => handleRegenerateFromLibrary(item)}
                        disabled={generating}
                        className="p-1.5 rounded-md transition-all duration-200"
                        style={{
                          background: 'var(--admin-primary-light)',
                          color: 'var(--admin-primary)'
                        }}
                        title="Regenerate & Download"
                      >
                        <span className="material-symbols-outlined text-lg">download</span>
                      </button>
                      <button
                        onClick={() => handleRemoveFromLibrary(item.id)}
                        className="p-1.5 rounded-md transition-all duration-200"
                        style={{
                          background: 'var(--admin-error-light)',
                          color: 'var(--admin-error)'
                        }}
                        title="Remove from Library"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'generate' && (
        <>
          <div className="flex gap-4 mb-6">
            <button
              onClick={generateAll}
              disabled={generating}
              className="px-4 py-2 rounded-lg disabled:opacity-50 transition-all duration-200"
              style={{
                background: 'var(--admin-primary)',
                color: 'white',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              {generating ? "Generating..." : "Generate All Models"}
            </button>

            <button
              onClick={() => generateSingle("rectangular-waveguide", "straight", "wr90")}
              disabled={generating}
              className="px-4 py-2 rounded-lg disabled:opacity-50 transition-all duration-200"
              style={{
                background: 'var(--admin-gray-100)',
                color: 'var(--admin-gray-700)',
                border: '1px solid var(--admin-gray-300)'
              }}
            >
              Test Single Model
            </button>
          </div>

          {generating && (
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-1" style={{ color: 'var(--admin-gray-700)' }}>
                <span>{progress.currentFile}</span>
                <span>
                  {progress.current} / {progress.total}
                </span>
              </div>
              <progress 
                className="w-full h-2 rounded-full"
                style={{
                  appearance: 'none',
                  background: 'var(--admin-gray-200)'
                }}
                value={progress.current} 
                max={progress.total}
              />
            </div>
          )}

          <div className="mt-6 text-sm" style={{ color: 'var(--admin-gray-600)' }}>
            <h3 className="font-medium mb-2" style={{ color: 'var(--admin-gray-900)' }}>Products included:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
              {Object.keys(PRODUCTS).map((slug) => (
                <span key={slug}>• {slug}</span>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Logs */}
      <div className="mt-6">
        <h3 className="text-sm font-medium mb-2" style={{ color: 'var(--admin-gray-900)' }}>Activity Log</h3>
        <div className="rounded-lg p-4 h-48 overflow-auto font-mono text-sm" style={{
          background: 'var(--admin-gray-50)',
          border: '1px solid var(--admin-gray-200)',
          color: 'var(--admin-gray-700)'
        }}>
          {logs.length === 0 ? (
            <span style={{ color: 'var(--admin-gray-500)' }}>Waiting for activity...</span>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="whitespace-pre-wrap">
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default ModelGenerator
