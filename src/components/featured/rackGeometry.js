export const sheetWidth = 218
export const sheetHeight = sheetWidth * 1.5
export const sheetTop = -142
export const crownHeight = -177
export const floorHeight = 206
export const armStep = 40
const frontDepth = 20
const radians = angle => angle * Math.PI / 180
export const wrapIndex = (index, count) => ((index % count) + count) % count

export function nearestTurn(index, turn, count, preferred = 1) {
  if (!count) return 0
  let distance = wrapIndex(index - turn, count)
  if (distance > count / 2 || (distance === count / 2 && preferred < 0)) distance -= count
  return turn + distance
}

export function neighboringSheets(projects, turn, extraSide) {
  const count = Math.min(projects.length, 5)
  if (!count) return []
  const left = Math.floor((count - 1) / 2) + Number(count % 2 === 0 && extraSide < 0)
  return Array.from({ length: count }, (_, position) => {
    const offset = position - left
    const station = turn + offset
    const index = wrapIndex(station, projects.length)
    return { offset, station, index, project: projects[index] }
  })
}

const spread = width => Math.max(0, Math.min(1, (width - 400) / 180))
export const rackRadius = width => 229 + 96 * spread(width)
export const rackFootprint = width => 465 + 151 * spread(width)

export const pivotDepth = radius => frontDepth - radius

// Project the physical paper onto the horizontal plane, along the lamp's rays.
function castToFloor(x, y, z, yaw, lean) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sr = Math.sin(lean), cr = Math.cos(lean)
  const across = [cy * cr, sr, -sy * cr], down = [-cy * sr, cr, sy * sr]
  const rayX = 0.34, rayZ = -0.56
  const left = [x - across[0] * sheetWidth / 2, y - across[1] * sheetWidth / 2, z - across[2] * sheetWidth / 2]
  const values = [
    across[0] - rayX * across[1], 0, across[2] - rayZ * across[1], 0,
    down[0] - rayX * down[1], 0, down[2] - rayZ * down[1], 0,
    0, -1, 0, 0,
    left[0] + rayX * (floorHeight - left[1]), floorHeight, left[2] + rayZ * (floorHeight - left[1]), 1,
  ]
  return 'matrix3d(' + values.join(',') + ')'
}

export function sheetPose(offset, index, radius) {
  const angle = radians(armStep * offset)
  const x = radius * Math.sin(angle)
  // The front hanger slides forward on its swivel so neighboring paper edges clear it.
  const extension = 33 * Math.max(0, 1 - Math.abs(offset)) ** 2
  const z = pivotDepth(radius) + radius * Math.cos(angle) + extension
  const lean = [-1.7, 1.2, -0.6, 2.1, -1][index % 5]
  const y = sheetTop + [0, 3, -2, 1, -1][index % 5]
  const yaw = Math.max(-78, Math.min(78, offset * 34.5 - 2))
  return {
    transform: 'translate3d(' + x + 'px,' + y + 'px,' + z + 'px) rotateY(' + yaw + 'deg) rotateZ(' + lean + 'deg)',
    shadow: castToFloor(x, y, z, radians(yaw), radians(lean)),
  }
}

export function supportLeg(x, z, radius) {
  const start = [0, 179, pivotDepth(radius)]
  const dx = x, dy = floorHeight - 3 - start[1], dz = z - start[2]
  const yaw = Math.atan2(-dz, dx), slope = Math.atan2(dy, Math.hypot(dx, dz))
  return {
    width: Math.hypot(dx, dy, dz) + 'px',
    transform: 'translate3d(0,' + start[1] + 'px,' + start[2] + 'px) rotateY(' + yaw + 'rad) rotateZ(' + slope + 'rad)',
  }
}
