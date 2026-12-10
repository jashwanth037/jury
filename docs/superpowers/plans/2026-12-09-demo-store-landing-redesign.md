# Demo Store Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the complete JURY demo page at `http://localhost:5000/` into a classic, minimal product introduction while preserving its functional demo checkout and routes.

**Architecture:** Keep the existing Node-served static page and its stylesheet; no framework or dependency changes. Rework the page into a product-first editorial layout using the existing JURY screenshots, keep demo checkout entry points and outcome previews, and correct claims that could imply browser events prove settlement.

**Tech Stack:** Existing HTML, CSS, browser JavaScript, Node.js test runner, and Playwright for visual/interaction verification.

**Spec:** User request in this conversation; factual/safety constraints in `README.md`, `AGENTS.md`, and `apps/coin-wallet-store/src/server.js`.

## Global Constraints

- Project Node.js engine requirement is `>=24.22.1`.
- Add no dependencies and make no changes to payment API, webhook, wallet, or checkout semantics.
- Keep `GET /` on port 5000 as the demo page and preserve existing checkout, gallery, wallet, OpenAPI, and outcome-preview routes.
- Describe JURY as experimental; do not imply bank/NPCI approval, production readiness, compliance, guaranteed settlement, or security certification.
- Browser callbacks are UI signals only; demo wallet credits are granted only through a signed `RECONCILED` webhook.
- Keep mobile layout, keyboard focus, and reduced-motion behavior accessible.

## Review Focus

- Copy could overstate payment verification or settlement — test landing and served client copy for misleading success/licensing text.
- A redesign could break checkout wiring — test required IDs, `data-jury-pay`, amount controls, and existing client script route.
- Visitors may mistake the demo for a no-risk sandbox — test for an explicit experimental/real-money notice near the checkout action.
- Narrow screens may clip content — verify 390px viewport width and no document-level horizontal overflow in Playwright.
- Keyboard and reduced-motion users may lose support — test stylesheet contract for focus-visible and reduced-motion rules.

---

### Task 1: Rewrite landing-page content and interaction copy

**Files:**
- Modify: `apps/coin-wallet-store/src/store.html`
- Modify: `apps/coin-wallet-store/src/__tests__/coin-wallet-store.test.js`

**Interfaces:**
- Keep `btnInitiateCheckout`, `customAmountInput`, `displayPrice`, `btnAmountDisplay`, `topWalletBalance`, `lightboxModal`, `lightboxImg`, `celebrationModal`, receipt IDs, existing inline gallery/amount handlers, and `/js/store.js` integration.
- Keep links to `/wallet`, `/openapi.yaml`, all five `/order-*` outcome previews, and page anchors for features, checkout, and developer information.

- [x] **Step 1: Write a failing landing-page contract test** asserting a clear JURY product headline, experimental/real-money disclosure, preserved checkout controls/routes, and no false “Payment Verified” or license-provisioned copy.
- [x] **Step 2: Run the focused test** with `node --test apps/coin-wallet-store/src/__tests__/coin-wallet-store.test.js`; confirm failure is caused by the old page content.
- [x] **Step 3: Replace page structure and copy** with accessible semantic sections: concise notice/navigation, product-first hero with real screenshot gallery, demo checkout and prominent risk note, actual capabilities/flow, five outcome previews, concise integration guidance, experimental limitations, and restrained footer. Keep existing behavioral IDs and handlers.
- [x] **Step 4: Make the checkout result language accurate**: the browser callback indicates a checkout update only; it must not claim verified settlement or license provisioning. Explain that wallet credit follows reconciliation.
- [x] **Step 5: Re-run the focused test** and confirm it passes.

### Task 2: Apply the classic minimal visual system

**Files:**
- Modify: `apps/coin-wallet-store/public/css/store.css`
- Modify: `apps/coin-wallet-store/src/__tests__/coin-wallet-store.test.js`

**Interfaces:**
- Existing HTML selectors and inline handlers remain the public surface; use locally available system fonts and existing assets only.

- [x] **Step 1: Add a failing stylesheet contract test** for the selected neutral/forest palette, a responsive breakpoint, visible keyboard focus, and reduced-motion support.
- [x] **Step 2: Run the focused test** and confirm the new design tokens/layout rules are absent.
- [x] **Step 3: Replace the layered/override-heavy CSS** with one coherent stylesheet: near-white and pale green-gray surfaces, ink text, forest-green actions, fine dividers, Georgia display headings, system-sans UI/body, generous alignment/spacing, real screenshot-led hero, minimal card use, responsive layouts, visible focus, and reduced-motion handling.
- [x] **Step 4: Re-run the focused test** and confirm it passes.

### Task 3: Verify the rendered page and preserved interactions

**Files:**
- No production files unless verification reveals a specific defect; fix it in the owning task and rerun its test.

- [x] **Step 1: Run the store integration tests** and check the root page, assets, SDK, checkout routes, and existing outcomes still work.
- [x] **Step 2: Use Playwright at desktop and 390px mobile widths** to inspect screenshots, check overflow and console errors, exercise gallery selection/lightbox and amount selection, and verify navigation anchors. Do not trigger a real checkout.
- [x] **Step 3: Run `npm run typecheck` and `npm test`; report any unrelated baseline failures separately.**

## Design Plan

- **Palette:** paper `#FAFBF8`, white `#FFFFFF`, ink `#1B2822`, forest `#2F6D54`, quiet green-gray `#65746B`, rule `#DDE5DE`.
- **Type:** Georgia for large editorial headings; system sans-serif for body, navigation, controls, and code.
- **Layout:** centered max-width reading column; left-aligned copy; product story beside an authentic JURY screenshot; full-width, unboxed feature/flow rows; checkout as one distinct working panel; outcome examples and integration notes below.
- **Principles:** product evidence over decoration, clear experimental-use caveats, one primary checkout action with real-money disclosure, accurate payment-state language, restrained borders instead of a grid of identical cards.
- **Rejected layout:** demo controls as the first screen; this asks for payment before explaining the experimental project and its limitations.
