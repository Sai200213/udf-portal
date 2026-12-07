import log from "@/src/utils/logger";

import { db } from '../firebase/config';
import { doc, getDoc, setDoc, runTransaction } from 'firebase/firestore';
import { Site } from '../../types';
import { logSystemAction } from './auditService';
import { dedupConfigFetch, setCachedConfig } from './configCache';

const SETTINGS_COLLECTION = 'settings';
const SITES_DOC_ID = 'sites';

/**
 * Recursively strips undefined values from an object so Firestore doesn't reject it.
 */
const stripUndefined = (obj: any): any => {
    if (Array.isArray(obj)) return obj.map(stripUndefined);
    if (obj !== null && typeof obj === 'object') {
        return Object.fromEntries(
            Object.entries(obj)
                .filter(([, v]) => v !== undefined)
                .map(([k, v]) => [k, stripUndefined(v)])
        );
    }
    return obj;
};

/**
 * Updates specific details for a single site within the 'sites' setting document atomically via transaction (UDF-AUD-308).
 */
export const updateSiteDetails = async (
    siteId: string,
    updates: { address?: string; googleMapsLink?: string; contactNumber?: string; allowedDesignations?: string[] }
): Promise<void> => {
    const sitesRef = doc(db, SETTINGS_COLLECTION, SITES_DOC_ID);

    try {
        let updatedSiteName = siteId;
        let resultingSites: Site[] | null = null;
        await runTransaction(db, async (tx) => {
            const snap = await tx.get(sitesRef);
            if (!snap.exists()) throw new Error("Sites configuration not found");

            const currentSites = (snap.data().sites as Site[]) || [];
            const siteIndex = currentSites.findIndex(s => s.id === siteId);

            if (siteIndex === -1) throw new Error("Site not found");

            const updatedSite = { ...currentSites[siteIndex], ...updates };
            updatedSiteName = updatedSite.name || siteId;
            const newSites = [...currentSites];
            newSites[siteIndex] = updatedSite;
            const cleanedNewSites = stripUndefined(newSites);
            resultingSites = cleanedNewSites;

            tx.set(sitesRef, { sites: cleanedNewSites }, { merge: true });
        });
        if (resultingSites) {
            setCachedConfig('sites', resultingSites);
        }
        log.log(`Updated site details for ${siteId}`);
        await logSystemAction('UPDATE', 'SITES', `Updated site details for "${updatedSiteName}" (${siteId})`);

    } catch (error) {
        console.error("Error updating site details:", error);
        throw error;
    }
};

export const saveAllSites = async (sites: Site[]): Promise<void> => {
    const sitesRef = doc(db, SETTINGS_COLLECTION, SITES_DOC_ID);
    const cleanedSites = stripUndefined(sites);
    await runTransaction(db, async (tx) => {
        await tx.get(sitesRef);
        tx.set(sitesRef, { sites: cleanedSites }, { merge: true });
    });
    setCachedConfig('sites', cleanedSites);
    await logSystemAction('UPDATE', 'SITES', `Updated sites portfolio configuration (${sites.length} sites total)`);
};

export const getSiteById = async (siteId: string): Promise<Site | undefined> => {
    const sites = await getSites();
    return sites.find(s => s.id === siteId);
}

export const getSites = async (): Promise<Site[]> => {
    return dedupConfigFetch<Site[]>('sites', async () => {
        const sitesRef = doc(db, SETTINGS_COLLECTION, SITES_DOC_ID);
        const snap = await getDoc(sitesRef);
        if (!snap.exists()) return [];
        return (snap.data().sites as Site[]) || [];
    });
};
