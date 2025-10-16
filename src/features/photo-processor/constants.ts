import type { BackgroundTone, QueueStatus, TargetRatioId } from "@/lib/types"

export const DEFAULT_RATIO: TargetRatioId = "1:1"
export const DEFAULT_BACKGROUND: BackgroundTone = "white"

export const RATIO_OPTIONS: TargetRatioId[] = ["1:1", "3:4"]
export const BACKGROUND_OPTIONS: BackgroundTone[] = ["white", "black"]

export const ratioLabels: Record<TargetRatioId, string> = {
  "1:1": "정사각형",
  "3:4": "3 × 4",
}

export const backgroundLabels: Record<BackgroundTone, string> = {
  white: "흰색",
  black: "검정",
}

export const MAX_FILES = Number.POSITIVE_INFINITY
export const HAS_UPLOAD_LIMIT = Number.isFinite(MAX_FILES)

export const IDLE_QUEUE_STATE: QueueStatus = "idle"

export const PROCESSOR_DESCRIPTION = HAS_UPLOAD_LIMIT
  ? `최대 ${MAX_FILES}개의 이미지를 업로드하고 배경을 선택하면\n각 파일을 1:1 또는 3×4 비율로 빠르게 변환할 수 있습니다.\n설정을 바꾸면 다운로드도 즉시 업데이트됩니다.`
  : "이미지를 원하는 만큼 업로드하고 배경을 선택하면\n각 파일을 1:1 또는 3×4 비율로 빠르게 변환할 수 있습니다."
