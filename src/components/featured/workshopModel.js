const X = [1, 0, 0]
const Y = [0, 1, 0]
const Z = [0, 0, 1]
const axes = [X, Y, Z]
const tau = Math.PI * 2
const add = (a, b) => a.map((v, i) => v + b[i])
const sub = (a, b) => a.map((v, i) => v - b[i])
const mul = (a, s) => a.map(v => v * s)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = a => mul(a, 1 / (Math.hypot(...a) || 1))
const transformed = (p, basis) => [0, 1, 2].map(i => basis[0][i] * p[0] + basis[1][i] * p[1] + basis[2][i] * p[2])
const uvSquare = [[0, 0], [1, 0], [1, 1], [0, 1]]

const finishes = {
  woodA: ['#c39363', 0.05, 'grain'],
  woodB: ['#d0a174', 0.05, 'grain'],
  woodC: ['#bb895d', 0.05, 'grain'],
  walnut: ['#8a5741', 0.09, 'grain'],
  woodEdge: ['#a16d50', 0.06, 'grain'],
  handle: ['#9e563c', 0.30],
  green: ['#3d8e8b', 0.45],
  greenLight: ['#67aaa1', 0.43],
  greenDeep: ['#30666c', 0.37],
  iron: ['#354451', 0.51],
  ironDark: ['#26303c', 0.36],
  steel: ['#929ca5', 0.70],
  pewter: ['#6a7986', 0.62],
  brass: ['#d3a76a', 0.73],
  brassDeep: ['#a57d4d', 0.60],
  brassLight: ['#ead09b', 0.72],
  inkDisc: ['#4a5565', 0.70],
  rubber: ['#4c4654', 0.12],
  darkRubber: ['#393946', 0.12],
  paper: ['#e5d9ba', 0.04],
  lightPaper: ['#f5e8cb', 0.04],
  inkCan: ['#5b6a83', 0.24],
}

class WorkshopMesh {
  vertices = []
  triangles = []
  materials = []
  materialIds = new Map()

  material(key) {
    if (this.materialIds.has(key)) return this.materialIds.get(key)
    const [color, shine, texture] = typeof key === 'number'
      ? ['#ffffff', 0.015, key]
      : finishes[key]
    const id = this.materials.length
    this.materials.push({ color, shine, texture })
    this.materialIds.set(key, id)
    return id
  }

  face(points, key, normal, uvs = uvSquare, tag = 0) {
    const first = this.vertices.length / 8
    const material = this.material(key)
    const normals = Array.isArray(normal[0]) ? normal : points.map(() => normal)
    points.forEach((p, i) => this.vertices.push(...p, ...normals[i], ...uvs[i]))
    for (let i = 1; i < points.length - 1; i++) {
      this.triangles.push(first, first + i, first + i + 1, material, tag)
    }
  }

  finish() {
    return {
      vertices: new Float32Array(this.vertices),
      triangles: new Uint32Array(this.triangles),
      materials: this.materials,
    }
  }
}

// Build a timber or metal block with flat faces, bevels and clipped corners.
function block(mesh, center, size, material, bevel = 0, basis = axes) {
  const half = size.map(n => n / 2)
  const cut = Math.min(bevel, ...half.map(n => n * 0.75))
  const inner = half.map(n => n - cut)
  const world = p => add(center, transformed(p, basis))
  const surface = (points, normal, uvs = uvSquare) => mesh.face(
    points.map(world), material, unit(transformed(normal, basis)), uvs,
  )
  for (let k = 0; k < 3; k++) {
    const planes = [[2, 1], [0, 2], [0, 1]][k]
    for (const side of [-1, 1]) {
      const norm = [0, 0, 0]
      norm[k] = side
      const face = uvSquare.map(([u, v]) => {
        const p = [0, 0, 0]
        p[k] = half[k] * side
        p[planes[0]] = inner[planes[0]] * (u * 2 - 1)
        p[planes[1]] = inner[planes[1]] * (v * 2 - 1)
        return p
      })
      surface(face, norm)
    }
  }
  if (!cut) return
  for (let k = 0; k < 3; k++) {
    const a = (k + 1) % 3
    const b = (k + 2) % 3
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      const signs = [0, 0, 0]
      signs[a] = sa
      signs[b] = sb
      const corners = [[-1, a], [1, a], [1, b], [-1, b]].map(([side, full]) => {
        const p = inner.map((v, i) => v * signs[i])
        p[k] = side * inner[k]
        p[full] = signs[full] * half[full]
        return p
      })
      surface(corners, signs)
    }
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const signs = [sx, sy, sz]
    surface(axes.map((_, k) => inner.map((v, i) => signs[i] * (i === k ? half[i] : v))), signs, uvSquare)
  }
}

// Each profile point supplies the finish for the span leading to the next point.
function turned(mesh, center, direction, profile, count = 24) {
  const axis = unit(direction)
  const u = Math.abs(axis[1]) < 0.98 ? unit(cross(Y, axis)) : X
  const v = cross(axis, u)
  const ring = Array.from({ length: count + 1 }, (_, i) => {
    const t = tau * i / count
    return add(mul(u, Math.cos(t)), mul(v, Math.sin(t)))
  })
  const at = (i, t, r) => add(add(center, mul(axis, t)), mul(ring[i], r))
  for (let j = 0; j + 1 < profile.length; j++) {
    const [a, r, material] = profile[j]
    const [b, s] = profile[j + 1]
    const dr = s - r
    const dt = b - a
    const norm = i => unit(sub(mul(ring[i], dt), mul(axis, dr)))
    for (let i = 0; i < count; i++) {
      const n = norm(i), next = norm(i + 1)
      if (r === 0) mesh.face([at(i, a, r), at(i + 1, b, s), at(i, b, s)], material, [n, next, n])
      else if (s === 0) mesh.face([at(i, a, r), at(i + 1, a, r), at(i, b, s)], material, [n, next, n])
      else mesh.face([at(i, a, r), at(i + 1, a, r), at(i + 1, b, s), at(i, b, s)], material, [n, next, next, n])
    }
  }
}

function cylinder(mesh, center, axis, radius, length, material, count = 20, bevel = 0.015) {
  const h = length / 2
  const e = Math.min(bevel, radius * 0.28, h * 0.45)
  if (!e) {
    turned(mesh, center, axis, [[-h, 0, material], [-h, radius, material], [h, radius, material], [h, 0]], count)
    return
  }
  turned(mesh, center, axis, [
    [-h, 0, material], [-h, radius - e, material], [e - h, radius, material],
    [h - e, radius, material], [h, radius - e, material], [h, 0],
  ], count)
}

function rod(mesh, a, b, rad, material, count = 12) {
  cylinder(mesh, mul(add(a, b), 0.5), sub(b, a), rad, Math.hypot(...sub(b, a)), material, count, 0)
}

function bench(mesh) {
  for (const x of [-3.30, 3.30]) for (const z of [-1.08, 1.08]) {
    block(mesh, [x, 0.42, z], [0.34, 0.84, 0.36], 'walnut', 0.035)
    block(mesh, [x, 0.07, z], [0.35, 0.12, 0.37], 'ironDark', 0.025)
  }
  for (const z of [-1.10, 1.10]) {
    block(mesh, [0, 0.69, z], [6.83, 0.36, 0.17], 'woodEdge', 0.025)
  }
  for (const x of [-3.28, 3.28]) {
    block(mesh, [x, 0.68, 0], [0.19, 0.36, 2.27], 'woodEdge', 0.026)
    block(mesh, [x, 0.23, 0], [0.19, 0.15, 2.14], 'walnut', 0.018)
  }
  block(mesh, [0, 0.25, -0.98], [6.65, 0.15, 0.16], 'walnut', 0.018)
  for (let i = 0; i < 4; i++) {
    block(mesh, [0, 0.925, -1.125 + i * 0.75], [7.55, 0.20, 0.749], ['woodA', 'woodB', 'woodA', 'woodC'][i], 0.025)
  }
  for (const x of [-3.30, 3.30]) {
    cylinder(mesh, [x, 0.67, 1.196], Z, 0.046, 0.019, 'brassDeep', 10)
  }
}

function smoothLoop(points) {
  const sample = (p0, p1, p2, p3, t) => 0.5 * (
    2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
    + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t
  )
  const size = points.length
  return points.flatMap((_, i) => [0, 0.5].map(t => [0, 1].map(k => sample(
    points[(i + size - 1) % size][k], points[i][k], points[(i + 1) % size][k], points[(i + 2) % size][k], t,
  ))))
}

function casting(mesh, z) {
  const outer = smoothLoop([
    [-2.97, 1.39], [-2.92, 1.67], [-2.72, 2.06], [-2.47, 2.46], [-2.25, 2.70],
    [-2.00, 2.78], [-1.69, 2.74], [-1.46, 2.57], [-1.29, 2.29], [-1.11, 1.94],
    [-0.79, 1.64], [-0.43, 1.53], [-0.42, 1.39], [-0.83, 1.36], [-1.81, 1.37], [-2.60, 1.36],
  ])
  const inner = smoothLoop([
    [-2.49, 1.61], [-2.45, 1.73], [-2.35, 1.88], [-2.19, 2.07], [-2.04, 2.20],
    [-1.91, 2.25], [-1.80, 2.23], [-1.69, 2.15], [-1.61, 2.02], [-1.52, 1.85],
    [-1.36, 1.69], [-1.24, 1.61], [-1.26, 1.56], [-1.48, 1.55], [-1.96, 1.55], [-2.36, 1.55],
  ])
  const rings = (fraction, depth) => outer.map((p, i) => [
    p[0] + (inner[i][0] - p[0]) * fraction, p[1] + (inner[i][1] - p[1]) * fraction, z + depth,
  ])
  const sections = [
    [0.075, -0.125, 'greenDeep'], [0, -0.09, 'green'], [0, 0.09, 'greenLight'],
    [0.075, 0.125, 'green'], [0.91, 0.125, 'greenLight'], [1, 0.085, 'greenDeep'],
    [1, -0.085, 'greenDeep'], [0.91, -0.125, 'green'], [0.075, -0.125],
  ]
  for (let s = 0; s < sections.length - 1; s++) {
    const a = rings(sections[s][0], sections[s][1])
    const b = rings(sections[s + 1][0], sections[s + 1][1])
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      const quad = [a[i], a[j], b[j], b[i]]
      mesh.face(quad, sections[s][2], unit(cross(sub(b[i], a[i]), sub(a[j], a[i]))))
    }
  }
}

function flywheel(mesh) {
  const center = [-2.05, 2.14, 1.005]
  const radius = 1.015
  const rim = [
    [-0.122, 0.847, 'greenDeep'], [-0.122, 0.965, 'greenLight'], [-0.085, radius, 'pewter'],
    [0.075, radius, 'steel'], [0.119, 0.982, 'greenLight'], [0.119, 0.950, 'brassDeep'],
    [0.119, 0.936, 'green'], [0.119, 0.866, 'greenLight'], [0.087, 0.837, 'greenDeep'],
    [-0.086, 0.837, 'greenDeep'], [-0.122, 0.847],
  ]
  turned(mesh, center, Z, rim, 72)
  const at = (r, angle, z) => [center[0] + r * Math.cos(angle), center[1] + r * Math.sin(angle), center[2] + z]
  for (let spoke = 0; spoke < 6; spoke++) {
    const sides = []
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      const r = 0.132 + t * 0.726
      const angle = spoke * tau / 6 + 0.29 - 0.29 * Math.sin(Math.PI * t * 0.9)
      const w = (0.065 - 0.020 * Math.sin(Math.PI * t) + 0.022 * (1 - t)) / r
      sides.push([at(r, angle - w, -0.045), at(r, angle + w, -0.045), at(r, angle + w, 0.047), at(r, angle - w, 0.047)])
    }
    for (let i = 0; i + 1 < sides.length; i++) for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4, a = sides[i], b = sides[i + 1]
      const n = j === 2 ? Z : j === 0 ? [0, 0, -1] : unit(cross(sub(a[k], a[j]), sub(b[j], a[j])))
      mesh.face([a[j], b[j], b[k], a[k]], j === 2 ? 'greenLight' : 'greenDeep', n)
    }
  }
  turned(mesh, center, Z, [
    [-0.20, 0, 'greenDeep'], [-0.20, 0.18, 'greenDeep'], [-0.03, 0.218, 'greenLight'],
    [0.10, 0.208, 'green'], [0.16, 0.161, 'brassDeep'], [0.174, 0.143, 'brass'],
    [0.174, 0.099, 'iron'], [0.21, 0.077, 'steel'], [0.21, 0],
  ], 32)
  const crank = at(0.905, 2.48, 0.155)
  cylinder(mesh, crank, Z, 0.078, 0.10, 'brass', 18)
  turned(mesh, add(crank, [0, 0, 0.16]), Z, [
    [-0.12, 0, 'brassDeep'], [-0.12, 0.037, 'brass'], [-0.005, 0.039, 'handle'],
    [0.034, 0.079, 'handle'], [0.18, 0.085, 'handle'], [0.24, 0.060, 'brassDeep'],
    [0.254, 0.040, 'brass'], [0.254, 0],
  ], 18)
}

function printPress(mesh, proofSlot) {
  block(mesh, [-0.96, 1.095, 0.04], [4.52, 0.13, 1.89], 'ironDark', 0.055)
  block(mesh, [-0.96, 1.205, 0.04], [4.38, 0.18, 1.80], 'greenDeep', 0.058)
  block(mesh, [-0.96, 1.322, 0.04], [4.26, 0.11, 1.73], 'green', 0.046)
  for (const z of [-0.61, 0.60]) {
    casting(mesh, z)
    block(mesh, [-1.36, 1.397, z], [3.45, 0.12, 0.34], 'greenLight', 0.046)
    cylinder(mesh, [-2.05, 2.14, z], Z, 0.235, 0.31, 'greenDeep', 28)
    cylinder(mesh, [-2.05, 2.14, z + 0.014], Z, 0.169, 0.35, 'brassDeep', 24)
    cylinder(mesh, [-1.78, 2.54, z], Z, 0.108, 0.29, 'brass', 18)
  }
  cylinder(mesh, [-2.05, 2.14, 0.13], Z, 0.094, 1.86, 'steel', 24)

  // The inclined circular ink plate feeds the pair of rubber rollers beneath it.
  const disc = [-2.28, 2.88, -0.04], discAxis = unit([0.76, 0.61, 0.22])
  rod(mesh, [-2.63, 1.72, -0.15], sub(disc, mul(discAxis, 0.18)), 0.125, 'greenDeep', 18)
  cylinder(mesh, sub(disc, mul(discAxis, 0.107)), discAxis, 0.30, 0.20, 'green', 28)
  turned(mesh, disc, discAxis, [
    [-0.08, 0, 'greenDeep'], [-0.08, 0.74, 'iron'], [-0.045, 0.813, 'pewter'],
    [0.025, 0.821, 'steel'], [0.044, 0.797, 'inkDisc'], [0.044, 0.739, 'pewter'],
    [0.044, 0.726, 'inkDisc'], [0.044, 0],
  ], 64)
  for (const [x, y, r] of [[-1.69, 2.56, 0.112], [-1.52, 2.38, 0.125]]) {
    cylinder(mesh, [x, y, -0.02], Z, 0.055, 1.62, 'brassDeep', 18)
    cylinder(mesh, [x, y, -0.02], Z, r, 1.21, 'darkRubber', 26)
    for (const z of [-0.67, 0.63]) cylinder(mesh, [x, y, z], Z, r + 0.013, 0.083, 'brass', 20)
  }
  for (const z of [-0.57, 0.57]) {
    rod(mesh, [-1.29, 1.50, z], [-0.41, 1.95, z], 0.073, 'greenDeep')
    rod(mesh, [0.78, 1.42, z], [0.70, 1.62, z], 0.075, 'green')
    cylinder(mesh, [-0.46, 1.91, z], Z, 0.087, 0.18, 'brassDeep', 16)
  }

  const tilt = 0.30
  const along = [Math.cos(tilt), -Math.sin(tilt), 0], up = [Math.sin(tilt), Math.cos(tilt), 0]
  const platen = [0.015, 1.83, 0.10], basis = [along, up, Z]
  const place = (l, h, d) => add(platen, transformed([l, h, d], basis))
  block(mesh, platen, [2.34, 0.17, 1.56], 'greenDeep', 0.057, basis)
  block(mesh, place(0, 0.113, 0), [2.27, 0.075, 1.51], 'pewter', 0.025, basis)
  block(mesh, place(0, 0.167, 0), [2.13, 0.057, 1.41], 'iron', 0.02, basis)
  block(mesh, place(0.10, 0.202, 0), [1.89, 0.020, 1.28], 'paper', 0.008, basis)
  if (proofSlot >= 0) {
    const sheet = [[-0.79, 0.56], [-0.79, -0.56], [0.89, -0.56], [0.89, 0.56]].map(
      ([l, d]) => place(l, 0.22, d),
    )
    mesh.face(sheet, proofSlot, up, uvSquare, proofSlot + 1)
  }
  for (const d of [-0.49, 0.49]) {
    block(mesh, place(-0.84, 0.225, d), [0.19, 0.042, 0.105], 'brass', 0.014, basis)
  }
  block(mesh, [-0.48, 1.222, 0.951], [0.59, 0.102, 0.025], 'brassDeep', 0.009)
  for (const x of [-0.72, -0.24]) cylinder(mesh, [x, 1.223, 0.968], Z, 0.018, 0.01, 'brassLight', 10)
  for (const x of [-2.90, 0.97]) for (const z of [-0.67, 0.77]) {
    cylinder(mesh, [x, 1.395, z], Y, 0.049, 0.038, 'brassDeep', 6)
  }
  flywheel(mesh)
}

function rack(mesh) {
  for (const x of [-0.75, 3.56]) {
    block(mesh, [x, 1.068, -1.10], [0.33, 0.075, 0.39], 'brassDeep', 0.025)
    block(mesh, [x, 2.49, -1.13], [0.105, 2.85, 0.14], 'walnut', 0.024)
    cylinder(mesh, [x, 3.86, -1.12], Z, 0.097, 0.19, 'brassDeep', 16)
  }
  rod(mesh, [-0.89, 3.87, -1.09], [3.70, 3.87, -1.09], 0.048, 'brass', 18)
  for (const x of [-0.89, 3.70]) cylinder(mesh, [x, 3.87, -1.09], X, 0.066, 0.060, 'brassDeep', 16)
}

function hangingProof(mesh, proofSlot, slot, count) {
  const spacing = 1.28, width = 1.085, height = width * 1.5
  const cx = 1.405 + (slot - (count - 1) / 2) * spacing
  const top = 3.737 - (slot % 2) * 0.035
  const tilt = [-0.048, 0.032, -0.029][slot]
  const ca = Math.cos(tilt), sa = Math.sin(tilt)
  const at = (u, v, depth = 0) => {
    const x = (u - 0.5) * width, y = -v * height
    const bow = (0.038 + 0.060 * (u - 0.25) ** 2) * v * v + 0.029 * Math.sin((u * 1.1 + slot * 0.2) * Math.PI) * v
    return [cx + x * ca - y * sa, top + x * sa + y * ca, -0.998 + bow + depth]
  }
  const tag = proofSlot + 1
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const uvs = [[col / 4, row / 5], [(col + 1) / 4, row / 5], [(col + 1) / 4, (row + 1) / 5], [col / 4, (row + 1) / 5]]
    const points = uvs.map(([u, v]) => at(u, v))
    mesh.face(points, proofSlot, unit(cross(sub(points[3], points[0]), sub(points[1], points[0]))), uvs, tag)
  }
  for (const [a, b] of [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 1], [1, 1]]]) {
    const p = at(...a), q = at(...b)
    mesh.face([p, q, at(...b, -0.018), at(...a, -0.018)], 'paper', Z, uvSquare, tag)
  }
  // A bent brass hanger passes over the rail and into the sprung paper clip.
  const cz = -0.953
  rod(mesh, [cx - 0.039, top + 0.014, cz - 0.04], [cx - 0.039, 3.906, -1.08], 0.014, 'brassLight', 9)
  rod(mesh, [cx + 0.039, top + 0.014, cz - 0.04], [cx + 0.039, 3.906, -1.08], 0.014, 'brassLight', 9)
  rod(mesh, [cx - 0.039, 3.906, -1.08], [cx + 0.039, 3.906, -1.08], 0.014, 'brass', 9)
  block(mesh, [cx, top - 0.012, cz], [0.167, 0.092, 0.058], 'brassDeep', 0.016)
  cylinder(mesh, [cx, top + 0.029, cz + 0.014], X, 0.025, 0.158, 'brass', 14)
}

function supplies(mesh) {
  const paperBasis = angle => [[Math.cos(angle), 0, -Math.sin(angle)], Y, [Math.sin(angle), 0, Math.cos(angle)]]
  block(mesh, [1.92, 1.095, 0.58], [1.04, 0.13, 1.34], 'paper', 0.018, paperBasis(-0.08))
  block(mesh, [1.91, 1.17, 0.57], [1.03, 0.022, 1.35], 'lightPaper', 0.005, paperBasis(-0.055))
  block(mesh, [1.95, 1.19, 0.55], [1.02, 0.012, 1.33], 'paper', 0.003, paperBasis(-0.13))
  for (const [x, z, radius, height, mat] of [[2.90, -0.52, 0.23, 0.32, 'inkCan'], [3.38, -0.31, 0.17, 0.23, 'greenDeep']]) {
    turned(mesh, [x, 1.033, z], Y, [
      [0, 0, 'pewter'], [0, radius, 'pewter'], [0.025, radius, mat], [height - 0.045, radius - 0.008, 'brassDeep'],
      [height - 0.032, radius + 0.013, 'brass'], [height, radius + 0.014, 'pewter'],
      [height + 0.010, radius - 0.009, mat], [height + 0.010, 0],
    ], 26)
  }
  const roller = [2.88, 1.180, 0.28]
  cylinder(mesh, roller, X, 0.154, 0.55, 'rubber', 24)
  cylinder(mesh, roller, X, 0.056, 0.71, 'brass', 15)
  for (const x of [2.54, 3.22]) {
    rod(mesh, [x, 1.18, 0.28], [x, 1.16, 0.53], 0.028, 'brass', 10)
    rod(mesh, [x, 1.16, 0.53], [2.88, 1.13, 0.64], 0.026, 'brassDeep', 10)
  }
  turned(mesh, [2.88, 1.13, 0.69], Z, [
    [-0.10, 0, 'brass'], [-0.10, 0.040, 'brass'], [0.018, 0.055, 'handle'],
    [0.075, 0.076, 'handle'], [0.36, 0.069, 'handle'], [0.42, 0.047, 'brassDeep'], [0.42, 0],
  ], 18)
}

// Texture slot zero is the platen. The other slots belong to the hanging sheets.
export function buildWorkshop(proofCount) {
  const mesh = new WorkshopMesh()
  bench(mesh)
  printPress(mesh, proofCount ? 0 : -1)
  rack(mesh)
  for (let slot = 0; slot < proofCount; slot++) hangingProof(mesh, slot + 1, slot, proofCount)
  supplies(mesh)
  return mesh.finish()
}
