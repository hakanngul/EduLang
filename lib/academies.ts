// Academy kaydı: yeni bir academy buradan eklenir (docs/academy-standard.md).
// Ana sayfa kartları, hero listesi ve Academy menüsü `status` değerine göre bu listeden türer.
// Renk tek kaynaktan gelir: lib/academy-theme.ts (kart rengi = sayfa rengi).
//   status 'live'    : Rust/Go gibi tam açık (sabit kartlar elle yazılıdır, kayıt yalnızca veridir)
//   status 'preview' : sayfası açık, üretim runner'ı doğrulanana kadar "ÖNİZLEME" etiketi
//   status 'soon'    : yalnızca "Yakında" kartı
import {academyThemes,upcomingAccents} from '@/lib/academy-theme'

export type AcademyStatus='live'|'preview'|'soon'
export type AcademyEntry={id:string;name:string;title:[string,string];symbol:string;category:string;description:string;menuNote:string;href:string;status:AcademyStatus;accent:string;themeKey?:keyof typeof academyThemes}
export type UpcomingAcademy=AcademyEntry

const soon=(id:keyof typeof upcomingAccents,e:Omit<AcademyEntry,'id'|'href'|'status'|'accent'>):AcademyEntry=>({id,href:`/${id}`,status:'soon',accent:upcomingAccents[id],...e})

export const academyRegistry: AcademyEntry[] = [
 {id:'rust',name:'Rust Academy',title:['Rust','Academy'],symbol:'R',category:'SİSTEM PROGRAMLAMA',description:'Ownership’den async’e, temellerden gerçek web projelerine.',menuNote:'Sistem programlama',href:'/rust',status:'live',accent:'#ff8054'},
 {id:'go',name:'Go Academy',title:['Go','Academy'],symbol:'Go',category:'SERVİSLER VE EŞZAMANLILIK',description:'Go temellerinden goroutine ve HTTP servislerine.',menuNote:'Servisler ve eşzamanlılık',href:'/go',status:'live',accent:'#00add8'},
 {id:'test-otomasyon',name:'Test Otomasyonu',title:['Test','Otomasyonu'],symbol:'TS',category:'PLAYWRIGHT · BDD · ISTQB',description:'Test düşüncesi ve ISTQB temellerinden Playwright, BDD ve CI’a.',menuNote:'Playwright ve BDD',href:'/test-otomasyon',status:'preview',accent:academyThemes['test-automation'].accent,themeKey:'test-automation'},
 soon('javascript',{name:'JavaScript Academy',title:['JavaScript','Academy'],symbol:'JS',category:'WEB · TARAYICI · NODE',description:'Dilin temellerinden DOM’a ve asenkron koda. Web’in dilini tarayıcıda yazarak öğren.',menuNote:'Web’in dili'}),
 soon('typescript',{name:'TypeScript Academy',title:['TypeScript','Academy'],symbol:'TS',category:'TÜR SİSTEMİ',description:'JavaScript’e tür güvenliği ekle: generics, daraltma ve gerçek projelerde tsconfig.',menuNote:'Tür sistemi'}),
 {id:'python',name:'Python Academy',title:['Python','Academy'],symbol:'Py',category:'VERİ · OTOMASYON',description:'Temel sözdiziminden veri ve otomasyona uzanan uygulamalı yol.',menuNote:'Veri ve otomasyon',href:'/python',status:'preview',accent:academyThemes.python.accent,themeKey:'python'},
 {id:'flutter-dart',name:'Flutter + Dart Academy',title:['Flutter + Dart','Academy'],symbol:'Fl',category:'MOBİL · DART',description:'Dart dilini öğren, sonra Flutter ile widget’lardan mobil arayüzlere ilerle.',menuNote:'Dart ve mobil arayüz',href:'/dart',status:'preview',accent:academyThemes['flutter-dart'].accent,themeKey:'flutter-dart'},
]

/** Yakında olanlar (ana sayfa + menü "Yakında" kartları). */
export const upcomingAcademies: AcademyEntry[] = academyRegistry.filter(a=>a.status==='soon')
/** Elle yazılı Rust/Go/TA dışında, kayıttan üretilen açık/önizleme academy'ler. */
export const registryOpenAcademies: AcademyEntry[] = academyRegistry.filter(a=>a.status!=='soon'&&!['rust','go','test-otomasyon'].includes(a.id))
export const openAcademyCount = academyRegistry.filter(a=>a.status!=='soon').length
