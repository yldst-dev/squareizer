"use client"

import Image from "next/image"
import { memo } from "react"

import {
  BACKGROUND_OPTIONS,
  RATIO_OPTIONS,
  backgroundLabels,
  ratioLabels,
} from "@/features/photo-processor/constants"
import type { UploadItem } from "@/features/photo-processor/hooks/usePhotoProcessing"
import { cn } from "@/lib/utils"
import type { BackgroundTone, TargetRatioId } from "@/lib/types"

interface UploadGridProps {
  items: UploadItem[]
  onRatioChange: (id: string, ratio: TargetRatioId) => void
  onBackgroundChange: (id: string, tone: BackgroundTone) => void
  onRemove: (id: string) => void
  onPause: (id: string) => void
  onResume: (id: string) => void
  onCancel: (id: string) => void
  onRetry: (id: string) => void
}

export const UploadGrid = ({
  items,
  onRatioChange,
  onBackgroundChange,
  onRemove,
  onPause,
  onResume,
  onCancel,
  onRetry,
}: UploadGridProps) => {
  if (items.length === 0) {
    return (
      <section className="flex flex-col gap-6">
        <div className="rounded-xl border border-neutral-200 bg-white/40 p-8 text-center text-neutral-500 dark:border-neutral-700 dark:bg-neutral-800/40 dark:text-neutral-400">
          아직 추가된 이미지가 없습니다. 이미지를 추가하면 변환을 시작할 수 있어요.
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <UploadItemCard
            key={item.id}
            item={item}
            onRatioChange={onRatioChange}
            onBackgroundChange={onBackgroundChange}
            onRemove={onRemove}
            onPause={onPause}
            onResume={onResume}
            onCancel={onCancel}
            onRetry={onRetry}
          />
        ))}
      </div>
    </section>
  )
}

interface UploadItemCardProps {
  item: UploadItem
  onRatioChange: (id: string, ratio: TargetRatioId) => void
  onBackgroundChange: (id: string, tone: BackgroundTone) => void
  onRemove: (id: string) => void
  onPause: (id: string) => void
  onResume: (id: string) => void
  onCancel: (id: string) => void
  onRetry: (id: string) => void
}

const UploadItemCardComponent = ({
  item,
  onRatioChange,
  onBackgroundChange,
  onRemove,
  onPause,
  onResume,
  onCancel,
  onRetry,
}: UploadItemCardProps) => {
  const canPause = item.queueState === "processing"
  const isPaused = item.queueState === "paused"
  const canDownload = item.status === "ready" && item.url

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white/70 p-4 shadow-sm transition hover:shadow-md dark:border-neutral-700 dark:bg-neutral-800/70">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-medium text-neutral-800 dark:text-neutral-100">
            {item.name}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {item.status === "ready"
              ? `${item.width ?? 0}×${item.height ?? 0}px`
              : item.status === "processing"
                ? "처리 중…"
                : item.status === "error"
                  ? "오류"
                  : "대기 중"}
            {isPaused ? " · 일시정지됨" : null}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="shrink-0 rounded-full border border-transparent px-3 py-1 text-xs text-neutral-500 transition hover:border-neutral-200 hover:text-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-600 dark:hover:text-neutral-200"
        >
          삭제
        </button>
      </div>
      <div className="relative aspect-square overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 transition-colors dark:border-neutral-700 dark:bg-neutral-900">
        {item.url && item.status === "ready" ? (
          <Image
            src={item.url}
            alt={`${item.name} 미리보기`}
            fill
            priority={false}
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-contain"
            placeholder={item.placeholder ? "blur" : "empty"}
            blurDataURL={item.placeholder?.dataUrl}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-neutral-400 dark:text-neutral-500">
            {item.status === "error" ? "실패" : "렌더링 중…"}
          </div>
        )}
      </div>
      {item.error ? (
        <p className="rounded-md border border-red-200 bg-red-100/80 px-3 py-2 text-xs text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300">
          {item.error}
        </p>
      ) : null}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-300">
          <span>비율</span>
          <div className="flex gap-2">
            {RATIO_OPTIONS.map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => onRatioChange(item.id, ratio)}
                className={cn(
                  "rounded-full border px-3 py-1 transition-colors",
                  ratio === item.ratio
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                    : "border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-700",
                )}
                disabled={item.status === "processing"}
              >
                {ratioLabels[ratio]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-300">
          <span>배경</span>
          <div className="flex gap-2">
            {BACKGROUND_OPTIONS.map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => onBackgroundChange(item.id, tone)}
                className={cn(
                  "rounded-full border px-3 py-1 transition-colors",
                  tone === item.background
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                    : "border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-700",
                )}
                disabled={item.status === "processing"}
              >
                {backgroundLabels[tone]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {canDownload ? (
            <a
              href={item.url ?? "#"}
              download={item.downloadName ?? item.name}
              className="rounded-full border border-transparent bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
            >
              다운로드
            </a>
          ) : (
            <button
              type="button"
              className="cursor-default rounded-full bg-neutral-200 px-4 py-2 text-sm font-medium text-neutral-500 dark:bg-neutral-700 dark:text-neutral-300"
              disabled
            >
              {item.status === "error" ? "다시 시도" : "처리 중"}
            </button>
          )}
          <div className="flex items-center gap-3">
            {item.status !== "ready" ? (
              <>
                {isPaused ? (
                  <button
                    type="button"
                    onClick={() => onResume(item.id)}
                    className="text-sm text-neutral-500 underline underline-offset-4 transition hover:text-neutral-700 dark:text-neutral-300 dark:hover:text-neutral-100"
                  >
                    재개
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPause(item.id)}
                    disabled={!canPause}
                    className={cn(
                      "text-sm underline underline-offset-4 transition",
                      canPause
                        ? "text-neutral-500 hover:text-neutral-700 dark:text-neutral-300 dark:hover:text-neutral-100"
                        : "cursor-not-allowed text-neutral-400 dark:text-neutral-600",
                    )}
                  >
                    일시정지
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onCancel(item.id)}
                  className="text-sm text-red-500 underline underline-offset-4 transition hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
                >
                  취소
                </button>
              </>
            ) : null}
            {item.status === "error" ? (
              <button
                type="button"
                onClick={() => onRetry(item.id)}
                className="text-sm text-neutral-500 underline underline-offset-4 transition hover:text-neutral-700 dark:text-neutral-300 dark:hover:text-neutral-100"
              >
                다시 시도
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

const UploadItemCard = memo(UploadItemCardComponent)
