import type { BitmapSource, PaletteInfo } from "@/lib/types"

const SAMPLE_SIZE = 16

const isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined"

const toCss = (r: number, g: number, b: number) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`

const createCanvas = (width: number, height: number) => {
  if (!isBrowser()) {
    return null
  }
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  return canvas
}

const getContext = (canvas: HTMLCanvasElement) =>
  canvas.getContext("2d", { willReadFrequently: true } as CanvasRenderingContext2DSettings | undefined)

export function extractAveragePalette(source: BitmapSource): PaletteInfo | null {
  const canvas = createCanvas(SAMPLE_SIZE, SAMPLE_SIZE)
  if (!canvas) {
    return null
  }

  const ctx = getContext(canvas)
  if (!ctx) {
    return null
  }

  ctx.clearRect(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
  ctx.drawImage(source, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)

  const imageData = ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
  const { data } = imageData

  let total = 0
  let r = 0
  let g = 0
  let b = 0

  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3] / 255
    if (alpha === 0) {
      continue
    }
    r += data[index] * alpha
    g += data[index + 1] * alpha
    b += data[index + 2] * alpha
    total += alpha
  }

  if (total === 0) {
    return null
  }

  const avgR = r / total
  const avgG = g / total
  const avgB = b / total

  const background = toCss(avgR, avgG, avgB)
  const linearR = avgR / 255
  const linearG = avgG / 255
  const linearB = avgB / 255

  const luminance = 0.2126 * linearR + 0.7152 * linearG + 0.0722 * linearB
  const isDark = luminance < 0.45
  const foreground = isDark ? "rgb(255 255 255)" : "rgb(17 17 17)"

  return {
    background,
    foreground,
    isDark,
  }
}
