import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const FORCE_CHECK = process.argv.includes('--force');
const CACHE_FILE = path.join(ROOT_DIR, 'node_modules', '.cache', 'sheetjs-update-check.json');
const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
const LATEST_PKG_URL = 'https://cdn.sheetjs.com/xlsx-latest/package/package.json';

function parseSemver(ver) {
  const match = String(ver || '').trim().match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

function getLocalXlsxVersion() {
  const nmPkgPath = path.join(ROOT_DIR, 'node_modules', 'xlsx', 'package.json');
  if (fs.existsSync(nmPkgPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(nmPkgPath, 'utf8'));
      if (parsed?.version) return String(parsed.version).trim();
    } catch {}
  }

  const rootPkgPath = path.join(ROOT_DIR, 'package.json');
  if (fs.existsSync(rootPkgPath)) {
    try {
      const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, 'utf8'));
      const depVal = String(rootPkg?.dependencies?.xlsx || '');
      const m = depVal.match(/xlsx-(\d+\.\d+\.\d+)/);
      if (m) return m[1];
    } catch {}
  }
  return null;
}

function readCachedResult() {
  if (FORCE_CHECK || !fs.existsSync(CACHE_FILE)) return null;
  try {
    const cached = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (cached && typeof cached.checkedAt === 'number' && Date.now() - cached.checkedAt < CHECK_INTERVAL_MS) {
      return cached;
    }
  } catch {}
  return null;
}

function writeCachedResult(payload) {
  try {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ ...payload, checkedAt: Date.now() }, null, 2));
  } catch {}
}

function reportIfUpdateAvailable(localVer, remoteVer, remoteLicense) {
  if (!localVer || !remoteVer) return;
  if (compareSemver(remoteVer, localVer) > 0) {
    console.warn(
      `\n[SheetJS Check] Newer safe release available: xlsx v${remoteVer} (${remoteLicense || 'Apache-2.0'}) > local v${localVer}.` +
      `\n[SheetJS Check] Tarball URL: https://cdn.sheetjs.com/xlsx-${remoteVer}/xlsx-${remoteVer}.tgz\n`
    );
  } else if (FORCE_CHECK) {
    console.log(`[SheetJS Check] Local xlsx v${localVer} is up to date (latest: v${remoteVer}, license: ${remoteLicense || 'unknown'}).`);
  }
}

async function main() {
  const localVer = getLocalXlsxVersion();
  const cached = readCachedResult();
  if (cached && cached.localVer === localVer) {
    reportIfUpdateAvailable(localVer, cached.remoteVer, cached.remoteLicense);
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(LATEST_PKG_URL, { signal: controller.signal });
    if (!res.ok) {
      if (FORCE_CHECK) console.warn(`[SheetJS Check] HTTP ${res.status} while checking ${LATEST_PKG_URL}`);
      return;
    }
    const remotePkg = await res.json();
    const remoteVer = String(remotePkg?.version || '').trim();
    const remoteLicense = String(remotePkg?.license || '').trim();

    // Only notify on verified stable xlsx Apache-2.0 releases
    const isSafeRelease =
      remotePkg?.name === 'xlsx' &&
      Boolean(parseSemver(remoteVer)) &&
      remoteLicense === 'Apache-2.0';

    if (!isSafeRelease) {
      if (FORCE_CHECK) {
        console.warn(`[SheetJS Check] Skipping remote release notice (name=${remotePkg?.name}, version=${remoteVer}, license=${remoteLicense}).`);
      }
      return;
    }

    writeCachedResult({ localVer, remoteVer, remoteLicense });
    reportIfUpdateAvailable(localVer, remoteVer, remoteLicense);
  } catch (err) {
    if (FORCE_CHECK) {
      console.warn(`[SheetJS Check] Offline or unreachable (${err?.name || err?.message || 'network error'}). Using local vendored tarball.`);
    }
  } finally {
    clearTimeout(timer);
  }
}

main();
