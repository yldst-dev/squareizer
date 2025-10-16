export type TargetRatioId = "1:1" | "3:4"

export interface TargetRatio {
  id: TargetRatioId
  label: string
  aspect: number
}

export type BackgroundTone = "white" | "black"

export interface DownloadUrl {
  url: string
  filename: string
}

export type BitmapSource = ImageBitmap | HTMLCanvasElement

export type ProcessStatus = "pending" | "processing" | "ready" | "error"

export type QueueStatus = "idle" | "processing" | "paused"

export interface PaletteInfo {
  background: string
  foreground: string
  isDark: boolean
}

export interface BlurPlaceholder {
  dataUrl: string
  width: number
  height: number
}

export interface ProcessedImageState {
  id: string
  name: string
  ratio?: TargetRatioId
  background: BackgroundTone
  status: ProcessStatus
  error?: string
  width?: number
  height?: number
  url?: string
  blob?: Blob
  downloadName?: string
  palette?: PaletteInfo
  placeholder?: BlurPlaceholder
  queueState?: QueueStatus
}
