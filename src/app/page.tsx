import type { Metadata } from "next"

import { HeroSection } from "@/components/sections/HeroSection"
import { PhotoProcessorClient } from "@/components/sections/PhotoProcessorClient"
import { PROCESSOR_DESCRIPTION } from "@/features/photo-processor/constants"

export const metadata: Metadata = {
  title: "squareizer",
  description: PROCESSOR_DESCRIPTION,
}

export const revalidate = 3600

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-4 py-10 font-sans text-neutral-900 dark:text-neutral-50 sm:px-8">
      <HeroSection />
      <PhotoProcessorClient />
    </div>
  )
}
