import { buildWorkshop } from './workshopModel.js'

const normalize = v => {
  const length = Math.hypot(...v)
  return v.map(n => n / length)
}
const light = normalize([-0.57, 1.13, 0.82])
const fill = normalize([0.75, 0.35, -0.30])
const lightRight = normalize([light[2], 0, -light[0]])
const lightUp = [
  light[1] * lightRight[2],
  light[2] * lightRight[0] - light[0] * lightRight[2],
  -light[1] * lightRight[0],
]
const shadowSize = 480
const grainWidth = 256
const grainHeight = 96

function woodGrain() {
  const data = new Uint8Array(grainWidth * grainHeight)
  for (let y = 0; y < grainHeight; y++) for (let x = 0; x < grainWidth; x++) {
    const u = x / grainWidth, v = y / grainHeight
    const bend = v + 0.035 * Math.sin(u * 5.8 + 5 * v) + 0.012 * Math.sin(u * 12 + 9 * v)
    const growth = Math.cos(bend * 67 + 1.1 * Math.sin(bend * 32 + u * 2))
    const pore = Math.max(0, Math.cos(bend * 192 + 1.7 * Math.sin(bend * 69))) ** 6
    const fiber = Math.sin(307 * v + 7 * Math.sin(2 + u * 6)) * Math.cos(11 * u + v)
    data[y * grainWidth + x] = Math.round(246 + 4.2 * growth - 7.2 * pore + 2.8 * fiber)
  }
  return data
}

function proofTexture(project, index, drawProof, coverImage) {
  const source = document.createElement('canvas')
  source.width = 320
  source.height = 480
  const brush = source.getContext('2d', { willReadFrequently: true })
  drawProof(brush, project, index, source.width, source.height, coverImage)
  const levels = []
  let image = source
  while (image.width >= 20) {
    const ctx = image.getContext('2d', { willReadFrequently: true })
    levels.push({ width: image.width, height: image.height, data: ctx.getImageData(0, 0, image.width, image.height).data })
    if (image.width === 20) break
    const next = document.createElement('canvas')
    next.width = image.width / 2
    next.height = image.height / 2
    const small = next.getContext('2d', { willReadFrequently: true })
    small.drawImage(image, 0, 0, next.width, next.height)
    image = next
  }
  return levels
}

function projectVertices(vertices, right, vertical, toward, coords) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (let v = 0, i = 0; v < vertices.length; v += 8, i += 3) {
    const x = vertices[v], y = vertices[v + 1], z = vertices[v + 2]
    const px = x * right[0] + y * right[1] + z * right[2]
    const py = x * vertical[0] + y * vertical[1] + z * vertical[2]
    coords[i] = px
    coords[i + 1] = py
    coords[i + 2] = x * toward[0] + y * toward[1] + z * toward[2]
    minX = Math.min(minX, px)
    maxX = Math.max(maxX, px)
    minY = Math.min(minY, py)
    maxY = Math.max(maxY, py)
  }
  return { minX, maxX, minY, maxY }
}

function transformFrame(coords, scale, tx, ty) {
  for (let i = 0; i < coords.length; i += 3) {
    coords[i] = coords[i] * scale + tx
    coords[i + 1] = coords[i + 1] * scale + ty
  }
}

// The key light sees the same world geometry as the camera. This depth map stays
// fixed while the visitor turns the scene, including the shadows on the timber.
function makeShadowMap(mesh) {
  const size = shadowSize
  const coords = new Float32Array(mesh.vertices.length / 8 * 3)
  const bounds = projectVertices(mesh.vertices, lightRight, lightUp, light, coords)
  const scale = (size - 8) / Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY)
  transformFrame(coords, scale, size / 2 - (bounds.minX + bounds.maxX) * scale / 2, size / 2 - (bounds.minY + bounds.maxY) * scale / 2)
  const depth = new Float32Array(size * size)
  depth.fill(-Infinity)
  const indices = mesh.triangles
  for (let t = 0; t < indices.length; t += 5) {
    const a = indices[t] * 3, b = indices[t + 1] * 3, c = indices[t + 2] * 3
    const x = coords[a], y = coords[a + 1], z = coords[a + 2]
    const x1 = coords[b] - x, y1 = coords[b + 1] - y, z1 = coords[b + 2] - z
    const x2 = coords[c] - x, y2 = coords[c + 1] - y, z2 = coords[c + 2] - z
    const area = x1 * y2 - y1 * x2
    if (Math.abs(area) < 0.002) continue
    const left = Math.max(0, Math.ceil(Math.min(x, x + x1, x + x2) - 0.5))
    const right = Math.min(size - 1, Math.floor(Math.max(x, x + x1, x + x2) - 0.5))
    const top = Math.max(0, Math.ceil(Math.min(y, y + y1, y + y2) - 0.5))
    const bottom = Math.min(size - 1, Math.floor(Math.max(y, y + y1, y + y2) - 0.5))
    const ux = y2 / area, uy = -x2 / area, vx = -y1 / area, vy = x1 / area
    const firstU = (left + 0.5 - x) * ux + (top + 0.5 - y) * uy
    const firstV = (left + 0.5 - x) * vx + (top + 0.5 - y) * vy
    for (let py = top; py <= bottom; py++) {
      let u = firstU + (py - top) * uy, v = firstV + (py - top) * vy
      for (let px = left, p = py * size + left; px <= right; px++, p++, u += ux, v += vx) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
        const d = z + u * z1 + v * z2
        if (d > depth[p]) depth[p] = d
      }
    }
  }
  return { coords, depth }
}

function lighting(vertices, toward, shade) {
  const half = normalize(light.map((n, i) => n + toward[i]))
  for (let v = 0, i = 0; v < vertices.length; v += 8, i += 4) {
    const x = vertices[v + 3], y = vertices[v + 4], z = vertices[v + 5]
    const sun = Math.max(0, x * light[0] + y * light[1] + z * light[2])
    const side = Math.max(0, x * fill[0] + y * fill[1] + z * fill[2])
    const facing = x * toward[0] + y * toward[1] + z * toward[2]
    const gloss = Math.max(0, x * half[0] + y * half[1] + z * half[2])
    shade[i] = 0.58 + 0.10 * (0.5 + y * 0.5) + 0.095 * side + 0.025 * (1 - Math.max(0, facing))
    shade[i + 1] = sun * 0.45
    shade[i + 2] = gloss ** 24 * 68 + gloss ** 5 * 8
    shade[i + 3] = facing
  }
}

function chooseMip(levels, ux, uy, vx, vy, u1, u2, v1, v2) {
  const w = levels[0].width, h = levels[0].height
  const dx = Math.hypot((ux * u1 + vx * u2) * w, (ux * v1 + vx * v2) * h)
  const dy = Math.hypot((uy * u1 + vy * u2) * w, (uy * v1 + vy * v2) * h)
  const level = Math.min(levels.length - 1, Math.max(0, Math.floor(Math.log2(Math.max(dx, dy, 1)))))
  return levels[level]
}

function renderSurfaces(mesh, camera, shade, shadow, materials, grain, frame) {
  const { width, height, depth, pixels, picking } = frame
  const texcoords = mesh.vertices, indices = mesh.triangles, sunMap = shadow.depth, sunCoords = shadow.coords
  for (let t = 0; t < indices.length; t += 5) {
    const ia = indices[t], ib = indices[t + 1], ic = indices[t + 2]
    const la = ia * 4, lb = ib * 4, lc = ic * 4
    if (shade[la + 3] + shade[lb + 3] + shade[lc + 3] <= -0.001) continue
    const a = ia * 3, b = ib * 3, c = ic * 3
    const x = camera[a], y = camera[a + 1], z = camera[a + 2]
    const x1 = camera[b] - x, y1 = camera[b + 1] - y, z1 = camera[b + 2] - z
    const x2 = camera[c] - x, y2 = camera[c + 1] - y, z2 = camera[c + 2] - z
    const area = x1 * y2 - y1 * x2
    if (Math.abs(area) < 0.003) continue
    const left = Math.max(0, Math.ceil(Math.min(x, x + x1, x + x2) - 0.5))
    const right = Math.min(width - 1, Math.floor(Math.max(x, x + x1, x + x2) - 0.5))
    const top = Math.max(0, Math.ceil(Math.min(y, y + y1, y + y2) - 0.5))
    const bottom = Math.min(height - 1, Math.floor(Math.max(y, y + y1, y + y2) - 0.5))
    if (left > right || top > bottom) continue
    const ux = y2 / area, uy = -x2 / area, vx = -y1 / area, vy = x1 / area
    const startU = (left + 0.5 - x) * ux + (top + 0.5 - y) * uy
    const startV = (left + 0.5 - x) * vx + (top + 0.5 - y) * vy
    const amb = shade[la], a1 = shade[lb] - amb, a2 = shade[lc] - amb
    const sun = shade[la + 1], k1 = shade[lb + 1] - sun, k2 = shade[lc + 1] - sun
    const gloss = shade[la + 2], g1 = shade[lb + 2] - gloss, g2 = shade[lc + 2] - gloss
    const sx = sunCoords[a], sx1 = sunCoords[b] - sx, sx2 = sunCoords[c] - sx
    const sy = sunCoords[a + 1], sy1 = sunCoords[b + 1] - sy, sy2 = sunCoords[c + 1] - sy
    const sz = sunCoords[a + 2], sz1 = sunCoords[b + 2] - sz, sz2 = sunCoords[c + 2] - sz
    const tu = texcoords[ia * 8 + 6], u1 = texcoords[ib * 8 + 6] - tu, u2 = texcoords[ic * 8 + 6] - tu
    const tv = texcoords[ia * 8 + 7], v1 = texcoords[ib * 8 + 7] - tv, v2 = texcoords[ic * 8 + 7] - tv
    const material = materials[indices[t + 3]], tag = indices[t + 4]
    const { r, g, b: blue, shine, timber, levels } = material
    const mip = levels ? chooseMip(levels, ux, uy, vx, vy, u1, u2, v1, v2) : null
    for (let py = top; py <= bottom; py++) {
      let u = startU + (py - top) * uy, v = startV + (py - top) * vy
      for (let px = left, p = py * width + left; px <= right; px++, p++, u += ux, v += vx) {
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue
        const d = z + u * z1 + v * z2
        if (d <= depth[p]) continue
        depth[p] = d
        picking[p] = tag
        let direct = sun + u * k1 + v * k2
        let lit = 1
        if (direct > 0.015) {
          const tx = sx + u * sx1 + v * sx2, ty = sy + u * sy1 + v * sy2
          const at = (ty | 0) * shadowSize + (tx | 0)
          const threshold = sz + u * sz1 + v * sz2 + 0.028 + 0.015 * (1 - direct * 2)
          lit -= 0.195 * (
            (sunMap[at] > threshold) + (sunMap[at + 1] > threshold)
            + (sunMap[at + shadowSize] > threshold) + (sunMap[at + shadowSize + 1] > threshold)
          )
        }
        let ambient = amb + u * a1 + v * a2
        direct *= lit
        let red = r, green = g, cobalt = blue
        if (mip || timber) {
          const uu = Math.min(1, Math.max(0, tu + u * u1 + v * u2))
          const vv = Math.min(1, Math.max(0, tv + u * v1 + v * v2))
          if (mip) {
            const mx = uu * (mip.width - 1), my = vv * (mip.height - 1)
            const ix = mx | 0, iy = my | 0
            const at = (iy * mip.width + ix) * 4
            const next = ix + 1 < mip.width ? at + 4 : at
            const below = iy + 1 < mip.height ? mip.width * 4 : 0
            const fx = mx - ix, fy = my - iy, data = mip.data
            const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy
            red = data[at] * w00 + data[next] * w10 + data[at + below] * w01 + data[next + below] * w11
            green = data[at + 1] * w00 + data[next + 1] * w10 + data[at + below + 1] * w01 + data[next + below + 1] * w11
            cobalt = data[at + 2] * w00 + data[next + 2] * w10 + data[at + below + 2] * w01 + data[next + below + 2] * w11
            ambient = 0.45 + 0.55 * ambient
            direct *= 0.64
          } else {
            const fiber = grain[((vv * (grainHeight - 1)) | 0) * grainWidth + ((uu * (grainWidth - 1)) | 0)] / 248
            red *= fiber
            green *= fiber
            cobalt *= fiber
          }
        }
        const shineValue = (gloss + g1 * u + g2 * v) * shine * lit
        const out = p * 4
        pixels[out] = red * (ambient * 0.987 + direct * 1.06) + shineValue
        pixels[out + 1] = green * (ambient * 1.002 + direct * 1.01) + shineValue * 0.98
        pixels[out + 2] = cobalt * (ambient * 1.055 + direct * 0.93) + shineValue * 0.89
        pixels[out + 3] = 255
      }
    }
  }
}

function floorShadows(ctx, right, vertical, scale, tx, ty) {
  const ellipse = (x, z, rx, rz, opacity) => {
    const cx = (right[0] * x + right[2] * z) * scale + tx
    const cy = (vertical[0] * x + vertical[2] * z) * scale + ty
    ctx.save()
    ctx.transform(right[0] * rx * scale, vertical[0] * rx * scale, right[2] * rz * scale, vertical[2] * rz * scale, cx, cy)
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    shadow.addColorStop(0, 'rgba(10, 10, 23,' + opacity + ')')
    shadow.addColorStop(0.62, 'rgba(12, 12, 26,' + (opacity * 0.57) + ')')
    shadow.addColorStop(1, 'rgba(13, 12, 28, 0)')
    ctx.fillStyle = shadow
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  ellipse(0.19, -0.09, 4.9, 2.36, 0.53)
  for (const x of [-3.3, 3.3]) for (const z of [-1.08, 1.08]) ellipse(x, z, 0.55, 0.53, 0.63)
}

export function workshopProjectSlots(projects, selectedId) {
  if (!projects.length) return []
  const count = Math.min(projects.length, 3)
  const active = Math.max(0, projects.findIndex(project => project.id === selectedId))
  const start = Math.max(0, Math.min(active - 1, projects.length - count))
  return [active, ...Array.from({ length: count }, (_, slot) => start + slot)]
}

export function createWorkshopRenderer(canvas, drawProof) {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return null
  const layer = document.createElement('canvas')
  const staging = layer.getContext('2d', { alpha: true })
  const grain = woodGrain()
  let frame, mesh, materials, shadow, camera, shade
  let proofCount = -1, projectSlots = [], textures = new Map()

  function setProjects(projects, selectedId, covers) {
    projectSlots = workshopProjectSlots(projects, selectedId)
    const count = Math.min(projects.length, 3)
    if (count !== proofCount) {
      proofCount = count
      mesh = buildWorkshop(count)
      shadow = makeShadowMap(mesh)
      const vertexCount = mesh.vertices.length / 8
      camera = new Float32Array(vertexCount * 3)
      shade = new Float32Array(vertexCount * 4)
    }
    const visibleTextures = new Map()
    const getTexture = slot => {
      const index = projectSlots[slot], project = projects[index]
      const key = JSON.stringify([index, project])
      const image = covers?.get(project.cover)
      let sheet = visibleTextures.get(key) ?? textures.get(key)
      if (!sheet || sheet.image !== image) {
        sheet = { image, levels: proofTexture(project, index, drawProof, image) }
      }
      visibleTextures.set(key, sheet)
      return sheet.levels
    }
    materials = mesh.materials.map(({ color, shine, texture }) => {
      const rgb = parseInt(color.slice(1), 16)
      return {
        r: rgb >> 16, g: (rgb >> 8) & 255, b: rgb & 255, shine,
        timber: texture === 'grain',
        levels: typeof texture === 'number' ? getTexture(texture) : null,
      }
    })
    textures = visibleTextures
  }

  function render(cssWidth, cssHeight, yaw, pitch, moving = false) {
    if (!mesh || cssWidth < 1 || cssHeight < 1) return
    const ratio = moving ? Math.min(1, 560 / cssWidth) : Math.min(2, Math.max(1.35, window.devicePixelRatio || 1), 1250 / cssWidth)
    const width = Math.max(1, Math.round(cssWidth * ratio)), height = Math.max(1, Math.round(cssHeight * ratio))
    if (!frame || frame.width !== width || frame.height !== height) {
      canvas.width = layer.width = width
      canvas.height = layer.height = height
      const bitmap = staging.createImageData(width, height)
      frame = { width, height, bitmap, pixels: bitmap.data, depth: new Float32Array(width * height), picking: new Uint32Array(width * height) }
    }
    frame.pixels.fill(0)
    frame.depth.fill(-Infinity)
    frame.picking.fill(0)
    const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch)
    const right = [cy, 0, -sy], vertical = [sy * sp, -cp, cy * sp], toward = [sy * cp, sp, cy * cp]
    const bounds = projectVertices(mesh.vertices, right, vertical, toward, camera)
    const spanX = bounds.maxX - bounds.minX, spanY = bounds.maxY - bounds.minY
    const pad = Math.min(width, height) * 0.023
    const bottom = pad + height * 0.024
    const scale = Math.min((width - 2 * pad) / spanX, (height - pad - bottom) / spanY)
    const tx = (width - spanX * scale) / 2 - bounds.minX * scale
    const ty = (height + pad - bottom - spanY * scale) / 2 - bounds.minY * scale
    transformFrame(camera, scale, tx, ty)
    lighting(mesh.vertices, toward, shade)
    renderSurfaces(mesh, camera, shade, shadow, materials, grain, frame)
    frame.projectSlots = projectSlots
    staging.putImageData(frame.bitmap, 0, 0)
    ctx.clearRect(0, 0, width, height)
    floorShadows(ctx, right, vertical, scale, tx, ty)
    ctx.drawImage(layer, 0, 0)
  }

  function pick(relativeX, relativeY) {
    if (!frame || relativeX < 0 || relativeX >= 1 || relativeY < 0 || relativeY >= 1) return -1
    const tag = frame.picking[Math.floor(relativeY * frame.height) * frame.width + Math.floor(relativeX * frame.width)]
    return tag ? frame.projectSlots[tag - 1] : -1
  }

  return { setProjects, render, pick }
}
