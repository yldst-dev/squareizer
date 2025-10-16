"use client"

import { memo } from "react"

import { ProcessingControls } from "@/features/photo-processor/components/ProcessingControls"
import { UploadDropzone } from "@/features/photo-processor/components/UploadDropzone"
import { UploadGrid } from "@/features/photo-processor/components/UploadGrid"
import { usePhotoProcessing } from "@/features/photo-processor/hooks/usePhotoProcessing"

const PhotoProcessorComponent = () => {
  const {
    background,
    globalRatio,
    items,
    readyCount,
    notice,
    isDragging,
    fileInputRef,
    handlers: {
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
  } = usePhotoProcessing()

  return (
    <section className="flex flex-col gap-10 pb-14">
      <ProcessingControls
        background={background}
        globalRatio={globalRatio}
        hasItems={items.length > 0}
        readyCount={readyCount}
        onBackgroundChange={handleBackgroundChange}
        onRatioChange={handleGlobalRatioChange}
        onDownloadAll={handleDownloadAll}
        onClearAll={handleClearAll}
      />
      {notice ? (
        <div className="rounded-md border border-amber-300 bg-amber-100/90 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/80 dark:bg-amber-500/10 dark:text-amber-200">
          {notice}
        </div>
      ) : null}
      <UploadDropzone
        isDragging={isDragging}
        fileInputRef={fileInputRef}
        onInputChange={handleInputChange}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onOpenFileDialog={openFileDialog}
      />
      <UploadGrid
        items={items}
        onRatioChange={handleRatioChange}
        onBackgroundChange={(id, tone) => enqueueProcessing(id, { background: tone })}
        onRemove={handleRemove}
        onPause={handlePause}
        onResume={handleResume}
        onCancel={handleCancelProcessing}
        onRetry={enqueueProcessing}
      />
    </section>
  )
}

export const PhotoProcessor = memo(PhotoProcessorComponent)

export default PhotoProcessor
