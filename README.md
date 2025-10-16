# squareizer

브라우저에서 여러 이미지를 한 번에 정사각형(1:1) 또는 증명사진(3×4) 비율로 변환하고, 배경색을 통일해 ZIP으로 내려받을 수 있는 Next.js 애플리케이션입니다.

## 주요 기능
- 드래그 앤 드롭 또는 파일 선택으로 여러 이미지를 한 번에 업로드
- 1:1, 3×4 비율 전환과 흰색/검정 배경 선택
- 처리 큐 일시정지·재개·취소, 개별 삭제를 지원하는 업로드 그리드
- 생성된 썸네일과 프리뷰 공유 URL, 완료된 이미지 ZIP 다운로드(JSZip)
- 평균 색상/블러 프리뷰 추출로 부드러운 로딩 경험 제공

## 빠른 시작
```bash
npm install
npm run dev
```
<http://localhost:3000>에서 앱을 확인할 수 있습니다.

## 개발 스크립트
- `npm run dev` 개발 서버 실행
- `npm run build` 프로덕션 빌드
- `npm run start` 빌드 산출물 실행
- `npm run lint` ESLint 검사
- `npx tsc --noEmit` 타입 체크

## 동작 방식
- 모든 처리는 클라이언트에서 수행되며 `createImageBitmap` 폴백을 포함한 캔버스 기반 렌더링을 사용합니다.
- 이미지마다 전용 작업 큐를 구성해 비동기 처리 상태(대기/처리/일시정지)를 관리합니다.
- 완료된 항목은 `URL.createObjectURL`로 미리보기와 다운로드 링크를 생성하고, 다중 선택 시 JSZip으로 묶어 제공합니다.

## 폴더 구조
- `src/app` Next.js App Router 엔트리와 전역 스타일
- `src/features/photo-processor` 업로드/처리 UI와 상태 관리 훅
- `src/lib` 이미지 처리, 큐, 배경 분석 등의 공용 유틸
