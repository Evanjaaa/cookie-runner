import { VIEW, GROUND_Y } from '../../src/config.js'
import { placed } from '../../src/render/scenery.js'
import { meadowSprite } from '../../src/render/meadow.js'

const { W, H } = VIEW
const scale = matchMedia('(max-width: 760px)').matches ? 1 : 1.5
const specs = { SKY: 1/8, FAR: 1/4, MIDDLE: 1/2, NEAR: 3/4, GROUND: 1 }
const tile = W / 2

// Cache the visible height only. Render from the same source across tile edges.
async function prepareLayer([name, speed]) {
  const ground = name === 'GROUND'
  const y = ground ? GROUND_Y : 0
  const height = ground ? H - GROUND_Y : GROUND_Y
  const width = ground ? W : W + speed * 7680
  const image = new Image()
  image.src = new URL('./layers/' + name + '.svg', import.meta.url)
  await image.decode()
  const tiles = []
  for (let i = 0; i < width / tile; i++) {
    tiles.push(meadowSprite('sunshine-v3-' + scale + '-' + name + '-' + i,
      tile * scale, height * scale, ctx => {
        ctx.scale(scale, scale)
        ctx.drawImage(image, -i * tile, 0, width, ground ? height : H)
      }))
  }
  return { name, speed, y, height, tiles, ground }
}

export async function prepareScene(canvas) {
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  const layers = []
  for (const entry of Object.entries(specs)) layers.push(await prepareLayer(entry))
  return (distance, hidden) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const { name, speed, y, tiles, ground } of layers) {
      if (hidden.has(name)) continue
      placed(distance, speed, tile, 0, (i, x) => {
        if (x >= W || x <= -tile) return
        const image = tiles[ground ? i % tiles.length : i]
        if (image) ctx.drawImage(image, Math.round(x * scale), y * scale)
      })
    }
  }
}
