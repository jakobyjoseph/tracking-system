# Mother Plant Rotation Tracker

A shared tracker for a team, built around your weekly batch cycle. It plans which batches mothers get pulled from, follows each mother from clone to cut-down, and builds a profile for each strain from your logs.

## What you get

**1. Dashboard (today view)**
- This week's production batch (number, set, clone dates Wed–Thu, Day 1 Friday).
- What's due this week: transplants, mother pulls, genetics → veg flips, pot-ups, cut-downs.
- Room capacity: clone room (4 batches + mom batch), genetics, veg tables, pot spots (out of 50).
- Warnings: mothers past 42 days in cube, strains projected to miss the 6-tray quota (JJ, CMK, RTZ flagged by default).

**2. Batch schedule**
- Rolling calendar of batch numbers (B246, B247, …) with set rotation 1 → 2 → 3.
- Each batch shows clone day, transplant day (day 25), veg flip (+17 days) and which future batch its pulled mothers will supply (pulled from B246 → clones B255, offset of 9).
- Batches can be set to "Observe only" (like B248), so their mothers are tracked but the old mom-batch moms still supply that set.

**3. Mothers**
- One record per mother: strain, source batch, tag/label, stage, location, date entered each stage.
- Stages: Clone → Selected at transplant → Cube (genetics/veg) → Potted → Cut down / Killed.
- Automatic age and projections: pot-up date (42 days in cube, adjustable per strain), production window (3 weeks in pot), expected cut-down (~85–91 days from clone).
- Log each cutting session: date, number of cuts, which batch they went to. Shows whether the pair hit 105–140 cuts.
- Health score (1–5), notes and photos.

**4. Strains & profiles**
- The 12 strains preloaded in their sets (Set 1: SC, WC, GSH, NL2 · Set 2: BD, PS, KCC, C97 · Set 3: JJ, RTZ, CMK, #9), each with 6 trays × 35 clones.
- Per-strain settings: days in cube before pot-up, mothers per pull (2–3), and a custom schedule (for JJ).
- Profile page: average cuts per mother, average days to pot-up, health trend, quota hit rate, plus charts of all clone room readings and a timeline of notes.

**5. Clone room tests**
- Quick entry form: date, strain (or batch), VPD, leaf temperature, runoff (pH, EC, volume), notes.
- Readings show up on each strain's profile, with charts so you can compare strains side by side.

**6. Team sharing**
- Team members sign in with email. Everyone sees and edits the same data; each entry shows who added it.

## Build order
1. Turn on Lovable Cloud, set up sign-in and preload the strains and sets.
2. Batch schedule with the set rotation and pull → supply mapping, starting at B246 on 12/9.
3. Mother records, stages, locations and projections.
4. Cut logs, health and notes.
5. Clone room test entry and strain profiles with charts.
6. Dashboard with due tasks, capacity and warnings.

## Technical details
- Lovable Cloud tables: strains, strain_sets, batches (number, set, clone_start, day1, type production/mom/test, pull_mode supply/observe, supplies_batch), mothers (strain, source_batch, stage, location, stage dates), mother_events (stage changes), cut_logs, health_logs, env_readings (vpd, leaf_temp, runoff_ph, runoff_ec, runoff_volume, strain or batch), notes, profiles.
- Signed-in users can read and write all team rows (one shared workspace); created_by on every row.
- Projections are calculated from stage dates plus per-strain settings, not stored, so changing a setting updates every projection.
- Batch numbers are generated weekly from the B246 anchor; rotation = (batch − 246) mod 3 → Set 1/2/3.
- Charts with recharts; mobile-friendly layout for use in the rooms.

## Optional ideas
- QR code tags for each mother to open its record from a phone.
- CSV export for reports.
- Room-level (not strain-level) environment logs.
