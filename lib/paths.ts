export const pathIds = ['temeller', 'orta-seviye', 'ileri-seviye', 'axum-todo', 'actix-otel', 'rocket-kutuphane', 'tauri', 'dioxus'] as const
export type PathId = typeof pathIds[number]

export function selectedPath(value: unknown): PathId {
 return pathIds.find(id => id === value) ?? 'temeller'
}

export function pathHref(base: '/dersler' | '/panel', id: string) {
 return id === 'temeller' ? base : `${base}?yol=${encodeURIComponent(id)}`
}

export const courseProjects: Partial<Record<PathId, { title: string; archive: string; localFramework?: string }>> = {
 'axum-todo': { title: 'Todo API', archive: 'todo-api' },
 'actix-otel': { title: 'Otel Rezervasyonu', archive: 'actix-hotel', localFramework: 'Actix Web' },
 'rocket-kutuphane': { title: 'Kütüphane Ödünç Sistemi', archive: 'rocket-library', localFramework: 'Rocket' },
}

export const localTutorials: Partial<Record<PathId, string>> = { tauri: 'Tauri', dioxus: 'Dioxus' }
