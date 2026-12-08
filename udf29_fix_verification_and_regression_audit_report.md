# Unique Delta Force Portal (`udf29`) — Fix Verification, Cost-Optimization & Regression Audit Report

**Target Repository Snapshot:** `udf29` (uploaded archive `sai200213/udf29`, commit `d5a7ff33b6c7b6046416afd2234e07fcf0061b7b` — post-`udf28` security + billing optimization build)  
**Hostnames Covered:** `udfonline.in`, `admin.udfonline.in`, `employee.udfonline.in`  
**Baseline Audited Against:** `UDF28_FIX_VERIFICATION_AND_REGRESSION_AUDIT_REPORT.md` (`UDF-AUD-01` – `UDF-AUD-493`, 17 prior open items: 11 from `01`–`487` + 6 from `488`–`493`, plus 8 enterprise billing optimizations `COST-01` – `COST-08`)  
**Audit Scope:** Full `udf28 → udf29` unified diff inspection across all **23 modified files** and **1 newly added service (`src/services/configCache.ts`)**, line-by-line verification of all **17 open prior findings** and **8 billing optimizations**, regression check of all **476 previously `FIXED` items**, deep audit for newly introduced regressions (**`UDF-AUD-494` – `UDF-AUD-495`**), and full syntax, rules, claims, index, hosting, and TypeScript integrity checks.

## 1. Overall Fix Verification & Regression Summary

### 1.1 Prior Findings (`UDF-AUD-01` – `UDF-AUD-487`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CRITICAL** | 30 | 30 | 0 | 0 | 100.0% |
| **HIGH** | 205 | 200 | 4 | 1 | 97.6% |
| **MEDIUM** | 219 | 215 | 4 | 0 | 98.2% |
| **LOW** | 33 | 33 | 0 | 0 | 100.0% |
| **TOTAL** | **487** | **478** (98.2%) | **8** (1.6%) | **1** (0.2%) | **98.2%** |

### 1.2 Prior `udf28` New Findings (`UDF-AUD-488` – `UDF-AUD-493`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CRITICAL** | 1 | 1 | 0 | 0 | 100.0% |
| **HIGH** | 3 | 3 | 0 | 0 | 100.0% |
| **MEDIUM** | 2 | 2 | 0 | 0 | 100.0% |
| **LOW** | 0 | 0 | 0 | 0 | — |
| **TOTAL** | **6** | **6** (100.0%) | **0** (0.0%) | **0** (0.0%) | **100.0%** |

### 1.3 Combined Prior Findings (`UDF-AUD-01` – `UDF-AUD-493`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **CRITICAL** | 31 | 31 | 0 | 0 | 100.0% |
| **HIGH** | 208 | 203 | 4 | 1 | 97.6% |
| **MEDIUM** | 221 | 217 | 4 | 0 | 98.2% |
| **LOW** | 33 | 33 | 0 | 0 | 100.0% |
| **TOTAL** | **493** | **484** (98.2%) | **8** (1.6%) | **1** (0.2%) | **98.2%** |

- **Net Progress Since `udf28`:** **8 findings fully closed** (`6/6` of `UDF-AUD-488`–`493`, including the **CRITICAL** `UDF-AUD-488` Storage deletion flaw, plus `UDF-AUD-128` and `UDF-AUD-153` from the prior backlog), raising the combined full fix rate to **98.2% (484 / 493)** with **100% of all 31 prior CRITICALs** and **100% of all 33 LOWs** closed. Remaining open prior findings dropped from **17 → 9** (`8 PARTIALLY FIXED` + `1 UNFIXED`).
- **Previously `FIXED` Regression Check (476 items):** **0 regressions detected** across previously closed findings.
- **Enterprise Billing Optimizations (`COST-01` – `COST-08`):** **5 fully implemented** (`COST-02`, `COST-03`, `COST-04`, `COST-05`, `COST-08`), **1 mostly implemented** (`COST-06`), and **2 intentionally deferred/pending** (`COST-01` skipped to preserve zero-disk private HR storage boundary; `COST-07` Phase 3 write/TTL/index exemptions).

### 1.4 Newly Discovered Regressions & Findings (`UDF-AUD-494` – `UDF-AUD-495`)

| Severity | Count | Key Themes |
| :--- | ---: | :--- |
| **CRITICAL** | **0** | None |
| **HIGH** | **1** | Direct client `SITES_EDIT_INFO` write rule on monolithic `settings/sites` allows site-restricted staff to tamper with other branches' `supervisorIds` and self-escalate cross-site access (`UDF-AUD-494`) |
| **MEDIUM** | **0** | None |
| **LOW** | **1** | `processDueResignations` fires un-deduplicated per-row `relieveEmployeeServer` calls on SuperAdmin tab loads, and `settings/portal_config` lacks a write-trigger cache invalidator (`UDF-AUD-495`) |
| **TOTAL NEW** | **2** | **`UDF-AUD-494` through `UDF-AUD-495`** |

## 2. Syntax, Rules & Build Integrity Check

| Check | Target(s) | Result | Details |
| :--- | :--- | :--- | :--- |
| Node.js Syntax Check (`node --check`) | `functions/index.js` (11,368 lines) + 23 other `.js`/`.mjs`/`.cjs` files (including `public/pdf.worker.min.mjs`) | **PASS** | All **24 JS/MJS/CJS files** pass `node --check` cleanly. **68 exported functions**, **60 callable exports**, **0 duplicate exports**. |
| Firestore Rules & Claims Parity | `firestore.rules` (781 lines) vs `FIRESTORE_RULES_PERMS` (`functions/index.js`) | **PASS (Syntax & Claims) / WARN (Logic)** | Balanced braces (`87/87`) and parens (`1288/1288`). `82` permissions in `FIRESTORE_RULES_PERMS`, `68` used in `firestore.rules`, **0 missing permissions**. `staff_accounts`, `leave_requests`, `account_updates`, `resignations`, and `disciplinary_actions` client write bypasses closed (`UDF-AUD-490`, `UDF-AUD-491`). **Warning:** `settings/sites` `SITES_EDIT_INFO` write rule (`L176-182`) allows cross-site array tampering (`UDF-AUD-494`). |
| Storage Rules Structural Check | `storage.rules` (38 lines) | **PASS** | Balanced braces (`7/7`) and parens (`5/5`). All private reads/writes remain denied at rules layer and brokered via Cloud Functions. |
| Firestore Composite Indexes | `firestore.indexes.json` (55 indexes, `0` fieldOverrides) | **PASS** | Valid JSON; all 55 composite indexes intact. *(Phase 3 `COST-07` single-field `fieldOverrides` exemptions remain optional future savings.)* |
| Firebase & Package JSON Configs | `firebase.json`, `firestore.indexes.json`, `package.json`, `tsconfig.json`, `functions/package.json`, `vercel.json` | **PASS** | All 6 JSON files parse cleanly. **60 / 60 callable Cloud Functions** have matching `/api/*` rewrites across all 3 hosting targets (`main-site`, `admin-portal`, `employee-portal`). |
| TypeScript / TSX Import, Enum & Prop Integrity | 140 `.ts`/`.tsx` files (`src/`, `components/`, `hooks/`, `utils/`, root) | **PASS (Static)** | **0 broken relative imports** (only a JSDoc comment example in `src/utils/applyValidationRules.ts:9`), **0 invalid `Permission.<KEY>` enum references**. `<BrowserRouter>` moved outside `<AuthProvider>`/`<DataProvider>` in `index.tsx:265` to safely support `useLocation()` in `DataContext.tsx:135`. *(Full `tsc --noEmit` / `vite build` requires `npm install`.)* |

## 3. Complete Fix Verification Table (`UDF-AUD-488` – `UDF-AUD-493`)

All **6 findings** discovered in `udf28` are verified **FIXED (100.0%)** in `udf29`:

| ID | Severity | `udf29` Status | Exact File(s) & Lines (`udf29`) | Verification Evidence |
| :--- | :--- | :--- | :--- | :--- |
| `UDF-AUD-488` | **CRITICAL** | **FIXED** | `functions/index.js:11143-11150, 11225-11238, 11351-11365` | Added `buildDisciplinaryProofPrefixes()` enforcing strict `employees/${eid}/requests/disciplinary/` prefix matching and rejecting `..` traversal in both `createDisciplinaryActionServer` and `deleteDisciplinaryActionServer`. |
| `UDF-AUD-489` | **HIGH** | **FIXED** | `functions/index.js:11190-11193, 11216-11222, 11256, 11270-11277` | `createDisciplinaryActionServer` throws `not-found` if `resolveEmployeeDocAdmin` misses, rejects `/` and `..` in `cleanDocId`, uses `batch.create(docRef, actionRecord)` instead of `batch.set`, and maps `ALREADY_EXISTS` to `already-exists`. |
| `UDF-AUD-490` | **HIGH** | **FIXED** | `functions/index.js:10628-10630, 10647, 10730-10758, 10812-10825`; `firestore.rules:212-220` | `updateStaffUserServer` blocks non-SuperAdmin self-modification, restricts overrides and target/existing roles to permissions held by the caller, and restricts `sitesManaged` to caller scope. `firestore.rules` locks direct client writes on `staff_accounts` and `staff` to SuperAdmin or self-avatar updates only. |
| `UDF-AUD-491` | **HIGH** | **FIXED** | `firestore.rules:371-372, 402-403, 433-434, 446-447` | Locked `allow delete: if false;` on `leave_requests`, `account_updates`, and `resignations`, and `allow create, update, delete: if false;` on `disciplinary_actions`. |
| `UDF-AUD-492` | **MEDIUM** | **FIXED** | `src/services/requestService.ts:16-95, 162-215` | Added `chunkSiteIds(..., 30)` and `subscribeSiteScopedCollection()` / chunked `fetchPaginatedCollection()` so regional managers with 31+ sites never trigger unscoped `permission-denied` queries. |
| `UDF-AUD-493` | **MEDIUM** | **FIXED** | `functions/index.js:11056-11058` | Removed `${cfg.mod}_APPROVE` fallback from `deleteWorkflowRequestServer`; permanent deletion now strictly requires `${cfg.mod}_DELETE` (or SuperAdmin). |

## 4. Enterprise Billing & Cost Optimization Verification (`COST-01` – `COST-08`)

| ID | `udf29` Status | Exact File(s) & Lines (`udf29`) | Implementation Evidence |
| :--- | :--- | :--- | :--- |
| `COST-01` | **INTENTIONALLY DEFERRED** | `src/firebase/config.ts:45-48` | `persistentLocalCache` was intentionally omitted to preserve the zero-disk privacy boundary for internal HR records (documented in `src/services/configCache.ts:6-9`). |
| `COST-02` | **IMPLEMENTED** | `src/services/configCache.ts:1-254`; `src/contexts/DataContext.tsx:660-694`; `src/services/adminService.ts`; `src/services/siteService.ts`; `src/services/authService.ts:479` | Tiered cache (15m `localStorage` for public configs, 10m `sessionStorage`-only for private HR configs wiped on logout) replaces always-on `onSnapshot` listeners for static settings and skips public structural reads on marketing pages. |
| `COST-03` | **IMPLEMENTED** | `src/services/employeeService.ts:2328-2396`; `src/contexts/DataContext.tsx:231-271`; `components/EmployeeDashboardPage.tsx:184-202`; `src/contexts/NotificationContext.tsx:38-131` | Employee login uses 1 canonical `docId` lookup first, lazy-loads personal `LEAVES`/`ACCOUNT_UPDATES`/`RESIGNATIONS`/`DISCIPLINE` tabs on-demand, and collapses 3–4 notification listeners into 1 `in` stream. |
| `COST-04` | **IMPLEMENTED** | `firestore.rules:122-126`; `functions/index.js:1237, 1405, 4054` | `portalId` is stamped into employee JWT custom claims and `isOwnerOfPortalId` short-circuits on `token.portalId` / `token.employeeId` at 0 extra Firestore reads. |
| `COST-05` | **IMPLEMENTED** | `functions/index.js:46-119, 206-215, 226, 268, 308, 6210-6215, 977-990` | Added `_fnServerCache` (15–30s TTL with trigger invalidation), sequential `staff_accounts`-first lookup, and read-only `getAttemptLockStatus` (skipping strike doc writes on clean logins and skipping no-op `uid` rewrites). |
| `COST-06` | **MOSTLY IMPLEMENTED** | `src/services/requestService.ts:16-95`; `src/services/employeeService.ts:126, 381`; `components/AdminSiteManagementPage.tsx:201-225`; `components/AdminStaffManagementPage.tsx:88-95`; `functions/index.js:6214` | Capped `drafts` (`100`), `employees` (`500`), `resignations`/`disciplinary_actions` (`200`), migrated designation/staff delete checks to `getCountFromServer()`, and used field-projected cached `staff_accounts` in workflow routing. *(Remaining: `functions/index.js:9388-9389` bulk ID scan & `recycleBinService.ts:203`.)* |
| `COST-07` | **PENDING (Phase 3)** | `firestore.indexes.json`; `src/utils/bulkImportUtils.ts:624-657` | `fieldOverrides` exemptions, Firestore Native TTL (`expireAt` on `rate_limits`/`notifications`/`audit_logs`), `stats/global` counter doc, and canonical `aadhaarNumber`/`panNumber` 2-query bulk import remain queued for Phase 3. |
| `COST-08` | **IMPLEMENTED** | `src/services/storageService.ts:195-275`; `functions/index.js:127-134` | Added UID-scoped `memSignedUrlCache` + `pendingUrlRequests` in-flight Promise deduplication (cleared on logout) and Gen-2 `concurrency: 80` (`20` for heavy memory) + `cpu: 1`. |

## 5. Complete Action List — Remaining Open Prior Findings (9 Total)

Two additional prior items closed in `udf29` (`UDF-AUD-128` via `AdminSiteManagementPage.tsx:78-79, 439-470` and `UDF-AUD-153` via `websiteService.ts:26, 95`, `PrivacyPolicyPage.tsx`, `TermsOfServicePage.tsx`, `AdminWebsiteManager.tsx:869-877`), leaving only **9 open prior findings** (`1 UNFIXED` + `8 PARTIALLY FIXED`), with **0 CRITICAL** and **0 LOW** remaining.

### 5.1 Remaining HIGH Findings (5 Total: 1 UNFIXED, 4 PARTIALLY FIXED)

| ID | Status | File(s) & Lines (`udf29`) | Remaining Gap / Evidence |
| :--- | :--- | :--- | :--- |
| `UDF-AUD-158` | **UNFIXED** | `firebase.json:43, 475, 843` | `Content-Security-Policy` headers omit `pagead2.googlesyndication.com` / AdSense domains (only needed if AdSense is re-enabled on `udfonline.in`; `index.html` currently loads no AdSense script). |
| `UDF-AUD-08` | **PARTIALLY FIXED** | `src/services/authService.ts:96-108` | Restricted to `firebaseUser.emailVerified && hasGoogleProvider` with `isActive == true`, but still issues a client-side `linkedGoogleEmail` query on `employees` that hits `permission-denied` under employee `allow list` rules before falling back. |
| `UDF-AUD-129` | **PARTIALLY FIXED** | `components/AdminReviewSubmissionsPage.tsx:708-850` | Biodata print template still retains legacy fallback field lookups alongside UUID-resolved helpers. |
| `UDF-AUD-161` | **PARTIALLY FIXED** | `src/services/siteService.ts:36-78` | Uses `runTransaction` and config caching, but all sites remain stored in a single `settings/sites` document (1 MB size ceiling and write contention). |
| `UDF-AUD-164` | **PARTIALLY FIXED** | `src/services/storageService.ts:474-493` | Overwrites deterministic `${folder}/${userId}/profile/avatar.jpg`, but does not clean up legacy differently-named avatar files upon replacement. |

### 5.2 Remaining MEDIUM Findings (4 Total: 0 UNFIXED, 4 PARTIALLY FIXED)

| ID | Status | File(s) & Lines (`udf29`) | Remaining Gap / Evidence |
| :--- | :--- | :--- | :--- |
| `UDF-AUD-44` | **PARTIALLY FIXED** | `functions/index.js:6537-6551, 11100-11118` | Leave approval deduction and deletion refund are atomic server-side, but historical balance adjustments remain mutable field updates rather than an immutable ledger. |
| `UDF-AUD-154` | **PARTIALLY FIXED** | `components/common/CookieConsent.tsx:5-14` | Exports `getCookieConsentStatus()` and `hasAcceptedCookies()`, but zero consumers across the codebase import or check them to gate analytics/third-party scripts. |
| `UDF-AUD-392` | **PARTIALLY FIXED** | `package.json:37` | Depends on external `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` URL (supply-chain availability risk if CDN changes). |
| `UDF-AUD-393` | **PARTIALLY FIXED** | `tsconfig.json:28-32` | Enabled `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `alwaysStrict`, and `noImplicitThis`, but still omits `"strict": true` and `"noImplicitAny": true`. |

## 6. Newly Discovered Regressions & Findings (`UDF-AUD-494` – `UDF-AUD-495`)

### 6.1 Executive Summary Table (`UDF-AUD-494` – `UDF-AUD-495`)

| ID | Severity | Category | Target File(s) | Exact Lines (`udf29`) | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `UDF-AUD-494` | **HIGH** | Security Vulnerability / Cross-Site Supervisor Self-Elevation | `firestore.rules`, `functions/index.js` | `firestore.rules:176-182`; `functions/index.js:266-282` | Direct client `SITES_EDIT_INFO` write access on monolithic `settings/sites` allows a site-restricted staff member to edit any other branch's `supervisorIds` array — which `resolveStaffAuthz` trusts to grant cross-site access. |
| `UDF-AUD-495` | **LOW** | Billing / Cache-Invalidation Hygiene | `components/AdminResignationManagementPage.tsx`, `src/services/requestService.ts`, `functions/index.js` | `AdminResignationManagementPage.tsx:82-84`; `requestService.ts:365-386`; `functions/index.js:308` | `processDueResignations` fires un-deduplicated per-row `relieveEmployeeServer` calls on SuperAdmin tab switches without updating `isProcessed`, and `settings/portal_config` lacks an `onDocumentWritten` trigger to flush `_fnServerCache` immediately on Emergency Lock. |

### 6.2 Detailed Breakdown & Copy-Paste `diff` Patches (`UDF-AUD-494` – `UDF-AUD-495`)

#### `UDF-AUD-494` — `SITES_EDIT_INFO` direct client write on monolithic `settings/sites` enables cross-site supervisor self-elevation.

- **Severity:** **HIGH**
- **Category:** Security Vulnerability / Cross-Site Privilege Escalation
- **Target File(s):** `firestore.rules`, `functions/index.js`, `components/AdminSiteManagementPage.tsx`
- **Exact Lines (`udf29`):** `firestore.rules:176-182`; `functions/index.js:266-282`
- **Root Cause & Line Trace:**
  1. `firestore.rules:176-182` permits any staff user holding `SITES_EDIT_INFO` to write directly to `settings/sites` as long as `affectedKeys().hasOnly(['sites'])` and `request.resource.data.sites.size() == resource.data.sites.size()`.
  2. Because Firestore Security Rules cannot inspect per-element diffs inside an array, a site-restricted staff user holding `SITES_EDIT_INFO` can bypass `AdminSiteManagementPage.tsx:462-468` via the Firestore SDK and modify **any** site object in `settings/sites` — including appending their own UID to `supervisorIds` on every other branch.
  3. On subsequent Cloud Function calls, `resolveStaffAuthz(db, uid, token, { includeSupervisorSites: true })` (`functions/index.js:266-282`) reads `settings/sites` and unions every site where `s.supervisorIds` contains the caller's UID into `sitesManagedSet`, granting the attacker cross-site authorization across all branches.
- **Real-World Impact:** Any site-restricted manager holding `SITES_EDIT_INFO` can self-assign themselves as supervisor of every branch in the company, bypassing multi-site isolation across leaves, resignations, disciplinary actions, and employee records.
- **Recommended Remediation (`diff`):**

```diff
--- a/firestore.rules
+++ b/firestore.rules
@@ -173,13 +173,8 @@ service cloud.firestore {
       allow write: if (isPortalWritable() || isSuperAdmin()) && (
         isSuperAdmin() || hasPermission('MANAGE_SYSTEM') ||
-        (docId == 'sites' && (
-          hasPermission('SITES_MANAGE') ||
-          hasPermission('MANAGE_SITES') ||
-          (hasPermission('SITES_EDIT_INFO') &&
-            request.resource.data.diff(resource.data).affectedKeys().hasOnly(['sites']) &&
-            request.resource.data.sites.size() == resource.data.sites.size())
-        )) ||
+        // SITES_EDIT_INFO must route through a server Cloud Function that validates siteId ownership & allowlisted fields only
+        (docId == 'sites' && (hasPermission('SITES_MANAGE') || hasPermission('MANAGE_SITES'))) ||
         (docId == 'workflows' && hasPermission('MANAGE_WORKFLOWS')) ||
         (docId == 'form_sections' && (hasPermission('MANAGE_FORMS') || hasPermission('MANAGE_FORM_SECTIONS'))) ||
```
*(Pair this rule restriction with a dedicated `updateSiteInfoServer` Cloud Function that calls `resolveStaffAuthz(..., { includeSupervisorSites: true })`, verifies `authz.sitesManaged.includes(siteId)`, updates only `{ name, location, allowedDesignations, subUnits }` inside `db.runTransaction`, and calls `invalidateServerCache('doc:settings/sites')`.)*

#### `UDF-AUD-495` — Un-deduplicated `processDueResignations` client trigger and missing `onDocumentWritten("settings/portal_config")` cache invalidator.

- **Severity:** **LOW**
- **Category:** Billing / Cache-Invalidation Hygiene
- **Target File(s):** `src/services/requestService.ts`, `functions/index.js`
- **Exact Lines (`udf29`):** `src/services/requestService.ts:365-386`; `functions/index.js:308`
- **Root Cause & Line Trace:**
  1. `AdminResignationManagementPage.tsx:82-84` invokes `processDueResignations(data)` every time a SuperAdmin switches to `Approved` or `ALL`. Because `processDueResignations` (`requestService.ts:371-385`) skips setting `isProcessed` on the client and keeps no in-session processed Set, any due resignation whose `isProcessed` flag has not yet been updated by cron triggers redundant `relieveEmployeeServer` invocations on every tab switch.
  2. `assertPortalWritable` (`functions/index.js:308`) caches `settings/portal_config` for 15 seconds, but unlike `roles`, `staff_accounts`, and `settings/sites`, there is no `onDocumentWritten("settings/portal_config")` trigger calling `invalidateServerCache('doc:settings/portal_config')`, leaving up to a 15-second propagation delay if Emergency Lock is toggled from `AdminWebsiteManager.tsx:66`.
- **Real-World Impact:** Minor unnecessary Cloud Function invocations on SuperAdmin resignation tab switches and up to a 15-second lag before warm Cloud Function instances observe an Emergency Lock toggle.
- **Recommended Remediation (`diff`):**

```diff
--- a/src/services/requestService.ts
+++ b/src/services/requestService.ts
@@ -362,6 +362,8 @@ export const subscribeToMyDisciplinaryActions = (employeeId: string | string[],
     });
 };
 
+const _attemptedAutoRelieveIds = new Set<string>();
+
 export const processDueResignations = async (requests: ResignationRequest[]): Promise<void> => {
     if (!requests || requests.length === 0) return;
     const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
@@ -369,7 +371,8 @@ export const processDueResignations = async (requests: ResignationRequest[]): Pr
     const { relieveEmployee } = await import('./employeeService');
 
     for (const req of requests) {
-        if (req.status === 'Approved' && !req.isProcessed && req.relievingDate) {
+        if (req.status === 'Approved' && !req.isProcessed && req.relievingDate && !_attemptedAutoRelieveIds.has(req.id)) {
             const relDateStr = String(req.relievingDate).split('T')[0];
             if (relDateStr <= todayStr) {
+                _attemptedAutoRelieveIds.add(req.id);
                 try {
                     await relieveEmployee(req.employeeId, req.relievingDate, 'Resignation');
```

```diff
--- a/functions/index.js
+++ b/functions/index.js
@@ -5251,6 +5251,10 @@ exports.onStaffAccountWritten = onDocumentWritten("staff_accounts/{staffId}", as
     return handleStaffOrUserWritten(event, "staff_accounts");
 });
 
+exports.onPortalConfigWritten = onDocumentWritten("settings/portal_config", async () => {
+    invalidateServerCache('doc:settings/portal_config');
+});
+
 exports.onSettingsSitesWritten = onDocumentWritten("settings/sites", async (event) => {
     invalidateServerCache('doc:settings/sites');
```
