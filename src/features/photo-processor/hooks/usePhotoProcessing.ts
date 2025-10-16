import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type MutableRefObject,
} from "react"

import {
  DEFAULT_BACKGROUND,
  DEFAULT_RATIO,
  HAS_UPLOAD_LIMIT,
  IDLE_QUEUE_STATE,
  MAX_FILES,
} from "@/features/photo-processor/constants"
import { extractAveragePalette, generateBlurDataUrl } from "@/lib/backgrounds"
import {
  TARGET_RATIOS,
  createDownloadUrl,
  imageFileToBitmap,
  inferDefaultRatio,
  renderWithBackground,
  revokeDownloadUrl,
} from "@/lib/image-processing"
import { createTaskQueue, type QueueControls } from "@/lib/queue"
import type {
  BackgroundTone,
  BitmapSource,
  BlurPlaceholder,
  PaletteInfo,
  ProcessedImageState,
  TargetRatioId,
} from "@/lib/types"

type UploadItem = ProcessedImageState & {
  file: File
}

type ProcessingOverrides = Partial<Pick<UploadItem, "ratio" | "background">>

const generateId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export interface UsePhotoProcessingResult {
  background: BackgroundTone
  globalRatio: TargetRatioId
  items: UploadItem[]
  readyCount: number
  notice: string | null
  isDragging: boolean
  fileInputRef: MutableRefObject<HTMLInputElement | null>
  handlers: {
    setDragging: (value: boolean) => void
    openFileDialog: () => void
    handleInputChange: (event: ChangeEvent<HTMLInputElement>) => void
    handleDrop: (event: DragEvent<HTMLDivElement>) => void
    handleDragOver: (event: DragEvent<HTMLDivElement>) => void
    handleDragLeave: (event: DragEvent<HTMLDivElement>) => void
    handleBackgroundChange: (tone: BackgroundTone) => void
    handleGlobalRatioChange: (ratio: TargetRatioId) => void
    handleRatioChange: (id: string, ratio: TargetRatioId) => void
    handleRemove: (id: string) => void
    handlePause: (id: string) => void
    handleResume: (id: string) => void
    handleCancelProcessing: (id: string) => void
    handleClearAll: () => void
    handleDownloadAll: () => Promise<void>
    enqueueProcessing: (id: string, overrides?: ProcessingOverrides) => void
  }
}

export const usePhotoProcessing = (): UsePhotoProcessingResult => {
  const [background, setBackground] = useState<BackgroundTone>(DEFAULT_BACKGROUND)
  const [globalRatio, setGlobalRatio] = useState<TargetRatioId>(DEFAULT_RATIO)
  const [items, setItems] = useState<UploadItem[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const itemsRef = useRef<UploadItem[]>([])
  const bitmapsRef = useRef<Map<string, BitmapSource>>(new Map())
  const paletteRef = useRef<Map<string, PaletteInfo>>(new Map())
  const placeholderRef = useRef<Map<string, BlurPlaceholder>>(new Map())
  const queueManagerRef = useRef<QueueControls<ProcessingOverrides> | null>(null)
  const pendingQueueRef = useRef<
    Array<{ id: string; overrides?: ProcessingOverrides }>
  >([])
  const performProcessingRef = useRef<
    ((id: string, overrides?: ProcessingOverrides) => Promise<void>) | null
  >(null)

  useEffect(() => {
    itemsRef.current = items
  }, [items])

  const updateItems = useCallback(
    (updater: (prev: UploadItem[]) => UploadItem[]) => {
      const next = updater(itemsRef.current)
      itemsRef.current = next
      setItems(next)
    },
    [],
  )

  useEffect(() => {
    const bitmapStore = bitmapsRef.current
    const paletteStore = paletteRef.current
    const placeholderStore = placeholderRef.current

    return () => {
      const itemsSnapshot = [...itemsRef.current]

      itemsSnapshot.forEach((item) => {
        revokeDownloadUrl(item.url)
      })

      bitmapStore.forEach((bitmap) => {
        if ("close" in bitmap) {
          bitmap.close()
        }
      })

      paletteStore.clear()
      placeholderStore.clear()
      queueManagerRef.current?.destroy()
      queueManagerRef.current = null
    }
  }, [])

  const readyCount = useMemo(
    () => items.filter((item) => item.status === "ready").length,
    [items],
  )

  const performProcessing = useCallback(
    async (id: string, overrides?: ProcessingOverrides) => {
      const current = itemsRef.current.find((item) => item.id === id)
      if (!current) {
        return
      }

      updateItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "processing",
                error: undefined,
              }
            : item,
        ),
      )

      try {
        let bitmap = bitmapsRef.current.get(id)
        if (!bitmap) {
          bitmap = await imageFileToBitmap(current.file)
          bitmapsRef.current.set(id, bitmap)
        }

        const source = bitmap
        if (!source) {
          throw new Error("이미지를 처리할 수 없습니다.")
        }

        let palette = paletteRef.current.get(id)
        if (!palette) {
          const extracted = extractAveragePalette(source)
          if (extracted) {
            palette = extracted
            paletteRef.current.set(id, extracted)
          }
        }

        let placeholder = placeholderRef.current.get(id)
        if (!placeholder) {
          const generated = generateBlurDataUrl(source)
          if (generated) {
            placeholder = generated
            placeholderRef.current.set(id, generated)
          }
        }

        if (palette || placeholder) {
          const paletteSnapshot = palette
          const placeholderSnapshot = placeholder
          updateItems((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    palette: paletteSnapshot ?? item.palette,
                    placeholder: placeholderSnapshot ?? item.placeholder,
                  }
                : item,
            ),
          )
        }

        const inferred = inferDefaultRatio(source)
        const resolvedRatio =
          overrides?.ratio ?? current.ratio ?? inferred ?? DEFAULT_RATIO
        const resolvedBackground =
          overrides?.background ?? current.background ?? background

        if (
          current.ratio !== resolvedRatio ||
          current.background !== resolvedBackground
        ) {
          updateItems((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    ratio: resolvedRatio,
                    background: resolvedBackground,
                  }
                : item,
            ),
          )
        }

        const { blob, width, height } = await renderWithBackground(source, {
          ratio: TARGET_RATIOS[resolvedRatio],
          background: resolvedBackground,
        })

        const download = createDownloadUrl(
          blob,
          current.file.name,
          resolvedRatio,
          resolvedBackground,
        )

        const previousUrl = current.url

        updateItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "ready",
                  ratio: resolvedRatio,
                  background: resolvedBackground,
                  blob,
                  width,
                  height,
                  url: download.url,
                  downloadName: download.filename,
                  palette: palette ?? item.palette,
                  placeholder: placeholder ?? item.placeholder,
                }
              : item,
          ),
        )

        revokeDownloadUrl(previousUrl)
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "이미지 처리에 실패했습니다."
        updateItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "error",
                  error: message,
                }
              : item,
          ),
        )
      }
    },
    [background, updateItems],
  )

  useEffect(() => {
    performProcessingRef.current = performProcessing
  }, [performProcessing])

  const flushPendingQueue = useCallback(() => {
    const manager = queueManagerRef.current
    if (!manager) {
      return
    }
    if (pendingQueueRef.current.length === 0) {
      return
    }
    const queued = pendingQueueRef.current.splice(0, pendingQueueRef.current.length)
    queued.forEach(({ id, overrides }) => {
      manager.enqueue(id, overrides)
    })
  }, [])

  const initializeQueueManager = useCallback(() => {
    queueManagerRef.current = createTaskQueue<ProcessingOverrides>(
      async (id, overrides) => {
        if (performProcessingRef.current) {
          await performProcessingRef.current(id, overrides)
        } else {
          await performProcessing(id, overrides)
        }
      },
      {
        onStatusChange: (id, snapshot) => {
          updateItems((prev) => {
            let updated = false
            const next = prev.map((item) => {
              if (item.id !== id) {
                return item
              }
              if (item.queueState === snapshot.status) {
                return item
              }
              updated = true
              return {
                ...item,
                queueState: snapshot.status,
              }
            })
            return updated ? next : prev
          })
        },
        onCancel: (id) => {
          updateItems((prev) => {
            let updated = false
            const next = prev.map((item) => {
              if (item.id !== id) {
                return item
              }
              if (item.queueState === IDLE_QUEUE_STATE) {
                return item
              }
              updated = true
              return {
                ...item,
                queueState: IDLE_QUEUE_STATE,
              }
            })
            return updated ? next : prev
          })
        },
      },
    )
    flushPendingQueue()
  }, [flushPendingQueue, performProcessing, updateItems])

  useEffect(() => {
    initializeQueueManager()
    return () => {
      queueManagerRef.current?.destroy()
      queueManagerRef.current = null
    }
  }, [initializeQueueManager])

  const ensureQueueManager = useCallback(() => {
    if (!queueManagerRef.current) {
      initializeQueueManager()
    }
    return queueManagerRef.current
  }, [initializeQueueManager])

  const enqueueProcessing = useCallback(
    (id: string, overrides?: ProcessingOverrides) => {
      const manager = ensureQueueManager()
      if (manager) {
        manager.enqueue(id, overrides)
      } else {
        pendingQueueRef.current.push({ id, overrides })
      }
    },
    [ensureQueueManager],
  )

  const handleFiles = useCallback(
    (list: FileList | File[]) => {
      const files = Array.from(list).filter((file) =>
        file.type.startsWith("image/"),
      )

      if (!files.length) {
        setNotice("이미지 파일만 지원합니다.")
        return
      }

      const existingCount = itemsRef.current.length
      let accepted = files

      if (HAS_UPLOAD_LIMIT) {
        const availableSlots = Math.max(MAX_FILES - existingCount, 0)
        if (availableSlots <= 0) {
          setNotice(`한 번에 최대 ${MAX_FILES}개의 이미지를 업로드할 수 있습니다.`)
          return
        }

        accepted = files.slice(0, availableSlots)
        if (accepted.length < files.length) {
          setNotice(
            `최대 ${MAX_FILES}개 제한으로 처음 ${accepted.length}개의 이미지만 추가되었습니다.`,
          )
        } else {
          setNotice(null)
        }
      } else {
        setNotice(null)
      }

      const newItems: UploadItem[] = accepted.map((file) => ({
        id: generateId(),
        file,
        name: file.name,
        ratio: globalRatio,
        background,
        status: "pending",
        queueState: IDLE_QUEUE_STATE,
      }))

      updateItems((prev) => [...prev, ...newItems])

      newItems.forEach((item) => {
        enqueueProcessing(item.id)
      })
    },
    [background, enqueueProcessing, globalRatio, updateItems],
  )

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (!event.target.files) {
        return
      }
      handleFiles(event.target.files)
      event.target.value = ""
    },
    [handleFiles],
  )

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setIsDragging(false)
      if (event.dataTransfer?.files) {
        handleFiles(event.dataTransfer.files)
      }
    },
    [handleFiles],
  )

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!isDragging) {
      setIsDragging(true)
    }
  }, [isDragging])

  const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (event.currentTarget.contains(event.relatedTarget as Node)) {
      return
    }
    setIsDragging(false)
  }, [])

  const handleBackgroundChange = useCallback(
    (tone: BackgroundTone) => {
      if (tone === background) {
        return
      }
      setBackground(tone)
      itemsRef.current.forEach((item) => {
        enqueueProcessing(item.id, { background: tone })
      })
    },
    [background, enqueueProcessing],
  )

  const handleGlobalRatioChange = useCallback(
    (ratio: TargetRatioId) => {
      if (ratio === globalRatio) {
        return
      }
      setGlobalRatio(ratio)
      updateItems((prev) =>
        prev.map((item) => ({
          ...item,
          ratio,
        })),
      )
      itemsRef.current.forEach((item) => {
        enqueueProcessing(item.id, { ratio })
      })
    },
    [enqueueProcessing, globalRatio, updateItems],
  )

  const handleRatioChange = useCallback(
    (id: string, ratio: TargetRatioId) => {
      enqueueProcessing(id, { ratio })
    },
    [enqueueProcessing],
  )

  const handleRemove = useCallback(
    (id: string) => {
      const existing = itemsRef.current.find((item) => item.id === id)
      if (existing?.url) {
        revokeDownloadUrl(existing.url)
      }
      queueManagerRef.current?.cancel(id)
      queueManagerRef.current?.clear(id)
      const bitmap = bitmapsRef.current.get(id)
      if (bitmap && "close" in bitmap) {
        bitmap.close()
      }
      bitmapsRef.current.delete(id)
      paletteRef.current.delete(id)
      placeholderRef.current.delete(id)
      updateItems((prev) => prev.filter((item) => item.id !== id))
    },
    [updateItems],
  )

  const handlePause = useCallback((id: string) => {
    queueManagerRef.current?.pause(id)
  }, [])

  const handleResume = useCallback((id: string) => {
    queueManagerRef.current?.resume(id)
  }, [])

  const handleCancelProcessing = useCallback(
    (id: string) => {
      const existing = itemsRef.current.find((item) => item.id === id)
      if (existing?.url) {
        revokeDownloadUrl(existing.url)
      }
      queueManagerRef.current?.cancel(id)
      updateItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "pending",
                error: undefined,
                url: undefined,
                blob: undefined,
                downloadName: undefined,
                width: undefined,
                height: undefined,
                queueState: IDLE_QUEUE_STATE,
              }
            : item,
        ),
      )
    },
    [updateItems],
  )

  const handleClearAll = useCallback(() => {
    itemsRef.current.forEach((item) => {
      revokeDownloadUrl(item.url)
    })
    bitmapsRef.current.forEach((bitmap) => {
      if ("close" in bitmap) {
        bitmap.close()
      }
    })
    bitmapsRef.current.clear()
    paletteRef.current.clear()
    placeholderRef.current.clear()
    queueManagerRef.current?.destroy()
    queueManagerRef.current = null
    pendingQueueRef.current = []
    updateItems(() => [])
    initializeQueueManager()
  }, [initializeQueueManager, updateItems])

  const handleDownloadAll = useCallback(async () => {
    const ready = itemsRef.current.filter(
      (item) => item.status === "ready" && item.url,
    )
    if (!ready.length) {
      setNotice("이미지를 추가하고 처리 완료를 기다린 다음 다운로드하세요.")
      return
    }

    try {
      const { default: JSZip } = await import("jszip")

      const zip = new JSZip()

      await Promise.all(
        ready.map(async (item) => {
          try {
            const response = await fetch(item.url ?? "")
            const blob = await response.blob()
            const filename = item.downloadName ?? item.name
            zip.file(filename, blob)
          } catch (error) {
            console.error(`${item.name} 파일을 ZIP에 추가하지 못했습니다:`, error)
          }
        }),
      )

      const zipBlob = await zip.generateAsync({ type: "blob" })
      const zipUrl = URL.createObjectURL(zipBlob)

      const anchor = document.createElement("a")
      anchor.href = zipUrl
      anchor.download = `square-photos-${new Date().toISOString().slice(0, 10)}.zip`
      anchor.style.display = "none"
      document.body.append(anchor)
      anchor.click()
      anchor.remove()

      setTimeout(() => URL.revokeObjectURL(zipUrl), 100)
    } catch (error) {
      console.error("ZIP 파일 생성에 실패했습니다:", error)
      setNotice("ZIP 파일 생성에 실패했습니다. 다시 시도해 주세요.")
    }
  }, [])

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  return {
    background,
    globalRatio,
    items,
    readyCount,
    notice,
    isDragging,
    fileInputRef,
    handlers: {
      setDragging: setIsDragging,
      openFileDialog,
      handleInputChange,
      handleDrop,
      handleDragOver,
      handleDragLeave,
      handleBackgroundChange,
      handleGlobalRatioChange,
      handleRatioChange,
      handleRemove,
      handlePause,
      handleResume,
      handleCancelProcessing,
      handleClearAll,
      handleDownloadAll,
      enqueueProcessing,
    },
  }
}

export type { UploadItem, ProcessingOverrides }
