// Cache API yalnızca güvenli bağlamda (https/localhost) vardır. http + LAN IP'de model her sayfa açılışında
// yeniden iniyor ve JS ile SHA-256 hesaplanıyordu. IndexedDB güvensiz bağlamda da çalışır; doğrulanmış dosya
// burada saklanır ve tekrar karma hesaplamadan geri okunur.
const DB = 'edulang-tts'
const STORE = 'files'

type Rec = { sha256: string; bytes: Uint8Array }

function open(): Promise<IDBDatabase> {
 return new Promise((resolve, reject) => {
  const r = indexedDB.open(DB, 1)
  r.onupgradeneeded = () => r.result.createObjectStore(STORE)
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => reject(r.error)
 })
}

export type IdbFileCache = {
 get(key: string, sha256: string, size: number): Promise<Uint8Array | undefined>
 put(key: string, sha256: string, bytes: Uint8Array): Promise<void>
}

export async function openIdbCache(): Promise<IdbFileCache | null> {
 if (typeof indexedDB === 'undefined') return null
 let db: IDBDatabase
 try { db = await open() } catch { return null }
 const req = <T,>(fn: (s: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode) =>
  new Promise<T>((resolve, reject) => {
   const r = fn(db.transaction(STORE, mode).objectStore(STORE))
   r.onsuccess = () => resolve(r.result)
   r.onerror = () => reject(r.error)
  })
 return {
  async get(key, sha256, size) {
   try {
    const rec = await req<Rec | undefined>(s => s.get(key), 'readonly')
    return rec && rec.sha256 === sha256 && rec.bytes.byteLength === size ? rec.bytes : undefined
   } catch { return undefined }
  },
  async put(key, sha256, bytes) {
   await req(s => s.put({ sha256, bytes } satisfies Rec, key), 'readwrite').catch(() => {})
  },
 }
}
