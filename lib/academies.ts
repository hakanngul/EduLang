// Yakında açılacak academy'ler: ana sayfa kartları ve Academy menüsü bu listeyi kullanır.
// Renk lib/academy-theme.ts içindeki upcomingAccents'ten gelir (tek kaynak); kart, sembol ve menü rozeti aynı değeri kullanır.
import {upcomingAccents} from '@/lib/academy-theme'

export type UpcomingAcademy = {id:string;name:string;title:[string,string];symbol:string;category:string;description:string;menuNote:string;accent:string}

export const upcomingAcademies: UpcomingAcademy[] = [
 {id:'javascript',name:'JavaScript Academy',title:['JavaScript','Academy'],symbol:'JS',category:'WEB · TARAYICI · NODE',description:'Dilin temellerinden DOM’a ve asenkron koda. Web’in dilini tarayıcıda yazarak öğren.',menuNote:'Web’in dili',accent:upcomingAccents['javascript']},
 {id:'typescript',name:'TypeScript Academy',title:['TypeScript','Academy'],symbol:'TS',category:'TÜR SİSTEMİ',description:'JavaScript’e tür güvenliği ekle: generics, daraltma ve gerçek projelerde tsconfig.',menuNote:'Tür sistemi',accent:upcomingAccents['typescript']},
 {id:'python',name:'Python Academy',title:['Python','Academy'],symbol:'Py',category:'VERİ · OTOMASYON',description:'Temel sözdiziminden veri ve otomasyona uzanan uygulamalı yol.',menuNote:'Veri ve otomasyon',accent:upcomingAccents['python']},
 {id:'flutter-dart',name:'Flutter + Dart Academy',title:['Flutter + Dart','Academy'],symbol:'Fl',category:'MOBİL · DART',description:'Dart dilini öğren, sonra Flutter ile widget’lardan mobil arayüzlere ilerle.',menuNote:'Dart ve mobil arayüz',accent:upcomingAccents['flutter-dart']},
]
