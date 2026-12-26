import type {CSSProperties} from 'react'

/**
 * Academy renk kaynağı (tek yer). Ana sayfadaki kart, academy sayfaları, ders sayfaları
 * ve editör aynı değerleri okur. Yeni academy eklerken buraya palet ekle;
 * kart ve sayfalar `themeStyle(key)` ile aynı değişkenleri alır.
 * Not: Rust ve Go kendi sabit CSS'lerini kullanmaya devam eder.
 */
export type AcademyPalette={accent:string;bright:string;border:string;bgFrom:string;bgTo:string;glow:string;chip:string;text:string;onAccent:string;panel:string;editorBg:string;editorBar:string;selection:string}

export const academyThemes={
 python:{accent:'#4cc38a',bright:'#8fe3b9',border:'#2f8a60',bgFrom:'#14352a',bgTo:'#0f221c',glow:'#1f7a52',chip:'#1d4a38',text:'#cdeedd',onAccent:'#06241a',panel:'#0e2019',editorBg:'#0a1a14',editorBar:'#12291f',selection:'#1f5a41'},
 'flutter-dart':{accent:'#ec5fa8',bright:'#f7a6cf',border:'#b04a82',bgFrom:'#3a1830',bgTo:'#25111f',glow:'#a63c78',chip:'#5a2447',text:'#f6d3e6',onAccent:'#3a0f28',panel:'#220f1c',editorBg:'#1a0b15',editorBar:'#2e1426',selection:'#6b2b54'},
 'test-automation':{accent:'#8e75f0',bright:'#c4b6ff',border:'#6a55b8',bgFrom:'#2a2150',bgTo:'#1a1736',glow:'#5b3fa3',chip:'#3a2d73',text:'#d3cbf0',onAccent:'#1a1040',panel:'#171433',editorBg:'#120f26',editorBar:'#1d1840',selection:'#4a3a8c'},
} satisfies Record<string,AcademyPalette>

/** Yakında açılacak academy'lerin vurgu renkleri. Açılınca tam palete (academyThemes) taşınır.
 * Açık academy renkleriyle çakışmamalı: Rust turuncu, Go cyan, Test Otomasyonu mor, Python yeşil (açıldı, academyThemes'te). */
export const upcomingAccents={javascript:'#f2c83b',typescript:'#3b82f6'} as const

/** Rust ve Go kendi sabit CSS'lerini korur; neon katmanı için sadece vurgu renklerini buradan okur. */
export const coreAccents={rust:{accent:'#ff8054',bright:'#ffa585'},go:{accent:'#00add8',bright:'#67d8ef'}} as const

export type AcademyThemeKey=keyof typeof academyThemes

export function themeStyle(key:AcademyThemeKey):CSSProperties{
 const t=academyThemes[key]
 return {'--ac':t.accent,'--ac-bright':t.bright,'--ac-border':t.border,'--ac-bg-from':t.bgFrom,'--ac-bg-to':t.bgTo,'--ac-glow':t.glow,'--ac-chip':t.chip,'--ac-text':t.text,'--ac-on':t.onAccent,'--ac-panel':t.panel,'--ac-editor':t.editorBg,'--ac-bar':t.editorBar,'--ac-sel':t.selection} as CSSProperties
}

/** Neon katmanı (`.neon`) için --ac / --ac-bright. Tüm academy'ler tek kaynaktan okur. */
export function neonStyle(key:AcademyThemeKey|keyof typeof coreAccents):CSSProperties{
 if(key==='rust'||key==='go'){const a=coreAccents[key];return {'--ac':a.accent,'--ac-bright':a.bright} as CSSProperties}
 return themeStyle(key)
}
