# Vymed-frontend — Minor Issues Backlog (8 Issues)

Sized strictly as **100 pts (Trivial / Good First Issue)** in Drips Wave criteria.

---

## #1: Add accessible aria-label to barcode scanner camera toggle and flashlight buttons

- **Labels**: `complexity:trivial, frontend, accessibility, good first issue`

- **Complexity**: `100 pts` (Trivial)


### Summary
Ensure screen readers announce camera control buttons clearly on the barcode scanner interface.

### Requirements
- Add `aria-label="Toggle camera flashlight"` and `aria-label="Switch camera direction"`.
- Include `aria-pressed="true"` on active flashlight button.
- Test keyboard accessibility with Tab and Space.

---

## #2: Add web manifest, favicon, and mobile meta tags in index.html

- **Labels**: `complexity:trivial, frontend, seo`

- **Complexity**: `100 pts` (Trivial)


### Summary
Complete HTML metadata configuration in `index.html` for Vymed supply chain verifier.

### Requirements
- Set `<title>Vymed - Pharmaceutical Verification</title>` and OpenGraph/mobile meta tags.
- Add SVG shield favicon and PWA manifest configuration.
- Verify metadata rendering using browser inspector.

---

## #3: Add accessible descriptions to medication recall warning banner icons

- **Labels**: `complexity:trivial, frontend, accessibility`

- **Complexity**: `100 pts` (Trivial)


### Summary
Ensure medication recall warning banners provide clear, accessible text for visually impaired pharmacists and patients.

### Requirements
- Include `role="alert"` and `aria-live="assertive"` on recall alert container.
- Add explicit textual label: "Warning: This medication batch has been officially recalled.".
- Verify color contrast ratio exceeds 4.5:1 against banner background.

---

## #4: Document verification timeline and batch details props with TypeScript types

- **Labels**: `complexity:trivial, frontend, documentation, good first issue`

- **Complexity**: `100 pts` (Trivial)


### Summary
Add TypeScript interfaces and JSDoc documentation to `BatchTimeline`, `MedicationCard`, and `RecallAlert` components.

### Requirements
- Export prop types from dedicated `types/medication.ts` module.
- Document optional props with default fallback values.
- Verify `npm run typecheck` passes with zero errors.

---

## #5: Add empty-state placeholder when no scanned medication history exists

- **Labels**: `complexity:trivial, frontend, ui/ux`

- **Complexity**: `100 pts` (Trivial)


### Summary
Render friendly empty-state card when a user visits the scan history page without any prior scans.

### Requirements
- Display clean illustration with message: "No scanned medications yet. Use the camera scanner to verify your first product.".
- Provide primary CTA button: "Open Scanner".
- Verify responsive layout on mobile screens.

---

## #6: Standardize status badge color codes (Green Authentic, Red Recalled, Amber Pending)

- **Labels**: `complexity:trivial, frontend, ui/ux`

- **Complexity**: `100 pts` (Trivial)


### Summary
Ensure medication verification status badges follow standard, high-contrast semantic colors across all views.

### Requirements
- Define reusable badge variants (`success` green, `danger` red, `warning` amber).
- Include icons alongside color pills for accessibility.
- Test visual appearance in both light and dark themes.

---

## #7: Add Vitest smoke test for medication verification search input component

- **Labels**: `complexity:trivial, frontend, testing, good first issue`

- **Complexity**: `100 pts` (Trivial)


### Summary
Add automated component test ensuring the batch ID search input renders and handles user text input.

### Requirements
- Create `src/components/__tests__/BatchSearchInput.test.tsx` using Vitest and React Testing Library.
- Test typing a batch ID and clicking the search button.
- Verify test passes with `npm test`.

---

## #8: Adjust barcode scanner camera viewfinder overlay for smaller mobile screens

- **Labels**: `complexity:trivial, frontend, ui/ux`

- **Complexity**: `100 pts` (Trivial)


### Summary
Ensure the camera viewfinder overlay scales properly on smaller mobile devices (<360px viewport width).

### Requirements
- Use responsive aspect ratio (`aspect-square max-w-[280px] sm:max-w-[340px]`) for scanner target box.
- Ensure instruction text remains fully visible above and below camera frame without vertical scrolling.
- Test on mobile device simulator.

---
