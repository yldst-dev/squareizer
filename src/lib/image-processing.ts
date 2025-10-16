import type {
  BackgroundTone,
  BitmapSource,
  DownloadUrl,
  TargetRatio,
  TargetRatioId,
} from "./types"

export const TARGET_RATIOS: Record<TargetRatioId, TargetRatio> = {
  "1:1": { id: "1:1", label: "1 × 1", aspect: 1 },
  "3:4": { id: "3:4", label: "3 × 4", aspect: 3 / 4 },
}

const BACKGROUND_MAP: Record<BackgroundTone, string> = {
  white: "#ffffff",
  black: "#000000",
}

const loadImageFromFile = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("이미지를 불러오는 데 실패했습니다."))
    }
    image.src = url
  })

export async function imageFileToBitmap(file: File): Promise<BitmapSource> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file)
    } catch (error) {
      console.warn("createImageBitmap 호출에 실패하여 폴백 경로를 사용합니다.", error)
    }
  }

  const image = await loadImageFromFile(file)
  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  if (!width || !height) {
    throw new Error("이미지 크기를 확인할 수 없습니다.")
  }

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    throw new Error("Failed to acquire drawing context.")
  }
  ctx.drawImage(image, 0, 0, width, height)
  return canvas
}

export function fitWithinAspect(
  width: number,
  height: number,
  targetAspect: number,
) {
  const targetWidth = Math.max(width, targetAspect * height)
  const targetHeight = targetWidth / targetAspect

  return {
    width: Math.round(targetWidth),
    height: Math.round(targetHeight),
  }
}

export async function renderWithBackground(
  bitmap: BitmapSource,
  options: {
    ratio: TargetRatio
    background: BackgroundTone
    maxSide?: number
    mimeType?: string
    quality?: number
  },
): Promise<{ blob: Blob; width: number; height: number }> {
  const { ratio, background, maxSide = 4096, mimeType = "image/png" } = options
  const { width: targetWidth, height: targetHeight } = fitWithinAspect(
    bitmap.width,
    bitmap.height,
    ratio.aspect,
  )

  const scale =
    Math.min(targetWidth / bitmap.width, targetHeight / bitmap.height, 1) || 1
  let outputWidth = targetWidth
  let outputHeight = targetHeight

  if (Math.max(targetWidth, targetHeight) > maxSide) {
    const limiter = maxSide / Math.max(targetWidth, targetHeight)
    outputWidth = Math.round(targetWidth * limiter)
    outputHeight = Math.round(targetHeight * limiter)
  }

  const canvas = document.createElement("canvas")
  canvas.width = outputWidth
  canvas.height = outputHeight
  const ctx = canvas.getContext("2d")

  if (!ctx) {
    throw new Error("Failed to acquire drawing context.")
  }

  ctx.fillStyle = BACKGROUND_MAP[background]
  ctx.fillRect(0, 0, outputWidth, outputHeight)

  const drawWidth = Math.round(bitmap.width * scale)
  const drawHeight = Math.round(bitmap.height * scale)
  const drawX = Math.floor((outputWidth - drawWidth) / 2)
  const drawY = Math.floor((outputHeight - drawHeight) / 2)

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(bitmap, drawX, drawY, drawWidth, drawHeight)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result)
        } else {
          reject(new Error("Failed to convert canvas to Blob."))
        }
      },
      mimeType,
      options.quality,
    )
  })

  return {
    blob,
    width: outputWidth,
    height: outputHeight,
  }
}

export function createDownloadUrl(
  blob: Blob,
  originalName: string,
  ratio: TargetRatioId,
  background: BackgroundTone,
): DownloadUrl {
  const url = URL.createObjectURL(blob)
  const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "")
  const safeName = nameWithoutExt
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "") || "image"
  const ratioSuffix = ratio === "1:1" ? "square" : "3x4"
  const filename = `${safeName}-${ratioSuffix}-${background}.png`

  return {
    url,
    filename,
  }
}

export function inferDefaultRatio(bitmap: BitmapSource): TargetRatioId {
  const aspect = bitmap.width / bitmap.height
  const differenceFromSquare = Math.abs(aspect - 1)
  return differenceFromSquare < 0.15 ? "1:1" : "3:4"
}

export function revokeDownloadUrl(previous?: string) {
  if (previous) {
    URL.revokeObjectURL(previous)
  }
}
