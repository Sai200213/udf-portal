# Unique Delta Force Portal (`udf29` — Commit `73bbe9b`) — Fix Verification & Regression Audit Report

**Target Repository Snapshot:** `udf29` updated snapshot (`sai200213/udf29`, commit `73bbe9b450bd24b9e10a6ce8e855c447347be933` — post-`d5a7ff3` remediation build)  
**Hostnames Covered:** `udfonline.in`, `admin.udfonline.in`, `employee.udfonline.in`  
**Baseline Audited Against:** `UDF29_FIX_VERIFICATION_AND_REGRESSION_AUDIT_REPORT.md` (`UDF-AUD-01` – `UDF-AUD-495`, 11 prior open items: 9 from `01`–`493` + 2 from `494`–`495`)  
**Audit Scope:** Full `d5a7ff3 → 73bbe9b` unified diff inspection across all **14 modified files** and **4 newly added files** (`functions/modules/extendedHandlers.js`, `vendor/xlsx-0.20.3.tgz`, `scripts/checkSheetJsUpdate.mjs`, `udf29_fix_verification_and_regression_audit_report.md`), line-by-line verification of all **11 open prior findings**, regression check of all **484 previously `FIXED` items**, deep audit of the **2 newly added Cloud Functions** (`updateSiteInfoServer`, `adjustLeaveBalanceServer`), and full syntax, rules, claims, index, hosting, and TypeScript integrity checks.

## 1. Overall Fix Verification & Regression Summary

### 1.1 Prior Findings (`UDF-AUD-01` – `UDF-AUD-493`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CRITICAL** | 31 | 31 | 0 | 0 | 100.0% |
| **HIGH** | 208 | 206 | 1 | 1 | 99.0% |
| **MEDIUM** | 221 | 219 | 2 | 0 | 99.1% |
| **LOW** | 33 | 33 | 0 | 0 | 100.0% |
| **TOTAL** | **493** | **489** (99.2%) | **3** (0.6%) | **1** (0.2%) | **99.2%** |

### 1.2 Prior `udf29 (d5a7ff3)` New Findings (`UDF-AUD-494` – `UDF-AUD-495`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CRITICAL** | 0 | 0 | 0 | 0 | — |
| **HIGH** | 1 | 1 | 0 | 0 | 100.0% |
| **MEDIUM** | 0 | 0 | 0 | 0 | — |
| **LOW** | 1 | 1 | 0 | 0 | 100.0% |
| **TOTAL** | **2** | **2** (100.0%) | **0** (0.0%) | **0** (0.0%) | **100.0%** |

### 1.3 Combined Prior Findings (`UDF-AUD-01` – `UDF-AUD-495`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CRITICAL** | 31 | 31 | 0 | 0 | 100.0% |
| **HIGH** | 209 | 207 | 1 | 1 | 99.0% |
| **MEDIUM** | 221 | 219 | 2 | 0 | 99.1% |
| **LOW** | 34 | 34 | 0 | 0 | 100.0% |
| **TOTAL** | **495** | **491** (99.2%) | **3** (0.6%) | **1** (0.2%) | **99.2%** |

- **Net Progress Since `udf29 (d5a7ff3)`:** **7 findings fully closed** (`2/2` of `UDF-AUD-494`–`495` + **5 backlog items**: `UDF-AUD-08`, `UDF-AUD-44`, `UDF-AUD-129`, `UDF-AUD-164`, `UDF-AUD-392`), raising the combined fix rate to **99.2% (491 / 495)** with **0 CRITICALs open** and **100% of all 34 LOWs closed**. Remaining open prior findings dropped from **11 → 4** (`3 PARTIALLY FIXED` + `1 UNFIXED`).
- **Previously `FIXED` Regression Check (484 items):** **0 regressions detected** across previously closed findings.

### 1.4 Newly Discovered Regressions & Findings (`UDF-AUD-496`)

| Severity | Count | Key Themes |
| :--- | ---: | :--- |
| **CRITICAL** | **0** | None |
| **HIGH** | **0** | None |
| **MEDIUM** | **1** | `LEAVES_VIEW` used in new `leave_ledger` Firestore rule (`firestore.rules:527`) is missing from `FIRESTORE_RULES_PERMS` (`UDF-AUD-496`) |
| **LOW** | **0** | None |
| **TOTAL NEW** | **1** | **`UDF-AUD-496`** |

## 2. Syntax, Rules & Build Integrity Check

| Check | Target(s) | Result | Details |
| :--- | :--- | :--- | :--- |
| Node.js Syntax Check (`node --check`) | `functions/index.js` (9,191 lines), `functions/modules/extendedHandlers.js` (2,734 lines), + 24 other `.js`/`.mjs`/`.cjs` files (including `scripts/checkSheetJsUpdate.mjs`) | **PASS** | All **26 JS/MJS/CJS files** pass `node --check` cleanly. **62 callable exports** (`46` in `functions/index.js` + `16` re-exported via `Object.assign(exports, require('./modules/extendedHandlers')(...))`), **0 duplicate exports**. |
| Firestore Rules & Claims Parity | `firestore.rules` (783 lines) vs `FIRESTORE_RULES_PERMS` (`functions/index.js`) | **WARN (1 Missing Claim)** | Balanced braces (`89/89`) and parens (`1279/1279`). `82` permissions in `FIRESTORE_RULES_PERMS`, `68` used in `firestore.rules`, **1 missing permission: `LEAVES_VIEW`** (`firestore.rules:527`, logged as `UDF-AUD-496`). |
| Storage Rules Structural Check | `storage.rules` (38 lines) | **PASS** | Balanced braces (`7/7`) and parens (`5/5`). All private reads/writes remain denied at rules layer and brokered via Cloud Functions. |
| Firestore Composite Indexes | `firestore.indexes.json` (55 indexes, `0` fieldOverrides) | **PASS** | Valid JSON; all 55 composite indexes intact. |
| Firebase & Package JSON Configs | `firebase.json`, `firestore.indexes.json`, `package.json`, `tsconfig.json`, `functions/package.json`, `vercel.json` | **PASS** | All 6 JSON files parse cleanly. **62 / 62 callable Cloud Functions** (including `updateSiteInfoServer` and `adjustLeaveBalanceServer`) have matching `/api/*` rewrites across all 3 hosting targets (`main-site`, `admin-portal`, `employee-portal`). `xlsx` vendored locally at `file:./vendor/xlsx-0.20.3.tgz`. |
| TypeScript / TSX Import, Enum & Prop Integrity | 140 `.ts`/`.tsx` files (`src/`, `components/`, `hooks/`, `utils/`, root) | **PASS (Static)** | **0 broken relative imports** (only a JSDoc comment example in `src/utils/applyValidationRules.ts:9`), **0 invalid `Permission.<KEY>` enum references**. *(Full `tsc --noEmit` / `vite build` requires `npm install`.)* |

## 3. Complete Fix Verification Table (`UDF-AUD-494` – `UDF-AUD-495` + Newly Closed Backlog)

| ID | Severity | `73bbe9b` Status | Exact File(s) & Lines (`73bbe9b`) | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- |
| `UDF-AUD-494` | **HIGH** | **FIXED** | `firestore.rules:176-180`; `functions/modules/extendedHandlers.js:201-350`; `src/services/siteService.ts:30-55`; `components/AdminSiteManagementPage.tsx:446-464`; `firebase.json` | Removed `SITES_EDIT_INFO` from direct `settings/sites` client write rules; created `updateSiteInfoServer` enforcing `authz.sitesManaged.includes(cleanSiteId)` and allowlisted operational fields only inside `db.runTransaction` + cache invalidation + `/api/updateSiteInfoServer` rewrites. |
| `UDF-AUD-495` | **LOW** | **FIXED** | `src/services/requestService.ts:365-378`; `functions/index.js:5327` | Added `_attemptedAutoRelieveIds` in-session deduplication Set in `processDueResignations` and added `exports.onPortalConfigWritten = onDocumentWritten("settings/portal_config", ...)` to invalidate `_fnServerCache` immediately on Emergency Lock updates. |
| `UDF-AUD-08` | **HIGH** | **FIXED** | `src/services/authService.ts:94-97` | Removed the client-side `linkedGoogleEmail` Firestore query on `employees` that previously threw `permission-denied` under employee `allow list` rules. |
| `UDF-AUD-129` | **HIGH** | **FIXED** | `components/AdminReviewSubmissionsPage.tsx:492-500, 620-628` | Removed legacy label-based fallback lookups from `getFieldValue`/`readPrintedField`; biodata print now resolves strictly by field UUID across `data`/`formData`/`profileData`. |
| `UDF-AUD-164` | **HIGH** | **FIXED** | `src/services/storageService.ts:249-258, 567-615`; `components/ProfileAvatar.tsx:88`; `functions/index.js:3202, 3218-3222` | Added `invalidateSignedUrl` + `pruneSiblingProfileFiles` server-validated cleanup + legacy `previousPhotoPath` removal on avatar replacement. |
| `UDF-AUD-44` | **MEDIUM** | **FIXED** | `functions/modules/extendedHandlers.js:2388-2497`; `firestore.rules:519-536`; `src/services/employeeService.ts:2404-2422`; `firebase.json` | Locked `leave_balances` client `create, update: if false;`, added immutable `leave_ledger` collection, and routed balance adjustments through transactional `adjustLeaveBalanceServer` with `/api/adjustLeaveBalanceServer` rewrites. |
| `UDF-AUD-392` | **MEDIUM** | **FIXED** | `package.json:38`; `vendor/xlsx-0.20.3.tgz`; `scripts/checkSheetJsUpdate.mjs` | Vendored `xlsx` `0.20.3` locally (`file:./vendor/xlsx-0.20.3.tgz`) with an automated build-time update check, eliminating external CDN availability risk. |

## 4. Complete Action List — Remaining Open Prior Findings (4 Total)

Only **4 prior findings** (`1 UNFIXED` + `3 PARTIALLY FIXED`) remain open out of all 495 items, with **0 CRITICAL** and **0 LOW** remaining:

### 4.1 Remaining HIGH Findings (2 Total: 1 UNFIXED, 1 PARTIALLY FIXED)

| ID | Status | File(s) & Lines (`73bbe9b`) | Remaining Gap / Evidence |
| :--- | :--- | :--- | :--- |
| `UDF-AUD-158` | **UNFIXED** | `firebase.json:43, 475, 843` | `Content-Security-Policy` headers omit `pagead2.googlesyndication.com` / AdSense domains (only needed if AdSense is re-enabled on `udfonline.in`; `index.html` currently loads no AdSense script). |
| `UDF-AUD-161` | **PARTIALLY FIXED** | `src/services/siteService.ts`, `functions/modules/extendedHandlers.js:306-326` | Transactional and server-validated, but all sites remain stored in a single `settings/sites` document (architectural 1 MB document ceiling under large multi-hundred-site scale). |

### 4.2 Remaining MEDIUM Findings (2 Total: 0 UNFIXED, 2 PARTIALLY FIXED)

| ID | Status | File(s) & Lines (`73bbe9b`) | Remaining Gap / Evidence |
| :--- | :--- | :--- | :--- |
| `UDF-AUD-154` | **PARTIALLY FIXED** | `components/common/CookieConsent.tsx:5-14` | Exports `getCookieConsentStatus()` and `hasAcceptedCookies()`, but zero consumers across the codebase import or check them to gate analytics/third-party scripts. |
| `UDF-AUD-393` | **PARTIALLY FIXED** | `tsconfig.json:28-32` | Enabled `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `alwaysStrict`, and `noImplicitThis`, but still omits `"strict": true` and `"noImplicitAny": true`. |

## 5. Newly Discovered Regression (`UDF-AUD-496`)

#### `UDF-AUD-496` — `LEAVES_VIEW` used in `leave_ledger` Firestore rules is missing from `FIRESTORE_RULES_PERMS`, blocking read-only leave viewers.

- **Severity:** **MEDIUM**
- **Category:** Firestore Rules / Claims Parity Gap
- **Target File(s):** `functions/index.js`, `firestore.rules`
- **Exact Lines (`73bbe9b`):** `firestore.rules:527`; `functions/index.js` (`FIRESTORE_RULES_PERMS`)
- **Root Cause & Line Trace:** `firestore.rules:527` grants `leave_ledger` read access to staff with `hasPermission('LEAVES_VIEW') || hasPermission('LEAVES_APPROVE') || hasPermission('LEAVES_MANAGE_BALANCES')`. However, `'LEAVES_VIEW'` is absent from `FIRESTORE_RULES_PERMS` in `functions/index.js`, so `computeAndApplyUserClaims` strips `'LEAVES_VIEW'` from every non-SuperAdmin's JWT custom claims.
- **Real-World Impact:** Any staff role granted `LEAVES_VIEW` (without `LEAVES_APPROVE` or `LEAVES_MANAGE_BALANCES`) receives `permission-denied` when reading `leave_ledger` entries.
- **Recommended Remediation (`diff`):**

```diff
--- a/functions/index.js
+++ b/functions/index.js
@@ -16,6 +16,7 @@ const FIRESTORE_RULES_PERMS = new Set([
     'LEAVES_APPROVE',
     'LEAVES_DELETE',
     'LEAVES_MANAGE_BALANCES',
+    'LEAVES_VIEW',
     'LEAVES_VIEW_SCOPE_ALL',
```
*(After deploying `functions/index.js`, trigger a claims refresh or next login for staff roles holding `LEAVES_VIEW`.)*
