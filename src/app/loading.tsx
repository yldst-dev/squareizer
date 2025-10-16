import { HeroSection } from "@/components/sections/HeroSection"
import { PhotoProcessorSkeleton } from "@/components/sections/PhotoProcessorSkeleton"

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-4 py-10 font-sans text-neutral-900 dark:text-neutral-50 sm:px-8">
      <HeroSection />
      <PhotoProcessorSkeleton />
    </div>
  )
}
