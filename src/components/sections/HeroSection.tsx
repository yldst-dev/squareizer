import { PROCESSOR_DESCRIPTION } from "@/features/photo-processor/constants"

export const HeroSection = () => {
  return (
    <header className="flex flex-col gap-4">
      <h1 className="text-3xl font-semibold sm:text-4xl">squareizer</h1>
      <p className="max-w-2xl break-keep text-sm text-neutral-600 dark:text-neutral-300 sm:text-base whitespace-pre-line">
        {PROCESSOR_DESCRIPTION}
      </p>
    </header>
  )
}
