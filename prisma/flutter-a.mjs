import {F,fl,flSources as S} from './flutter-helpers.mjs'
// Modül 1-4: Flutter'a giriş, temel widget'lar, layout, Material ve tema
export const flModulesA=[
 ['fl-giris',"Flutter'a giriş"],['fl-temel-widget',"Temel widget'lar"],['fl-layout','Layout'],['fl-material','Material ve tema'],
]
export const FA=[
 fl('fl-giris','fl-nedir','Flutter nedir?','Tek kod tabanından çok platformlu arayüz.',
 "Flutter, Google’ın tek bir Dart kod tabanıyla mobil, web ve masaüstü arayüzleri üreten arayüz araç takımıdır. Arayüzü sistemin kendi bileşenlerine bırakmak yerine kendi çizim motoruyla çizer; bu yüzden her platformda aynı görünür.\n\nFlutter’da ekrandaki her şey bir widget’tır: yazı, düğme, boşluk, hatta düzenin kendisi. Uygulama bir widget ağacıdır ve main() içinde runApp ile kökten başlatılır.",
 ['Flutter’ın ne işe yaradığını anlatmak','Widget ağacı fikrini kavramak'],
 {example:F`
void main() {
  runApp(const MaterialApp(home: Text('Merhaba Flutter')));
}`,task:"Ekranda 'Merhaba Flutter' yazan en küçük uygulamayı yaz. runApp ve MaterialApp kullan; home olarak bir Text ver.",
 starter:F`
import 'package:flutter/material.dart';

void main() {
  // runApp ile bir MaterialApp başlat
}`,sol:F`
void main() {
  runApp(const MaterialApp(home: Text('Merhaba Flutter')));
}`,text:"runApp, verilen widget’ı ağacın köküne koyar. MaterialApp Material tasarımı için gerekli altyapıyı (tema, gezinme) sağlar; home ise ilk ekranı belirler.",
 hints:['runApp tek bir widget alır.','MaterialApp’in home parametresi ilk ekrandır.'],sources:[S.intro,S.dartpad],minutes:12}),

 fl('fl-giris','fl-proje-yapisi','Proje yapısı ve pubspec','lib/, pubspec.yaml ve bağımlılıklar.',
 "flutter create ile oluşan projede kodun büyük kısmı lib/ klasöründe yaşar; giriş noktası lib/main.dart dosyasıdır. pubspec.yaml projenin adını, Dart/Flutter sürüm aralığını ve bağımlılıklarını tanımlar.\n\nPaket eklemek için flutter pub add paket_adi komutu pubspec.yaml’ı günceller; flutter pub get bağımlılıkları indirir. Kendi görsellerini ve yazı tiplerini de yine pubspec.yaml’da bildirirsin.",
 ['lib/ ve pubspec.yaml’ın rolünü bilmek','Paket eklemeyi açıklamak'],
 {example:F`
name: uygulamam
dependencies:
  flutter:
    sdk: flutter
  http: ^1.2.0`,task:"main.dart içinde bir StatelessWidget tanımla: class Uygulama. Build metodu MaterialApp döndürsün ve home olarak Text('Proje hazır') göstersin; main() runApp(const Uygulama()) çağırsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() {
}`,sol:F`
void main() => runApp(const Uygulama());

class Uygulama extends StatelessWidget {
  const Uygulama({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(home: Text('Proje hazır'));
  }
}`,text:"Uygulamayı kendi widget sınıfına taşımak, ileride tema ve rota eklemeyi kolaylaştırır. const kurucu, widget’ın yeniden oluşturma maliyetini düşürür.",
 hints:['StatelessWidget build metodu bir Widget döndürür.','Kurucuya const ve super.key ekle.'],sources:[S.intro],minutes:15}),

 fl('fl-giris','fl-hot-reload','Hot reload ve geliştirme akışı','Kodu değiştir, sonucu anında gör.',
 "Hot reload, çalışan uygulamanın durumunu koruyarak değişen kodu saniyeler içinde yansıtır. Arayüz üzerinde hızlı denemeler yapmayı mümkün kılar. Durumu sıfırlaman gerekirse hot restart kullanılır.\n\nbuild metodunun saf olması gerekir: aynı girdiyle aynı widget’ları üretmeli ve yan etki içermemelidir. Flutter bu metodu gerektiğinde sık sık çağırır.",
 ['Hot reload ile hot restart farkını bilmek','build metodunun saf olması gerektiğini anlamak'],
 {example:F`
// Metni değiştir, kaydet: hot reload sonucu hemen gösterir.
const Text('Sürüm 1');`,task:"build içinde yalnızca widget üreten bir ekran yaz: Center içinde Text('Hot reload hazır').",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const Uygulama());

class Uygulama extends StatelessWidget {
  const Uygulama({super.key});

  @override
  Widget build(BuildContext context) {
    // Center içinde bir Text döndür
    return const MaterialApp(home: Scaffold());
  }
}`,sol:F`
void main() => runApp(const Uygulama());

class Uygulama extends StatelessWidget {
  const Uygulama({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      home: Scaffold(body: Center(child: Text('Hot reload hazır'))),
    );
  }
}`,text:"Scaffold temel sayfa iskeletidir; body içine Center ile metni ortaladık. build yalnızca widget ağacını tanımlar.",
 hints:['Scaffold’ın body parametresi vardır.','Center child alır.'],sources:[S.intro],minutes:12}),

 fl('fl-giris','fl-widget-agaci','Widget ağacı ve BuildContext','Ağaç, ebeveyn-çocuk ilişkisi.',
 "Widget’lar iç içe geçerek bir ağaç oluşturur; her widget’ın bir ebeveyni ve çocukları vardır. build metodunun aldığı BuildContext, widget’ın ağaçtaki konumunu temsil eder. Tema, boyut ve gezinme gibi bilgilere bu bağlam üzerinden ulaşılır.\n\nÖrneğin Theme.of(context) en yakın temayı, MediaQuery.of(context) ekran bilgisini verir. Bu yüzden build içinde aldığın context’i, ağaçta altında kalan widget’lara da aktarırsın.",
 ['Widget ağacını çizebilmek','Theme.of(context) kullanmak'],
 {example:F`
final renk = Theme.of(context).colorScheme.primary;`,task:"Bir ekran yaz: Scaffold gövdesinde, rengi Theme.of(context).colorScheme.primary olan 'Ağaç' metni olsun. Metni Builder ile sar ki doğru context kullanılsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(useMaterial3: true),
      home: const Ekran(),
    ));

class Ekran extends StatelessWidget {
  const Ekran({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(MaterialApp(
      theme: ThemeData(useMaterial3: true),
      home: const Ekran(),
    ));

class Ekran extends StatelessWidget {
  const Ekran({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Text(
          'Ağaç',
          style: TextStyle(color: Theme.of(context).colorScheme.primary),
        ),
      ),
    );
  }
}`,text:"Ekran, MaterialApp’in altında olduğundan build içindeki context temaya ulaşır. Theme.of(context) en yakın Theme’i bulur.",
 hints:['Text’in style parametresi TextStyle alır.','Theme.of(context).colorScheme.primary bir Color’dır.'],sources:[S.intro],minutes:15}),

 fl('fl-temel-widget','fl-text-stil',"Text ve TextStyle","Yazı gösterme ve biçimlendirme.",
 "Text widget’ı bir dizeyi gösterir. Yazı tipi boyutu, kalınlık, renk gibi görünüm özellikleri TextStyle ile verilir. Uzun metinlerde maxLines, overflow ve textAlign ile taşmayı ve hizalamayı yönetirsin.\n\nStili doğrudan yazmak yerine temadan almak (Theme.of(context).textTheme) uygulamanın tutarlı görünmesini sağlar.",
 ['TextStyle ile biçimlendirmek','Taşma ve hizalamayı yönetmek'],
 {example:F`
const Text(
  'Başlık',
  style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
);`,task:"Kalın ve 28 punto bir 'Dart ve Flutter' başlığı göster; en fazla 1 satır olsun ve taşarsa üç nokta (ellipsis) ile kesilsin.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Baslik()))));

class Baslik extends StatelessWidget {
  const Baslik({super.key});

  @override
  Widget build(BuildContext context) {
    return const Text('Dart ve Flutter');
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Baslik()))));

class Baslik extends StatelessWidget {
  const Baslik({super.key});

  @override
  Widget build(BuildContext context) {
    return const Text(
      'Dart ve Flutter',
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold),
    );
  }
}`,text:"maxLines satır sayısını, overflow taşma davranışını sınırlar; TextStyle ile boyut ve kalınlık verilir.",
 hints:['TextOverflow.ellipsis üç nokta bırakır.','fontWeight: FontWeight.bold'],sources:[S.text],minutes:15}),

 fl('fl-temel-widget','fl-container-padding','Container, Padding ve boyut','Kutu modeli: boşluk, kenarlık, dekorasyon.',
 "Container; boyut, iç boşluk (padding), dış boşluk (margin) ve dekorasyonu bir arada veren çok amaçlı bir kutudur. Yalnızca boşluk gerekiyorsa Padding, yalnızca boyut gerekiyorsa SizedBox daha hafiftir.\n\nBoxDecoration ile arka plan rengi, kenar yuvarlama ve kenarlık verilir. Renk ve decoration aynı Container’da birlikte kullanılamaz; rengi decoration içine yazarsın.",
 ['Container ve Padding farkını bilmek','BoxDecoration kullanmak'],
 {example:F`
Container(
  padding: const EdgeInsets.all(16),
  decoration: BoxDecoration(
    color: Colors.blue.shade100,
    borderRadius: BorderRadius.circular(12),
  ),
  child: const Text('Kart'),
);`,task:"16 piksel iç boşluklu, 12 yarıçaplı köşeli, mavi tonlu bir kutu içinde 'Kutu' yazısı göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Kutu()))));

class Kutu extends StatelessWidget {
  const Kutu({super.key});

  @override
  Widget build(BuildContext context) {
    return const Text('Kutu');
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Kutu()))));

class Kutu extends StatelessWidget {
  const Kutu({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.blue.shade100,
        borderRadius: BorderRadius.circular(12),
      ),
      child: const Text('Kutu'),
    );
  }
}`,text:"padding içeriği kenardan uzaklaştırır; decoration rengi ve köşeleri belirler.",
 hints:['EdgeInsets.all(16)','BorderRadius.circular(12)'],sources:[S.container],minutes:15}),

 fl('fl-temel-widget','fl-image-icon','Image ve Icon','Görsel ve ikon göstermek.',
 "Icon, Material ikon kümesinden bir simge gösterir (Icons.favorite gibi). Image ise ağdan (Image.network), asset’ten (Image.asset) ya da bellekten görsel yükler. Asset kullanmak için dosyayı pubspec.yaml içindeki flutter: assets: bölümüne eklemen gerekir.\n\nAğdan yüklerken errorBuilder ile hata durumunda yedek bir arayüz göstermek iyi bir alışkanlıktır.",
 ['Icon boyutunu ve rengini ayarlamak','Image kaynaklarını ayırt etmek'],
 {example:F`
const Icon(Icons.favorite, color: Colors.red, size: 32);`,task:"Kırmızı, 40 boyutunda bir Icons.favorite ikonu ve yanında 'Beğen' metni gösteren bir Row yaz.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Begen()))));

class Begen extends StatelessWidget {
  const Begen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Text('Beğen');
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Begen()))));

class Begen extends StatelessWidget {
  const Begen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(Icons.favorite, color: Colors.red, size: 40),
        SizedBox(width: 8),
        Text('Beğen'),
      ],
    );
  }
}`,text:"Row, çocukları yatayda dizer; SizedBox ikonla metin arasına boşluk koyar.",
 hints:['Row’un children listesi vardır.','Icon’un color ve size parametreleri bulunur.'],sources:[S.assets,S.rowcol],minutes:15}),

 fl('fl-temel-widget','fl-buton','Düğmeler','ElevatedButton, TextButton, IconButton.',
 "Material düğmeleri onPressed geri çağrısıyla çalışır. onPressed null verilirse düğme devre dışı görünür. ElevatedButton öne çıkan eylemler, TextButton ikincil eylemler, IconButton ise yalnızca simge gereken yerler içindir.\n\nOnPressed içine uzun mantık yazmak yerine ayrı bir metot çağırmak, hem okunurluğu hem de testi kolaylaştırır.",
 ['Doğru düğme türünü seçmek','onPressed null ise devre dışı olduğunu bilmek'],
 {example:F`
ElevatedButton(
  onPressed: () => debugPrint('Tıklandı'),
  child: const Text('Kaydet'),
);`,task:"'Kaydet' yazan bir ElevatedButton ve devre dışı (onPressed: null) bir 'İptal' TextButton’ı bir Row içinde göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Butonlar()))));

class Butonlar extends StatelessWidget {
  const Butonlar({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Butonlar()))));

class Butonlar extends StatelessWidget {
  const Butonlar({super.key});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        ElevatedButton(onPressed: () {}, child: const Text('Kaydet')),
        const SizedBox(width: 8),
        const TextButton(onPressed: null, child: Text('İptal')),
      ],
    );
  }
}`,text:"onPressed: null olan düğme tıklanmaz ve soluk görünür; boş bir () {} ise tıklanabilir ama bir şey yapmaz.",
 hints:['onPressed: null devre dışı bırakır.','Düğme içeriği child ile verilir.'],sources:[S.buttons],minutes:15}),

 fl('fl-temel-widget','fl-gestures','Dokunma ve hareketler','GestureDetector ve InkWell.',
 "GestureDetector, herhangi bir widget’a dokunma, uzun basma ve sürükleme dinleyicileri ekler. InkWell ise Material’in dalga (ripple) efektiyle birlikte dokunma geri çağrısı verir; Material ya da Ink bir ata widget gerektirir.\n\nErişilebilirlik için küçük dokunma hedefleri (en az 48 piksel) önerilir.",
 ['onTap ile dokunmayı yakalamak','InkWell ile görsel geri bildirim vermek'],
 {example:F`
GestureDetector(
  onTap: () => debugPrint('dokundun'),
  child: const Text('Bana dokun'),
);`,task:"InkWell içinde 'Dokun' yazan bir widget yap; onTap boş bir geri çağrı olsun ve InkWell bir Material içinde dursun.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Dokun()))));

class Dokun extends StatelessWidget {
  const Dokun({super.key});

  @override
  Widget build(BuildContext context) {
    return const Text('Dokun');
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Dokun()))));

class Dokun extends StatelessWidget {
  const Dokun({super.key});

  @override
  Widget build(BuildContext context) {
    return Material(
      child: InkWell(
        onTap: () {},
        child: const Padding(
          padding: EdgeInsets.all(16),
          child: Text('Dokun'),
        ),
      ),
    );
  }
}`,text:"Material, dalga efektinin çizileceği yüzeyi sağlar; Padding dokunma alanını büyütür.",
 hints:['InkWell, Material gerektirir.','Padding dokunma alanını büyütür.'],sources:[S.gestures],minutes:15}),

 fl('fl-layout','fl-row-column','Row ve Column','Yatay ve dikey dizilim.',
 "Row çocuklarını yatayda, Column dikeyde dizer. Ana eksen (mainAxisAlignment) dizilim yönündeki boşluk paylaşımını, çapraz eksen (crossAxisAlignment) ise buna dik hizayı belirler.\n\nColumn ekran yüksekliğini aşarsa taşma uyarısı verir; kaydırma gerekiyorsa ListView ya da SingleChildScrollView kullanılır.",
 ['mainAxis ve crossAxis kavramlarını ayırmak','Taşmayı önlemek'],
 {example:F`
const Column(
  crossAxisAlignment: CrossAxisAlignment.start,
  children: [Text('Ad'), Text('Soyad')],
);`,task:"Sola hizalı bir Column içinde 'Ad: Ada' ve 'Soyad: Lovelace' metinlerini, aralarında 8 piksellik boşlukla göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Kimlik()))));

class Kimlik extends StatelessWidget {
  const Kimlik({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Kimlik()))));

class Kimlik extends StatelessWidget {
  const Kimlik({super.key});

  @override
  Widget build(BuildContext context) {
    return const Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text('Ad: Ada'),
        SizedBox(height: 8),
        Text('Soyad: Lovelace'),
      ],
    );
  }
}`,text:"Column’un ana ekseni dikeydir; crossAxisAlignment.start çocukları sola yaslar.",
 hints:['Column dikey, Row yataydır.','SizedBox(height: 8) boşluk bırakır.'],sources:[S.layout,S.rowcol],minutes:15}),

 fl('fl-layout','fl-expanded-flex','Expanded ve Flexible','Kalan alanı paylaştırmak.',
 "Row veya Column içinde bir çocuğu Expanded ile sarmak, ana eksendeki kalan alanı doldurmasını sağlar. flex değeri alanın oranını belirler: flex 2 olan, flex 1 olandan iki kat yer alır. Flexible ise çocuğun kendi boyutuna izin verir ama gerekirse küçülmesini sağlar.\n\nSık yapılan hata, sınırsız genişlik veren bir Row içinde Expanded’sız uzun bir metin koymaktır; bu taşmaya yol açar.",
 ['Expanded ile alan paylaştırmak','flex oranlarını kullanmak'],
 {example:F`
const Row(children: [
  Expanded(flex: 2, child: Text('Geniş')),
  Expanded(child: Text('Dar')),
]);`,task:"Bir Row içinde iki renkli kutu göster; ilki ikinciden iki kat geniş olsun (flex 2 ve 1). Kutular Container ve renkli olsun.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Oranli())));

class Oranli extends StatelessWidget {
  const Oranli({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox(height: 80);
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Oranli())));

class Oranli extends StatelessWidget {
  const Oranli({super.key});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 80,
      child: Row(
        children: [
          Expanded(flex: 2, child: Container(color: Colors.orange)),
          Expanded(child: Container(color: Colors.teal)),
        ],
      ),
    );
  }
}`,text:"Toplam 3 pay vardır; ilk kutu 2/3, ikinci kutu 1/3 genişlik alır.",
 hints:['Expanded yalnızca Row/Column/Flex içinde kullanılır.','flex varsayılan olarak 1’dir.'],sources:[S.expanded,S.constraints],minutes:18}),

 fl('fl-layout','fl-stack-align','Stack ve Align','Üst üste bindirmek.',
 "Stack çocukları üst üste çizer; ilk çocuk en altta kalır. Positioned ile bir çocuğu kenarlara göre konumlandırır, Align ile ise Stack içinde hizalarsın.\n\nStack’in boyutu, konumlandırılmamış çocukların en büyüğüne göre belirlenir. Bu yüzden arka plan olarak kullanacağın çocuğu konumlandırmadan bırakmak yaygındır.",
 ['Stack ile bindirme yapmak','Positioned ve Align kullanmak'],
 {example:F`
Stack(children: [
  Container(color: Colors.grey, width: 100, height: 100),
  const Positioned(right: 0, bottom: 0, child: Icon(Icons.star)),
]);`,task:"120x120 gri bir kutunun sağ alt köşesinde bir Icons.star ikonu gösteren bir Stack yaz.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Rozet()))));

class Rozet extends StatelessWidget {
  const Rozet({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Rozet()))));

class Rozet extends StatelessWidget {
  const Rozet({super.key});

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Container(color: Colors.grey, width: 120, height: 120),
        const Positioned(right: 4, bottom: 4, child: Icon(Icons.star)),
      ],
    );
  }
}`,text:"İlk çocuk arka plandır; Positioned ikinci çocuğu sağ alta yerleştirir.",
 hints:['Positioned yalnızca Stack içinde çalışır.','right ve bottom kenar uzaklıklarıdır.'],sources:[S.stack],minutes:15}),

 fl('fl-layout','fl-constraints','Kısıtlar: yukarı iner, aşağı çıkar','Flutter’ın layout kuralı.',
 "Flutter’da layout tek bir kurala dayanır: kısıtlar (constraints) aşağı iner, boyutlar yukarı çıkar, ebeveyn konumu belirler. Her widget ebeveyninden min/maks genişlik-yükseklik kısıtı alır, kendi boyutunu bu aralıkta seçer ve ebeveynine bildirir.\n\nBu yüzden bazen bir widget’a verdiğin boyut işe yaramaz: ebeveyn sıkı (tight) bir kısıt dayatır. Center, kısıtları gevşeterek çocuğa kendi boyutunu seçme şansı verir.",
 ['Kısıt-boyut-konum kuralını açıklamak','Boyutun neden uygulanmadığını çözmek'],
 {example:F`
// Ebeveyn sıkı kısıt verirse 50x50 yok sayılır; Center gevşetir.
Center(child: SizedBox(width: 50, height: 50, child: ColoredBox(color: Colors.red)));`,task:"Ekranı kaplayan bir Scaffold gövdesinde, tam 50x50 boyutunda kırmızı bir kare göstermek için Center ve SizedBox kullan.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Kare())));

class Kare extends StatelessWidget {
  const Kare({super.key});

  @override
  Widget build(BuildContext context) {
    return const ColoredBox(color: Colors.red);
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Kare())));

class Kare extends StatelessWidget {
  const Kare({super.key});

  @override
  Widget build(BuildContext context) {
    return const Center(
      child: SizedBox(
        width: 50,
        height: 50,
        child: ColoredBox(color: Colors.red),
      ),
    );
  }
}`,text:"Scaffold gövdesi ekrana sıkı kısıt verir; Center bunu gevşetir ve SizedBox 50x50 boyutu seçebilir.",
 hints:['Center sıkı kısıtı gevşetir.','SizedBox width ve height alır.'],sources:[S.constraints],minutes:20}),

 fl('fl-layout','fl-responsive-temel','Duyarlı arayüz: LayoutBuilder','Ekran genişliğine göre düzen.',
 "LayoutBuilder, ebeveynin verdiği kısıtları (constraints) okuyup ona göre farklı widget’lar döndürmeni sağlar. Örneğin dar ekranda tek sütun, geniş ekranda iki sütun gösterebilirsin. MediaQuery ise tüm ekranın boyutunu verir.\n\nGenel kural: bir widget’ın kendi alanına göre karar vereceksen LayoutBuilder, tüm pencereye göre karar vereceksen MediaQuery tercih edilir.",
 ['LayoutBuilder kullanmak','Kırılma noktasına göre düzen seçmek'],
 {example:F`
LayoutBuilder(builder: (context, c) {
  return c.maxWidth > 600 ? const Text('Geniş') : const Text('Dar');
});`,task:"Genişlik 600’den büyükse Row, değilse Column içinde 'A' ve 'B' metinlerini gösteren bir LayoutBuilder yaz.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Duyarli())));

class Duyarli extends StatelessWidget {
  const Duyarli({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Duyarli())));

class Duyarli extends StatelessWidget {
  const Duyarli({super.key});

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, c) {
        const cocuklar = [Text('A'), Text('B')];
        return c.maxWidth > 600
            ? const Row(children: cocuklar)
            : const Column(children: cocuklar);
      },
    );
  }
}`,text:"builder, her kısıt değişiminde yeniden çağrılır; böylece düzen pencere boyutuyla birlikte değişir.",
 hints:['constraints.maxWidth genişliği verir.','Aynı children listesini iki düzende kullanabilirsin.'],sources:[S.responsive],minutes:18}),

 fl('fl-material','fl-scaffold-appbar','Scaffold, AppBar ve FAB','Sayfa iskeleti.',
 "Scaffold bir Material sayfanın iskeletidir: appBar, body, floatingActionButton, drawer ve bottomNavigationBar gibi hazır yuvalar sunar. AppBar üst çubuğu, FloatingActionButton ise sayfanın birincil eylemini temsil eder.\n\nHer ekranı kendi Scaffold’ıyla kurmak, SnackBar ve Drawer gibi bileşenlerin doğru çalışması için gereklidir.",
 ['Scaffold yuvalarını tanımak','AppBar ve FAB eklemek'],
 {example:F`
Scaffold(
  appBar: AppBar(title: const Text('Başlık')),
  floatingActionButton: FloatingActionButton(onPressed: () {}, child: const Icon(Icons.add)),
);`,task:"Başlığı 'Notlar' olan AppBar, ortada 'Henüz not yok' metni ve ekle ikonlu bir FAB içeren bir ekran yaz.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Notlar()));

class Notlar extends StatelessWidget {
  const Notlar({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Notlar()));

class Notlar extends StatelessWidget {
  const Notlar({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notlar')),
      body: const Center(child: Text('Henüz not yok')),
      floatingActionButton: FloatingActionButton(
        onPressed: () {},
        child: const Icon(Icons.add),
      ),
    );
  }
}`,text:"Scaffold yuvalarına widget vererek standart bir Material ekran elde edersin.",
 hints:['appBar: AppBar(title: ...)','FloatingActionButton’ın child’ı bir Icon olabilir.'],sources:[S.scaffold],minutes:15}),

 fl('fl-material','fl-material3-tema','Tema ve ColorScheme','Tek yerden renk ve yazı tipi.',
 "ThemeData uygulamanın görünüşünü merkezi olarak tanımlar. Material 3’te renkler tek bir tohum renkten ColorScheme.fromSeed ile üretilir. Böylece açık ve koyu temalar uyumlu bir palet paylaşır.\n\nWidget’larda sabit renk yazmak yerine Theme.of(context).colorScheme kullanırsan, tema değiştiğinde arayüz kendiliğinden güncellenir.",
 ['ColorScheme.fromSeed kullanmak','Temayı MaterialApp’e vermek'],
 {example:F`
ThemeData(
  colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
  useMaterial3: true,
);`,task:"Tohum rengi indigo olan bir tema tanımla ve ekranda, birincil rengi kullanan bir Container içinde 'Tema' yazısı göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Ekran()));

class Ekran extends StatelessWidget {
  const Ekran({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(MaterialApp(
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
        useMaterial3: true,
      ),
      home: const Ekran(),
    ));

class Ekran extends StatelessWidget {
  const Ekran({super.key});

  @override
  Widget build(BuildContext context) {
    final renkler = Theme.of(context).colorScheme;
    return Scaffold(
      body: Center(
        child: Container(
          padding: const EdgeInsets.all(16),
          color: renkler.primary,
          child: Text('Tema', style: TextStyle(color: renkler.onPrimary)),
        ),
      ),
    );
  }
}`,text:"onPrimary, primary rengin üzerinde okunaklı yazı rengidir; ikisi birlikte kullanılır.",
 hints:['ColorScheme.fromSeed(seedColor: ...)','Yazı için colorScheme.onPrimary kullan.'],sources:[S.theme,S.material],minutes:18}),

 fl('fl-material','fl-koyu-tema','Koyu tema ve ThemeMode','Açık/koyu tema desteği.',
 "MaterialApp, theme ile açık, darkTheme ile koyu temayı alır; themeMode hangisinin kullanılacağını söyler (system, light, dark). ThemeMode.system, cihazın ayarına uyar.\n\nHer iki temayı aynı tohum renkten ve farklı brightness değeriyle üretmek, tutarlı iki palet verir.",
 ['darkTheme tanımlamak','ThemeMode seçmek'],
 {example:F`
MaterialApp(
  theme: ThemeData(colorSchemeSeed: Colors.teal),
  darkTheme: ThemeData(colorSchemeSeed: Colors.teal, brightness: Brightness.dark),
  themeMode: ThemeMode.system,
);`,task:"Açık ve koyu temayı aynı tohum renkten (teal) tanımla, themeMode olarak ThemeMode.dark ver ve ekranda 'Koyu' yaz.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Text('Koyu')))));`,sol:F`
void main() => runApp(MaterialApp(
      theme: ThemeData(colorSchemeSeed: Colors.teal),
      darkTheme: ThemeData(colorSchemeSeed: Colors.teal, brightness: Brightness.dark),
      themeMode: ThemeMode.dark,
      home: const Scaffold(body: Center(child: Text('Koyu'))),
    ));`,text:"themeMode: ThemeMode.dark, darkTheme’i zorla kullanır.",
 hints:['brightness: Brightness.dark','themeMode MaterialApp parametresidir.'],sources:[S.theme],minutes:12}),

 fl('fl-material','fl-card-listtile','Card ve ListTile','Hazır Material bileşenleri.',
 "Card yükseltilmiş, köşeleri yuvarlak bir yüzey sunar. ListTile ise başlık, alt başlık, öncü ve sondaki simgeyle standart bir liste satırı verir. İkisini birleştirmek, birkaç satırda düzenli bir kart oluşturur.\n\nListTile’ın onTap parametresi ile satırı tıklanabilir yapabilirsin.",
 ['Card ve ListTile birlikte kullanmak','onTap ile etkileşim eklemek'],
 {example:F`
const Card(child: ListTile(
  leading: Icon(Icons.person),
  title: Text('Ada'),
  subtitle: Text('Mühendis'),
));`,task:"Bir Card içinde kişi ikonu, 'Ada Lovelace' başlığı ve 'Matematikçi' alt başlığı olan bir ListTile göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Kisi()))));

class Kisi extends StatelessWidget {
  const Kisi({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Kisi()))));

class Kisi extends StatelessWidget {
  const Kisi({super.key});

  @override
  Widget build(BuildContext context) {
    return const Card(
      child: ListTile(
        leading: Icon(Icons.person),
        title: Text('Ada Lovelace'),
        subtitle: Text('Matematikçi'),
      ),
    );
  }
}`,text:"ListTile, kendi düzenini yönettiğinden Row/Column yazman gerekmez.",
 hints:['leading, title, subtitle yuvaları vardır.','Card child alır.'],sources:[S.material],minutes:12}),
]
