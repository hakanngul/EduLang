export type Guidance={title:string,explanation:string,hints:string[],lessonSlug:string,sourceUrl:string}
export type AssistantContext={code:string,diagnostics:string,level:'baslangic'|'gelisen'}
export interface LearningAssistantProvider { explain(context:AssistantContext):Guidance }

const guidance:Record<string,Guidance>={
 E0382:{title:'Taşınmış değer yeniden kullanılıyor',explanation:'String gibi Copy olmayan bir değer başka bağlamaya taşındığında önceki bağlama artık geçerli değildir.',hints:['Derleyicinin işaretlediği eski bağlamayı bul.','Yeni bağlama yalnızca okumak için mi kullanılıyor? & ile ödünç almayı dene.','Bağımsız iki sahip olunan değer gerekiyorsa clone çağrısını açıkça yap.'],lessonSlug:'ownership-hata-duzeltme',sourceUrl:'https://doc.rust-lang.org/error_codes/E0382.html'},
 E0499:{title:'İki değiştirilebilir ödünç çakışıyor',explanation:'Aynı değere aynı anda iki etkin &mut referansı verilemez.',hints:['İlk &mut referansının son kullanıldığı satırı bul.','İkinci ödünç almayı bu satırdan sonraya taşı.','İki işlemi tek &mut referansıyla yapıp yapamayacağını kontrol et.'],lessonSlug:'borrowing-hata-duzeltme',sourceUrl:'https://doc.rust-lang.org/error_codes/E0499.html'},
 E0502:{title:'Okuma ve değiştirme ödünçleri çakışıyor',explanation:'Paylaşımlı referans hâlâ kullanılırken aynı değeri değiştirilebilir ödünç alamazsın.',hints:['& ve &mut referanslarının kullanıldığı satırları işaretle.','Paylaşımlı okumayı bitirdikten sonra değişikliği yap.','Gerekirse önce değiştir, sonra yeni paylaşımlı referans oluştur.'],lessonSlug:'borrowing-hata-duzeltme',sourceUrl:'https://doc.rust-lang.org/error_codes/E0502.html'},
 E0308:{title:'Beklenen ve bulunan türler farklı',explanation:'Fonksiyon imzası veya ifadenin bağlamı bir tür bekliyor; verilen ifade başka tür üretiyor.',hints:['Tanıdaki expected ve found türlerini karşılaştır.','Fonksiyonun dönüş imzasını ve son ifadesini incele.','Gerekliyse açık ve güvenli bir tür dönüşümü kullan.'],lessonSlug:'fonksiyonlar',sourceUrl:'https://doc.rust-lang.org/error_codes/E0308.html'},
}
export const ruleBasedAssistant:LearningAssistantProvider={
 explain({code,diagnostics,level}){
  const id=diagnostics.match(/E\d{4}/)?.[0]
  const item=id?guidance[id]:undefined
  if(item) return {...item,explanation:level==='baslangic'?item.explanation:`${item.explanation} İlgili ödünç alma ve tür sınırlarını tanıdaki satır aralığıyla karşılaştır.`}
  if(code.includes('todo!()')) return {title:'Alıştırma gövdesi tamamlanmamış',explanation:'todo!() çalıştırıldığında bilinçli olarak panic üretir. Fonksiyonun gövdesini alıştırmanın beklediği ifadeyle değiştir.',hints:['Fonksiyonun parametrelerini ve dönüş türünü oku.','Önce tek bir örneği doğru döndür, sonra sınır durumlarını düşün.','Çözüm açıklamasına bakmadan Test et düğmesiyle vakaları kontrol et.'],lessonSlug:'merhaba-cargo',sourceUrl:'https://doc.rust-lang.org/std/macro.todo.html'}
  return {title:'İlk derleyici hatasını incele',explanation:'Derleyicinin ilk error satırı ve işaretlediği kaynak satırı, sonraki hataları çözmek için başlangıç noktasıdır.',hints:['İlk error satırındaki tür ve isimleri kodla karşılaştır.','İşaretli satırdan önceki bağlamaları ve fonksiyon imzasını kontrol et.','Tek değişiklik yapıp yeniden derle; sonraki tanıyı böyle ayırabilirsin.'],lessonSlug:'merhaba-cargo',sourceUrl:'https://doc.rust-lang.org/book/ch02-00-guessing-game-tutorial.html'}
 },
}
