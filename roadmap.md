# Part 1: Finish visual refresh
- [x] Shared styles, buttons, page headings, and fonts.
- [x] Finish welcome, dashboard, batch cards, and sign-in styling; keep the tracker button and four welcome cards. Photo skipped because the generated file was no longer available.
- [x] Check source and app diagnostics without browser tests.

# Part 2: Locations
- [x] 1. Set built-in locations in the requested order while preserving stored values.
- [x] 2. Add shared custom locations and “+ Add location” dropdown options with team access and resolved labels.
- [x] 3. Default newly pulled and manually added mothers to Clone Room.
- [x] 4. Add valid-next-step Move actions and Mom Room / VRMS selection when marking potted.
- [x] 5. Update dashboard location counts and the mother location filter.

Validation: app diagnostics are clear; 24 unit checks passed, including new location-rule coverage. Existing tests were not edited. No browser tests were run, as requested.

# Part 3: Mother defaults and bulk actions
- [x] 1. Default newly pulled and manually added mothers to Veg Room.
- [x] 2. Start pulled mothers' cube clocks on their batch transplant date and update the two named test files.
- [x] 3. Add selectable mother cards with batched location and status actions.

Validation: app diagnostics are clear and all 24 unit tests passed. No browser tests were run, as requested.

# Part 4: Clickable Today cards
- [x] 1. Link each "Mothers by location" card and the "Pot spots" card on Today to the filtered Mothers tab.
- [x] 2. Mothers tab reads optional location and stage from the link and starts its filters from them.

# Part 5: Sunday rollover and Mothers tab
- [x] 1. Batch rolls over on the Sunday before its clone Wednesday (Today header, Batches pill/ring/subtitle, test).
- [x] 2. Mothers tab: phase-aware number (clone day N/25, then days in cube).
- [x] 3. Mothers tab: "Sort by" select next to the filters.

# Part 6: Batch phases and moms pulled
- [x] 1. batchPhase helper in schedule.ts with B246 tests.
- [x] 2. Batch cards: phase badge, "Unusable · in flower" dimming, stronger this-week highlight.
- [x] 3. Batch cards: "N moms pulled" banner replacing the small pill.

# Part 7: Badges and search
- [x] 1. Current batch card shows only one "CLONING THIS WEEK" badge.
- [x] 2. Clone badge reads "Clone · day N".
- [x] 3. Search bars on Mothers and Batches pages.

# Part 8: Flip day and supply batch
- [x] 1. Flip date still counts as veg; flower (unusable) starts the day after.
- [x] 2. Mothers tab shows and searches the supply batch.

# Part 9: Supply offset correction
- [x] 1. SUPPLY_OFFSET is 12 (code, placeholder).
- [ ] 2. Tests updated for the 12-batch offset.
- [ ] 3. Existing mothers' supply batches corrected.
