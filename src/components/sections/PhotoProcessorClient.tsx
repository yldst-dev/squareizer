"use client"

import dynamic from "next/dynamic"

const ClientFallback = () => (
  <section className="flex flex-col gap-6 pb-14">
    <div className="flex flex-col gap-3">
      <div className="h-12 w-full animate-pulse rounded-xl bg-neutral-200/80 dark:bg-neutral-700/60" />
      <div className="h-12 w-full animate-pulse rounded-xl bg-neutral-200/60 dark:bg-neutral-700/40" />
    </div>
    <div className="h-56 animate-pulse rounded-2xl border-2 border-dashed border-neutral-200 bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900/40" />
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={`client-skeleton-${index}`}
          className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white/70 p-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-800/70"
        >
          <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200/60 dark:bg-neutral-700/40" />
          <div className="h-56 animate-pulse rounded-lg bg-neutral-200/60 dark:bg-neutral-700/40" />
          <div className="h-10 w-full animate-pulse rounded bg-neutral-200/60 dark:bg-neutral-700/40" />
        </div>
      ))}
    </div>
  </section>
)

const PhotoProcessor = dynamic(
  () => import("@/features/photo-processor/components/PhotoProcessor"),
  {
    ssr: false,
    loading: ClientFallback,
  },
)

export const PhotoProcessorClient = () => {
  return <PhotoProcessor />
}
