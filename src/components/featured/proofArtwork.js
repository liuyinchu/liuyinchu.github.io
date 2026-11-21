const paper = '#f3e9d5'
const navy = '#252b3b'
const brass = '#eac684'

function path(ctx, points, close = false) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  if (close) ctx.closePath()
}

function platform(ctx, ink) {
  const ring = (y, rx, ry) => Array.from({ length: 6 }, (_, i) => {
    const angle = i * Math.PI / 3 + Math.PI / 6
    return [120 + Math.cos(angle) * rx, y + Math.sin(angle) * ry]
  })

  for (const y of [196, 149, 101]) {
    const top = ring(y, 76, 34)
    const bottom = ring(y + 9, 76, 34)
    for (let i = 0; i < 3; i++) {
      path(ctx, [top[i], top[i + 1], bottom[i + 1], bottom[i]], true)
      ctx.fillStyle = '#527773'
      ctx.fill()
      ctx.strokeStyle = navy
      ctx.stroke()
    }
    path(ctx, top, true)
    ctx.fillStyle = ink
    ctx.fill()
    ctx.strokeStyle = paper
    ctx.stroke()
    path(ctx, ring(y, 51, 22), true)
    ctx.fillStyle = navy
    ctx.fill()
    ctx.strokeStyle = '#658681'
    ctx.stroke()
    for (let i = 0; i < 6; i++) {
      const [x, py] = top[i]
      ctx.beginPath()
      ctx.ellipse(120 + (x - 120) * .82, y + (py - y) * .82, 3, 1.6, 0, 0, Math.PI * 2)
      ctx.fillStyle = navy
      ctx.fill()
    }
  }
  ctx.setLineDash([3, 4])
  ctx.strokeStyle = brass
  for (const i of [0, 2, 4]) {
    path(ctx, [ring(78, 73, 32)[i], ring(218, 73, 32)[i]])
    ctx.stroke()
  }
  ctx.setLineDash([])
}

function layers(ctx, ink) {
  for (let i = 14; i >= 0; i--) {
    const y = 74 + i * 7
    ctx.beginPath()
    ctx.moveTo(39, y + 29)
    ctx.bezierCurveTo(63, y + 35, 89, y - 29, 120, y - 8)
    ctx.bezierCurveTo(155, y + 18, 169, y + 25, 201, y - 17)
    ctx.lineTo(201, y + 5)
    ctx.bezierCurveTo(168, y + 47, 148, y + 35, 119, y + 14)
    ctx.bezierCurveTo(88, y - 9, 64, y + 54, 39, y + 50)
    ctx.closePath()
    ctx.fillStyle = i % 5 === 0 ? ink : '#39364b'
    ctx.fill()
    ctx.strokeStyle = ink
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
}

function signal(ctx, ink) {
  const heights = [8, 11, 7, 23, 14, 19, 12, 8, 32, 68, 29, 44, 16, 23, 11, 22, 64, 28, 39, 12, 24, 31, 15, 24, 10]
  for (let band = 0; band < 3; band++) {
    const points = heights.map((value, i) => [35 + i * 7, 133 + band * 38 - value * (1 - band * .16)])
    path(ctx, [...points, [203, 224], [35, 224]], true)
    ctx.fillStyle = ['#5b4347', '#493d48', '#344052'][band]
    ctx.fill()
    path(ctx, points)
    ctx.strokeStyle = [ink, brass, '#86adb8'][band]
    ctx.lineWidth = band ? 1.5 : 3
    ctx.stroke()
  }
}

// All three surfaces use the same cropped artwork. Entries without a cover keep a printable plate.
export function drawProofArt(ctx, project, index, width, height, coverImage) {
  const iw = coverImage?.naturalWidth || coverImage?.width
  const ih = coverImage?.naturalHeight || coverImage?.height
  if (iw && ih) {
    const scale = Math.max(width / iw, height / ih)
    const sw = width / scale, sh = height / scale
    ctx.drawImage(coverImage, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, width, height)
    return
  }
  const ink = project.ink || ['#9dc9b6', '#c6accf', '#d6a481'][index % 3]
  ctx.save()
  ctx.scale(width / 206, height / 208)
  ctx.translate(-17, -42)
  ctx.fillStyle = navy
  ctx.fillRect(17, 42, 206, 208)
  ctx.beginPath()
  ctx.rect(17, 42, 206, 208)
  ctx.clip()
  ctx.fillStyle = '#4a5260'
  for (let x = 24; x < 223; x += 8) {
    for (let y = 47; y < 250; y += 8) ctx.fillRect(x, y, 1, 1)
  }
  ctx.lineJoin = 'round'
  const motifs = { platform, layers, signal }
  const paint = motifs[project.motif] || [platform, layers, signal][index % 3]
  paint(ctx, ink)
  ctx.restore()
}

export function drawProof(ctx, project, index, width, height, coverImage) {
  const ink = project.ink || '#a7caba'
  ctx.save()
  ctx.scale(width / 240, height / 360)
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 240, 360)
  ctx.fillStyle = navy
  ctx.font = 'bold 11px ui-monospace, monospace'
  ctx.fillText('Nº ' + String(index + 1).padStart(2, '0'), 12, 22)
  ctx.textAlign = 'right'
  ctx.fillText(project.category || '精选项目', 228, 22, 145)
  ctx.textAlign = 'left'
  ctx.save()
  ctx.translate(12, 33)
  drawProofArt(ctx, project, index, 216, 229, coverImage)
  ctx.restore()
  ctx.fillStyle = navy
  ctx.font = 'bold 21px Georgia, "Songti SC", serif'
  ctx.fillText(project.name, 12, 294, 216)
  ctx.fillRect(12, 309, 216, 1)
  ctx.font = '10px ui-monospace, monospace'
  ctx.fillText(project.id, 12, 334, 165)
  for (const [i, color] of [ink, brass, navy].entries()) {
    ctx.fillStyle = color
    ctx.fillRect(198 + i * 10, 326, 9, 7)
  }
  ctx.restore()
}
