// /tts-demo model dosyaları için IndexedDB önbelleği.
// Cache API yalnızca güvenli bağlamda (https/localhost) vardır; http + LAN IP'de (ör. http://192.168.1.102:3000)
// yoktur ve modeller her sayfa açılışında yeniden inerdi. IndexedDB güvensiz bağlamda da çalışır.
// Kayıtlar URL ile saklanır; boyut ve (varsa) sha256 eşleşmiyorsa önbellek yok sayılır.
const DB = 'edulang-tts-demo'
const STORE = 'files'

type Rec = { bytes: Uint8Array; sha256?: string }

export type DemoFileCache = {
 /** Kayıt boyut ve sha256 ile uyuşuyorsa dosyayı döndürür. */
 get(url: string, expected: { bytes: number; sha256?: string }): Promise<Uint8Array | undefined>
 put(url: string, bytes: Uint8Array, sha256?: string): Promise<void>
}

function open(): Promise<IDBDatabase> {
 return new Promise((resolve, reject) => {
  const r = indexedDB.open(DB, 1)
  r.onupgradeneeded = () => r.result.createObjectStore(STORE)
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => reject(r.error)
 })
}

export async function openDemoCache(): Promise<DemoFileCache | null> {
 if (typeof indexedDB === 'undefined') return null
 let db: IDBDatabase
 try { db = await open() } catch { return null }
 const req = <T>(fn: (s: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode) =>
  new Promise<T>((resolve, reject) => {
   const r = fn(db.transaction(STORE, mode).objectStore(STORE))
   r.onsuccess = () => resolve(r.result)
   r.onerror = () => reject(r.error)
  })
 return {
  async get(url, expected) {
   try {
    const rec = await req<Rec | undefined>(s => s.get(url), 'readonly')
    if (!rec) return undefined
    const bytes = rec.bytes instanceof Uint8Array ? rec.bytes : new Uint8Array(rec.bytes)
    if (expected.bytes > 0 && bytes.byteLength !== expected.bytes) return undefined
    if (expected.sha256 && rec.sha256 !== expected.sha256) return undefined
    return bytes
   } catch { return undefined }
  },
  async put(url, bytes, sha256) {
   await req(s => s.put({ bytes, sha256 } satisfies Rec, url), 'readwrite').catch(() => {})
  },
 }
}
