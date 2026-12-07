# Unique Delta Force Portal (`udf28`) — Fix Verification & Regression Audit Report

**Target Repository Snapshot:** `udf28` (uploaded trimmed archive `sai200213/udf28`, commit `7a294354fcb23f908a2592872c5236a9f556e8e8` — post-`udf25` remediation build; continues directly from `udf25` after `udf26`/`udf27` exceeded the archive upload limit)

**Hostnames Covered:** `udfonline.in`, `admin.udfonline.in`, `employee.udfonline.in`

**Baseline Audited Against:** `udf25_fix_verification_and_regression_audit_report.md` (`UDF-AUD-01` – `UDF-AUD-487`, 56 prior open items: 47 from `01`–`478` + 9 from `479`–`487`)

**Audit Scope:** Line-by-line verification of all **56 open prior findings** (plus regression verification of the **431 previously `FIXED`** items), deep security, authorization, site-scoping, rules, and composite-index audit of all modified code and **3 newly added Cloud Functions** (`deleteWorkflowRequestServer`, `createDisciplinaryActionServer`, `deleteDisciplinaryActionServer`), and full syntax, rules parity, hosting rewrite, and TypeScript import/enum integrity checks.

## 1. Overall Fix Verification & Regression Summary

### 1.1 Prior Findings (`UDF-AUD-01` – `UDF-AUD-478`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **CRITICAL** | 30 | 30 | 0 | 0 | 100.0% | 
| **HIGH** | 200 | 194 | 5 | 1 | 97.0% | 
| **MEDIUM** | 215 | 210 | 5 | 0 | 97.7% | 
| **LOW** | 33 | 33 | 0 | 0 | 100.0% | 
| **TOTAL** | **478** | **467** (97.7%) | **10** (2.1%) | **1** (0.2%) | **97.7%** | 

### 1.2 Prior `udf25` New Findings (`UDF-AUD-479` – `UDF-AUD-487`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **CRITICAL** | 0 | 0 | 0 | 0 | — | 
| **HIGH** | 5 | 5 | 0 | 0 | 100.0% | 
| **MEDIUM** | 4 | 4 | 0 | 0 | 100.0% | 
| **LOW** | 0 | 0 | 0 | 0 | — | 
| **TOTAL** | **9** | **9** (100.0%) | **0** (0.0%) | **0** (0.0%) | **100.0%** | 

### 1.3 Combined Prior Findings (`UDF-AUD-01` – `UDF-AUD-487`) Verification

| Severity | Total | FIXED | PARTIALLY FIXED | UNFIXED | Full Fix Rate | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| **CRITICAL** | 30 | 30 | 0 | 0 | 100.0% | 
| **HIGH** | 205 | 199 | 5 | 1 | 97.1% | 
| **MEDIUM** | 219 | 214 | 5 | 0 | 97.7% | 
| **LOW** | 33 | 33 | 0 | 0 | 100.0% | 
| **TOTAL** | **487** | **476** (97.7%) | **10** (2.1%) | **1** (0.2%) | **97.7%** | 

* **Net Progress Since `udf25`:** **45 findings fully closed** (`36` from `UDF-AUD-01`–`478` + `9/9` from `UDF-AUD-479`–`487`), bringing the overall fix rate from **88.5% → 97.7%**, closing **100% of all 30 prior CRITICALs**, **100% of all 33 LOWs**, and **100% of `UDF-AUD-479`–`487`**. Remaining open prior findings dropped from **56 → 11** (`10 PARTIALLY FIXED` + `1 UNFIXED`).

* **Previously `FIXED` Regression Check (431 items):** **0 regressions detected** across previously closed items (including all 18 `UDF-AUD-461`–`478` security and index fixes).

### 1.4 Newly Discovered Regressions & Findings (`UDF-AUD-488` – `UDF-AUD-493`)

| Severity | Count | Key Themes | 
| ----- | ----- | ----- | 
| **CRITICAL** | **1** | Cross-site arbitrary Firebase Storage file deletion via unvalidated `documentUrl` in `createDisciplinaryActionServer` + `deleteDisciplinaryActionServer` (`UDF-AUD-488`) | 
| **HIGH** | **3** | Cross-site disciplinary record overwrite & phantom employee creation in `createDisciplinaryActionServer` (`UDF-AUD-489`); Staff privilege escalation & self-elevation in `updateStaffUserServer` and direct `staff_accounts` Firestore rule writes (`UDF-AUD-490`); Direct Firestore `allow delete`/`create`/`update` rules bypass `deleteWorkflowRequestServer`, `createDisciplinaryActionServer`, and `deleteDisciplinaryActionServer` (`UDF-AUD-491`) | 
| **MEDIUM** | **2** | Regional managers with >30 assigned sites hit `permission-denied` in `fetchPaginatedCollection` (`UDF-AUD-492`); `deleteWorkflowRequestServer` allows `*_APPROVE` roles to permanently delete workflow requests without `*_DELETE` (`UDF-AUD-493`) | 
| **LOW** | **0** | None | 
| **TOTAL NEW** | **6** | **`UDF-AUD-488` through `UDF-AUD-493`** | 

## 2. Syntax, Rules & Build Integrity Check

| Check | Target(s) | Result | Details | 
| ----- | ----- | ----- | ----- | 
| Node.js Syntax Check (`node --check`) | `functions/index.js` (11,116 lines) | **PASS** | Zero JS syntax errors; **68 exported functions** (+3 new since `udf25`: `deleteWorkflowRequestServer`, `createDisciplinaryActionServer`, `deleteDisciplinaryActionServer`), **60 callable exports**, **0 duplicate exports**. | 
| Node.js Syntax Check (`node --check`) | 22 other `.js`/`.mjs`/`.cjs` files (`functions/googleFormMapping.js`, `public/sw.js`, `scripts/*`, etc.) | **PASS** | All 23 checked JS/MJS/CJS files pass `node --check` cleanly. | 
| Firestore Rules & Claims Parity | `firestore.rules` (774 lines) vs `FIRESTORE_RULES_PERMS` (`functions/index.js`) | **PASS (Syntax & Claims) / WARN (Bypass)** | Balanced braces (`87/87`) and parens (`1343/1343`). `82` permissions in `FIRESTORE_RULES_PERMS`, `75` used in `firestore.rules`, **0 missing permissions**. `contact_messages` `allow create: if false;` closed (`UDF-AUD-485`). **Warning:** Direct client write rules remain open on `staff_accounts` (`L204-205`), `leave_requests`/`account_updates`/`resignations` `allow delete` (`L362, 392, 422`), and `disciplinary_actions` (`L434-439`) — see `UDF-AUD-490`, `UDF-AUD-491`. | 
| Storage Rules Structural Check | `storage.rules` (38 lines) | **PASS** | Balanced braces (`7/7`) and parens (`5/5`). All private reads/writes remain denied at rules layer and brokered via Cloud Functions. | 
| Firestore Composite Indexes | `firestore.indexes.json` (55 indexes) | **PASS** | Valid JSON; **+17 new composite indexes** added since `udf25` covering all 7 missing `UDF-AUD-481` indexes plus cursor-paginated `leave_requests`, `account_updates`, `audit_logs`, and `referral_invites` queries. | 
| Firebase & Package JSON Configs | `firebase.json`, `firestore.indexes.json`, `package.json`, `tsconfig.json`, `functions/package.json`, `vercel.json` | **PASS** | All 6 JSON files parse cleanly. **60 / 60 callable Cloud Functions** have matching `/api/*` rewrites across all 3 hosting targets (`main-site`, `admin-portal`, `employee-portal`) in `firebase.json` (`UDF-AUD-484` fixed; 0 missing, 0 extra). | 
| TypeScript / TSX Import, Enum & Prop Integrity | 139 `.ts`/`.tsx` files (`src/`, `components/`, `hooks/`, `utils/`, root) | **PASS (Static)** | **0 broken relative imports** (only a JSDoc comment example in `src/utils/applyValidationRules.ts:9`), **0 invalid `Permission.<KEY>` enum references**. `tsconfig.json` enabled `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `alwaysStrict`, and `noImplicitThis` (`strict`/`noImplicitAny` still pending). *(Note: `node_modules` is excluded from the archive, so full `tsc --noEmit` / `vite build` requires `npm install`.)* | 

## 3. Complete Fix Verification Table (`UDF-AUD-479` – `UDF-AUD-487`)

All **9 findings** discovered in `udf25` are verified **FIXED (100.0%)** in `udf28`:

| ID | Severity | `udf28` Status | Exact File(s) & Lines (`udf28`) | Verification Evidence | 
| ----- | ----- | ----- | ----- | ----- | 
| `UDF-AUD-479` | **HIGH** | **FIXED** | `functions/index.js:10227-10238, 10271-10274, 10373-10386` | `updateEmployeeIdServer` resolves `empSnap` from `cleanSubId`/`serverSubEmpId`, verifies submission/employee match, derives `effectiveOldId` strictly from DB records (throwing `failed-precondition` if client `oldId` mismatches), filters `'none'` from `linkedUids`, and calls `admin.auth().revokeRefreshTokens(targetUid)`. | 
| `UDF-AUD-480` | **HIGH** | **FIXED** | `functions/index.js:10202-10208` | Replaced invalid `EMPLOYEES_EDIT`/`SUBMISSIONS_EDIT` checks with `EMPLOYEES_CORRECT_ID`, `EMPLOYEES_EDIT_PROFILE`, and `SUBMISSIONS_APPROVE`. | 
| `UDF-AUD-481` | **HIGH** | **FIXED** | `firestore.indexes.json` (55 total indexes) | Added all 7 missing composite indexes: `leave_requests (leaveType, status, siteId)` and the 6 site-scoped `employees`/`onboarding_submissions` search indexes (`applicantName`, `employeeId`, `phoneNumber`). | 
| `UDF-AUD-482` | **HIGH** | **FIXED** | `functions/index.js:235-237` | `assertPortalWritable` now checks `pc.blockWritesOnLimit === true` and throws `failed-precondition` for non-SuperAdmins, achieving parity with `firestore.rules`. | 
| `UDF-AUD-483` | **HIGH** | **FIXED** | `functions/index.js:10431-10443, 10571-10573, 10644-10646` | `updateStaffUserServer` authorizes `MANAGE_STAFF` (and `MANAGE_ROLES` for `overridesOnly`), calls `assertPortalWritable(db, callerAuthz.isSuperAdmin)` after authz check, blocks non-SuperAdmins from assigning `SUPER_ADMIN_ROLE_IDS`, and moves `staff_accounts.select().get()` outside `db.runTransaction`. *(See `UDF-AUD-490` for new privilege-escalation gaps in the expanded handler.)* | 
| `UDF-AUD-484` | **MEDIUM** | **FIXED** | `firebase.json` (all 3 hosting targets) | Added `/api/*` rewrites for all 6 `udf25` callables plus the 3 new `udf28` callables (60/60 callable parity across `main-site`, `admin-portal`, and `employee-portal`). | 
| `UDF-AUD-485` | **MEDIUM** | **FIXED** | `firestore.rules:188-193` | Locked `contact_messages/{id}` to `allow create: if false;`, forcing all public inquiries through IP-rate-limited `submitContactInquiryServer`. | 
| `UDF-AUD-486` | **MEDIUM** | **FIXED** | `components/AdminPortalPage.tsx:529, 838` | Aligned `ADMIN_PORTAL_CLIENT_ID_LIBRARY` sidebar visibility (`MANAGE_WORKFLOWS || MANAGE_SYSTEM || EMPLOYEES_MANAGE_CLIENT_IDS`) with its route guard. | 
| `UDF-AUD-487` | **MEDIUM** | **FIXED** | `functions/index.js:830-832, 849` | `completeOwnStaffPasswordChange` now asserts `callerAuthz.isActiveStaff || callerAuthz.isSuperAdmin` and calls `admin.auth().revokeRefreshTokens(uid)` after updating the password. | 

## 4. Complete Action List — Remaining Open Prior Findings (11 Total)

Of the 47 previously open findings from `UDF-AUD-01`–`478`, **36 were fully fixed in `udf28`** (`UDF-AUD-19, 21, 22, 72, 102, 114, 122, 123, 124, 126, 130, 131, 133, 137, 140, 142, 143, 156, 159, 263, 272, 276, 287, 288, 301, 311, 313, 317, 342, 350, 355, 359, 367, 386, 412, 413`). Only **11 prior findings remain open** (`1 UNFIXED` + `10 PARTIALLY FIXED`), grouped by severity below.

### 4.1 Remaining CRITICAL Findings (0 Total)

All **30 prior CRITICAL findings** (`UDF-AUD-01` – `UDF-AUD-487`) are **FIXED**. *(See Section 5 for 1 newly introduced CRITICAL finding `UDF-AUD-488`.)*

### 4.2 Remaining HIGH Findings (6 Total: 1 UNFIXED, 5 PARTIALLY FIXED)

| ID | Status | File(s) & Lines (`udf28`) | Remaining Gap / Evidence | 
| ----- | ----- | ----- | ----- | 
| `UDF-AUD-158` | **UNFIXED** | `firebase.json:43, 475, 843` | `Content-Security-Policy` headers across all three hosting targets still omit `pagead2.googlesyndication.com` / AdSense domains (note: `index.html` also loads no AdSense script; only required if AdSense is re-enabled on `udfonline.in`). | 
| `UDF-AUD-08` | **PARTIALLY FIXED** | `src/services/authService.ts:94-104` | Restricted to `firebaseUser.emailVerified && hasGoogleProvider` and added `where("isActive", "==", true)`, but still executes a client-side `linkedGoogleEmail` query on `employees` that hits `permission-denied` under employee `allow list` rules before falling back. | 
| `UDF-AUD-128` | **PARTIALLY FIXED** | `components/AdminSiteManagementPage.tsx:70-75, 692, 806` | Site scoping and active sub-unit filtering are fixed, but action buttons in Card and Hierarchy views still share a single `hasManagePerm` gate instead of separating `SITES_EDIT_INFO` vs `SITES_MANAGE`. | 
| `UDF-AUD-129` | **PARTIALLY FIXED** | `components/AdminReviewSubmissionsPage.tsx:708-850` | Biodata print Reg. No. and popup `opener = null` hardening are fixed, but legacy fallback field lookups remain in the print template alongside UUID-resolved helpers. | 
| `UDF-AUD-161` | **PARTIALLY FIXED** | `src/services/siteService.ts:36-66` | Uses `runTransaction`, but all sites remain stored in a single `settings/sites` document (architectural 1 MB document ceiling and write contention under concurrent edits). | 
| `UDF-AUD-164` | **PARTIALLY FIXED** | `src/services/storageService.ts:474-493` | `uploadProfilePhoto` overwrites a deterministic `${folder}/${userId}/profile/avatar.jpg` via `getUploadUrl`, but still does not clean up differently-named legacy avatar files in Storage upon replacement. | 

### 4.3 Remaining MEDIUM Findings (5 Total: 0 UNFIXED, 5 PARTIALLY FIXED)

| ID | Status | File(s) & Lines (`udf28`) | Remaining Gap / Evidence | 
| ----- | ----- | ----- | ----- | 
| `UDF-AUD-44` | **PARTIALLY FIXED** | `functions/index.js:6391-6405, 10900-10918` | Leave approval deduction and deletion refund are now atomic server-side, but historical balance adjustments remain mutable field updates rather than an immutable ledger. | 
| `UDF-AUD-153` | **PARTIALLY FIXED** | `components/PrivacyPolicyPage.tsx:30` | Uses `<PublicHeader />` and `/careers` links; effective date (`June 29, 2026`) remains statically hardcoded rather than config-driven. | 
| `UDF-AUD-154` | **PARTIALLY FIXED** | `components/common/CookieConsent.tsx:5-14` | Upgraded from UNFIXED: now exports `getCookieConsentStatus()` and `hasAcceptedCookies()`, but zero consumers across the codebase import or check them to gate analytics/third-party scripts. | 
| `UDF-AUD-392` | **PARTIALLY FIXED** | `package.json:37` | Upgraded to `xlsx` `0.20.3`, but still depends on the external `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` URL (supply-chain/availability risk if CDN changes). | 
| `UDF-AUD-393` | **PARTIALLY FIXED** | `tsconfig.json:28-32` | Upgraded from UNFIXED: enabled `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `alwaysStrict`, and `noImplicitThis`, but still omits `"strict": true` and `"noImplicitAny": true`. | 

### 4.4 Remaining LOW Findings (0 Total)

All **33 LOW findings** (`UDF-AUD-01` – `UDF-AUD-487`) are **FIXED (100.0%)** (including `UDF-AUD-19`, `UDF-AUD-272`, and `UDF-AUD-413` closed in `udf28`).

## 5. Newly Discovered Regressions & Findings (`UDF-AUD-488` – `UDF-AUD-493`)

### 5.1 Executive Summary Table (`UDF-AUD-488` – `UDF-AUD-493`)

| ID | Severity | Category | Target File(s) | Exact Lines (`udf28`) | Summary | 
| ----- | ----- | ----- | ----- | ----- | ----- | 
| `UDF-AUD-488` | **CRITICAL** | Security Vulnerability / Cross-Site Storage Deletion | `functions/index.js` | `functions/index.js:11017, 11110-11113` | `createDisciplinaryActionServer` stores unvalidated client `documentUrl`, and `deleteDisciplinaryActionServer` deletes any `employees/*` or `onboarding/*` Storage path with Admin SDK — enabling cross-site arbitrary Storage file deletion. | 
| `UDF-AUD-489` | **HIGH** | Security Vulnerability / Cross-Site Record Overwrite | `functions/index.js` | `functions/index.js:10977-10979, 11001-11022` | `createDisciplinaryActionServer` trusts client-supplied `id` and overwrites existing `disciplinary_actions/{id}` via `batch.set` without checking existence or existing `siteId`, and falls back to client `siteId` when `employeeId` does not exist. | 
| `UDF-AUD-490` | **HIGH** | Security Vulnerability / Staff Privilege Escalation | `functions/index.js`, `firestore.rules` | `functions/index.js:10483-10501, 10571-10638`; `firestore.rules:204-205, 210` | `updateStaffUserServer` allows non-SuperAdmin `MANAGE_STAFF`/`MANAGE_ROLES` callers to self-elevate permissions, expand their own `sitesManaged` to all sites, or assign custom high-privilege roles; `firestore.rules` also permits direct client `staff_accounts` writes bypassing `updateStaffUserServer`. | 
| `UDF-AUD-491` | **HIGH** | Security Vulnerability / Server Endpoint Bypass | `firestore.rules` | `firestore.rules:362, 392, 422, 434-439` | Direct client `allow delete` on `leave_requests`, `account_updates`, `resignations` and `allow create/update/delete` on `disciplinary_actions` remain open, allowing clients to bypass `deleteWorkflowRequestServer` (skipping leave refunds/audit logs) and disciplinary Cloud Functions. | 
| `UDF-AUD-492` | **MEDIUM** | Broken Feature / Firestore Rules Query Rejection | `src/services/requestService.ts`, `firestore.rules` | `src/services/requestService.ts:77-96`; `firestore.rules:343, 373` | `fetchPaginatedCollection` drops the `where('siteId', 'in', ...)` filter when `allowedSiteIds.length > 30`, causing Firestore `allow list` rules to reject the unscoped query with `permission-denied`. | 
| `UDF-AUD-493` | **MEDIUM** | Authorization Over-Permission | `functions/index.js` | `functions/index.js:10855-10860` | `deleteWorkflowRequestServer` permits permanent deletion for callers holding `${cfg.mod}_APPROVE` even when explicitly denied `${cfg.mod}_DELETE`. | 

### 5.2 Detailed Breakdown & Copy-Paste `diff` Patches (`UDF-AUD-488` – `UDF-AUD-493`)

#### `UDF-AUD-488` — Cross-site arbitrary Firebase Storage file deletion via unvalidated `documentUrl` in `createDisciplinaryActionServer` + `deleteDisciplinaryActionServer`.

* **Severity:** **CRITICAL**

* **Category:** Security Vulnerability / Cross-Site Arbitrary Storage Deletion

* **Target File(s):** `functions/index.js`

* **Exact Lines (`udf28`):** `functions/index.js:11017, 11110-11113`

* **Root Cause & Line Trace:**

  1. In `createDisciplinaryActionServer` (`L11017`), `documentUrl` from `request.data` is persisted verbatim (`documentUrl: documentUrl.trim()`) without verifying that the path belongs to the target employee's disciplinary folder (`employees/${canonicalEmpId}/requests/disciplinary/`) or rejecting `..` path traversal.

  2. In `deleteDisciplinaryActionServer` (`L11110-11113`), any stored path starting with `employees/` or `onboarding/` is deleted using Admin SDK privileges (`admin.storage().bucket().file(docPath).delete()`), without validating that `docPath` belongs to `actionData.employeeId` or the disciplinary subfolder.

* **Real-World Impact:** Any site-restricted staff member with `DISCIPLINE_MANAGE` (or `DISCIPLINE_DELETE`) can create a disciplinary action against an employee in their own branch while setting `documentUrl: "employees/<OTHER_BRANCH_EMP_ID>/kyc/aadhaar.pdf"` (passing all branch-scope checks), then call `deleteDisciplinaryActionServer` to permanently destroy KYC documents, offer letters, or onboarding files belonging to any employee at any branch across the entire organization.

* **Recommended Remediation (`diff`):**

```
--- a/functions/index.js
+++ b/functions/index.js
@@ -11002,6 +11002,20 @@ exports.createDisciplinaryActionServer = secureOnCall(async (request) => {
         ? db.collection('disciplinary_actions').doc(id.trim())
         : db.collection('disciplinary_actions').doc();
     const canonicalEmpId = String(empData.employeeId || cleanEmpId).trim();
+    const allowedDocPrefixes = Array.from(new Set([
+        canonicalEmpId,
+        empSnap?.id,
+        empData.portalId
+    ].filter(Boolean).map(eid => `employees/${eid}/requests/disciplinary/`)));
+
+    let safeDocumentUrl;
+    if (documentUrl !== undefined && documentUrl !== null && String(documentUrl).trim() !== '') {
+        const trimmedDoc = String(documentUrl).trim();
+        if (trimmedDoc.includes('..') || !allowedDocPrefixes.some(pref => trimmedDoc.startsWith(pref))) {
+            throw new functions.https.HttpsError('invalid-argument', 'documentUrl must point to this employee\'s disciplinary proof folder.');
+        }
+        safeDocumentUrl = trimmedDoc;
+    }
 
     const actionRecord = {
         id: docRef.id,
@@ -11014,7 +11028,7 @@ exports.createDisciplinaryActionServer = secureOnCall(async (request) => {
         filedBy: authz.name || token.name || token.email || 'Admin',
         filedByRoleId: authz.roleId || 'admin',
         filedByUid: uid,
-        ...(documentUrl && typeof documentUrl === 'string' ? { documentUrl: documentUrl.trim() } : {}),
+        ...(safeDocumentUrl ? { documentUrl: safeDocumentUrl } : {}),
         createdAt: new Date().toISOString()
     };
 
@@ -11108,8 +11122,12 @@ exports.deleteDisciplinaryActionServer = secureOnCall(async (request) => {
     await batch.commit();
 
     const docPath = actionData.documentUrl || actionData.document || '';
-    if (typeof docPath === 'string' && (docPath.startsWith('employees/') || docPath.startsWith('onboarding/'))) {
-        await admin.storage().bucket().file(docPath).delete().catch(() => {});
+    const ownerEmpId = String(actionData.employeeId || '').trim();
+    const expectedPrefix = ownerEmpId ? `employees/${ownerEmpId}/requests/disciplinary/` : '';
+    if (
+        typeof docPath === 'string' &&
+        expectedPrefix &&
+        !docPath.includes('..') &&
+        docPath.startsWith(expectedPrefix)
+    ) {
+        await admin.storage().bucket().file(docPath).delete().catch(() => {});
     }
 
     return { success: true, actionId: actionRef.id };

```

#### `UDF-AUD-489` — `createDisciplinaryActionServer` allows overwriting existing cross-site disciplinary records via client `id` and creating records for non-existent employees.

* **Severity:** **HIGH**

* **Category:** Security Vulnerability / Cross-Site Record Overwrite

* **Target File(s):** `functions/index.js`

* **Exact Lines (`udf28`):** `functions/index.js:10977-10979, 11001-11022`

* **Root Cause & Line Trace:**

  1. At `L11001-11003`, `createDisciplinaryActionServer` builds `docRef = db.collection('disciplinary_actions').doc(id.trim())` from untrusted client input without rejecting path separators (`/`) and calls `batch.set(docRef, actionRecord)` (`L11022`) without checking `docRef.get().exists` (or using `batch.create(docRef, actionRecord)`).

  2. At `L10977-10979`, if `resolveEmployeeDocAdmin(db, cleanEmpId)` returns `null`, `empData` is `{}` and `resolvedSiteId` silently falls back to the client-supplied `siteId`, allowing phantom disciplinary records for non-existent employee IDs.

* **Real-World Impact:** A site-restricted admin can pass the document ID of an existing disciplinary action from another branch and overwrite it completely (erasing its evidence and changing its `siteId` to their own site), or create fabricated records for non-existent employee IDs.

* **Recommended Remediation (`diff`):**

```
--- a/functions/index.js
+++ b/functions/index.js
@@ -10975,7 +10975,10 @@ exports.createDisciplinaryActionServer = secureOnCall(async (request) => {
     }
 
     const empSnap = await resolveEmployeeDocAdmin(db, cleanEmpId);
-    const empData = empSnap && empSnap.exists ? (empSnap.data() || {}) : {};
+    if (!empSnap || !empSnap.exists) {
+        throw new functions.https.HttpsError('not-found', `Employee "${cleanEmpId}" not found.`);
+    }
+    const empData = empSnap.data() || {};
     const resolvedSiteId = String(empData.currentSiteId || empData.siteId || siteId || '').trim();
     const resolvedName = String(
         empData.applicantName ||
@@ -10998,9 +11001,13 @@ exports.createDisciplinaryActionServer = secureOnCall(async (request) => {
         }
     }
 
-    const docRef = id && typeof id === 'string' && id.trim()
-        ? db.collection('disciplinary_actions').doc(id.trim())
-        : db.collection('disciplinary_actions').doc();
+    const cleanDocId = id && typeof id === 'string' ? id.trim() : '';
+    if (cleanDocId && (cleanDocId.includes('/') || cleanDocId.length > 128)) {
+        throw new functions.https.HttpsError('invalid-argument', 'Invalid disciplinary action ID format.');
+    }
+    const docRef = cleanDocId
+        ? db.collection('disciplinary_actions').doc(cleanDocId)
+        : db.collection('disciplinary_actions').doc();
     const canonicalEmpId = String(empData.employeeId || cleanEmpId).trim();
 
     const actionRecord = {
@@ -11019,7 +11026,7 @@ exports.createDisciplinaryActionServer = secureOnCall(async (request) => {
     };
 
     const batch = db.batch();
-    batch.set(docRef, actionRecord);
+    batch.create(docRef, actionRecord);
     const auditRef = db.collection('audit_logs').doc();
     batch.set(auditRef, {

```

#### `UDF-AUD-490` — Staff privilege escalation & self-elevation in `updateStaffUserServer` and direct `staff_accounts` Firestore rules.

* **Severity:** **HIGH**

* **Category:** Security Vulnerability / Privilege Escalation

* **Target File(s):** `functions/index.js`, `firestore.rules`

* **Exact Lines (`udf28`):** `functions/index.js:10483-10501, 10571-10638`; `firestore.rules:204-205, 210`

* **Root Cause & Line Trace:**

  1. In `updateStaffUserServer` (`isOverridesOnly: true`, `L10483-10500`), `RESTRICTED_OVERRIDE_PERMS` only blocks 3 permissions (`MANAGE_SYSTEM`, `MANAGE_ROLES`, `MANAGE_STAFF`). A non-SuperAdmin with `MANAGE_ROLES` or `MANAGE_STAFF` can call `updateStaffUserServer` with `uid: callerUid` (self-escalation!) or another user's UID to grant any permission they themselves do not hold (e.g., `EMPLOYEES_VIEW_SCOPE_ALL`, `SUBMISSIONS_VIEW_SCOPE_ALL`, `EMPLOYEES_DELETE`, `VIEW_AUDIT_LOGS`, `LEAVES_APPROVE`, `DISCIPLINE_MANAGE`).

  2. In `updateStaffUserServer` standard mode (`L10571-10638`), a non-SuperAdmin with `MANAGE_STAFF` is only blocked from assigning `SUPER_ADMIN_ROLE_IDS`, not from assigning a custom role whose `permissions` include `MANAGE_SYSTEM`/`MANAGE_ROLES`/`MANAGE_STAFF` or permissions outside `callerAuthz.permissions`, nor from expanding their own (or another user's) `sitesManaged` to sites outside `callerAuthz.sitesManaged`.

  3. Meanwhile, `firestore.rules:204-205, 210` still grants `allow update, create, delete` on `staff_accounts` and `staff` directly to any `hasPermission('MANAGE_STAFF')` client, enabling a direct Firestore write that completely bypasses `updateStaffUserServer` (including the SuperAdmin protection check).

* **Real-World Impact:** Any delegated `MANAGE_STAFF` or `MANAGE_ROLES` account can escalate itself to global multi-site HR/audit/deletion access — or directly overwrite `staff_accounts` in Firestore to gain SuperAdmin privileges.

* **Recommended Remediation (`diff`):**

```
--- a/functions/index.js
+++ b/functions/index.js
@@ -10474,6 +10474,10 @@ exports.updateStaffUserServer = secureOnCall({ timeoutSeconds: 60 }, async (requ
         throw new functions.https.HttpsError('permission-denied', 'Cannot modify another SuperAdmin account.');
     }
 
+    if (!callerAuthz.isSuperAdmin && cleanUid === callerUid) {
+        throw new functions.https.HttpsError('permission-denied', 'Non-SuperAdmin staff cannot modify their own role, site scope, or permission overrides.');
+    }
+
     if (isOverridesOnly) {
         const prevOverrides = (currentData.permissionOverrides && typeof currentData.permissionOverrides === 'object')
             ? currentData.permissionOverrides
@@ -10489,11 +10493,11 @@ exports.updateStaffUserServer = secureOnCall({ timeoutSeconds: 60 }, async (requ
                     !callerAuthz.isSuperAdmin &&
                     permVal === true &&
                     prevOverrides[cleanKey] !== true &&
-                    RESTRICTED_OVERRIDE_PERMS.has(cleanKey)
+                    (RESTRICTED_OVERRIDE_PERMS.has(cleanKey) || !callerAuthz.permissions.includes(cleanKey))
                 ) {
                     throw new functions.https.HttpsError(
                         'permission-denied',
-                        `Only a SuperAdmin can grant "${cleanKey}" via user overrides.`
+                        `You cannot grant permission "${cleanKey}" that you do not hold or that requires SuperAdmin.`
                     );
                 }
                 cleanOverrides[cleanKey] = permVal;
@@ -10571,6 +10575,16 @@ exports.updateStaffUserServer = secureOnCall({ timeoutSeconds: 60 }, async (requ
     if (!callerAuthz.isSuperAdmin && SUPER_ADMIN_ROLE_IDS.has(cleanRoleId)) {
         throw new functions.https.HttpsError('permission-denied', 'Only a SuperAdmin can assign a SuperAdmin role.');
     }
+    if (!callerAuthz.isSuperAdmin) {
+        const targetRoleSnap = await db.collection('roles').doc(cleanRoleId).get();
+        const targetRolePerms = Array.isArray(targetRoleSnap.data()?.permissions) ? targetRoleSnap.data().permissions : [];
+        const forbiddenPrivs = ['MANAGE_SYSTEM', 'MANAGE_ROLES', 'MANAGE_STAFF'];
+        const escalatesPriv = targetRolePerms.some(p => forbiddenPrivs.includes(p) && !callerAuthz.permissions.includes(p));
+        const escalatesPerm = targetRolePerms.some(p => !callerAuthz.permissions.includes(p));
+        if (escalatesPriv || escalatesPerm) {
+            throw new functions.https.HttpsError('permission-denied', 'Cannot assign a role containing permissions you do not hold.');
+        }
+    }
 
     const lowerUsername = cleanUsername.toLowerCase();
     const currentEmail = String(currentData.email || '').trim().toLowerCase();
@@ -10624,6 +10638,15 @@ exports.updateStaffUserServer = secureOnCall({ timeoutSeconds: 60 }, async (requ
     }
 
     const cleanSites = Array.isArray(sitesManaged) ? Array.from(new Set(sitesManaged.filter(Boolean).map(String))) : [];
+    if (!callerAuthz.isSuperAdmin) {
+        const callerHasGlobalSites = callerAuthz.permissions.includes('EMPLOYEES_VIEW_SCOPE_ALL') ||
+            callerAuthz.permissions.includes('SITES_MANAGE');
+        if (!callerHasGlobalSites) {
+            const unauthorizedSite = cleanSites.find(s => !callerAuthz.sitesManaged.includes(s));
+            if (unauthorizedSite) {
+                throw new functions.https.HttpsError('permission-denied', `Cannot assign site "${unauthorizedSite}" outside your managed scope.`);
+            }
+        }
+    }

```

```
--- a/firestore.rules
+++ b/firestore.rules
@@ -201,12 +201,12 @@ service cloud.firestore {
     // ─── Staff Accounts ─────────────────────────────────────────────────────
     match /staff_accounts/{userId} {
       allow get, list: if isAuthenticated() && (request.auth.uid == userId || isAdmin() || (request.auth.token.get('email_verified', false) == true && request.auth.token.get('email', '') != '' && request.auth.token.email == resource.data.get('email', '')));
-      allow update: if (isPortalWritable() || isSuperAdmin()) && (isSuperAdmin() || hasPermission('MANAGE_STAFF') || (isAuthenticated() && (request.auth.uid == userId || (request.auth.token.get('email_verified', false) == true && request.auth.token.get('email', '') != '' && request.auth.token.email == resource.data.get('email', ''))) && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['profilePhotoURL', 'updatedAt', 'lastUpdated'])));
-      allow create, delete: if (isPortalWritable() || isSuperAdmin()) && (isSuperAdmin() || hasPermission('MANAGE_STAFF'));
+      // Staff creation, edits, overrides, status changes, and deletion are enforced server-side via Cloud Functions
+      allow update: if (isPortalWritable() || isSuperAdmin()) && (isSuperAdmin() || (isAuthenticated() && (request.auth.uid == userId || (request.auth.token.get('email_verified', false) == true && request.auth.token.get('email', '') != '' && request.auth.token.email == resource.data.get('email', ''))) && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['profilePhotoURL', 'updatedAt', 'lastUpdated'])));
+      allow create, delete: if isSuperAdmin();
     }
 
     match /staff/{userId} {
       allow get, list: if isAuthenticated() && (request.auth.uid == userId || isAdmin() || (request.auth.token.get('email_verified', false) == true && request.auth.token.get('email', '') != '' && request.auth.token.email == resource.data.get('email', '')));
-      allow update: if (isPortalWritable() || isSuperAdmin()) && (isSuperAdmin() || hasPermission('MANAGE_STAFF') || (isAuthenticated() && (request.auth.uid == userId || (request.auth.token.get('email_verified', false) == true && request.auth.token.get('email', '') != '' && request.auth.token.email == resource.data.get('email', ''))) && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['profilePhotoURL', 'updatedAt', 'lastUpdated'])));
+      allow update: if (isPortalWritable() || isSuperAdmin()) && (isSuperAdmin() || (isAuthenticated() && (request.auth.uid == userId || (request.auth.token.get('email_verified', false) == true && request.auth.token.get('email', '') != '' && request.auth.token.email == resource.data.get('email', ''))) && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['profilePhotoURL', 'updatedAt', 'lastUpdated'])));
+      allow create, delete: if isSuperAdmin();

```

#### `UDF-AUD-491` — Direct Firestore write/delete rules bypass `deleteWorkflowRequestServer`, `createDisciplinaryActionServer`, and `deleteDisciplinaryActionServer`.

* **Severity:** **HIGH**

* **Category:** Security Vulnerability / Server Endpoint Bypass

* **Target File(s):** `firestore.rules`

* **Exact Lines (`udf28`):** `firestore.rules:362, 392, 422, 434-439`

* **Root Cause & Line Trace:** Even though `udf28` migrated workflow request deletion (`App.tsx:1932`) and disciplinary creation/deletion (`src/services/requestService.ts:380-430`) to server-side Cloud Functions for atomic leave balance refunds, authoritative `filedBy`/`filedByUid` stamping, and guaranteed audit logging, `firestore.rules` still permits direct client `allow delete` on `leave_requests` (`L362`), `account_updates` (`L392`), and `resignations` (`L422`), plus direct client `allow create, update, delete` on `disciplinary_actions` (`L434-439`).

* **Real-World Impact:** Any authorized staff client calling the Firestore SDK/REST API directly can delete Approved leave requests without refunding employee leave balances or writing audit logs, and can forge/delete `disciplinary_actions` with spoofed `filedBy`/`filedByUid` values and zero audit trail.

* **Recommended Remediation (`diff`):**

```
--- a/firestore.rules
+++ b/firestore.rules
@@ -359,7 +359,8 @@ service cloud.firestore {
         (resource.data.employeeId == request.auth.uid || resource.data.get('uid', '') == request.auth.uid || isOwnerOfPortalId(resource.data.employeeId)) &&
         !request.resource.data.diff(resource.data).affectedKeys().hasAny(['status', 'currentLevel', 'approvedBy', 'rejectedBy', 'approvalHistory', 'adminComments'])
       ));
-      allow delete: if (isPortalWritable() || isSuperAdmin()) && (hasPermission('LEAVES_DELETE') || hasPermission('LEAVES_APPROVE') || isSuperAdmin()) && canStaffViewSite(resource.data.get('siteId', ''));
+      // Permanent deletion & atomic leave balance refund enforced via deleteWorkflowRequestServer
+      allow delete: if false;
     }
 
     // ─── Account Update Requests ─────────────────────────────────────────────
@@ -389,7 +390,8 @@ service cloud.firestore {
         (resource.data.employeeId == request.auth.uid || resource.data.get('uid', '') == request.auth.uid || isOwnerOfPortalId(resource.data.employeeId)) &&
         !request.resource.data.diff(resource.data).affectedKeys().hasAny(['status', 'currentLevel', 'approvedBy', 'rejectedBy', 'approvalHistory', 'adminComments'])
       ));
-      allow delete: if (isPortalWritable() || isSuperAdmin()) && (hasPermission('ACCOUNT_UPDATES_DELETE') || hasPermission('ACCOUNT_UPDATES_APPROVE') || isSuperAdmin()) && canStaffViewSite(resource.data.get('siteId', ''));
+      // Permanent deletion & audit logging enforced via deleteWorkflowRequestServer
+      allow delete: if false;
     }
 
     // ─── Resignations ────────────────────────────────────────────────────────
@@ -419,7 +421,8 @@ service cloud.firestore {
         (resource.data.employeeId == request.auth.uid || resource.data.get('uid', '') == request.auth.uid || isOwnerOfPortalId(resource.data.employeeId)) &&
         !request.resource.data.diff(resource.data).affectedKeys().hasAny(['status', 'currentLevel', 'approvedBy', 'rejectedBy', 'approvalHistory', 'adminComments', 'isProcessed'])
       ));
-      allow delete: if (isPortalWritable() || isSuperAdmin()) && (hasPermission('RESIGNATIONS_DELETE') || hasPermission('RESIGNATIONS_APPROVE') || isSuperAdmin()) && canStaffViewSite(resource.data.get('siteId', ''));
+      // Permanent deletion & audit logging enforced via deleteWorkflowRequestServer
+      allow delete: if false;
     }
 
     // ─── Disciplinary Actions ────────────────────────────────────────────────
@@ -431,12 +434,8 @@ service cloud.firestore {
                        isOwnerOfPortalId(resource.data.employeeId) ||
                        (resource.data.get('portalId', '') != '' && isOwnerOfPortalId(resource.data.portalId))
                      ));
-      allow create: if (isPortalWritable() || isSuperAdmin()) && (hasPermission('DISCIPLINE_MANAGE') || hasPermission('DISCIPLINE_CREATE') || hasPermission('DISCIPLINE_ISSUE') || isSuperAdmin()) && canStaffViewSite(request.resource.data.get('siteId', ''));
-      allow update: if (isPortalWritable() || isSuperAdmin()) && (hasPermission('DISCIPLINE_MANAGE') || hasPermission('DISCIPLINE_CREATE') || hasPermission('DISCIPLINE_ISSUE') || isSuperAdmin()) &&
-        canStaffViewSite(resource.data.get('siteId', '')) &&
-        canStaffViewSite(request.resource.data.get('siteId', ''));
-      allow delete: if (isPortalWritable() || isSuperAdmin()) && (hasPermission('DISCIPLINE_MANAGE') || hasPermission('DISCIPLINE_DELETE') || isSuperAdmin()) &&
-        canStaffViewSite(resource.data.get('siteId', ''));
+      // Disciplinary mutations & audit trails are enforced via createDisciplinaryActionServer / deleteDisciplinaryActionServer
+      allow create, update, delete: if false;
     }

```

#### `UDF-AUD-492` — `fetchPaginatedCollection` drops `siteId` filter when `allowedSiteIds.length > 30`, causing `permission-denied` for regional managers.

* **Severity:** **MEDIUM**

* **Category:** Broken Feature / Firestore Rules Query Rejection

* **Target File(s):** `src/services/requestService.ts`, `firestore.rules`

* **Exact Lines (`udf28`):** `src/services/requestService.ts:77-96`; `firestore.rules:343, 373`

* **Root Cause & Line Trace:** In `fetchPaginatedCollection` (`src/services/requestService.ts:77-79`), `where('siteId', 'in', allowedSiteIds)` is only added when `allowedSiteIds.length <= 30`. When a non-global regional manager manages 31+ sites, an unscoped query is sent to Firestore, which immediately rejects it with `permission-denied` because `firestore.rules:343, 373` require every document returned by `allow list` to satisfy `canStaffViewSite(resource.data.get('siteId', ''))`.

* **Real-World Impact:** Regional managers assigned to more than 30 sites without global scope cannot load historical Leave Requests or Account Updates.

* **Recommended Remediation (`diff`):**

```
--- a/src/services/requestService.ts
+++ b/src/services/requestService.ts
@@ -74,10 +74,25 @@ const fetchPaginatedCollection = async <T>(
     if (status && status !== 'ALL') {
         baseConstraints.push(where('status', '==', status));
     }
-    if (allowedSiteIds && allowedSiteIds.length > 0 && allowedSiteIds.length <= 30) {
+    if (allowedSiteIds && allowedSiteIds.length > 30) {
+        // Chunk into 30-site Firestore `in` queries so `canStaffViewSite` list rules always pass
+        const chunks: string[][] = [];
+        for (let i = 0; i < allowedSiteIds.length; i += 30) {
+            chunks.push(allowedSiteIds.slice(i, i + 30));
+        }
+        const snaps = await Promise.all(
+            chunks.map(chunk =>
+                getDocs(query(collection(db, collectionName), ...baseConstraints, where('siteId', 'in', chunk), orderBy('submissionDate', 'desc'), limit(pageSize)))
+            )
+        );
+        const merged = snaps
+            .flatMap(s => s.docs.map(d => ({ ...d.data(), id: d.id } as T)))
+            .sort((a: any, b: any) => String(b.submissionDate || '').localeCompare(String(a.submissionDate || '')));
+        return { items: merged, lastDoc: null, hasMore: false };
+    }
+    if (allowedSiteIds && allowedSiteIds.length > 0) {
         baseConstraints.push(where('siteId', 'in', allowedSiteIds));
     }

```

#### `UDF-AUD-493` — `deleteWorkflowRequestServer` allows `*_APPROVE` roles to permanently delete workflow requests without holding `*_DELETE`.

* **Severity:** **MEDIUM**

* **Category:** Authorization Over-Permission

* **Target File(s):** `functions/index.js`

* **Exact Lines (`udf28`):** `functions/index.js:10855-10860`

* **Root Cause & Line Trace:** `deleteWorkflowRequestServer` (`L10855-10860`) checks `authz.permissions.includes(\`${cfg.mod}_DELETE\`) || authz.permissions.includes(\`${cfg.mod}\_APPROVE\`)`. Because `types.ts`explicitly separates`LEAVES_DELETE`, `ACCOUNT_UPDATES_DELETE`, and `RESIGNATIONS_DELETE`from`\*\_APPROVE\`, Level-1 approvers without delete rights are allowed to permanently delete requests.

* **Real-World Impact:** Staff granted approval-only permissions can permanently delete leave, account update, or resignation records instead of only approving/rejecting them.

* **Recommended Remediation (`diff`):**

```
--- a/functions/index.js
+++ b/functions/index.js
@@ -10852,11 +10852,8 @@ exports.deleteWorkflowRequestServer = secureOnCall(async (request) => {
     const authz = await resolveStaffAuthz(db, uid, token, { includeSupervisorSites: true });
     await assertPortalWritable(db, authz.isSuperAdmin);
 
-    const hasPerm = authz.isSuperAdmin || (
-        authz.isActiveStaff && (
-            authz.permissions.includes(`${cfg.mod}_DELETE`) ||
-            authz.permissions.includes(`${cfg.mod}_APPROVE`)
-        )
+    const hasPerm = authz.isSuperAdmin || (
+        authz.isActiveStaff && authz.permissions.includes(`${cfg.mod}_DELETE`)
     );
     if (!hasPerm) {
         throw new functions.https.HttpsError('permission-denied', `Missing permission to delete ${cfg.mod} requests.`);

```


## 6. Enterprise Firebase Billing, Read/Write & Cost Optimization Audit

Firebase Firestore bills primarily on **document reads (`$0.06 / 100K`)**, **document writes (`$0.18 / 100K` — 3× the cost of reads)**, **deletes (`$0.02 / 100K`)**, **Cloud Function vCPU/RAM invocations**, and **Storage egress**. A full line-by-line cost audit of `udf28` identified **8 enterprise-level billing drivers** where architectural changes can reduce total Firebase read/write volume by **65%–85%** without losing security or real-time responsiveness.

### 6.1 Executive Cost-Driver Summary & Expected Savings

| ID | Priority | Cost Driver | Target File(s) & Lines (`udf28`) | Billing Multiplier | Est. Bill Impact |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `COST-01` | **P0 (Quick Win)** | No IndexedDB `persistentLocalCache` configured | `src/firebase/config.ts:45-48` | Full re-read on every page refresh / tab reopen | **-40% to -60% client reads** |
| `COST-02` | **P0 (Quick Win)** | 10 always-on global `onSnapshot` listeners for static settings & staff | `src/contexts/DataContext.tsx:590-710` | Every public visitor & user opens 3–10 live listeners; 1 edit broadcasts to all clients | **-35% to -55% client reads** |
| `COST-03` | **P0 (Quick Win)** | 13 simultaneous `onSnapshot` listeners per logged-in employee | `src/services/employeeService.ts:2247-2277, 2353-2395`; `DataContext.tsx:538-580` | 8 redundant identity listeners + 5 module listeners on login | **-30% to -50% employee reads** |
| `COST-04` | **P1 (High ROI)** | Billed `get()` / `exists()` calls inside `firestore.rules` | `firestore.rules:44-47, 126-140` | +1 read on every client write; +1–2 reads per employee doc evaluated | **-15% to -30% hidden rules reads** |
| `COST-05` | **P1 (High ROI)** | 4–6 Firestore reads on every Cloud Function invocation (`resolveStaffAuthz` + `assertPortalWritable`) | `functions/index.js:118-238` (37 + 34 call sites) | 3 parallel staff reads + role read + sites read + portal_config read per call | **-25% to -45% server reads** |
| `COST-06` | **P1 (High ROI)** | Unbounded full-collection scans & listeners (`O(N)` scaling) | `requestService.ts:268, 364`; `employeeService.ts:124, 378, 2301`; `functions/index.js:6066-6067, 9238-9239, 10644` | Scales linearly with total historical records (`N` reads per view/call) | **Prevents runaway O(N) spikes** |
| `COST-07` | **P1 (Write Cost)** | Write amplifiers (`settings/sites` fan-out, 16× `bulkImportUtils` queries, unexempted map indexes, no TTL) | `src/utils/bulkImportUtils.ts:624-657`; `src/services/siteService.ts:36-66`; `firestore.indexes.json` | Writes cost 3× reads; nested maps multiply index storage; `sites` rewrite triggers `N` client reads | **-30% to -50% write & index cost** |
| `COST-08` | **P2 (Compute/Egress)** | `sessionStorage`-only signed URL cache, un-deduped avatar fetches, Gen-2 concurrency tuning | `src/services/storageService.ts:193-245`; `functions/index.js` | Repeated function calls across tabs & uncached public media | **-50% to -75% function & egress cost** |

### 6.2 Detailed Root-Cause Analysis & Enterprise Solutions

#### `COST-01` — Enable Multi-Tab IndexedDB Persistence (`persistentLocalCache`)

- **Where:** `src/firebase/config.ts:45-48`
- **Why It Costs More:** `initializeFirestore(app, { experimentalAutoDetectLongPolling: true, ignoreUndefinedProperties: true })` defaults to an ephemeral in-memory cache. Every browser refresh, new tab, or subdomain jump (`udfonline.in` → `admin.udfonline.in`) forces Firestore to re-download every document from the cloud and bill every read again.
- **Enterprise Solution:** Enable `persistentLocalCache` with `persistentMultipleTabManager()`. Across reloads and multi-tab admin workflows, Firestore serves unchanged documents from IndexedDB at **0 billed reads** (only fetching deltas).

```diff
--- a/src/firebase/config.ts
+++ b/src/firebase/config.ts
@@ -1,7 +1,12 @@
 import log from "@/src/utils/logger";
 import { initializeApp } from 'firebase/app';
 import { getAuth } from 'firebase/auth';
-import { initializeFirestore, setLogLevel } from 'firebase/firestore';
+import {
+    initializeFirestore,
+    persistentLocalCache,
+    persistentMultipleTabManager,
+    setLogLevel
+} from 'firebase/firestore';
 import { getStorage } from 'firebase/storage';
 import { getFunctions } from 'firebase/functions';
@@ -43,6 +48,7 @@ log.log("Config Presence - AUTH DOMAIN:", import.meta.env.VITE_FIREBASE_AUTH_DOM
 export const db = initializeFirestore(app, {
     experimentalAutoDetectLongPolling: true,
     ignoreUndefinedProperties: true,
+    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
 });
```

#### `COST-02` — Replace Always-On Config & Staff `onSnapshot` Listeners with Versioned TTL Caching

- **Where:** `src/contexts/DataContext.tsx:590, 619-633, 655-668, 706`
- **Why It Costs More:**
  1. Every unauthenticated visitor on `udfonline.in` opens **3 real-time `onSnapshot` listeners** (`settings/sites`, `settings/form_sections`, `settings/portal_config`).
  2. Every logged-in user opens **4 more** (`roles`, `settings/leave_policy`, `settings/workflows`, `settings/editable_fields`).
  3. Every admin opens an unbounded `onSnapshot(collection(db, 'staff_accounts'))` (`L706`) and triggers `refreshGlobalStats()` (`L690`) whenever `roles` updates.
  4. Whenever an admin updates a single site or role, Firestore pushes the entire document to **every connected client** (e.g., 500 open tabs = 500 billed reads per save; for `settings/sites`, that also transfers megabytes of egress).
- **Enterprise Solution:**
  1. Convert all 7 rarely-changing config documents (`sites`, `form_sections`, `portal_config`, `leave_policy`, `workflows`, `editable_fields`, `roles`) from `onSnapshot` to **one-time `getDoc`/`getDocs` backed by a 15–30 minute `localStorage` TTL cache** (or a single 100-byte `settings/config_versions` doc containing `{ sitesVer, formsVer, rolesVer, ... }` — clients read 1 tiny doc and only re-fetch a config doc when its version integer increments!).
  2. Convert `staff_accounts` (`DataContext.tsx:706`) from a real-time `onSnapshot` to a one-time `getDocs` loaded lazily only on admin pages that need staff resolution, cached in memory for 10 minutes.
  3. Keep `onSnapshot` **strictly** for live queues (`notifications` and active `Pending` request tabs while mounted).

#### `COST-03` — Collapse 13 Employee `onSnapshot` Listeners Down to 1 Document + Lazy Tab Loads

- **Where:** `src/services/employeeService.ts:2247-2277, 2353-2395`; `src/contexts/DataContext.tsx:538-580`
- **Why It Costs More:** When a single employee logs in, `DataContext.tsx` mounts `subscribeToEmployeeByUid` (**4 parallel `onSnapshot` listeners** on `employees`: `docRef`, `qByUid`, `qByLinkedUid`, `qByEmail`), `subscribeToSubmissionsByUid` (**4 parallel `onSnapshot` listeners** on `onboarding_submissions`: `qByEmpId`, `qByUid`, `qByLinkedUid`, `docRef`), `unsubFallbackEmp` (**1 listener**), plus **4 module listeners** (`leave_requests`, `account_updates`, `resignations`, `disciplinary_actions`) = **13 concurrent Firestore listeners per employee**. Even if a query returns 0 docs, Firestore bills **1 minimum read per empty query** — meaning every employee login immediately incurs at least **13–20 reads** before they even click a button.
- **Enterprise Solution:**
  1. Read `token.portalId` / `token.employeeId` from `firebaseUser.getIdTokenResult()` (already set by `employeeLogin` / `employeeGoogleLogin`) and attach **1 single `getDoc` / `onSnapshot`** on `doc(db, 'employees', canonicalDocId)`. Only run the fallback queries if the custom claim is absent.
  2. Load `leave_requests`, `account_updates`, `resignations`, and `disciplinary_actions` **lazily on-demand** via `getDocs` when the employee actually navigates to those tabs (using the same `ensureModuleSubscribed` pattern already used for admins).

#### `COST-04` — Eliminate Hidden Billed `get()` / `exists()` Calls in `firestore.rules`

- **Where:** `firestore.rules:44-47` (`isPortalWritable`), `firestore.rules:126-140` (`isOwnerOfPortalId`)
- **Why It Costs More:**
  1. In Firestore Security Rules, every `get()` or `exists()` call is billed as a **document read** (cached only within a single rule evaluation, not across requests).
  2. `isPortalWritable()` (`L44-47`) runs `exists` + `get` on `settings/portal_config` on **every non-SuperAdmin write**, doubling the effective cost of client writes.
  3. `isOwnerOfPortalId(portalId)` (`L126-140`) checks `employees/{portalId}` and `onboarding_submissions/{portalId}` via `exists()`/`get()` — costing **1–2 extra billed reads on every single employee read/write** that does not match `request.auth.uid` directly.
- **Enterprise Solution:**
  1. Short-circuit `isOwnerOfPortalId(portalId)` with **zero-cost JWT custom claims first** (`request.auth.token.get('portalId', '') == portalId || request.auth.token.get('employeeId', '') == portalId`), so 99% of employee operations incur **0 extra rules reads**:

```diff
--- a/firestore.rules
+++ b/firestore.rules
@@ -122,6 +122,11 @@ service cloud.firestore {
     function isOwnerOfPortalId(portalId) {
       return isAuthenticated() &&
              portalId is string && portalId != '' &&
+             (
+               request.auth.token.get('portalId', '') == portalId ||
+               request.auth.token.get('employeeId', '') == portalId ||
              (
                (
                  exists(/databases/$(database)/documents/employees/$(portalId)) && (
@@ -140,6 +145,7 @@ service cloud.firestore {
                    get(/databases/$(database)/documents/onboarding_submissions/$(portalId)).data.get('employeeId', '') == request.auth.uid
                  )
                )
+             )
              );
     }
```

  2. For `isPortalWritable()`, once all high-impact mutations run through Cloud Functions (which already check `assertPortalWritable` with server-side caching — see `COST-05`), remove redundant client write rules where `allow write: if false;` applies.

#### `COST-05` — Add Per-Instance In-Memory TTL Caching (30–60s) & Sequential Lookup in `functions/index.js`

- **Where:** `functions/index.js:118-238` (`resolveStaffAuthz` called 37 times; `assertPortalWritable` called 34 times)
- **Why It Costs More:**
  1. Every callable invocation runs `Promise.all([staff_accounts/{uid}, staff/{uid}, users/{uid}])` (**3 reads**, even though 99% of staff exist in `staff_accounts/{uid}`), plus `roles/{roleId}` (**+1 read**), plus `settings/sites` when `includeSupervisorSites: true` (**+1 read**), plus `settings/portal_config` in `assertPortalWritable` (**+1 read**) = **5–6 Firestore reads on every single Cloud Function call** (including high-frequency calls like `getSecureDocumentURL` and `getBatchSignedViewUrls`).
- **Enterprise Solution:**
  1. Add a lightweight **module-scope TTL cache (30–60s)** inside `functions/index.js` for `settings/portal_config`, `settings/sites`, and `roles/{roleId}`. Because warm Cloud Run/Functions Gen-2 instances serve hundreds of requests before recycling, this eliminates **>95% of config and role reads** while keeping emergency lock latency under 30–60 seconds.
  2. Check `staff_accounts/{uid}` **first**; only query legacy `staff/{uid}` and `users/{uid}` if `staff_accounts/{uid}` does not exist (**3 reads → 1 read** per call).

```js
// Enterprise in-memory TTL cache for warm Cloud Function instances (functions/index.js)
const _fnCache = new Map();
async function getCachedDoc(db, path, ttlMs = 30000) {
    const now = Date.now();
    const hit = _fnCache.get(path);
    if (hit && hit.expiresAt > now) return hit.data;
    const snap = await db.doc(path).get();
    const data = snap.exists ? (snap.data() || {}) : null;
    _fnCache.set(path, { data, expiresAt: now + ttlMs });
    return data;
}
```

#### `COST-06` — Eliminate Remaining Unbounded Full-Collection Scans & Use `getCountFromServer()`

- **Where:**
  - Client unbounded listeners: `src/services/requestService.ts:268` (`resignations`), `L364` (`disciplinary_actions`); `src/services/employeeService.ts:124` (`drafts`), `L2301` (`employees`); `src/services/adminService.ts:337` (`legacy_employee_imports`).
  - Client unbounded `getDocs`: `src/services/employeeService.ts:378` (full `employees`), `src/services/recycleBinService.ts:203` (full `recycle_bin`), `components/AdminSiteManagementPage.tsx:202-214`, `components/AdminStaffManagementPage.tsx:650-737`.
  - Server full-collection scans: `functions/index.js:6066-6067` (reads **every** `roles` and `staff_accounts` doc on every workflow approval!), `L9238-9239` (reads **every** `employees` and `onboarding_submissions` doc), `L10644` (reads **every** `staff_accounts` doc on every staff edit).
- **Enterprise Solution:**
  1. Add `limit(50)` + `orderBy(...)` + `startAfter(...)` pagination to `resignations`, `disciplinary_actions`, `drafts`, `legacy_employee_imports`, and `recycle_bin` (matching the pattern already implemented for `leave_requests`, `account_updates`, and `audit_logs`).
  2. Replace any `.get()` used solely for counting (e.g., site headcounts, pending badges, staff existence checks) with Firestore **Aggregation Queries (`getCountFromServer` / `.count().get()`)** — billed at **1 read per 1,000 index entries** (up to **1,000× cheaper** than fetching documents).
  3. In `functions/index.js:6066-6067`, replace full-collection `roles.get()` + `staff_accounts.get()` with targeted `db.collection('roles').doc(nextRoleId).get()` and `db.collection('staff_accounts').where('roleId', '==', nextRoleId).where('isDisabled', '!=', true).limit(1).get()` (or use the cached `roles` map from `COST-05`).

#### `COST-07` — Reduce Write Amplification (3× Cost), Normalize Bulk Import Queries & Enable Firestore TTL

- **Where:** `src/utils/bulkImportUtils.ts:624-657`, `src/services/siteService.ts:36-66`, `firestore.indexes.json` (`fieldOverrides: []`), `functions/index.js` (`audit_logs` / `rate_limits` / `notifications`)
- **Why It Costs More:**
  1. **16× Duplicate Check Queries (`bulkImportUtils.ts:624-657`):** Each chunk of 10–30 imported rows fires up to **16 separate `where(..., 'in', ...)` queries** across legacy nested paths (`data.{aadharFieldId}`, `profileData.{aadharFieldId}`, `formData.{aadharFieldId}`, etc.).
  2. **Monolithic `settings/sites` Write Fan-Out (`siteService.ts:36-66`):** Every edit to 1 site or supervisor rewrites the entire `settings/sites` document, triggering a full-document push to all live `subscribeToSites` listeners.
  3. **Unexempted Large Map Fields (`firestore.indexes.json`):** Currently `"fieldOverrides": []`. Firestore automatically creates ascending + descending single-field indexes for **every key inside `formData`, `profileData`, `data`, and `approvalHistory`** — multiplying storage size and write-index cost by **3×–5×** on every employee/submission save.
  4. **No Firestore Native TTL Policy:** `audit_logs`, `rate_limits`, `notifications`, and expired `correction_requests` accumulate indefinitely.
- **Enterprise Solution:**
  1. **Add Single-Field Index Exemptions** in `firestore.indexes.json` under `fieldOverrides` for non-queried large payload fields (`approvalHistory`, `details`, `description`, `reason`, `message`) so Firestore stops indexing large prose/arrays on every write.
  2. **Enable Firestore Native TTL Policies** (zero-code GCP Console / CLI config) on an `expireAt` Timestamp field for:
     - `rate_limits` → 24 hours
     - `correction_requests` → 30 days
     - `notifications` → 90 days
     - `audit_logs` → 365 days (archive older logs to BigQuery/GCS if required for compliance)
  3. **Backfill & Canonicalize** top-level `aadhaarNumber` and `panNumber` on write so `bulkImportUtils.ts` only runs **2 queries per chunk instead of 16** (**-87.5% bulk import reads**).
  4. **Denormalize Counter Docs (`stats/global`, `stats/site_{id}`)** using `FieldValue.increment(1)` / `increment(-1)` inside existing write transactions (`approveOnboardingServer`, `relieveEmployeeServer`, `rejoinEmployeeServer`) so Dashboard KPIs cost **1 single doc read** instead of 20+ aggregation queries on every admin login.

#### `COST-08` — Optimize Cloud Functions Gen-2 Concurrency, Memory & Signed URL Caching

- **Where:** `functions/index.js` (`secureOnCall` wrapper), `src/services/storageService.ts:193-245`
- **Why It Costs More:**
  1. `storageService.ts:193` caches signed URLs in `sessionStorage` (25 min TTL), which is cleared across tabs and does not deduplicate simultaneous in-flight calls for the same avatar/document path (e.g., 10 rows rendering the same staff avatar simultaneously fire 10 parallel `getSecureDocumentURL` calls).
  2. Public website media (blog covers, hero banners, logos) served from Storage incur Storage egress + function invocation costs instead of free/cheap CDN cache hits.
- **Enterprise Solution:**
  1. Add an **in-flight Promise deduplication Map** (`pendingUrlRequests: Map<string, Promise<string>>`) in `storageService.ts` and move the 25-minute signed URL cache from `sessionStorage` to `localStorage` (keyed by `uid` and cleared on logout) so multi-tab admin usage shares signed URLs with **0 duplicate Cloud Function calls**.
  2. Configure Gen-2 `secureOnCall` options with **`concurrency: 80`** and right-sized **`memory: '256MiB'`** (reserving `512MiB`/`1GiB` only for heavy PDF/Drive/bulk-import functions) to cut Cloud Run vCPU/RAM billing and cold starts by **50%–75%**.
  3. Serve public non-PII assets (logos, blog images) through Firebase Hosting CDN with `Cache-Control: public, max-age=604800, immutable`.

### 6.3 Prioritized Implementation Roadmap

| Phase | Effort | Changes Included | Expected Cumulative Bill Reduction |
| :--- | :--- | :--- | :--- |
| **Phase 1: Immediate Quick Wins** | 1–2 days | `COST-01` (`persistentLocalCache`), `COST-04` (JWT claim short-circuit in `firestore.rules`), `COST-05` (30–60s in-memory TTL cache + sequential `staff_accounts` lookup in `functions/index.js`), `COST-08` (in-flight URL dedup + Gen-2 `concurrency: 80`) | **~50% – 65% reduction** |
| **Phase 2: Listener & Query Refactor** | 3–5 days | `COST-02` (versioned TTL cache for 7 static settings docs + lazy `staff_accounts`), `COST-03` (1 canonical employee listener + lazy employee tabs), `COST-06` (paginate remaining unbounded collections + `getCountFromServer`) | **~70% – 80% reduction** |
| **Phase 3: Enterprise Write & Storage Scale** | 1–2 weeks | `COST-07` (Firestore Native TTL policies on `rate_limits`/`notifications`/`audit_logs`, `fieldOverrides` index exemptions, `stats/global` counter doc, canonical `aadhaarNumber`/`panNumber` bulk import) | **~75% – 85% reduction** |