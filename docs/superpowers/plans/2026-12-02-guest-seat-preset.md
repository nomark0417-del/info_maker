# 참석자(타기관) 테이블 비치용 안내판 서식 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `a4.html`에 아크릴 꽂이 거치대용 **참석자(타기관) 지정 좌석** 빠른 템플릿(`guestSeat`), 맞춤 키워드 감지 규칙, 보관함 카테고리를 추가하고 빌드·테스트·배포한다.

**Architecture:** 기존 단일 페이지 앱(`a4.html`)의 `PRESETS` 객체, 빠른 템플릿 버튼 그룹, `analyzeMood()` 키워드 분기, 보관함 카테고리 `<select>` 옵션을 확장한다. `npm run build`(`npm run sync`)로 `public/index.html` 및 `public/a4.html`에 동기화한다.

**Tech Stack:** Vanilla HTML/JS, Tailwind CSS (CDN), Node `node:assert/strict` (`tests/`), Playwright, Cloudflare Workers (`wrangler`).

**Spec:** `docs/superpowers/specs/2026-12-02-guest-seat-preset-design.md`

## Global Constraints
- 테마 & 프레임 기본값: `theme: 'formal'` (딥 네이비 공식형), `surfaceStyle: 'classic'` (둥근 뱃지), `frame: 'solid-bold'` (굵은 외곽선).
- 방향 & 타이포그래피 기본값: `orientation: 'landscape'`, `badgeSize: 20`, `titleSize: 82`, `titleLineHeight: 1.18`, `subtitleSize: 21`, `font: 'font-pretendard'`, `align: 'text-center'`.
- 기본 문구:
  - 뱃지: `'RESERVED SEAT · 타기관 참석자 전용'`
  - 타이틀: `'참석자(타기관)\n지정 좌석'`
  - 보조 문구: `'타기관 참석자분들을 위한 전용 지정석입니다.\n일반 참석자분께서는 다른 빈 좌석을 이용해 주시기 바랍니다.'`
- 가독성 집중: `showIcon: false`, `showInfoCard: false`, `bullets: []`로 중앙 제목 집중하되, `infoRows` 3행 기본값 사전 채움.
- 기존 `council` 프리셋의 `"좌석표"` 또는 `training`의 `"참석자 여러분"`이 `analyzeMood()`에서 좌석 모드로 오인 감지되지 않아야 함.

## Review Focus
- `bullets: []` 및 `showInfoCard: false` 적용 시 `#sign-content-grid`가 정상 숨김 처리되고 `renderBulletInputs()`가 에러 없이 0개 항목을 렌더링하는지 확인.
- `PRESETS.guestSeat` 버튼 클릭 시 직전 프리셋에 켜져 있던 `showIcon`, `showInfoCard`, `bullets`, `showQr` 상태가 남지 않고 깨끗하게 초기화되는지 확인.
- `analyzeMood()`에 추가한 정규식이 기존 `training`("참석자 여러분"), `council`("좌석표") 프리셋의 추천 무드를 덮어쓰지 않는지 확인.
- `selectSaveCategory` / `selectVaultFilter`에 `좌석안내` 추가 후 기존 D1 API 저장·필터링 및 `syncControlsFromState()`에서 카테고리 선택값이 정상 반영되는지 확인.
- `a4.html` 수정 후 `npm run build`를 실행해 `public/index.html`과 `public/a4.html`이 누락 없이 동일하게 동기화되고 A4 가로 1페이지(`595px` 높이 초과 없음) 안에 깔끔히 렌더링되는지 확인.

---

### Task 1: Add guestSeat preset, category option, and mood detection in `a4.html`

**Files:**
- Modify: `a4.html:276-285` (quick preset button)
- Modify: `a4.html:719-755` (vault category options)
- Modify: `a4.html:1118-1146` (`PRESETS.guestSeat`)
- Modify: `a4.html:1450-1542` (`analyzeMood` seat rule)
- Test: `tests/preset.test.mjs`

**Interfaces:**
- Produces: DOM button `button.preset-btn[data-preset="guestSeat"]`, `PRESETS.guestSeat` object, `<option value="좌석안내">` in `#select-save-category` and `#select-vault-filter`, `analyzeMood(title, subtitle)` seat detection return `{ theme: 'formal', icon: 'users', tag: '🪑 좌석 / 지정석 안내 감지', font: 'font-pretendard', frame: 'solid-bold' }`.

- [ ] **Step 1: Write the failing test (`tests/preset.test.mjs`)**

Verify that `a4.html` and `public/index.html` contain the `data-preset="guestSeat"` button, `좌석안내` category options in both selects, `PRESETS.guestSeat` exact defaults (`theme: 'formal'`, `frame: 'solid-bold'`, `orientation: 'landscape'`, `titleSize: 82`, `showIcon: false`, `showInfoCard: false`, `bullets: []`), and that `analyzeMood('참석자(타기관)\n지정 좌석', '')` detects seat mode while `analyzeMood('2026년 정기 업무 협의회 개최 안내', '좌석표를 확인')` still detects council mode.

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/preset.test.mjs`
Expected: FAIL (`guestSeat` button and preset missing in `a4.html`).

- [ ] **Step 3: Add UI button, Vault category options, `PRESETS.guestSeat`, and `analyzeMood()` rule in `a4.html`**

Add `<button type="button" class="preset-btn ..." data-preset="guestSeat">🪑 참석자(타기관) 지정석</button>` to `.preset-btn` work/event group, `<option value="좌석안내">🪑 좌석안내</option>` to `#select-save-category` and `#select-vault-filter`, `guestSeat` config to `PRESETS`, and `/타기관|지정\s*석|지정\s*좌석|전용\s*좌석|명패|테이블\s*비치/` check in `analyzeMood`.

- [ ] **Step 4: Sync `public/` and run all unit tests + Playwright visual verification**

Run: `npm.cmd run build && npm.cmd test && node tests/preset.test.mjs`
Expected: `a4.html -> public/index.html` synced, all API tests pass (9/9), all preset tests pass, and Playwright confirms `scrollHeight <= 596` with expected 딥 네이비 rendering.

- [ ] **Step 5: Commit, push, and deploy**

Commit specs, plan, tests, `a4.html`, `public/index.html`, `public/a4.html`, push to `origin main`, and deploy via `npx.cmd wrangler deploy --temporary -c wrangler.worker.toml` if needed alongside GitHub Actions.
