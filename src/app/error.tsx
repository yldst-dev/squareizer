"use client"

import { useEffect } from "react"

interface ErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("page error boundary", error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-4 py-10 font-sans text-neutral-900 dark:text-neutral-50 sm:px-8">
      <header className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold sm:text-4xl">squareizer</h1>
        <p className="max-w-2xl break-keep text-sm text-neutral-600 dark:text-neutral-300 sm:text-base">
          일시적인 오류가 발생했습니다. 새로고침하거나 아래 버튼으로 다시 시도해 주세요.
        </p>
      </header>
      <section className="flex flex-col items-start gap-4 rounded-xl border border-red-200 bg-red-50/70 p-8 dark:border-red-500/40 dark:bg-red-500/10">
        <p className="text-base font-medium text-red-900 dark:text-red-200">
          {error.message || "알 수 없는 오류가 발생했습니다."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-transparent bg-neutral-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
        >
          다시 시도
        </button>
      </section>
    </div>
  )
}
