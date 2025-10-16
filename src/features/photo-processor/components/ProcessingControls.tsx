"use client"

import { memo } from "react"

import {
  BACKGROUND_OPTIONS,
  RATIO_OPTIONS,
  backgroundLabels,
  ratioLabels,
} from "@/features/photo-processor/constants"
import { cn } from "@/lib/utils"
import type { BackgroundTone, TargetRatioId } from "@/lib/types"

interface ProcessingControlsProps {
  background: BackgroundTone
  globalRatio: TargetRatioId
  hasItems: boolean
  readyCount: number
  onBackgroundChange: (tone: BackgroundTone) => void
  onRatioChange: (ratio: TargetRatioId) => void
  onDownloadAll: () => void
  onClearAll: () => void
}

const ProcessingControlsComponent = ({
  background,
  globalRatio,
  hasItems,
  readyCount,
  onBackgroundChange,
  onRatioChange,
  onDownloadAll,
  onClearAll,
}: ProcessingControlsProps) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:hidden">
        <div className="flex flex-row items-end gap-4 font-medium">
          <div className="flex flex-col gap-2">
            <span className="text-sm text-neutral-500 dark:text-neutral-300">
              비율
            </span>
            <div className="inline-flex w-max gap-1 rounded-full border border-neutral-200 bg-white p-1 text-sm dark:border-neutral-700 dark:bg-neutral-800">
              {RATIO_OPTIONS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onRatioChange(ratio)}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    ratio === globalRatio
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700",
                  )}
                >
                  {ratioLabels[ratio]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-neutral-500 dark:text-neutral-300">
              배경
            </span>
            <div className="inline-flex w-max gap-1 rounded-full border border-neutral-200 bg-white p-1 text-sm dark:border-neutral-700 dark:bg-neutral-800">
              {BACKGROUND_OPTIONS.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onBackgroundChange(tone)}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    tone === background
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700",
                  )}
                >
                  {backgroundLabels[tone]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {hasItems ? (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onDownloadAll}
              className="self-end rounded-full border border-transparent bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 dark:bg-blue-500 dark:hover:bg-blue-400"
            >
              변환 완료 이미지 다운로드 ({readyCount})
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="self-end text-sm text-neutral-500 underline underline-offset-4 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              전체 비우기
            </button>
          </div>
        ) : null}
      </div>

      <div className="hidden sm:flex sm:flex-row sm:justify-between">
        <div className="flex flex-row gap-6 font-medium">
          <div className="flex flex-col gap-2">
            <span className="text-sm text-neutral-500 dark:text-neutral-300">
              비율
            </span>
            <div className="inline-flex w-max gap-1 rounded-full border border-neutral-200 bg-white p-1 text-sm dark:border-neutral-700 dark:bg-neutral-800">
              {RATIO_OPTIONS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => onRatioChange(ratio)}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    ratio === globalRatio
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700",
                  )}
                >
                  {ratioLabels[ratio]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-neutral-500 dark:text-neutral-300">
              배경
            </span>
            <div className="inline-flex w-max gap-1 rounded-full border border-neutral-200 bg-white p-1 text-sm dark:border-neutral-700 dark:bg-neutral-800">
              {BACKGROUND_OPTIONS.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onBackgroundChange(tone)}
                  className={cn(
                    "rounded-full px-3 py-1 transition-colors",
                    tone === background
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-700",
                  )}
                >
                  {backgroundLabels[tone]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {hasItems ? (
            <>
              <div className="text-sm text-transparent">작업</div>
              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={onDownloadAll}
                  className="rounded-full border border-transparent bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 dark:bg-blue-500 dark:hover:bg-blue-400"
                >
                  변환 완료 이미지 다운로드 ({readyCount})
                </button>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-sm text-neutral-500 underline underline-offset-4 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
                >
                  전체 비우기
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export const ProcessingControls = memo(ProcessingControlsComponent)
