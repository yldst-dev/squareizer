import type { BitmapSource } from "@/lib/types"

const DEFAULT_SIZE = 24

const isBrowser = () => typeof window !== "undefined" && typeof document !== "undefined"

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
  canvas.getContext("2d", { willReadFrequently: false } as CanvasRenderingContext2DSettings | undefined)

export interface BlurResult {
  dataUrl: string
  width: number
  height: number
}

export function generateBlurDataUrl(source: BitmapSource, size = DEFAULT_SIZE): BlurResult | null {
  const aspect = source.width / (source.height || 1)
  const width = Math.max(1, Math.round(size * aspect))
  const height = Math.max(1, size)

  const canvas = createCanvas(width, height)
  if (!canvas) {
    return null
  }

  const ctx = getContext(canvas)
  if (!ctx) {
    return null
  }

  ctx.filter = "blur(6px)"
  ctx.drawImage(source, 0, 0, width, height)

  const dataUrl = canvas.toDataURL("image/jpeg", 0.6)
  return { dataUrl, width, height }
}
