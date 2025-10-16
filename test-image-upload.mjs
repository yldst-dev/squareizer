import { chromium } from "playwright"
import { existsSync, unlinkSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function testImageUploadBug() {
  console.log("🎭 Playwright 테스트 시작: 이미지 업로드 무한 렌더링 문제 재현")

  const browser = await chromium.launch({
    headless: false,
    slowMo: 1000,
  })

  const context = await browser.newContext()
  const page = await context.newPage()

  let testImagePath = ""

  try {
    console.log("📱 애플리케이션 페이지로 이동 중...")
    await page.goto("http://localhost:3000")
    await page.waitForLoadState("networkidle")

    const testImageContent = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#ff6b6b"/>
      <text x="50" y="50" text-anchor="middle" dy=".3em" fill="white" font-family="Arial" font-size="12">TEST</text>
    </svg>`

    testImagePath = join(__dirname, "test-image.svg")
    writeFileSync(testImagePath, testImageContent)

    console.log("📸 첫 번째 이미지 업로드 중...")
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles(testImagePath)

    console.log("⏳ 이미지 처리 완료 대기 중...")
    await page.waitForTimeout(5000)

    const processingElements = await page
      .locator('[data-testid*="processing"], .processing, [class*="processing"]')
      .count()
    console.log(`🔄 처리 중인 요소 수: ${processingElements}`)

    const uploadedImages = await page.locator("img").count()
    console.log(`📷 업로드된 이미지 수: ${uploadedImages}`)

    console.log("🗑️ 전체 비우기 버튼 클릭 중...")

    const clearButtons = page.getByText("전체 비우기")
    const buttonCount = await clearButtons.count()
    console.log(`🔍 전체 비우기 버튼 개수: ${buttonCount}`)

    let buttonClicked = false
    for (let index = 0; index < buttonCount; index += 1) {
      const button = clearButtons.nth(index)
      const isVisible = await button.isVisible()
      console.log(`버튼 ${index + 1} visible: ${isVisible}`)

      if (isVisible) {
        await button.click()
        buttonClicked = true
        console.log(`✅ 버튼 ${index + 1} 클릭 완료`)
        break
      }
    }

    if (!buttonClicked) {
      console.log("⚠️ visible한 전체 비우기 버튼을 찾을 수 없습니다.")
      await page.screenshot({ path: "debug-no-clear-button.png" })
      return
    }

    await page.waitForTimeout(2000)

    console.log("📸 두 번째 이미지 업로드 중...")
    await fileInput.setInputFiles(testImagePath)

    console.log("🔍 무한 렌더링 문제 확인 중...")

    let renderingCount = 0
    const maxChecks = 10

    for (let index = 0; index < maxChecks; index += 1) {
      await page.waitForTimeout(1000)

      const renderingText = await page.getByText("렌더링중").count()
      const processingCount = await page
        .locator('[data-testid*="processing"], .processing, [class*="processing"]')
        .count()

      console.log(
        `체크 ${index + 1}/${maxChecks}: 렌더링중 텍스트 ${renderingText}개, 처리 중 요소 ${processingCount}개`,
      )

      if (renderingText > 0 || processingCount > 0) {
        renderingCount += 1
      }

      if (renderingCount >= 5) {
        console.log("🚨 무한 렌더링 문제 발견!")
        console.log("   - 두 번째 이미지 업로드 후 렌더링이 5초 이상 지속됨")
        break
      }
    }

    if (renderingCount < 5) {
      console.log("✅ 무한 렌더링 문제가 발견되지 않았습니다.")
    }

    await page.screenshot({ path: "test-result.png", fullPage: true })
    console.log("📷 스크린샷 저장됨: test-result.png")
  } catch (error) {
    console.error("❌ 테스트 중 오류 발생:", error)
  } finally {
    if (testImagePath && existsSync(testImagePath)) {
      unlinkSync(testImagePath)
    }
    await browser.close()
    console.log("🎭 Playwright 테스트 완료")
  }
}

await testImageUploadBug().catch(console.error)
