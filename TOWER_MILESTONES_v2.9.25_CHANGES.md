# 🆕 v2.9.25 — Milestone → Tower Refactor (Frontend Changes)

## Kya badla (Summary)

Ab **milestones project par manually add nahi hote**. Har **Tower** ke saath
**13 FIXED milestones** automatically attach ho jaate hain. Marking sirf
**Finance > Milestones** tab se hoti hai — project select → tower select →
milestone mark/update.

### 13 Fixed Milestones (change nahi hote)
1. Within 30 days of Booking
2. On Completion of Plinth Work
3. At the time of Ground Roof Casting
4. 2nd Slab Casting
5. 3rd Slab Casting
6. 4th Slab Casting
7. 5th Slab Casting
8. 6th Slab Casting
9. 7th Slab Casting
10. 8th Slab Casting
11. At the completion of Internal Wall of Flat
12. At the time of Flooring
13. At the time of Possession

## File-wise Changes

### 1. Project page — Milestone ADD removed
- **`src/components/project/MilestonesTab.jsx`** — PURA rewrite:
  - "Add Milestone" button/dialog **REMOVE** ho gaya
  - Ab **READ-ONLY tower-wise view** hai — har tower ka progress bar
    (X/13 done) + expand karke us tower ke 13 milestones ka status
    (completed date ke saath)
  - Purane (legacy) project-level milestones bhi read-only dikhte hain
  - Data: `GET /project/:id/tower-milestone-trackers` (naya endpoint)
- **`src/pages/projects/ProjectDetailsPage.jsx`** — `onAddMilestone` prop
  hata diya (ab koi UI se milestone add nahi hota)

### 2. Tower tab — milestone progress + auto-attach message
- **`src/components/project/TowersTab.jsx`**:
  - Har tower ke naam ke saath **"Milestones X/13"** badge
    (green = sab done, amber = kuch done, gray = kuch nahi)
  - Tower add karne par toast: **"Tower added — 13 fixed milestones
    automatically attached"**

### 3. Finance > Milestones — NAYA FLOW (main change)
- **`src/pages/finance/FinanceMilestones.jsx`** — PURA rewrite:
  - **Dropdown 1: Select Project** (pehle project select)
  - **Dropdown 2: Select Tower** (naya — project ke towers, har tower ke
    saath "X/13 done" progress)
  - Tower select karte hi **us tower ke 13 milestones** table me dikh jaate
    hain
  - Table me har milestone ke saath **Mark** (pending) / **Unmark**
    (completed) button — wahin se mark/update
  - "Mark Milestone Completed" button bhi hai (sirf PENDING milestones ki
    dropdown; dialog me project + tower context dikhta hai)
  - Tower progress chips — ek nazar me sab towers ka status, click karke
    tower switch karo
  - "View Payment Summary" ab selected tower ka summary dikhata hai
    (tower select na ho to project-level)
- **`src/pages/finance/FinanceMilestones/MilestoneTable.jsx`** — Action
  column add (Mark / Unmark buttons)
- **`src/pages/finance/FinanceMilestones/MarkMilestoneDialog.jsx`** —
  project/tower context banner + sirf pending milestones ki list

### 4. API layer
- **`src/api/financeApi.js`**:
  - `getProjectMilestones(projectId, towerName)` — towerName optional
  - `unmarkMilestone(projectId, { milestone, towerName })` — NAYA
  - `getMilestoneTowers(projectId)` — NAYA (tower dropdown data)
- **`src/api/projectApi.js`**:
  - `getTowerMilestoneTrackers(id)` — NAYA (project milestones tab data)
  - `getMilestonePaymentSummary(projectId, towerName)` — towerName optional
- **`src/hooks/useFinance.js`** — towerName-aware fetch/mark + unmark
- **`src/hooks/useProject.js`** — payment summary me towerName support

## Backend requirement (v2.9.25 zaroori hai)

Ye frontend backend **v2.9.25** (tower-milestones) ke saath kaam karta hai.
Backend me ye hone chahiye:
- Tower create par 13 fixed milestones auto-attach
- `GET /project/:id/tower-milestone-trackers`
- `GET /finance/project/:projectId/milestone-towers`
- `GET /finance/project/:projectId/milestones?towerName=...`
- `POST /finance/project/:projectId/milestone` (body me `towerName`)
- `POST /finance/project/:projectId/milestone/unmark` (body me `towerName`)

Agar backend purana hai to project page ke Milestones tab aur Finance >
Milestones tab errors dikhenge.

## Roles

Finance > Milestones marking (backend-enforced): Admin, Director, Project
Manager, Finance Executive.
