// Python Academy · Yol 1 "Python Temelleri" (ilk sürüm). Standart: docs/academy-standard.md
// Her dersin çözümü scripts/check-python-curriculum.mjs ile python:3.14-slim içinde çalıştırılıp
// testlerle doğrulanır. Beklenen değerler Python repr() biçimindedir (function modu).
const edition='Python 3.14 belgeleri · 16.12.2026 tarihinde doğrulandı'
const doc=(title,url)=>[title,url,edition]
const T='https://docs.python.org/3.14/tutorial/'
const L='https://docs.python.org/3.14/library/'
export const pySources={
 intro:doc('Python Tutorial · Informal Introduction',T+'introduction.html'),
 control:doc('Python Tutorial · More Control Flow Tools',T+'controlflow.html'),
 data:doc('Python Tutorial · Data Structures',T+'datastructures.html'),
 modules:doc('Python Tutorial · Modules',T+'modules.html'),
 io:doc('Python Tutorial · Input and Output',T+'inputoutput.html'),
 errors:doc('Python Tutorial · Errors and Exceptions',T+'errors.html'),
 classes:doc('Python Tutorial · Classes',T+'classes.html'),
 stdtypes:doc('Python Library · Built-in Types',L+'stdtypes.html'),
 functions:doc('Python Library · Built-in Functions',L+'functions.html'),
 math:doc('Python Library · math',L+'math.html'),
 json:doc('Python Library · json',L+'json.html'),
 stringio:doc('Python Library · io',L+'io.html'),
 string:doc('Python Library · string (format spec)',L+'string.html'),
}

export const pythonCourses=[
 {id:'python-temeller',title:'Python Temelleri',description:'İlk programdan veri yapılarına, fonksiyonlara, hata yönetimine ve küçük bir projeye kadar uygulamalı Python.',modules:[
  ['py-baslangic','Başlangıç · ilk programlar'],['py-akis','Akış kontrolü'],['py-veri','Veri yapıları'],['py-fonksiyon','Fonksiyonlar'],['py-metin','Metin ve veri biçimleri'],['py-hata-proje','Hata yönetimi, sınıflar ve proje'],['py-projeler','Projeler · Uygulamalı pratik']]},
]

const pad=code=>code.replace(/^\n/,'').replace(/\n$/,'')
function lesson(moduleId,slug,title,summary,explanation,objectives,c){
 const {example,task,sig,hints,text,sol,cases,mode='function',starter,sources=[pySources.intro],minutes=20,xp=50}=c
 const solution=pad(sol)
 return {moduleId,slug,title,summary,minutes,xp,explanation,objectives,example:pad(example),exercise:task,
  starter:starter?pad(starter):`${sig}\n    # Çözümü buraya yaz\n    pass`,hints,
  solution:`${text}\n\n\`\`\`python\n${solution}\n\`\`\``,
  tests:{mode,cases:cases.map(x=>mode==='function'?(x[2]?{call:x[0],throws:x[2]}:{call:x[0],expected:x[1]}):x)},sources}
}

export const pythonLessons=[
 lesson('py-baslangic','py-ilk-program','İlk Python programı','print, def ve return ile ilk fonksiyonunu yaz.',
  'Python kodu yukarıdan aşağı çalışır ve blokları girintiyle belirler; süslü parantez yoktur. print ekrana yazar, def ile fonksiyon tanımlanır, return ise sonucu çağırana verir. Fonksiyonlar tekrar kullanılabilir küçük işlerdir. Bu kursta çoğu alıştırmada bir fonksiyon yazarsın; gerçek Python 3.14 çalıştırıcısı onu farklı girdilerle dener.\n\nStringler tek veya çift tırnakla yazılır ve + ile birleştirilir.',
  ['Girintinin blok oluşturduğunu gör','Bir fonksiyondan string döndür'],{
  example:`def selam():\n    return "Merhaba, Python!"\n\nprint(selam())`,sig:'def selamla(ad):',task:'selamla, verilen adla “Merhaba, Ada!” biçiminde bir string döndürsün.',hints:['String’leri + ile birleştirebilirsin.','Sonuna ünlem eklemeyi unutma.'],text:'Fonksiyon gövdesi girintilidir. return değeri çağırana verir; print ise yalnızca ekrana yazar.',sol:`def selamla(ad):\n    return "Merhaba, " + ad + "!"`,cases:[['selamla("Ada")',"'Merhaba, Ada!'"],['selamla("Deniz")',"'Merhaba, Deniz!'"],['selamla("")',"'Merhaba, !'"]],sources:[pySources.intro]}),
 lesson('py-baslangic','py-degiskenler','Değişkenler ve türler','Atama, temel türler ve type çıkarımı.',
  'Python’da değişken bir ad ile değer arasındaki bağdır; önceden tür bildirmezsin. int, float, str ve bool en yaygın temel türlerdir. Aynı ad sonradan başka türde bir değere bağlanabilir ama bu okunabilirliği bozar; tutarlı ol. += gibi birleşik atamalar değeri günceller.\n\nİşlem öncelikleri matematikteki gibidir; emin değilsen parantez kullan.',
  ['Değişkene değer ata','Aritmetik ifadeyi yerel değişkenle kur'],{
  example:`dil = "Python"\npuan = 10\npuan += 2\nprint(dil, puan)`,sig:'def toplam_ve_vergi(fiyat, vergi):',task:'fiyat ve vergiyi toplayıp sonucu döndür. Önce toplamı bir değişkene ata.',hints:['sonuc = fiyat + vergi yazabilirsin.','return sonuc ile bitir.'],text:'Atama sonucu bir adda tutar; return aynı değeri çağırana verir.',sol:`def toplam_ve_vergi(fiyat, vergi):\n    sonuc = fiyat + vergi\n    return sonuc`,cases:[['toplam_ve_vergi(100, 18)','118'],['toplam_ve_vergi(0, 5)','5'],['toplam_ve_vergi(2.5, 0.5)','3.0']],sources:[pySources.intro]}),
 lesson('py-baslangic','py-sayilar','Sayılar ve bölme işlemleri','/, //, % ve divmod ile tam sayı aritmetiği.',
  '/ her zaman float döndürür, // taban bölmesi yapar, % kalanı verir. divmod(a, b) bölüm ve kalanı birlikte bir demet olarak döndürür. Negatif sayılarla // ve % aşağı yuvarlama kuralına uyar. ** üs alır.\n\nZamanı dakikadan saate çevirmek gibi işlerde // ve % birlikte kullanılır.',
  ['// ve % farkını bil','divmod ile iki sonucu birlikte al'],{
  example:`print(7 / 2)   # 3.5\nprint(7 // 2)  # 3\nprint(7 % 2)   # 1\nprint(divmod(7, 2))`,sig:'def saat_dakika(dakika):',task:'Toplam dakikayı (saat, dakika) demeti olarak döndür. Örneğin 135 → (2, 15).',hints:['divmod(dakika, 60) tam ihtiyacın.','Sonucu doğrudan döndürebilirsin.'],text:'divmod, // ve % işlemini tek çağrıda yapar ve demet döndürür.',sol:`def saat_dakika(dakika):\n    return divmod(dakika, 60)`,cases:[['saat_dakika(135)','(2, 15)'],['saat_dakika(59)','(0, 59)'],['saat_dakika(60)','(1, 0)'],['saat_dakika(0)','(0, 0)']],sources:[pySources.intro,pySources.stdtypes]}),
 lesson('py-baslangic','py-f-string','Stringler ve f-string','Metin içine değer yerleştirmenin modern yolu.',
  'f"..." ile başlayan stringlerde süslü parantez içine ifade yazabilirsin. Python değeri metne çevirip yerleştirir. Biçim belirteci iki nokta üstüste ile gelir: f"{x:.2f}" iki ondalık basamak yazar. Stringler değiştirilemez (immutable); işlemler yeni string üretir.',
  ['f-string yaz','Biçim belirteciyle ondalık sayı yaz'],{
  example:`ad = "Ada"\npuan = 91.456\nprint(f"{ad}: {puan:.1f}")`,sig:'def kart(ad, puan):',task:'“Ada: 90.5” biçiminde döndür: ad, iki nokta, boşluk ve puan (tek ondalık basamak).',hints:['f"{ad}: {puan:.1f}" biçimini dene.','Tek ondalık için .1f kullan.'],text:'f-string ifadeyi yerleştirir, :.1f biçimi ondalığı yuvarlayarak yazar.',sol:`def kart(ad, puan):\n    return f"{ad}: {puan:.1f}"`,cases:[['kart("Ada", 90.5)',"'Ada: 90.5'"],['kart("Can", 72)',"'Can: 72.0'"],['kart("Eda", 88.26)',"'Eda: 88.3'"]],sources:[pySources.io,pySources.string]}),
 lesson('py-baslangic','py-girdi-cikti','input ve print','Standart girdiden oku, çıktıya yaz.',
  'input() bir satır okur ve her zaman str döndürür; sayı gerekiyorsa int() veya float() ile çevir. print, argümanlarını boşlukla ayırarak yazar ve satır sonu ekler; sep ve end ile bunu değiştirebilirsin.\n\nBu derste bir program yazıyorsun: testler programına girdi verir ve ekrana yazdığın çıktıyı karşılaştırır.',
  ['input ile oku','Türü dönüştür','print ile çıktı üret'],{
  mode:'stdout',example:`ad = input()\nprint("Merhaba,", ad)`,task:'İki satır okuyup sayıya çevir (a ve b). Çıktı olarak tek satırda “a + b = toplam” yaz. Örnek: 2 ve 3 → 2 + 3 = 5',starter:`a = int(input())\nb = int(input())\n# Çıktıyı buraya yaz`,hints:['int(input()) iki kez kullanılır.','print(f"{a} + {b} = {a + b}")'],text:'input str verir; int() ile sayıya çevirdikten sonra f-string ile sonucu yazdık.',sol:`a = int(input())\nb = int(input())\nprint(f"{a} + {b} = {a + b}")`,cases:[{stdin:'2\n3\n',expected:'2 + 3 = 5'},{stdin:'10\n-4\n',expected:'10 + -4 = 6'},{stdin:'0\n0\n',expected:'0 + 0 = 0'}],sources:[pySources.io,pySources.functions]}),

 lesson('py-akis','py-if','if, elif ve else','Koşullarla karar ver.',
  'if ifadesi bir koşul doğruysa bloğunu çalıştırır; elif ek koşulları, else ise geri kalan durumu karşılar. Koşullar yukarıdan aşağıya denenir ve ilk doğru olan çalışır, bu yüzden sıra önemlidir. Karşılaştırma işleçleri ==, !=, <, <=, >, >= şeklindedir; zincir de yazabilirsin: 0 <= x <= 100.',
  ['Koşul sırasını doğru kur','Sınır değerlerini düşün'],{
  example:`puan = 72\nif puan >= 85:\n    print("ileri")\nelif puan >= 50:\n    print("orta")\nelse:\n    print("başlangıç")`,sig:'def seviye(puan):',task:'0–49 için “başlangıç”, 50–84 için “orta”, 85–100 için “ileri”; bu aralığın dışında “geçersiz” döndür.',hints:['Önce geçersiz aralığı ele: not 0 <= puan <= 100.','Sonra büyük sınırdan küçüğe doğru elif’leri sırala.'],text:'Geçersiz değerleri başta eleyip kalanı büyükten küçüğe sıralamak koşulları sade tutar.',sol:`def seviye(puan):\n    if not 0 <= puan <= 100:\n        return "geçersiz"\n    if puan >= 85:\n        return "ileri"\n    elif puan >= 50:\n        return "orta"\n    return "başlangıç"`,cases:[['seviye(95)',"'ileri'"],['seviye(70)',"'orta'"],['seviye(49)',"'başlangıç'"],['seviye(-1)',"'geçersiz'"],['seviye(101)',"'geçersiz'"],['seviye(85)',"'ileri'"]],sources:[pySources.control]}),
 lesson('py-akis','py-for','for döngüsü','Bir diziliminin elemanlarını sırayla işle.',
  'for döngüsü bir yinelenebilir (liste, string, range gibi) nesnenin elemanlarını sırayla dolaşır. Toplam gibi bir sonuç biriktirmek için döngüden önce bir değişken başlatılır ve her turda güncellenir. range(n) 0’dan n-1’e kadar sayılar üretir; range(1, n+1) 1’den n’e kadardır.',
  ['range kullan','Döngüde toplam biriktir'],{
  example:`toplam = 0\nfor n in range(1, 4):\n    toplam += n\nprint(toplam)  # 6`,sig:'def toplam_1den(n):',task:'1’den n’e kadar (n dahil) tüm sayıların toplamını döndür. n 0 ise 0.',hints:['toplam = 0 ile başla.','range(1, n + 1) kullan.'],text:'Toplamı döngüden önce sıfırla, her turda ekle. range’in üst sınırı dahil değildir.',sol:`def toplam_1den(n):\n    toplam = 0\n    for sayi in range(1, n + 1):\n        toplam += sayi\n    return toplam`,cases:[['toplam_1den(4)','10'],['toplam_1den(1)','1'],['toplam_1den(0)','0'],['toplam_1den(100)','5050']],sources:[pySources.control]}),
 lesson('py-akis','py-while','while döngüsü','Koşul sağlanana kadar tekrar et.',
  'while koşul doğru olduğu sürece bloğu tekrarlar. Koşulu değiştiren bir ifade yoksa sonsuz döngü olur. break döngüyü hemen bitirir, continue sonraki tura geçer. Tur sayısı belli değilse while, belliyse for tercih edilir.',
  ['while ile sayaç kur','Sonsuz döngüden kaçın'],{
  example:`n = 3\nwhile n > 0:\n    print(n)\n    n -= 1`,sig:'def basamak_sayisi(n):',task:'Negatif olmayan n’nin kaç basamaklı olduğunu while ile hesapla (0 tek basamaktır). n 10’a bölünerek küçülür.',hints:['n 0 ise 1 döndür.','Her turda n //= 10 yap ve sayacı artır.'],text:'Tam sayı bölmesiyle her turda son basamağı atıp sayaç artırıyoruz.',sol:`def basamak_sayisi(n):\n    if n == 0:\n        return 1\n    sayac = 0\n    while n > 0:\n        n //= 10\n        sayac += 1\n    return sayac`,cases:[['basamak_sayisi(0)','1'],['basamak_sayisi(7)','1'],['basamak_sayisi(1234)','4'],['basamak_sayisi(1000000)','7']],sources:[pySources.control]}),
 lesson('py-akis','py-enumerate','range, enumerate ve zip','İndeks ve eşleştirme gerektiğinde doğru aracı seç.',
  'Dizilimin elemanıyla birlikte sırasını gerekiyorsa enumerate kullan; range(len(x)) yazmaktan daha okunaklıdır. zip iki diziyi eleman eleman eşleştirir ve kısa olan bitince durur. İkisi de tembel (lazy) nesne döndürür; liste olarak görmek için list() ile sar.',
  ['enumerate ile indeks al','zip ile iki listeyi birleştir'],{
  example:`for i, ad in enumerate(["a", "b"], start=1):\n    print(i, ad)`,sig:'def numarala(liste):',task:'Her eleman için “1:elma” biçiminde (1’den başlayan sıra, iki nokta, eleman) bir string içeren liste döndür.',hints:['enumerate(liste, start=1) kullan.','Her turda f"{i}:{x}" ekle.'],text:'enumerate sıra ve elemanı birlikte verir; start=1 sırayı 1’den başlatır.',sol:`def numarala(liste):\n    sonuc = []\n    for i, x in enumerate(liste, start=1):\n        sonuc.append(f"{i}:{x}")\n    return sonuc`,cases:[['numarala(["elma", "armut"])',"['1:elma', '2:armut']"],['numarala([])','[]'],['numarala(["x"])',"['1:x']"]],sources:[pySources.control,pySources.functions]}),
 lesson('py-akis','py-mantik','Mantıksal işleçler','and, or, not ve bileşik koşullar.',
  'and ikisi de doğruysa, or en az biri doğruysa doğrudur; not tersine çevirir. Değerlendirme kısa devre yapar: sonuç belli olunca sağ taraf hiç çalışmaz. Karmaşık koşulları parantezle ve anlamlı bir fonksiyon içinde kur.\n\nÖrnek: bir yıl 4’e bölünür ve 100’e bölünmez, ya da 400’e bölünürse artık yıldır.',
  ['and/or/not birleştir','Kısa devreyi tanı'],{
  example:`yil = 2024\nprint(yil % 4 == 0 and yil % 100 != 0)`,sig:'def artik_yil(yil):',task:'Verilen yılın artık yıl olup olmadığını True/False döndür.',hints:['(yil % 4 == 0 and yil % 100 != 0) or yil % 400 == 0','Sonucu doğrudan döndürmek için if gerekmez.'],text:'Koşul ifadesi zaten bool üretir; doğrudan döndürmek en temiz yoldur.',sol:`def artik_yil(yil):\n    return (yil % 4 == 0 and yil % 100 != 0) or yil % 400 == 0`,cases:[['artik_yil(2024)','True'],['artik_yil(1900)','False'],['artik_yil(2000)','True'],['artik_yil(2023)','False']],sources:[pySources.control,pySources.stdtypes]}),

 lesson('py-veri','py-liste','Listeler','Değiştirilebilir sıralı koleksiyonlar.',
  'Liste köşeli parantezle yazılır, değiştirilebilir ve farklı türleri tutabilir. append sona ekler, pop sondan veya indeksten çıkarır, sort yerinde sıralar; sorted ise yeni liste döndürür. Listeyi başka bir değişkene atamak kopya oluşturmaz, aynı listeye ikinci bir ad verir; kopya için liste.copy() veya dilimleme kullan.',
  ['Listeye ekle ve çıkar','sorted ile yeni liste üret'],{
  example:`sayilar = [3, 1, 2]\nsayilar.append(0)\nprint(sorted(sayilar))`,sig:'def tekrarsiz_sirali(liste):',task:'Listedeki tekrarları kaldırıp küçükten büyüğe sıralı yeni bir liste döndür. Girdiyi değiştirme.',hints:['set tekrarları eler.','sorted(set(liste)) yeterli.'],text:'set tekrarı eler, sorted ise yeni sıralı liste döndürür; girdi listesi değişmez.',sol:`def tekrarsiz_sirali(liste):\n    return sorted(set(liste))`,cases:[['tekrarsiz_sirali([3, 1, 3, 2, 1])','[1, 2, 3]'],['tekrarsiz_sirali([])','[]'],['tekrarsiz_sirali([5, 5, 5])','[5]']],sources:[pySources.data]}),
 lesson('py-veri','py-liste-anlama','Liste kapsamaları','Döngüyü tek ifadede yaz.',
  'Liste kapsaması [ifade for x in dizi if koşul] biçimindedir. Hem dönüştürür hem süzer. Basit dönüşümler için for + append kalıbından daha kısa ve okunaklıdır; ancak iç içe geçmiş karmaşık koşullar için normal döngüyü tercih et.',
  ['Kapsamayla dönüştür','if ile süz'],{
  example:`print([n * n for n in range(5)])\nprint([n for n in range(10) if n % 2 == 0])`,sig:'def cift_kareler(n):',task:'1’den n’e kadar (n dahil) çift sayıların karelerinden oluşan listeyi döndür.',hints:['range(1, n + 1) ile başla.','if x % 2 == 0 koşulunu ekle.'],text:'Kapsama aynı anda süzme ve dönüştürme yapar.',sol:`def cift_kareler(n):\n    return [x * x for x in range(1, n + 1) if x % 2 == 0]`,cases:[['cift_kareler(6)','[4, 16, 36]'],['cift_kareler(1)','[]'],['cift_kareler(0)','[]'],['cift_kareler(4)','[4, 16]']],sources:[pySources.data]}),
 lesson('py-veri','py-sozluk','Sözlükler','Anahtar–değer eşlemeleri.',
  'Sözlük (dict) anahtarları değerlere bağlar. d[k] anahtar yoksa KeyError verir; d.get(k, varsayilan) ise güvenlidir. Sayaç tutarken d[k] = d.get(k, 0) + 1 kalıbı çok kullanılır. items() anahtar–değer çiftlerini döndürür. Python 3.7’den beri sözlükler ekleme sırasını korur.',
  ['get ile güvenli oku','Sözlükle sayaç tut'],{
  example:`sayac = {}\nfor h in "aab":\n    sayac[h] = sayac.get(h, 0) + 1\nprint(sayac)`,sig:'def kelime_say(metin):',task:'Metindeki kelimeleri (boşluğa göre ayır, küçük harfe çevir) sayan bir sözlük döndür.',hints:['metin.lower().split() kelimeleri verir.','sayac[k] = sayac.get(k, 0) + 1'],text:'split boşluklara göre ayırır; get varsayılan 0 ile sayacı güvenle artırır.',sol:`def kelime_say(metin):\n    sayac = {}\n    for kelime in metin.lower().split():\n        sayac[kelime] = sayac.get(kelime, 0) + 1\n    return sayac`,cases:[['kelime_say("a b a")',"{'a': 2, 'b': 1}"],['kelime_say("")','{}'],['kelime_say("Go go GO")',"{'go': 3}"]],sources:[pySources.data,pySources.stdtypes]}),
 lesson('py-veri','py-demet-kume','Demetler ve kümeler','Değişmez demetler, tekrarsız kümeler.',
  'Demet (tuple) değiştirilemez sıralı bir koleksiyondur; birden fazla değer döndürmek ve sözlük anahtarı olmak için uygundur. Küme (set) tekrarsız ve sırasızdır; üyelik testi hızlıdır ve birleşim (|), kesişim (&), fark (-) işlemleri vardır. Boş küme set() ile yazılır; {} boş sözlüktür.',
  ['Demet aç (unpack)','Kümelerle kesişim bul'],{
  example:`a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a & b, a | b)`,sig:'def ortak_sayisi(a, b):',task:'İki listede ortak bulunan farklı eleman sayısını döndür.',hints:['set(a) & set(b) kesişimdir.','len ile say.'],text:'Kümeler tekrarı eler; kesişimin uzunluğu ortak farklı eleman sayısıdır.',sol:`def ortak_sayisi(a, b):\n    return len(set(a) & set(b))`,cases:[['ortak_sayisi([1, 2, 2, 3], [2, 3, 3, 4])','2'],['ortak_sayisi([], [1])','0'],['ortak_sayisi([1, 1], [1])','1']],sources:[pySources.data,pySources.stdtypes]}),
 lesson('py-veri','py-dilimleme','Dilimleme','[baş:son:adım] ile parça al.',
  'Dilimleme liste, string ve demetlerde çalışır: x[baş:son] baş dahil, son hariçtir. Negatif indeksler sondan sayar; x[-1] son elemandır. x[::-1] diziyi ters çevirir. Dilimleme yeni bir nesne üretir, orijinali değiştirmez.',
  ['Baş, son, adım kullan','Negatif indeks kullan'],{
  example:`s = "python"\nprint(s[:2], s[-2:], s[::-1])`,sig:'def uc_sonra_ters(liste):',task:'Listenin ilk üç elemanını alıp ters sırada yeni bir liste olarak döndür. Eleman sayısı üçten azsa mevcut olanları ters çevir.',hints:['liste[:3] ilk üçü verir.','Sonra [::-1] ile ters çevir.'],text:'Dilim sınırı aşarsa hata vermez, mevcut olanı alır.',sol:`def uc_sonra_ters(liste):\n    return liste[:3][::-1]`,cases:[['uc_sonra_ters([1, 2, 3, 4, 5])','[3, 2, 1]'],['uc_sonra_ters([1, 2])','[2, 1]'],['uc_sonra_ters([])','[]']],sources:[pySources.intro,pySources.stdtypes]}),

 lesson('py-fonksiyon','py-parametreler','Parametreler ve varsayılan değerler','Konumsal, isimli ve varsayılan parametreler.',
  'Parametrelere varsayılan değer verilebilir: def f(x, y=10). Çağrıda isimle de verebilirsin: f(1, y=5). Varsayılan değerler fonksiyon tanımlanırken bir kez hesaplanır; bu yüzden liste veya sözlük gibi değiştirilebilir nesneleri varsayılan yapma, None kullanıp gövdede oluştur.',
  ['Varsayılan değer kullan','İsimli argüman ver'],{
  example:`def selam(ad, hitap="Sayın"):\n    return f"{hitap} {ad}"\n\nprint(selam("Ada"), selam("Can", hitap="Bay"))`,sig:'def indirimli(fiyat, oran=10):',task:'fiyata yüzde oran indirim uygula ve sonucu döndür. Varsayılan oran 10’dur.',hints:['fiyat * (100 - oran) / 100','oran=10 imzada hazır.'],text:'Varsayılan parametre, argüman verilmezse devreye girer.',sol:`def indirimli(fiyat, oran=10):\n    return fiyat * (100 - oran) / 100`,cases:[['indirimli(200)','180.0'],['indirimli(200, 50)','100.0'],['indirimli(80, oran=25)','60.0'],['indirimli(0)','0.0']],sources:[pySources.control]}),
 lesson('py-fonksiyon','py-args-kwargs','*args ve **kwargs','Değişken sayıda argüman al.',
  '*args fazladan konumsal argümanları bir demete, **kwargs fazladan isimli argümanları bir sözlüğe toplar. Bir listeyi argümanlara açmak için çağrıda *liste, sözlüğü açmak için **sozluk yaz. Genel amaçlı sarmalayıcı fonksiyonlarda yaygındır.',
  ['*args ile topla','**kwargs ile oku'],{
  example:`def f(*a, **k):\n    return a, k\n\nprint(f(1, 2, x=3))`,sig:'def topla(*sayilar):',task:'Verilen tüm sayıların toplamını döndür; hiç sayı verilmezse 0.',hints:['sayilar bir demettir.','sum(sayilar) kullanabilirsin.'],text:'*sayilar tüm konumsal argümanları bir demette toplar; sum onu toplar.',sol:`def topla(*sayilar):\n    return sum(sayilar)`,cases:[['topla(1, 2, 3)','6'],['topla()','0'],['topla(5)','5'],['topla(*[1, 2, 3, 4])','10']],sources:[pySources.control]}),
 lesson('py-fonksiyon','py-kapsam','Kapsam ve kapanışlar','İç fonksiyonlar dış değişkeni nasıl hatırlar.',
  'Bir değişken atandığı fonksiyonun yerel kapsamındadır. İç içe fonksiyon dış fonksiyonun değişkenini okuyabilir; değiştirmek istiyorsan nonlocal bildirmelisin. Dış fonksiyon bittikten sonra bile iç fonksiyonun hatırladığı değişkenlere kapanış (closure) denir. Global değişkenleri değiştirmekten kaçın.',
  ['nonlocal kullan','Sayaç üreten fonksiyon yaz'],{
  example:`def uret():\n    n = 0\n    def artir():\n        nonlocal n\n        n += 1\n        return n\n    return artir`,sig:'def sayac_uret():',task:'Her çağrıldığında 1 artarak 1, 2, 3… döndüren bir fonksiyon (kapanış) döndür. Her sayac_uret çağrısı kendi sayacını başlatsın.',hints:['İç fonksiyon tanımla ve onu döndür.','Sayacı değiştirmek için nonlocal gerekir.'],text:'Dış fonksiyonun yerel değişkeni iç fonksiyonda yaşamaya devam eder; nonlocal onu güncellememizi sağlar.',sol:`def sayac_uret():\n    sayi = 0\n    def artir():\n        nonlocal sayi\n        sayi += 1\n        return sayi\n    return artir`,cases:[['(lambda s: (s(), s(), s()))(sayac_uret())','(1, 2, 3)'],['(lambda a, b: (a(), a(), b()))(sayac_uret(), sayac_uret())','(1, 2, 1)']],sources:[pySources.control]}),
 lesson('py-fonksiyon','py-lambda-siralama','lambda ve sıralama anahtarı','sorted ve key ile özel sıralama.',
  'lambda küçük, adsız tek ifadelik fonksiyonlardır. En sık sıralama anahtarı olarak görürsün: sorted(liste, key=lambda x: ...). Aynı anahtara sahip elemanların göreli sırası korunur (kararlı sıralama). reverse=True ters sıralar. Karmaşıklaşırsa lambda yerine adlandırılmış fonksiyon yaz.',
  ['key ile sırala','Kararlı sıralamayı kullan'],{
  example:`print(sorted(["kedi", "at", "aslan"], key=len))`,sig:'def uzundan_kisaya(kelimeler):',task:'Kelimeleri uzunluğa göre uzundan kısaya sırala. Aynı uzunluktakilerin göreli sırası korunsun.',hints:['sorted(..., key=len, reverse=True)','reverse=True kararlılığı korur: eşit olanların sırası bozulmaz.'],text:'key=len uzunluğa göre sıralar; reverse=True tersine çevirirken eşit elemanların sırasını korur.',sol:`def uzundan_kisaya(kelimeler):\n    return sorted(kelimeler, key=len, reverse=True)`,cases:[['uzundan_kisaya(["at", "aslan", "kedi", "fil"])',"['aslan', 'kedi', 'fil', 'at']"],['uzundan_kisaya([])','[]']],sources:[pySources.control,pySources.functions]}),
 lesson('py-fonksiyon','py-moduller','Modüller ve import','Standart kütüphaneden hazır araçlar kullan.',
  'import bir modülü yükler; from modul import ad ise yalnızca belirli adı getirir. Standart kütüphane pil dahil gelir: math, json, random, datetime gibi. Modül adı, kendi dosyalarınla çakışmasın diye kendi dosyana math.py gibi adlar verme.\n\nmath.pi ve math.sqrt gibi sabit ve fonksiyonlar bilimsel hesaplarda işe yarar.',
  ['import kullan','math modülünden yararlan'],{
  example:`import math\nprint(math.sqrt(16), math.pi)`,sig:'def daire_alani(r):',task:'Yarıçapı r olan dairenin alanını π·r² ile hesapla ve 2 ondalığa yuvarlayarak döndür.',hints:['import math dosyanın başında olmalı.','round(değer, 2) kullan.'],text:'math.pi sabiti ile alan hesaplanır; round sonucu iki basamağa yuvarlar.',sol:`import math\n\n\ndef daire_alani(r):\n    return round(math.pi * r ** 2, 2)`,cases:[['daire_alani(1)','3.14'],['daire_alani(2)','12.57'],['daire_alani(0)','0.0']],sources:[pySources.modules,pySources.math]}),

 lesson('py-metin','py-string-metodlari','String metodları','strip, lower, replace ve startswith.',
  'Stringlerin yerleşik metodları yeni string döndürür; orijinal değişmez. strip baştaki/sondaki boşlukları kırpar, lower/upper harf boyutunu değiştirir, replace parça değiştirir, startswith/endswith kontrol eder, find konum verir. Kullanıcı girdisini işlemeden önce çoğu zaman strip ve lower ile normalize edersin.',
  ['Girdiyi normalize et','Metodları zincirle'],{
  example:`print("  Merhaba ".strip().lower())`,sig:'def temizle(metin):',task:'Metnin başındaki/sonundaki boşlukları kırp, küçük harfe çevir ve ardışık boşlukları tek boşluğa indir.',hints:['split() hiç argüman verilmeden tüm boşluk topluluklarına göre ayırır.','" ".join(...) ile birleştir.'],text:'split() fazla boşlukları atar; join onları tek boşlukla yeniden birleştirir.',sol:`def temizle(metin):\n    return " ".join(metin.lower().split())`,cases:[['temizle("  Merhaba   DÜNYA ")',"'merhaba dünya'"],['temizle("")',"''"],['temizle("A  b")',"'a b'"]],sources:[pySources.stdtypes]}),
 lesson('py-metin','py-split-join','split ve join','Metni parçala, parçaları birleştir.',
  'split(ayraç) metni listeye, ayraç.join(liste) listeyi metne çevirir. Bu ikilisi veri temizlemenin temel taşıdır. join yalnızca string elemanlarla çalışır; sayıları önce str ile çevir. title() her kelimenin ilk harfini büyütür.',
  ['Virgülle ayrılmış veriyi ayrıştır','Listeyi tek stringe birleştir'],{
  example:`print("a,b,c".split(","))\nprint("-".join(["x", "y"]))`,sig:'def baslik_yap(metin):',task:'“python ile veri” gibi boşluklarla ayrılmış metni her kelimenin ilk harfi büyük olacak biçimde döndür: “Python Ile Veri”.',hints:['split() ile kelimelere ayır.','Her kelimeyi capitalize et ve join ile birleştir.'],text:'Kelimeleri ayırıp her birini capitalize edip yeniden birleştiriyoruz.',sol:`def baslik_yap(metin):\n    return " ".join(k.capitalize() for k in metin.split())`,cases:[['baslik_yap("python ile veri")',"'Python Ile Veri'"],['baslik_yap("")',"''"],['baslik_yap("a")',"'A'"]],sources:[pySources.stdtypes]}),
 lesson('py-metin','py-bicimlendirme','Sayı biçimlendirme','Binlik ayraç, dolgu ve hizalama.',
  'Biçim belirteci iki nokta üstüste sonrasında gelir: ,  binlik ayraç ekler, .2f iki ondalık yazar, >8 sağa hizalar, 05 sıfırla doldurur. Sonuç her zaman stringtir. Para gibi değerlerde gösterim ile hesaplamayı ayır: önce hesapla, en son biçimlendir.',
  ['Binlik ayraç kullan','Sıfır dolgusu ekle'],{
  example:`print(f"{1234.5:,.2f}")\nprint(f"{7:03d}")`,sig:'def para(tutar):',task:'tutarı binlik ayraçlı ve iki ondalıklı döndür, sonuna “ TL” ekle. Örnek: 1234.5 → “1,234.50 TL”.',hints:['f"{tutar:,.2f}" biçimini kullan.','Sonuna " TL" ekle.'],text:'`,` binlik ayraç, `.2f` iki ondalık demektir.',sol:`def para(tutar):\n    return f"{tutar:,.2f} TL"`,cases:[['para(1234.5)',"'1,234.50 TL'"],['para(0)',"'0.00 TL'"],['para(1000000)',"'1,000,000.00 TL'"]],sources:[pySources.string,pySources.io]}),
 lesson('py-metin','py-dosya-mantigi','Dosya mantığı: satırları işle','Dosya benzeri nesnelerle satır satır oku.',
  'Gerçek dosya açarken with open(yol) as f yazarsın; blok bitince dosya otomatik kapanır. Dosya nesnesi satırları tek tek verir. Aynı mantık bellekteki io.StringIO için de geçerlidir; bu yüzden fonksiyonlarını dosyadan bağımsız, “satır veren bir nesne” alacak şekilde yazarsan test etmek kolay olur.',
  ['with bloğunu tanı','Boş satırları atla'],{
  example:`import io\nf = io.StringIO("a\\nb\\n")\nfor satir in f:\n    print(satir.strip())`,sig:'def dolu_satir_sayisi(metin):',task:'Metni satırlarına ayır ve boş (veya yalnız boşluk içeren) olmayan satırları say.',hints:['metin.splitlines() satırları verir.','satir.strip() boş mu diye bakabilirsin.'],text:'splitlines satırları ayırır; strip ile boş olmayanları sayıyoruz.',sol:`def dolu_satir_sayisi(metin):\n    return sum(1 for s in metin.splitlines() if s.strip())`,cases:[['dolu_satir_sayisi("a\\n\\nb\\n  \\nc")','3'],['dolu_satir_sayisi("")','0'],['dolu_satir_sayisi("x")','1']],sources:[pySources.io,pySources.stringio]}),
 lesson('py-metin','py-json','JSON ile çalışmak','json.loads ve json.dumps.',
  'json modülü Python verisini JSON metnine ve geri çevirir. json.loads metinden Python nesnesi (dict, list…) üretir, json.dumps ise tersini yapar. JSON’daki null Python’da None, true/false ise True/False olur. Hatalı JSON json.JSONDecodeError (ValueError alt sınıfı) fırlatır.',
  ['JSON metni ayrıştır','Alan toplamı hesapla'],{
  example:`import json\nveri = json.loads('{"a": 1, "b": [2, 3]}')\nprint(veri["b"])`,sig:'def toplam_fiyat(metin):',task:'metin, [{"ad": ..., "fiyat": ...}, ...] biçiminde bir JSON listesidir. Tüm fiyatların toplamını döndür.',hints:['json.loads ile listeyi aç.','sum(urun["fiyat"] for urun in ...)'],text:'loads listeyi Python nesnesine çevirir, sonra fiyatları topluyoruz.',sol:`import json\n\n\ndef toplam_fiyat(metin):\n    urunler = json.loads(metin)\n    return sum(u["fiyat"] for u in urunler)`,cases:[['toplam_fiyat(\'[{"ad": "a", "fiyat": 10}, {"ad": "b", "fiyat": 5.5}]\')','15.5'],['toplam_fiyat("[]")','0']],sources:[pySources.json]}),

 lesson('py-hata-proje','py-try-except','try ve except','Hataları yakala, program çökmesin.',
  'try bloğunda bir hata oluşursa Python ilgili except bloğuna atlar. Yalnızca beklediğin hata türünü yakala (ValueError gibi); çıplak except her şeyi yutar ve hata ayıklamayı zorlaştırır. else hata olmayınca, finally her durumda çalışır.',
  ['Belirli hatayı yakala','Varsayılan değerle devam et'],{
  example:`try:\n    int("abc")\nexcept ValueError:\n    print("sayı değil")`,sig:'def guvenli_int(metin, varsayilan=0):',task:'metni int’e çevirmeyi dene; ValueError olursa varsayilan değerini döndür.',hints:['try içinde int(metin) döndür.','except ValueError ile varsayilan döndür.'],text:'Sadece ValueError yakalanır; başka hatalar saklanmaz.',sol:`def guvenli_int(metin, varsayilan=0):\n    try:\n        return int(metin)\n    except ValueError:\n        return varsayilan`,cases:[['guvenli_int("42")','42'],['guvenli_int("abc")','0'],['guvenli_int("x", -1)','-1'],['guvenli_int(" 7 ")','7']],sources:[pySources.errors]}),
 lesson('py-hata-proje','py-raise','raise ile hata fırlatma','Geçersiz girdiyi erken reddet.',
  'Fonksiyon geçersiz girdi aldığında sessizce yanlış sonuç vermek yerine anlamlı bir hata fırlatmalıdır: raise ValueError("açıklama"). Hata türü sorunu anlatmalı: yanlış değer için ValueError, yanlış tür için TypeError. Çağıran taraf isterse try/except ile ele alır.',
  ['raise kullan','Doğru hata türünü seç'],{
  example:`def yas(n):\n    if n < 0:\n        raise ValueError("yaş negatif olamaz")\n    return n`,sig:'def yas_kontrol(yas):',task:'yas 0–150 arasındaysa yas’ı döndür; aksi halde ValueError fırlat.',hints:['if not 0 <= yas <= 150: raise ValueError(...)','Geçerliyse yas’ı döndür.'],text:'Geçersiz değerde ValueError fırlatmak çağıranın hatayı görmesini sağlar.',sol:`def yas_kontrol(yas):\n    if not 0 <= yas <= 150:\n        raise ValueError("geçersiz yaş")\n    return yas`,cases:[['yas_kontrol(30)','30'],['yas_kontrol(0)','0'],['yas_kontrol(-1)',null,'ValueError'],['yas_kontrol(200)',null,'ValueError']],sources:[pySources.errors]}),
 lesson('py-hata-proje','py-siniflar','Sınıflar ve nesneler','Veriyi ve davranışı birlikte tut.',
  'class yeni bir tür tanımlar. __init__ nesne oluşturulurken çalışır; self nesnenin kendisidir ve metodların ilk parametresidir. Veriyi nesne özniteliklerinde tutup metodlarla değiştirirsin. Küçük programlarda sınıfa her zaman gerek yoktur; ortak durum ve davranış birlikteyse işe yarar.',
  ['__init__ yaz','Metodlarla durumu değiştir'],{
  example:`class Kutu:\n    def __init__(self):\n        self.icerik = []\n    def ekle(self, x):\n        self.icerik.append(x)`,sig:'class Sayac:',task:'Sayac sınıfı: başlangıç değeri 0, artir() değeri 1 artırır ve yeni değeri döndürür, deger özniteliği güncel değeri tutar.',starter:`class Sayac:\n    # __init__ ve artir metodlarını yaz\n    pass`,hints:['__init__(self) içinde self.deger = 0 yap.','artir içinde self.deger += 1 ve return self.deger.'],text:'Durum self.deger üzerinde tutulur; metodlar onu değiştirir.',sol:`class Sayac:\n    def __init__(self):\n        self.deger = 0\n\n    def artir(self):\n        self.deger += 1\n        return self.deger`,cases:[['(lambda s: (s.artir(), s.artir(), s.deger))(Sayac())','(1, 2, 2)'],['Sayac().deger','0']],sources:[pySources.classes]}),
 lesson('py-hata-proje','py-assert-test','assert ve test düşüncesi','Beklentini koda dök.',
  'assert koşul, mesaj: koşul yanlışsa AssertionError fırlatır. pytest gibi araçlar test fonksiyonlarındaki assert’leri toplar. İyi test küçüktür, tek davranışı kontrol eder ve sınır değerleri içerir. Bu platformdaki alıştırmalar da aynı fikirle çalışır: çağrı yapılır, sonuç beklenenle karşılaştırılır.',
  ['assert yaz','Sınır değerlerini düşün'],{
  example:`def topla(a, b):\n    return a + b\n\nassert topla(2, 3) == 5`,sig:'def ortalama(sayilar):',task:'Sayıların ortalamasını döndür. Liste boşsa ValueError fırlat.',hints:['Boş listeyi başta kontrol et.','sum(sayilar) / len(sayilar)'],text:'Sınır durumu (boş liste) için bilinçli hata, belirsiz ZeroDivisionError’dan daha açıklayıcıdır.',sol:`def ortalama(sayilar):\n    if not sayilar:\n        raise ValueError("liste boş")\n    return sum(sayilar) / len(sayilar)`,cases:[['ortalama([1, 2, 3])','2.0'],['ortalama([5])','5.0'],['ortalama([])',null,'ValueError']],sources:[pySources.errors,pySources.functions]}),
 lesson('py-hata-proje','py-mini-proje','Mini proje: görev listesi','Öğrendiklerini birleştir: veri, fonksiyon ve hata yönetimi.',
  'Bir görev listesi uygulaması, kursun temel parçalarını birleştirir: sözlüklerle veri modeli, fonksiyonlarla işlemler, doğrulama ve çıktı biçimlendirme. Burada bir görev listesinden özet raporu üretiyorsun. Projeler sayfasındaki “Görev listesi CLI’si” bu mantığı adım adım genişletir.',
  ['Veri modelini sözlüklerle kur','Özet raporu üret'],{
  example:`gorevler = [{"ad": "ders", "bitti": True}]\nprint(len(gorevler))`,sig:'def ozet(gorevler):',task:'Her görev {"ad": str, "bitti": bool} sözlüğüdür. “2/3 tamamlandı: %67” biçiminde (bitmiş/toplam tamamlandı: yüzde, tam sayıya yuvarlanmış) döndür. Liste boşsa “görev yok” döndür.',hints:['bitmis = sum(1 for g in gorevler if g["bitti"])','Yüzde için round(100 * bitmis / toplam).'],text:'Boş liste özel durumdur; sonra sayım ve yüzde hesabı yapılır.',sol:`def ozet(gorevler):\n    if not gorevler:\n        return "görev yok"\n    bitmis = sum(1 for g in gorevler if g["bitti"])\n    yuzde = round(100 * bitmis / len(gorevler))\n    return f"{bitmis}/{len(gorevler)} tamamlandı: %{yuzde}"`,cases:[['ozet([{"ad": "a", "bitti": True}, {"ad": "b", "bitti": True}, {"ad": "c", "bitti": False}])',"'2/3 tamamlandı: %67'"],['ozet([])',"'görev yok'"],['ozet([{"ad": "a", "bitti": False}])',"'0/1 tamamlandı: %0'"]],minutes:30,xp:80,sources:[pySources.data,pySources.errors]}),

 // ---- Proje 1: Görev listesi CLI'si ----
 lesson('py-projeler','py-gorev-komut',"Görev CLI 1/3 · Komut ayrıştırma",'Kullanıcının yazdığı satırı komut ve argümana ayır.',
  'Komut satırı araçları önce girdiyi anlar. Satırı boşluklardan temizle, ilk kelimeyi komut (küçük harf), kalanını argüman say.',
  ['strip, lower ve split(maxsplit) kullanmak','Tuple döndürmek'],{
  example:`satir = "ekle süt al"\ngörev = satir.split(maxsplit=1)\nprint(görev)`,sig:'def komut_ayristir(satir):',
  task:'Satırı (komut, argüman) demetine ayır. Komut küçük harfe çevrilsin, baştaki/sondaki boşluklar atılsın. Argüman yoksa boş metin olsun.',
  hints:['satir.strip().split(maxsplit=1)','Parça sayısı 1 ise argüman boş metindir.'],
  text:'Önce strip, sonra split(maxsplit=1): ilk kelime komut, kalan metin argümandır.',
  sol:`def komut_ayristir(satir):\n    parcalar = satir.strip().split(maxsplit=1)\n    komut = parcalar[0].lower() if parcalar else ""\n    arguman = parcalar[1] if len(parcalar) > 1 else ""\n    return komut, arguman`,
  cases:[['komut_ayristir("ekle süt al")',"('ekle', 'süt al')"],['komut_ayristir("  SIL 2 ")',"('sil', '2')"],['komut_ayristir("listele")',"('listele', '')"],['komut_ayristir("")',"('', '')"]],
  sources:[pySources.stdtypes,pySources.string],xp:60,minutes:20}),
 lesson('py-projeler','py-gorev-islem',"Görev CLI 2/3 · Komutları uygulama",'Ekle, tamamla ve sil komutlarını görev listesine uygula.',
  'Görevler {"ad": str, "bitti": bool} sözlükleridir. Komutlar listeyi değiştirmek yerine yeni liste döndürsün; bilinmeyen komut veya geçersiz numara ValueError olsun.',
  ['Sözlük listesiyle çalışmak','Geçersiz girdide ValueError fırlatmak'],{
  example:`gorevler = []\ngorevler.append({"ad": "süt al", "bitti": False})\nprint(gorevler)`,sig:'def uygula(gorevler, komut, arguman):',
  task:'"ekle": arguman adıyla yeni görev ekle. "tamamla": arguman numaralı (1\'den başlar) görevi bitmiş yap. "sil": o görevi çıkar. Yeni liste döndür; diğer komutlarda ve geçersiz numarada ValueError fırlat.',
  hints:['Listeyi kopyala: yeni = [dict(g) for g in gorevler]','Numara: int(arguman) - 1; aralık dışıysa ValueError fırlat.'],
  text:'Önce kopya al, sonra komuta göre değiştir. Numarayı int()’e çevirirken ve aralık denetlerken ValueError üret.',
  sol:`def uygula(gorevler, komut, arguman):\n    yeni = [dict(g) for g in gorevler]\n    if komut == "ekle":\n        yeni.append({"ad": arguman, "bitti": False})\n        return yeni\n    if komut in ("tamamla", "sil"):\n        sira = int(arguman) - 1\n        if not 0 <= sira < len(yeni):\n            raise ValueError("geçersiz numara")\n        if komut == "tamamla":\n            yeni[sira]["bitti"] = True\n        else:\n            del yeni[sira]\n        return yeni\n    raise ValueError("bilinmeyen komut")`,
  cases:[['uygula([], "ekle", "süt al")',"[{'ad': 'süt al', 'bitti': False}]"],['uygula([{"ad": "a", "bitti": False}], "tamamla", "1")',"[{'ad': 'a', 'bitti': True}]"],['uygula([{"ad": "a", "bitti": False}, {"ad": "b", "bitti": False}], "sil", "1")',"[{'ad': 'b', 'bitti': False}]"],['uygula([], "sil", "3")','', 'ValueError'],['uygula([], "uc", "")','', 'ValueError']],
  sources:[pySources.data,pySources.errors],xp:70,minutes:25}),
 lesson('py-projeler','py-gorev-json',"Görev CLI 3/3 · JSON ile kaydetme",'Görev listesini JSON metnine çevir ve geri yükle.',
  'Kalıcılık için liste JSON metnine çevrilir. Türkçe karakterler bozulmasın diye ensure_ascii=False kullan.',
  ['json.dumps ve json.loads','ensure_ascii=False'],{
  example:`import json\nprint(json.dumps({"ad": "çay"}, ensure_ascii=False))`,sig:'def kaydet(gorevler):',
  task:'Görev listesini ensure_ascii=False ile JSON metnine çevirip döndür. (Geri yükleme json.loads ile yapılır.)',
  hints:['import json','json.dumps(gorevler, ensure_ascii=False)'],
  text:'json.dumps metin üretir; ensure_ascii=False Türkçe harfleri olduğu gibi korur.',
  sol:`import json\n\n\ndef kaydet(gorevler):\n    return json.dumps(gorevler, ensure_ascii=False)`,
  cases:[['kaydet([{"ad": "çay", "bitti": False}])',`'[{"ad": "çay", "bitti": false}]'`],['kaydet([])',"'[]'"],['__import__("json").loads(kaydet([{"ad": "ö", "bitti": True}]))',"[{'ad': 'ö', 'bitti': True}]"]],
  sources:[pySources.json],xp:60,minutes:20}),
 // ---- Proje 2: Log dosyası analizcisi ----
 lesson('py-projeler','py-log-satir',"Log analizcisi 1/3 · Satır ayrıştırma",'Bir log satırından seviye ve mesajı çıkar.',
  'Satır biçimi: "TARİH SAAT SEVİYE mesaj…". İlk iki parça zaman damgasıdır; üçüncüsü seviye, kalanı mesajdır.',
  ['split ile parçalamak','Demet açma'],{
  example:`satir = "2026-12-16 10:00:01 ERROR db koptu"\nprint(satir.split(maxsplit=3))`,sig:'def satir_ayristir(satir):',
  task:'"TARİH SAAT SEVİYE mesaj" satırından (seviye, mesaj) demetini döndür.',
  hints:['satir.split(maxsplit=3) dört parça verir.','Son parça mesajdır.'],
  text:'split(maxsplit=3) ile dört parça alınır: tarih, saat, seviye, mesaj.',
  sol:`def satir_ayristir(satir):\n    tarih, saat, seviye, mesaj = satir.split(maxsplit=3)\n    return seviye, mesaj`,
  cases:[['satir_ayristir("2026-12-16 10:00:01 ERROR db baglanti koptu")',"('ERROR', 'db baglanti koptu')"],['satir_ayristir("2026-12-16 10:00:02 INFO basladi")',"('INFO', 'basladi')"]],
  sources:[pySources.string,pySources.stdtypes],xp:60,minutes:20}),
 lesson('py-projeler','py-log-say',"Log analizcisi 2/3 · Seviyeleri sayma",'Her log seviyesinin kaç kez geçtiğini say.',
  'Sayaç için sözlük ve get() yeterlidir. Sonuçta seviyeler ilk görüldükleri sırayla kalır.',
  ['Sözlükte sayaç tutmak','dict.get varsayılanı'],{
  example:`sayac = {}\nsayac["A"] = sayac.get("A", 0) + 1\nprint(sayac)`,sig:'def seviye_sayilari(satirlar):',
  task:'Satır listesindeki her seviyeyi say; {seviye: adet} sözlüğü döndür. Satır biçimi "TARİH SAAT SEVİYE mesaj".',
  hints:['seviye = satir.split()[2]','sayac[seviye] = sayac.get(seviye, 0) + 1'],
  text:'Her satırın üçüncü parçası seviyedir; get ile varsayılan 0 alıp bir artır.',
  sol:`def seviye_sayilari(satirlar):\n    sayac = {}\n    for satir in satirlar:\n        seviye = satir.split()[2]\n        sayac[seviye] = sayac.get(seviye, 0) + 1\n    return sayac`,
  cases:[['seviye_sayilari(["2026-12-16 10:00:01 ERROR a", "2026-12-16 10:00:02 INFO b", "2026-12-16 10:00:03 ERROR c"])',"{'ERROR': 2, 'INFO': 1}"],['seviye_sayilari([])','{}']],
  sources:[pySources.data,pySources.stdtypes],xp:60,minutes:20}),
 lesson('py-projeler','py-log-rapor',"Log analizcisi 3/3 · Rapor üretme",'Sayıları çoktan aza sıralı bir rapor metnine dönüştür.',
  'Rapor satırları "SEVİYE: adet" biçimindedir; adet büyükten küçüğe, eşitlikte ada göre alfabetik sıralanır.',
  ['sorted ile çoklu anahtar','"\\n".join'],{
  example:`veri = {"INFO": 1, "ERROR": 2}\nprint(sorted(veri.items(), key=lambda x: (-x[1], x[0])))`,sig:'def rapor(sayilar):',
  task:'{seviye: adet} sözlüğünü "SEVİYE: adet" satırlarından oluşan metne çevir (satırlar \\n ile birleşir). Sıra: adet azalan, eşitse seviye adı artan.',
  hints:['sorted(sayilar.items(), key=lambda x: (-x[1], x[0]))','"\\n".join(f"{s}: {n}" for s, n in ...)'],
  text:'Sıralama anahtarı (-adet, ad) olur; f-string ile satırlar kurulup "\\n" ile birleştirilir.',
  sol:`def rapor(sayilar):\n    sirali = sorted(sayilar.items(), key=lambda x: (-x[1], x[0]))\n    return "\\n".join(f"{seviye}: {adet}" for seviye, adet in sirali)`,
  cases:[['rapor({"INFO": 1, "ERROR": 2})',"'ERROR: 2\\nINFO: 1'"],['rapor({"B": 1, "A": 1})',"'A: 1\\nB: 1'"],['rapor({})',"''"]],
  sources:[pySources.functions,pySources.string],xp:70,minutes:25}),
 // ---- Proje 3: Envanter sınıfları ----
 lesson('py-projeler','py-env-urun',"Envanter 1/3 · Ürün sınıfı",'Ad, fiyat ve adet taşıyan Urun sınıfını yaz.',
  'Sınıf, veriyi ve ona bağlı davranışı bir araya getirir. __init__ alanları kurar; metotlar self üzerinden çalışır.',
  ['__init__ ile alan tanımlamak','Metot yazmak'],{
  example:`class Nokta:\n    def __init__(self, x):\n        self.x = x\n\nprint(Nokta(3).x)`,sig:'class Urun:',
  starter:`class Urun:\n    # __init__(self, ad, fiyat, adet) ve toplam() yaz\n    pass`,
  task:'Urun(ad, fiyat, adet) sınıfı yaz. toplam() metodu fiyat * adet döndürsün.',
  hints:['def __init__(self, ad, fiyat, adet): alanları self’e ata.','def toplam(self): return self.fiyat * self.adet'],
  text:'Alanlar __init__ içinde self’e atanır; toplam() fiyatı adetle çarpar.',
  sol:`class Urun:\n    def __init__(self, ad, fiyat, adet):\n        self.ad = ad\n        self.fiyat = fiyat\n        self.adet = adet\n\n    def toplam(self):\n        return self.fiyat * self.adet`,
  cases:[['Urun("kalem", 5, 3).toplam()','15'],['Urun("defter", 12, 0).toplam()','0'],['Urun("silgi", 2, 4).ad',"'silgi'"]],
  sources:[pySources.classes],xp:60,minutes:20}),
 lesson('py-projeler','py-env-depo',"Envanter 2/3 · Depo sınıfı",'Ürünleri toplayan ve toplam değeri hesaplayan Depo sınıfı.',
  'Depo, ürünleri bir listede tutar. Önceki adımdaki Urun sınıfı hazırdır.',
  ['Sınıflar arası iş birliği','Liste alanı tutmak'],{
  example:`class Kutu:\n    def __init__(self):\n        self.ogeler = []\n\nk = Kutu()\nk.ogeler.append(1)\nprint(k.ogeler)`,sig:'class Depo:',
  starter:`class Urun:\n    def __init__(self, ad, fiyat, adet):\n        self.ad = ad\n        self.fiyat = fiyat\n        self.adet = adet\n\n    def toplam(self):\n        return self.fiyat * self.adet\n\n\nclass Depo:\n    # ekle(urun) ve toplam_deger() yaz\n    pass`,
  task:'Depo sınıfı yaz: ekle(urun) ürünü listeye ekler, toplam_deger() bütün ürünlerin toplam() değerlerinin toplamını döndürür.',
  hints:['__init__ içinde self.urunler = []','toplam_deger: sum(u.toplam() for u in self.urunler)'],
  text:'Depo kendi ürün listesini tutar ve toplam değeri ürünlerin toplam() çıktılarından üretir.',
  sol:`class Urun:\n    def __init__(self, ad, fiyat, adet):\n        self.ad = ad\n        self.fiyat = fiyat\n        self.adet = adet\n\n    def toplam(self):\n        return self.fiyat * self.adet\n\n\nclass Depo:\n    def __init__(self):\n        self.urunler = []\n\n    def ekle(self, urun):\n        self.urunler.append(urun)\n\n    def toplam_deger(self):\n        return sum(u.toplam() for u in self.urunler)`,
  cases:[['(lambda d: (d.ekle(Urun("a", 2, 3)), d.ekle(Urun("b", 1, 4)), d.toplam_deger())[-1])(Depo())','10'],['Depo().toplam_deger()','0']],
  sources:[pySources.classes,pySources.functions],xp:70,minutes:25}),
 lesson('py-projeler','py-env-hata',"Envanter 3/3 · Stok düşme ve hata",'Yetersiz stokta ValueError fırlatan cikar metodunu ekle.',
  'Geçersiz işlem sessizce geçmemeli: stok yetersizse ValueError fırlat. Ürün adına göre arama yapılır.',
  ['Sınıf metodunda hata fırlatmak','Ada göre ürün bulmak'],{
  example:`def bul(liste, ad):\n    for x in liste:\n        if x == ad:\n            return x\n    return None\n\nprint(bul(["a", "b"], "b"))`,sig:'class Depo:',
  starter:`class Urun:\n    def __init__(self, ad, fiyat, adet):\n        self.ad = ad\n        self.fiyat = fiyat\n        self.adet = adet\n\n\nclass Depo:\n    def __init__(self):\n        self.urunler = []\n\n    def ekle(self, urun):\n        self.urunler.append(urun)\n\n    def cikar(self, ad, miktar):\n        # Çözümü buraya yaz\n        pass`,
  task:'cikar(ad, miktar): adı eşleşen ürünün adetini miktar kadar azalt ve yeni adedi döndür. Ürün yoksa veya adet yetmiyorsa ValueError fırlat.',
  hints:['for u in self.urunler: if u.ad == ad: ...','Yetersizse: if u.adet < miktar: raise ValueError("stok yetersiz")'],
  text:'Ürünü ada göre bul; adet yetersizse ValueError, yetiyorsa azaltıp yeni adedi döndür.',
  sol:`class Urun:\n    def __init__(self, ad, fiyat, adet):\n        self.ad = ad\n        self.fiyat = fiyat\n        self.adet = adet\n\n\nclass Depo:\n    def __init__(self):\n        self.urunler = []\n\n    def ekle(self, urun):\n        self.urunler.append(urun)\n\n    def cikar(self, ad, miktar):\n        for u in self.urunler:\n            if u.ad == ad:\n                if u.adet < miktar:\n                    raise ValueError("stok yetersiz")\n                u.adet -= miktar\n                return u.adet\n        raise ValueError("ürün yok")`,
  cases:[['(lambda d: (d.ekle(Urun("a", 2, 5)), d.cikar("a", 2))[-1])(Depo())','3'],['(lambda d: (d.ekle(Urun("a", 2, 1)), d.cikar("a", 2))[-1])(Depo())','','ValueError'],['Depo().cikar("x", 1)','','ValueError']],
  sources:[pySources.classes,pySources.errors],xp:80,minutes:25}),
 lesson('py-projeler','py-not-ortalama',"Not Ortalaması 1/3 · Ortalama hesabı",'Not listesinin ortalamasını iki ondalığa yuvarlayarak hesapla.',
  'Bir öğrenci raporu önce ortalamadan başlar. sum liste toplamını, len eleman sayısını verir; round(x, 2) sonucu iki ondalığa yuvarlar. Boş listede bölme anlamsızdır, bu yüzden ValueError fırlatılır.',
  ['sum ve len ile ortalama almak','Boş girdide hata fırlatmak'],{
  example:`notlar = [70, 80, 90]\nprint(round(sum(notlar) / len(notlar), 2))`,sig:'def ortalama(notlar):',
  task:'ortalama(notlar): notların ortalamasını iki ondalığa yuvarlayıp döndür. Liste boşsa ValueError fırlat.',
  hints:['if not notlar: raise ValueError("not yok")','round(sum(notlar) / len(notlar), 2)'],
  text:'Önce boş listeyi kontrol et, sonra toplamı eleman sayısına böl ve round ile yuvarla.',
  sol:`def ortalama(notlar):\n    if not notlar:\n        raise ValueError("not yok")\n    return round(sum(notlar) / len(notlar), 2)`,
  cases:[['ortalama([80, 90])','85.0'],['ortalama([70, 85, 90])','81.67'],['ortalama([100])','100.0'],['ortalama([])','','ValueError']],
  sources:[pySources.functions,pySources.errors],xp:60,minutes:20}),
 lesson('py-projeler','py-not-harf',"Not Ortalaması 2/3 · Harf notu",'Ortalamayı harf notuna çeviren koşul zinciri yaz.',
  'Harf notu belirlemek bir if/elif zinciridir: en yüksek eşikten başla, hiçbiri tutmazsa else çalışsın. Sınırlar dahildir: 90 tam olarak A sayılır.',
  ['if/elif/else ile aralık kontrolü','Sınır değerlerini doğru işlemek'],{
  example:`def gun(n):\n    if n == 1:\n        return "Pzt"\n    elif n == 2:\n        return "Sal"\n    else:\n        return "?"\n\nprint(gun(2))`,sig:'def harf(puan):',
  task:'harf(puan): 90 ve üstü "A", 80 ve üstü "B", 70 ve üstü "C", 60 ve üstü "D", altı "F" döndürsün.',
  hints:['En yüksek eşikten başla: if puan >= 90','Son durum için else: return "F"'],
  text:'Eşikleri büyükten küçüğe sırala; ilk tutan koşul sonucu belirler.',
  sol:`def harf(puan):\n    if puan >= 90:\n        return "A"\n    elif puan >= 80:\n        return "B"\n    elif puan >= 70:\n        return "C"\n    elif puan >= 60:\n        return "D"\n    return "F"`,
  cases:[['harf(95)',"'A'"],['harf(90)',"'A'"],['harf(89.99)',"'B'"],['harf(70)',"'C'"],['harf(60)',"'D'"],['harf(12)',"'F'"]],
  sources:[pySources.control],xp:60,minutes:20}),
 lesson('py-projeler','py-not-rapor',"Not Ortalaması 3/3 · Sınıf raporu",'Öğrenci sözlüğünden ortalamaya göre sıralı rapor satırları üret.',
  'Rapor, önceki iki adımı birleştirir. Sözlüğün items() çiftlerini dolaşır, her öğrenci için ortalama ve harf hesaplarsın. sorted ile önce ortalamaya (büyükten küçüğe), eşitlikte ada göre sıralarsın: key=lambda t: (-t[1], t[0]).',
  ['Sözlük üzerinde döngü kurmak','sorted ile çok anahtarlı sıralama'],{
  example:`yas = {"Ada": 30, "Can": 25}\nfor ad, y in sorted(yas.items(), key=lambda t: t[1]):\n    print(ad, y)`,sig:'def rapor(ogrenciler):',
  starter:`def ortalama(notlar):\n    return round(sum(notlar) / len(notlar), 2)\n\n\ndef harf(puan):\n    if puan >= 90:\n        return "A"\n    elif puan >= 80:\n        return "B"\n    elif puan >= 70:\n        return "C"\n    elif puan >= 60:\n        return "D"\n    return "F"\n\n\ndef rapor(ogrenciler):\n    # Çözümü buraya yaz\n    pass`,
  task:'rapor(ogrenciler): ogrenciler {ad: [notlar]} sözlüğüdür. Her öğrenci için "Ad: 85.0 (B)" biçiminde satır üret; ortalamaya göre büyükten küçüğe, eşitlikte ada göre sırala. Satır listesini döndür.',
  hints:['Önce (ad, ortalama) çiftlerini bir listeye topla.','sorted(cift, key=lambda t: (-t[1], t[0]))','f"{ad}: {ort} ({harf(ort)})"'],
  text:'Her öğrencinin ortalamasını hesapla, (-ortalama, ad) anahtarıyla sırala ve satırları f-string ile biçimlendir.',
  sol:`def ortalama(notlar):\n    return round(sum(notlar) / len(notlar), 2)\n\n\ndef harf(puan):\n    if puan >= 90:\n        return "A"\n    elif puan >= 80:\n        return "B"\n    elif puan >= 70:\n        return "C"\n    elif puan >= 60:\n        return "D"\n    return "F"\n\n\ndef rapor(ogrenciler):\n    cift = [(ad, ortalama(n)) for ad, n in ogrenciler.items()]\n    cift = sorted(cift, key=lambda t: (-t[1], t[0]))\n    return [f"{ad}: {ort} ({harf(ort)})" for ad, ort in cift]`,
  cases:[['rapor({"Can": [70, 80], "Ada": [90, 100]})',"['Ada: 95.0 (A)', 'Can: 75.0 (C)']"],['rapor({"Zeynep": [80], "Ali": [80]})',"['Ali: 80.0 (B)', 'Zeynep: 80.0 (B)']"],['rapor({})',"[]"]],
  sources:[pySources.data,pySources.functions],xp:80,minutes:25}),
 lesson('py-projeler','py-metin-kelimeler',"Metin Analizi 1/3 · Kelimelere ayır",'Metni küçük harfe çevirip noktalamadan arındırılmış kelime listesine böl.',
  'Metin analizi, metni temiz kelimelere ayırmakla başlar. lower() harfleri küçültür, split() boşluklardan böler, strip(".,!?;:") kelimenin başındaki ve sonundaki noktalamayı atar. Boş kalan parçalar listeye alınmaz.',
  ['lower, split ve strip kullanmak','Liste üreteciyle filtrelemek'],{
  example:`s = "Merhaba, Dünya!"\nprint([k.strip(",.!") for k in s.lower().split()])`,sig:'def kelimeler(metin):',
  task:'kelimeler(metin): metni küçük harfe çevir, boşluklardan böl, her kelimenin başındaki/sonundaki .,!?;: işaretlerini temizle ve boş olmayanları liste olarak döndür.',
  hints:['metin.lower().split()','k.strip(".,!?;:") ve boş olanları ele'],
  text:'Küçült, böl, noktalamayı kırp ve boş parçaları listeden çıkar.',
  sol:`def kelimeler(metin):\n    sonuc = []\n    for k in metin.lower().split():\n        k = k.strip(".,!?;:")\n        if k:\n            sonuc.append(k)\n    return sonuc`,
  cases:[['kelimeler("Merhaba, Dünya!")',"['merhaba', 'dünya']"],['kelimeler("Bir iki, BIR!")',"['bir', 'iki', 'bir']"],['kelimeler("  ...  ")',"[]"],['kelimeler("")',"[]"]],
  sources:[pySources.string,pySources.data],xp:60,minutes:20}),
 lesson('py-projeler','py-metin-say',"Metin Analizi 2/3 · Kelime sayacı",'Kelimelerin kaç kez geçtiğini sözlükte say.',
  'Sayaç için sözlük idealdir: kelime anahtar, geçiş sayısı değerdir. sayac.get(k, 0) + 1 ile anahtar yoksa 0 sayılır. Sözlük ilk görülme sırasını korur, böylece sonuç tahmin edilebilir olur.',
  ['Sözlükle sayaç kurmak','dict.get ile varsayılan değer'],{
  example:`sayac = {}\nfor h in "aab":\n    sayac[h] = sayac.get(h, 0) + 1\nprint(sayac)`,sig:'def kelime_say(liste):',
  task:'kelime_say(liste): kelime listesindeki her kelimenin geçiş sayısını {kelime: sayı} sözlüğü olarak döndür (ilk görülme sırasıyla).',
  hints:['sayac = {} ile başla','sayac[k] = sayac.get(k, 0) + 1'],
  text:'Her kelime için mevcut sayıyı get ile al, bir artır ve sözlüğe yaz.',
  sol:`def kelime_say(liste):\n    sayac = {}\n    for k in liste:\n        sayac[k] = sayac.get(k, 0) + 1\n    return sayac`,
  cases:[['kelime_say(["a", "b", "a"])',"{'a': 2, 'b': 1}"],['kelime_say([])',"{}"],['kelime_say(["x", "x", "x"])',"{'x': 3}"]],
  sources:[pySources.data],xp:60,minutes:20}),
 lesson('py-projeler','py-metin-ozet',"Metin Analizi 3/3 · En sık kelimeler",'Metnin en sık geçen n kelimesini sayısıyla birlikte döndür.',
  'Önceki iki adım burada birleşir: metni temiz kelimelere ayır, say, sonra sırala. Sıralama anahtarı (-sayı, kelime) olursa önce sık olan, eşitlikte alfabetik olan gelir. Dilimle (liste[:n]) ilk n eleman alınır.',
  ['Adımları tek akışta birleştirmek','Sıralayıp dilimlemek'],{
  example:`liste = [("a", 1), ("b", 3)]\nprint(sorted(liste, key=lambda t: -t[1])[:1])`,sig:'def ozet(metin, n):',
  starter:`def kelimeler(metin):\n    sonuc = []\n    for k in metin.lower().split():\n        k = k.strip(".,!?;:")\n        if k:\n            sonuc.append(k)\n    return sonuc\n\n\ndef kelime_say(liste):\n    sayac = {}\n    for k in liste:\n        sayac[k] = sayac.get(k, 0) + 1\n    return sayac\n\n\ndef ozet(metin, n):\n    # Çözümü buraya yaz\n    pass`,
  task:'ozet(metin, n): metindeki en sık geçen n kelimeyi (kelime, sayı) demetleri listesi olarak döndür; önce sayıya göre azalan, eşitlikte kelimeye göre artan sırala.',
  hints:['sayac = kelime_say(kelimeler(metin))','sorted(sayac.items(), key=lambda t: (-t[1], t[0]))[:n]'],
  text:'Temiz kelimeleri say, (-sayı, kelime) anahtarıyla sırala ve ilk n çifti dilimle.',
  sol:`def kelimeler(metin):\n    sonuc = []\n    for k in metin.lower().split():\n        k = k.strip(".,!?;:")\n        if k:\n            sonuc.append(k)\n    return sonuc\n\n\ndef kelime_say(liste):\n    sayac = {}\n    for k in liste:\n        sayac[k] = sayac.get(k, 0) + 1\n    return sayac\n\n\ndef ozet(metin, n):\n    sayac = kelime_say(kelimeler(metin))\n    return sorted(sayac.items(), key=lambda t: (-t[1], t[0]))[:n]`,
  cases:[['ozet("a b a c b a", 2)',"[('a', 3), ('b', 2)]"],['ozet("Kedi, kedi! Köpek.", 5)',"[('kedi', 2), ('köpek', 1)]"],['ozet("", 3)',"[]"],['ozet("b a", 1)',"[('a', 1)]"]],
  sources:[pySources.data,pySources.string],xp:80,minutes:25}),
]

export const pythonProjects=[
 {slug:'python-gorev-cli',courseId:'python-temeller',title:"Python ile Görev Listesi CLI'si",description:'Komut ayrıştırma, görev işlemleri ve JSON ile kaydetmeyi üç aşamada kur.',archive:null,steps:['py-gorev-komut','py-gorev-islem','py-gorev-json']},
 {slug:'python-log-analiz',courseId:'python-temeller',title:'Log Dosyası Analizcisi',description:'Log satırlarını ayrıştır, seviyeleri say ve sıralı bir rapor üret.',archive:null,steps:['py-log-satir','py-log-say','py-log-rapor']},
 {slug:'python-envanter',courseId:'python-temeller',title:'Envanter Sınıfları',description:'Urun ve Depo sınıflarını yaz, stok düşmede hata yönetimini ekle.',archive:null,steps:['py-env-urun','py-env-depo','py-env-hata']},
 {slug:'python-not-ortalama',courseId:'python-temeller',title:'Öğrenci Not Ortalaması',description:'Ortalama, harf notu ve sıralı sınıf raporunu üç aşamada yaz.',archive:null,steps:['py-not-ortalama','py-not-harf','py-not-rapor']},
 {slug:'python-metin-analiz',courseId:'python-temeller',title:'Metin Analizi Aracı',description:'Metni kelimelere ayır, kelime sıklığını say ve en sık kelimeleri özetle.',archive:null,steps:['py-metin-kelimeler','py-metin-say','py-metin-ozet']},
]

const pyOut=(id,difficulty,title,summary,xp,src,lessonSlug,code,options,answer,explanation)=>({id:`python-cikti-${id}`,type:'OUTPUT',language:'python',difficulty,title,summary,xp,sourceUrl:src[1],lessonSlug,payload:{prompt:'Bu kod çalışınca ne yazdırır?',code,options},answer,explanation})
const pyDet=(id,difficulty,title,summary,xp,src,lessonSlug,code,options,answer,repairHint,explanation)=>({id:`python-hata-${id}`,type:'DETECTIVE',language:'python',difficulty,title,summary,xp,sourceUrl:src[1],lessonSlug,payload:{prompt:'Bu kodun beklenen sonucu vermemesinin nedeni nedir?',code,options,repairHint,repairCode:code},answer,explanation})
const pyFix=(id,level,title,prompt,starter,cases,hints,solution,explanation,src,lessonSlug)=>({id:`python-onar-${id}`,type:'REPAIR',language:'python',difficulty:['Başlangıç','Orta','İleri'][level-1],title,summary:prompt,xp:level*15,sourceUrl:src[1],lessonSlug,payload:{prompt,starter,level,boss:level===3,examples:[cases[0]],testCount:cases.length},answer:{cases,hints,solution},explanation})
export const pythonGames=[
 pyOut('dilimleme','Başlangıç','Dilimleme sonucu','Dilim sınırlarının dahil olup olmadığını tahmin et.',20,pySources.data,'py-dilimleme','s = "python"\nprint(s[1:4])',['pyt','yth','ytho','tho'],1,'Dilimin başlangıcı dahil, bitişi hariçtir: s[1:4] indeks 1, 2 ve 3 karakterlerini verir.'),
 pyOut('bolme','Başlangıç','Bölme türleri','/ ile // işleçlerinin sonucunu karşılaştır.',20,pySources.intro,'py-sayilar','print(7 / 2, 7 // 2, 7 % 2)',['3.5 3 1','3 3 1','3.5 3.5 1','3.5 4 1'],0,'/ her zaman kayan noktalı bölüm, // tam bölüm, % kalandır.'),
 pyOut('varsayilan','Orta','Paylaşılan varsayılan liste','Değişebilir varsayılan argümanın tuzağını gör.',30,pySources.control,'py-parametreler','def ekle(x, liste=[]):\n    liste.append(x)\n    return liste\n\nekle(1)\nprint(ekle(2))',['[2]','[1, 2]','[1]','[]'],1,'Varsayılan değer fonksiyon tanımlanırken bir kez oluşturulur. Aynı liste çağrılar arasında paylaşılır.'),
 pyOut('siralama','Orta','Kararlı sıralama','key ile sıralamada eşit anahtarların sırasını izle.',30,pySources.data,'py-lambda-siralama','kelimeler = ["kedi", "at", "aslan", "fil"]\nprint(sorted(kelimeler, key=len))',["['at', 'fil', 'kedi', 'aslan']","['at', 'kedi', 'fil', 'aslan']","['aslan', 'kedi', 'fil', 'at']","['fil', 'at', 'kedi', 'aslan']"],0,'Uzunluklar at(2), fil(3), kedi(4), aslan(5) olduğundan sonuç uzunluğa göre artan sırayla gelir; sorted kararlıdır, eşit uzunluklarda girdi sırası korunur.'),
 pyDet('kapsam','Orta','Kapsam hatası','UnboundLocalError’ın nedenini bul.',30,pySources.control,'py-kapsam','sayac = 0\n\ndef artir():\n    sayac += 1\n    return sayac\n\nartir()',['artir fonksiyonu return kullandığı için','sayac fonksiyon içinde atandığı için yerel sayılır ve atamadan önce okunur','Python += işlecini desteklemediği için','sayac bir int olduğu için değiştirilemez'],1,'Değişkeni global veya nonlocal ilan et ya da değeri parametre olarak geçirip döndür.','Fonksiyon içinde atama yapılan ad yerel kabul edilir. += önce okuma yaptığı için atanmamış yerel değişkene erişilir.'),
 pyDet('sozluk','Başlangıç','Sözlükte eksik anahtar','KeyError’ın nedenini bul.',25,pySources.data,'py-sozluk','puanlar = {"ada": 90}\nprint(puanlar["can"])',['puanlar bir liste olduğu için','"can" anahtarı sözlükte bulunmadığı için','print sözlük yazdıramadığı için','Anahtarlar tek tırnakla yazılmalı olduğu için'],1,'Erişmeden önce anahtarı kontrol et ya da .get ile varsayılan değer kullan.','Olmayan anahtara köşeli parantezle erişmek KeyError üretir. puanlar.get("can", 0) hata vermeden varsayılan döndürür.'),
 pyFix('kare',1,'Eksik dönüş','kare fonksiyonu, verilen sayının karesini döndürsün.','def kare(n):\n    n * n',[['kare(3)','9'],['kare(-4)','16'],['kare(0)','0']],['Fonksiyon şu anda hiçbir değer döndürmüyor (None).','İfadenin başına return ekle.'],'def kare(n):\n    return n * n','return olmayan fonksiyon None döndürür. Hesaplanan değeri çağırana vermek için return gerekir.',pySources.control,'py-ilk-program'),
 pyFix('say',2,'Kelime sayacı','sayac, metindeki kelimeleri küçük harfe çevirip sözlükte saysın.','def sayac(metin):\n    sonuc = {}\n    for k in metin.split():\n        sonuc[k] += 1\n    return sonuc',[['sayac("a b a")',"{'a': 2, 'b': 1}"],['sayac("")','{}'],['sayac("A a")',"{'a': 2}"]],['Olmayan anahtara += uygulanamaz.','get ile başlangıç değeri ver ve kelimeyi lower() ile küçült.'],'def sayac(metin):\n    sonuc = {}\n    for k in metin.lower().split():\n        sonuc[k] = sonuc.get(k, 0) + 1\n    return sonuc','dict.get(anahtar, 0) eksik anahtarlarda 0 verir. lower() ile büyük/küçük harf farkı ortadan kalkar.',pySources.data,'py-sozluk'),
 pyFix('guvenli',3,'Güvenli bölme','guvenli_bol, b sıfır ise None; aksi halde a / b döndürsün.','def guvenli_bol(a, b):\n    return a / b',[['guvenli_bol(8, 2)','4.0'],['guvenli_bol(5, 0)','None'],['guvenli_bol(-9, 3)','-3.0']],['Sıfıra bölme ZeroDivisionError üretir.','try/except ile hatayı yakala ya da önce b == 0 kontrolü yap.'],'def guvenli_bol(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None','try/except ile beklenen hata türünü yakalamak programı çökertmeden belirli bir sonuç döndürmeyi sağlar.',pySources.errors,'py-try-except'),
]
