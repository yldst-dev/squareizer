"use client"

import type { ChangeEvent, DragEvent } from "react"

import { cn } from "@/lib/utils"

interface UploadDropzoneProps {
  isDragging: boolean
  fileInputRef: React.MutableRefObject<HTMLInputElement | null>
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  onDrop: (event: DragEvent<HTMLDivElement>) => void
  onDragOver: (event: DragEvent<HTMLDivElement>) => void
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void
  onOpenFileDialog: () => void
}

export const UploadDropzone = ({
  isDragging,
  fileInputRef,
  onInputChange,
  onDrop,
  onDragOver,
  onDragLeave,
  onOpenFileDialog,
}: UploadDropzoneProps) => {
  return (
    <section>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-colors sm:p-14",
          isDragging
            ? "border-neutral-900 bg-neutral-900/5 dark:border-white/80 dark:bg-white/10"
            : "border-neutral-300 hover:border-neutral-500 dark:border-neutral-700 dark:hover:border-neutral-500",
        )}
        onClick={onOpenFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={onInputChange}
        />
        <p className="text-lg font-medium">
          이미지를 끌어다 놓거나 클릭해서 선택하세요
        </p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          JPG, PNG 등 일반적인 이미지 형식을 지원합니다.
        </p>
      </div>
    </section>
  )
}
