//  Saved trees, kept in this browser's IndexedDB.
//  A save: { id, created (ms), preview (JPEG blob), garland (PNG blob), ornaments: [{ x, y, frame }] }
const DB = 'tree-decorator';
const STORE = 'saves';

let opening;

const openDb = () => {
    opening ??= new Promise((resolve, reject) => {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    }).catch((err) => {
        opening = undefined; // let the next call try again
        throw err;
    });
    return opening;
};

export const addSave = async (save) => {
    navigator.storage?.persist?.().catch(() => {}); // ask the browser not to evict saves
    const db = await openDb();
    return new Promise((resolve, reject) => {
        //  strict: on disk before we report success, in case the game is closed right after
        const tx = db.transaction(STORE, 'readwrite', { durability: 'strict' });
        tx.objectStore(STORE).add(save);
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
    });
};

//  Newest first
export const listSaves = async () => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
        const req = db.transaction(STORE).objectStore(STORE).getAll();
        req.onsuccess = () => resolve(req.result.sort((a, b) => b.created - a.created));
        req.onerror = () => reject(req.error);
    });
};
