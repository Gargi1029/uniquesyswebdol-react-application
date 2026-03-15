/**
 * 3D Model Generator for UBS RF/Microwave Products
 * 
 * This script generates GLB 3D models for all products based on their specifications.
 * Run with: node scripts/generate-models.mjs
 * 
 * Prerequisites:
 * npm install three @gltf-transform/core @gltf-transform/extensions
 */

import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =============================================================================
// CONFIGURATION
// =============================================================================

const OUTPUT_DIR = path.join(__dirname, '../public/models/products');

// Waveguide sizes with their dimensions (in inches, will be scaled)
const WG_SIZES = {
  'wr650': { width: 6.500, height: 3.250, name: 'WR650/WG6' },
  'wr510': { width: 5.100, height: 2.550, name: 'WR510/WG7' },
  'wr430': { width: 4.300, height: 2.150, name: 'WR430/WG8' },
  'wr340': { width: 3.400, height: 1.700, name: 'WR340/WG9A' },
  'wr284': { width: 2.840, height: 1.340, name: 'WR284/WG10' },
  'wr229': { width: 2.290, height: 1.145, name: 'WR229/WG11A' },
  'wr187': { width: 1.872, height: 0.872, name: 'WR187/WG12' },
  'wr159': { width: 1.590, height: 0.795, name: 'WR159/WG13' },
  'wr137': { width: 1.372, height: 0.622, name: 'WR137/WG14' },
  'wr112': { width: 1.122, height: 0.497, name: 'WR112/WG15' },
  'wr90': { width: 0.900, height: 0.400, name: 'WR90/WG16' },
  'wr75': { width: 0.750, height: 0.375, name: 'WR75/WG17' },
  'wr62': { width: 0.622, height: 0.311, name: 'WR62/WG18' },
  'wr51': { width: 0.510, height: 0.255, name: 'WR51/WG19' },
  'wr42': { width: 0.420, height: 0.170, name: 'WR42/WG20' },
};

// Material colors
const MATERIALS = {
  ALUMINUM: { color: 0xD4AF37, metalness: 0.9, roughness: 0.15 },
  BRASS: { color: 0xCD7F32, metalness: 0.85, roughness: 0.2 },
  COPPER: { color: 0xB87333, metalness: 0.9, roughness: 0.1 },
  STAINLESS: { color: 0xC0C0C0, metalness: 0.95, roughness: 0.1 },
};

// =============================================================================
// GEOMETRY GENERATORS
// =============================================================================

/**
 * Creates a rectangular waveguide spacer/shim
 */
function createSpacerShim(wgSize, geometryType = 'cover') {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width; // Normalize to unit size
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
  
  // Main body dimensions
  const bodyWidth = dims.width * 1.8 * scale;
  const bodyHeight = dims.height * 1.8 * scale;
  const thickness = 0.08;
  
  // Main rectangular body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(bodyWidth, thickness, bodyHeight),
    mat
  );
  group.add(body);
  
  // Waveguide aperture (cutout)
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(dims.width * scale, thickness * 1.5, dims.height * scale),
    blackMat
  );
  group.add(aperture);
  
  // Mounting holes (4 corners)
  const holeRadius = 0.04;
  const holePositions = [
    [-bodyWidth * 0.4, bodyHeight * 0.4],
    [bodyWidth * 0.4, bodyHeight * 0.4],
    [-bodyWidth * 0.4, -bodyHeight * 0.4],
    [bodyWidth * 0.4, -bodyHeight * 0.4],
  ];
  
  holePositions.forEach(([x, z]) => {
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(holeRadius, holeRadius, thickness * 1.5, 16),
      blackMat
    );
    hole.position.set(x, 0, z);
    hole.rotation.x = Math.PI / 2;
    group.add(hole);
  });
  
  return group;
}

/**
 * Creates a circular flange (UG, CPR, CMR style)
 */
function createCircularFlange(wgSize, flangeType = 'ug') {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
  
  const flangeRadius = dims.width * 1.2 * scale;
  const thickness = 0.08;
  
  // Main circular body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(flangeRadius, flangeRadius, thickness, 64),
    mat
  );
  body.rotation.x = Math.PI / 2;
  group.add(body);
  
  // Inner raised ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(dims.width * 0.5 * scale, 0.06, 16, 48),
    mat
  );
  ring.position.y = thickness / 2;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  
  // Rectangular waveguide aperture
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(dims.width * scale, thickness * 1.5, dims.height * scale),
    blackMat
  );
  group.add(aperture);
  
  // Mounting holes (8 for circular)
  const holeRadius = 0.04;
  const holeCircleRadius = flangeRadius * 0.8;
  
  for (let i = 0; i < 8; i++) {
    const angle = (i * 45 * Math.PI) / 180;
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(holeRadius, holeRadius, thickness * 1.5, 16),
      blackMat
    );
    hole.position.set(
      Math.cos(angle) * holeCircleRadius,
      0,
      Math.sin(angle) * holeCircleRadius
    );
    hole.rotation.x = Math.PI / 2;
    group.add(hole);
  }
  
  return group;
}

/**
 * Creates a square flange (CPR style)
 */
function createSquareFlange(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
  
  const flangeSize = dims.width * 1.6 * scale;
  const thickness = 0.08;
  
  // Main square body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, thickness, flangeSize),
    mat
  );
  group.add(body);
  
  // Waveguide aperture
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(dims.width * scale, thickness * 1.5, dims.height * scale),
    blackMat
  );
  group.add(aperture);
  
  // 4 corner mounting holes
  const holeRadius = 0.04;
  const holeOffset = flangeSize * 0.38;
  const holePositions = [
    [-holeOffset, holeOffset],
    [holeOffset, holeOffset],
    [-holeOffset, -holeOffset],
    [holeOffset, -holeOffset],
  ];
  
  holePositions.forEach(([x, z]) => {
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(holeRadius, holeRadius, thickness * 1.5, 16),
      blackMat
    );
    hole.position.set(x, 0, z);
    hole.rotation.x = Math.PI / 2;
    group.add(hole);
  });
  
  return group;
}

/**
 * Creates a straight rectangular waveguide section
 */
function createStraightWaveguide(wgSize, length = 1.5) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
  
  const wallThickness = 0.05;
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const wgLength = length;
  
  // Create waveguide as hollow box (4 walls)
  // Top wall
  const topWall = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wallThickness, wgLength),
    mat
  );
  topWall.position.y = (wgHeight + wallThickness) / 2;
  group.add(topWall);
  
  // Bottom wall
  const bottomWall = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wallThickness, wgLength),
    mat
  );
  bottomWall.position.y = -(wgHeight + wallThickness) / 2;
  group.add(bottomWall);
  
  // Left wall
  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallThickness, wgHeight, wgLength),
    mat
  );
  leftWall.position.x = -(wgWidth + wallThickness) / 2;
  group.add(leftWall);
  
  // Right wall
  const rightWall = new THREE.Mesh(
    new THREE.BoxGeometry(wallThickness, wgHeight, wgLength),
    mat
  );
  rightWall.position.x = (wgWidth + wallThickness) / 2;
  group.add(rightWall);
  
  // Flanges at both ends
  const flangeWidth = wgWidth * 1.6;
  const flangeHeight = wgHeight * 1.6;
  const flangeThickness = 0.06;
  
  [-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(flangeWidth, flangeHeight, flangeThickness),
      mat
    );
    flange.position.z = dir * (wgLength / 2 + flangeThickness / 2);
    group.add(flange);
    
    // Mounting holes
    const holeRadius = 0.035;
    [[-0.35, 0.25], [0.35, 0.25], [-0.35, -0.25], [0.35, -0.25]].forEach(([x, y]) => {
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(holeRadius, holeRadius, flangeThickness * 1.5, 16),
        blackMat
      );
      hole.position.set(x * flangeWidth, y * flangeHeight, dir * (wgLength / 2 + flangeThickness / 2));
      group.add(hole);
    });
  });
  
  return group;
}

/**
 * Creates a bent waveguide (E-bend or H-bend)
 */
function createBentWaveguide(wgSize, bendAngle = 90) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const bendRadius = wgWidth * 2;
  
  // Create bend using TorusGeometry for outer surface
  const outerRadius = bendRadius + wgWidth / 2;
  const innerRadius = bendRadius - wgWidth / 2;
  
  // Simplified bend representation
  const bend = new THREE.Mesh(
    new THREE.TorusGeometry(bendRadius, wgWidth / 2, 16, 32, (bendAngle * Math.PI) / 180),
    mat
  );
  bend.rotation.x = Math.PI / 2;
  group.add(bend);
  
  // Add flanges at both ends
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  
  // Input flange
  const inputFlange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  inputFlange.position.set(bendRadius, 0, -flangeThickness / 2);
  group.add(inputFlange);
  
  // Output flange (rotated based on bend angle)
  const outputFlange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  const outputAngle = (bendAngle * Math.PI) / 180;
  outputFlange.position.set(
    Math.cos(outputAngle) * bendRadius,
    Math.sin(outputAngle) * bendRadius,
    0
  );
  outputFlange.rotation.z = outputAngle;
  group.add(outputFlange);
  
  return group;
}

/**
 * Creates a twist section
 */
function createTwist(wgSize, twistAngle = 90) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const length = 1.2;
  
  // Create twisted section using multiple slices
  const segments = 20;
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    const rotation = (t * twistAngle * Math.PI) / 180;
    const z = (t - 0.5) * length;
    
    const slice = new THREE.Mesh(
      new THREE.BoxGeometry(wgWidth + 0.08, wgHeight + 0.08, length / segments * 1.1),
      mat
    );
    slice.position.z = z;
    slice.rotation.z = rotation;
    group.add(slice);
  }
  
  // Flanges
  const flangeSize = Math.max(wgWidth, wgHeight) * 1.6;
  const flangeThickness = 0.06;
  
  const inputFlange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  inputFlange.position.z = -length / 2 - flangeThickness / 2;
  group.add(inputFlange);
  
  const outputFlange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  outputFlange.position.z = length / 2 + flangeThickness / 2;
  outputFlange.rotation.z = (twistAngle * Math.PI) / 180;
  group.add(outputFlange);
  
  return group;
}

/**
 * Creates a waveguide to coax adapter
 */
function createWaveguideCoaxAdapter(wgSize, adapterType = 'end-launch') {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
  const connectorMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.9, roughness: 0.1 });
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  
  // Waveguide section
  const wgLength = 0.6;
  const wallThickness = 0.05;
  
  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, wgLength),
    mat
  );
  group.add(body);
  
  // Waveguide aperture
  const aperture = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth, wgHeight, wgLength * 1.1),
    blackMat
  );
  group.add(aperture);
  
  // Input flange
  const flangeSize = wgWidth * 1.6;
  const flangeThickness = 0.06;
  const flange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  flange.position.z = -wgLength / 2 - flangeThickness / 2;
  group.add(flange);
  
  // Coax connector
  if (adapterType === 'end-launch') {
    // N-type or SMA connector at the end
    const connectorBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.3, 32),
      connectorMat
    );
    connectorBody.position.z = wgLength / 2 + 0.15;
    group.add(connectorBody);
    
    // Center pin
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.4, 16),
      connectorMat
    );
    pin.position.z = wgLength / 2 + 0.2;
    group.add(pin);
  } else {
    // Right-angle connector on top
    const connectorBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.15, 0.25, 32),
      connectorMat
    );
    connectorBody.position.y = (wgHeight + wallThickness * 2) / 2 + 0.125;
    connectorBody.rotation.x = Math.PI / 2;
    group.add(connectorBody);
  }
  
  return group;
}

/**
 * Creates a directional coupler
 */
function createDirectionalCoupler(wgSize, couplerType = 'broadwall') {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0a0a0a });
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const length = 1.8;
  const wallThickness = 0.05;
  
  // Main waveguide body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, length),
    mat
  );
  group.add(body);
  
  // Coupling arm (side branch)
  const couplingLength = 0.5;
  const couplingArm = new THREE.Mesh(
    new THREE.BoxGeometry(couplingLength, wgHeight + wallThickness * 2, wgWidth + wallThickness * 2),
    mat
  );
  couplingArm.position.x = (wgWidth + wallThickness * 2) / 2 + couplingLength / 2;
  couplingArm.position.z = length * 0.2;
  group.add(couplingArm);
  
  // Flanges on all ports
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  
  // Input/Output flanges
  [-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
      mat
    );
    flange.position.z = dir * (length / 2 + flangeThickness / 2);
    group.add(flange);
  });
  
  // Coupled port flange
  const coupledFlange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeThickness, flangeSize, flangeSize),
    mat
  );
  coupledFlange.position.x = (wgWidth + wallThickness * 2) / 2 + couplingLength + flangeThickness / 2;
  coupledFlange.position.z = length * 0.2;
  group.add(coupledFlange);
  
  return group;
}

/**
 * Creates a termination/load
 */
function createTermination(wgSize, terminationType = 'low-power') {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const absorbMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  
  let length, bodyWidth, bodyHeight;
  
  switch (terminationType) {
    case 'high-power':
      length = 1.5;
      bodyWidth = wgWidth * 2;
      bodyHeight = wgHeight * 2;
      break;
    case 'medium-power':
      length = 1.0;
      bodyWidth = wgWidth * 1.5;
      bodyHeight = wgHeight * 1.5;
      break;
    default:
      length = 0.6;
      bodyWidth = wgWidth * 1.3;
      bodyHeight = wgHeight * 1.3;
  }
  
  // Main body (tapered)
  const bodyGeom = new THREE.CylinderGeometry(
    bodyWidth * 0.3, // top radius (smaller)
    bodyWidth * 0.5, // bottom radius
    length,
    32
  );
  const body = new THREE.Mesh(bodyGeom, mat);
  body.rotation.x = Math.PI / 2;
  body.position.z = length / 2;
  group.add(body);
  
  // Input flange
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  const flange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  flange.position.z = -flangeThickness / 2;
  group.add(flange);
  
  // Absorber wedge inside
  const absorber = new THREE.Mesh(
    new THREE.ConeGeometry(wgWidth * 0.4, length * 0.8, 4),
    absorbMat
  );
  absorber.rotation.x = -Math.PI / 2;
  absorber.position.z = length * 0.5;
  group.add(absorber);
  
  // Cooling fins for high-power
  if (terminationType === 'high-power') {
    const finCount = 8;
    for (let i = 0; i < finCount; i++) {
      const fin = new THREE.Mesh(
        new THREE.BoxGeometry(bodyWidth * 0.8, 0.02, length * 0.8),
        mat
      );
      fin.position.z = length * 0.5;
      fin.position.y = (i - finCount / 2 + 0.5) * 0.08;
      group.add(fin);
    }
  }
  
  return group;
}

/**
 * Creates a pressure window
 */
function createPressureWindow(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const glassMat = new THREE.MeshStandardMaterial({ 
    color: 0x88ccff, 
    transparent: true, 
    opacity: 0.6,
    metalness: 0.1,
    roughness: 0.1
  });
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const length = 0.4;
  const wallThickness = 0.05;
  
  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 4, wgHeight + wallThickness * 4, length),
    mat
  );
  group.add(body);
  
  // Glass/ceramic window
  const window = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth * 1.1, wgHeight * 1.1, 0.02),
    glassMat
  );
  group.add(window);
  
  // Flanges
  const flangeSize = wgWidth * 1.6;
  const flangeThickness = 0.06;
  
  [-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
      mat
    );
    flange.position.z = dir * (length / 2 + flangeThickness / 2);
    group.add(flange);
  });
  
  return group;
}

/**
 * Creates a magic tee
 */
function createMagicTee(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const wallThickness = 0.05;
  const armLength = 0.5;
  
  // Central junction block
  const center = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth * 2, wgHeight * 2, wgWidth * 2),
    mat
  );
  group.add(center);
  
  // Four arms (collinear pair + E-arm + H-arm)
  const armGeom = new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, armLength);
  
  // Collinear arms (through line)
  [-1, 1].forEach((dir) => {
    const arm = new THREE.Mesh(armGeom, mat);
    arm.position.z = dir * (wgWidth + armLength / 2);
    group.add(arm);
  });
  
  // E-arm (top)
  const eArm = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, armLength, wgHeight + wallThickness * 2),
    mat
  );
  eArm.position.y = wgHeight + armLength / 2;
  group.add(eArm);
  
  // H-arm (side)
  const hArm = new THREE.Mesh(
    new THREE.BoxGeometry(armLength, wgHeight + wallThickness * 2, wgWidth + wallThickness * 2),
    mat
  );
  hArm.position.x = wgWidth + armLength / 2;
  group.add(hArm);
  
  // Flanges on all 4 ports
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  
  [-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
      mat
    );
    flange.position.z = dir * (wgWidth + armLength + flangeThickness / 2);
    group.add(flange);
  });
  
  return group;
}

/**
 * Creates a power divider
 */
function createPowerDivider(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const wallThickness = 0.05;
  const length = 1.2;
  
  // Main Y-junction body
  const bodyWidth = wgWidth * 2.5;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(bodyWidth, wgHeight + wallThickness * 2, length),
    mat
  );
  group.add(body);
  
  // Output arms (angled)
  const armLength = 0.6;
  const angle = 15 * Math.PI / 180;
  
  [-1, 1].forEach((dir) => {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, armLength),
      mat
    );
    arm.position.x = dir * wgWidth * 0.8;
    arm.position.z = length / 2 + armLength / 2 * Math.cos(angle);
    arm.rotation.y = dir * angle;
    group.add(arm);
  });
  
  // Flanges
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  
  // Input flange
  const inputFlange = new THREE.Mesh(
    new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
    mat
  );
  inputFlange.position.z = -length / 2 - flangeThickness / 2;
  group.add(inputFlange);
  
  return group;
}

/**
 * Creates hardware kit components
 */
function createHardwareKit(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const metalMat = new THREE.MeshStandardMaterial(MATERIALS.STAINLESS);
  
  // Bolts
  for (let i = 0; i < 4; i++) {
    const boltHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.05, 6),
      metalMat
    );
    const boltShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.2, 16),
      metalMat
    );
    boltHead.position.set((i % 2 - 0.5) * 0.5, 0.025, Math.floor(i / 2) * 0.4 - 0.2);
    boltShaft.position.set((i % 2 - 0.5) * 0.5, -0.1, Math.floor(i / 2) * 0.4 - 0.2);
    group.add(boltHead);
    group.add(boltShaft);
  }
  
  // Nuts
  for (let i = 0; i < 4; i++) {
    const nut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.04, 6),
      metalMat
    );
    nut.position.set((i % 2 - 0.5) * 0.5 + 0.8, 0, Math.floor(i / 2) * 0.4 - 0.2);
    group.add(nut);
  }
  
  // Washers
  for (let i = 0; i < 4; i++) {
    const washer = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.02, 8, 16),
      metalMat
    );
    washer.position.set((i % 2 - 0.5) * 0.5 - 0.8, 0, Math.floor(i / 2) * 0.4 - 0.2);
    washer.rotation.x = Math.PI / 2;
    group.add(washer);
  }
  
  return group;
}

/**
 * Creates flexible waveguide section
 */
function createFlexibleWaveguide(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial({ 
    color: 0x808080, 
    metalness: 0.7, 
    roughness: 0.3 
  });
  const flangeMat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const length = 1.5;
  
  // Corrugated flexible section
  const segments = 15;
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    const radius = wgWidth * 0.55 + Math.sin(i * Math.PI) * 0.02;
    const segment = new THREE.Mesh(
      new THREE.TorusGeometry(radius, wgHeight * 0.3, 8, 16),
      mat
    );
    segment.position.z = (t - 0.5) * length;
    segment.rotation.y = Math.PI / 2;
    group.add(segment);
  }
  
  // End flanges
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  
  [-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
      flangeMat
    );
    flange.position.z = dir * (length / 2 + flangeThickness / 2);
    group.add(flange);
  });
  
  return group;
}

/**
 * Creates arc detector
 */
function createArcDetector(wgSize) {
  const group = new THREE.Group();
  const dims = WG_SIZES[wgSize] || WG_SIZES['wr90'];
  const scale = 1 / dims.width;
  
  const mat = new THREE.MeshStandardMaterial(MATERIALS.ALUMINUM);
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a });
  const connectorMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.9 });
  
  const wgWidth = dims.width * scale;
  const wgHeight = dims.height * scale;
  const length = 0.5;
  const wallThickness = 0.05;
  
  // Main body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(wgWidth + wallThickness * 2, wgHeight + wallThickness * 2, length),
    mat
  );
  group.add(body);
  
  // Sensor housing on top
  const housing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.3, 32),
    blackMat
  );
  housing.position.y = (wgHeight + wallThickness * 2) / 2 + 0.15;
  group.add(housing);
  
  // Connector
  const connector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.15, 16),
    connectorMat
  );
  connector.position.y = (wgHeight + wallThickness * 2) / 2 + 0.35;
  group.add(connector);
  
  // Flanges
  const flangeSize = wgWidth * 1.5;
  const flangeThickness = 0.06;
  
  [-1, 1].forEach((dir) => {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(flangeSize, flangeSize, flangeThickness),
      mat
    );
    flange.position.z = dir * (length / 2 + flangeThickness / 2);
    group.add(flange);
  });
  
  return group;
}

// =============================================================================
// PRODUCT MODEL MAPPING
// =============================================================================

const PRODUCT_MODELS = {
  'waveguide-spacers-shims': {
    geometries: ['cover', 'cpr-flat', 'square-flat', 'circular-flat', 'cmr'],
    generator: (wgSize, geom) => createSpacerShim(wgSize, geom)
  },
  'flanges': {
    geometries: ['ug-flange', 'cpr-flange', 'cmr-flange'],
    generator: (wgSize, geom) => geom.includes('ug') ? createCircularFlange(wgSize, 'ug') : 
                                 geom.includes('cpr') ? createSquareFlange(wgSize) : 
                                 createCircularFlange(wgSize, 'cmr')
  },
  'rectangular-waveguide': {
    geometries: ['straight', 'bent'],
    generator: (wgSize, geom) => geom === 'straight' ? createStraightWaveguide(wgSize) : createBentWaveguide(wgSize)
  },
  'twist-with-flanges': {
    geometries: ['default'],
    generator: (wgSize) => createTwist(wgSize, 90)
  },
  'step-twist': {
    geometries: ['default'],
    generator: (wgSize) => createTwist(wgSize, 45)
  },
  'transitions-flanged': {
    geometries: ['default'],
    generator: (wgSize) => createStraightWaveguide(wgSize, 1.0)
  },
  'adapter-waveguide-coax': {
    geometries: ['end-launch', 'right-angle'],
    generator: (wgSize, geom) => createWaveguideCoaxAdapter(wgSize, geom)
  },
  'broadwall-directional-coupler': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'broadwall')
  },
  'cross-guide-coupler': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'crossguide')
  },
  'dual-broadwall-directional-coupler': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'dual-broadwall')
  },
  'dual-cross-guide-coupler': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'dual-crossguide')
  },
  'loop-coupler': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'loop')
  },
  'termination-low-power': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'low-power')
  },
  'termination-medium-power': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'medium-power')
  },
  'termination-high-power': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'high-power')
  },
  'termination-low-power-precision': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'low-power')
  },
  'termination-low-power-short': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'low-power')
  },
  'termination-medium-power-short': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'medium-power')
  },
  'termination-ram': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'high-power')
  },
  'termination-liquid-cooled': {
    geometries: ['default'],
    generator: (wgSize) => createTermination(wgSize, 'high-power')
  },
  'pressure-window': {
    geometries: ['default'],
    generator: (wgSize) => createPressureWindow(wgSize)
  },
  'pressure-inserter': {
    geometries: ['default'],
    generator: (wgSize) => createPressureWindow(wgSize)
  },
  'magic-tee': {
    geometries: ['default'],
    generator: (wgSize) => createMagicTee(wgSize)
  },
  'power-divider': {
    geometries: ['default'],
    generator: (wgSize) => createPowerDivider(wgSize)
  },
  'quadrature-hybrid-3db': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'hybrid')
  },
  'non-isolated-combiner': {
    geometries: ['default'],
    generator: (wgSize) => createPowerDivider(wgSize)
  },
  'power-samplers': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'sampler')
  },
  'hardware-kits': {
    geometries: ['default'],
    generator: (wgSize) => createHardwareKit(wgSize)
  },
  'brackets-hangers-hardware': {
    geometries: ['default'],
    generator: (wgSize) => createHardwareKit(wgSize)
  },
  'twistable-flexible': {
    geometries: ['default'],
    generator: (wgSize) => createFlexibleWaveguide(wgSize)
  },
  'shorting-plates': {
    geometries: ['default'],
    generator: (wgSize) => createSpacerShim(wgSize, 'cover')
  },
  'arc-detector': {
    geometries: ['default'],
    generator: (wgSize) => createArcDetector(wgSize)
  },
  'hybrid-waveguide-l-band': {
    geometries: ['default'],
    generator: (wgSize) => createDirectionalCoupler(wgSize, 'hybrid')
  },
};

// =============================================================================
// EXPORT UTILITIES
// =============================================================================

/**
 * Export a Three.js scene to GLB format
 */
async function exportToGLB(scene, filePath) {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    
    exporter.parse(
      scene,
      (gltf) => {
        const buffer = Buffer.from(gltf);
        fs.writeFileSync(filePath, buffer);
        resolve(filePath);
      },
      (error) => reject(error),
      { binary: true }
    );
  });
}

/**
 * Ensure directory exists
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

// =============================================================================
// MAIN GENERATION FUNCTION
// =============================================================================

async function generateAllModels() {
  console.log('🚀 Starting 3D model generation for UBS products...\n');
  
  const wgSizesToGenerate = ['wr90', 'wr62', 'wr42', 'wr137', 'wr284']; // Common sizes
  let totalGenerated = 0;
  let totalErrors = 0;
  
  for (const [productSlug, config] of Object.entries(PRODUCT_MODELS)) {
    const productDir = path.join(OUTPUT_DIR, productSlug);
    
    console.log(`📦 Processing: ${productSlug}`);
    
    for (const geometry of config.geometries) {
      const geometryDir = path.join(productDir, geometry);
      ensureDir(geometryDir);
      
      for (const wgSize of wgSizesToGenerate) {
        try {
          // Create the 3D model
          const model = config.generator(wgSize, geometry);
          
          // Create a scene
          const scene = new THREE.Scene();
          scene.add(model);
          
          // Export to GLB
          const filePath = path.join(geometryDir, `${wgSize}.glb`);
          await exportToGLB(scene, filePath);
          
          totalGenerated++;
          console.log(`  ✅ Generated: ${geometry}/${wgSize}.glb`);
        } catch (error) {
          totalErrors++;
          console.log(`  ❌ Error: ${geometry}/${wgSize}.glb - ${error.message}`);
        }
      }
    }
    console.log('');
  }
  
  console.log('═'.repeat(50));
  console.log(`✨ Generation complete!`);
  console.log(`   Total models generated: ${totalGenerated}`);
  console.log(`   Errors: ${totalErrors}`);
  console.log('═'.repeat(50));
}

// Run if called directly
generateAllModels().catch(console.error);
