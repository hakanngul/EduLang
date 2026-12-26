import {F,fl,flSources as S} from './flutter-helpers.mjs'
// Modül 13-16: Test, Platform, Performans ve erişilebilirlik, Yayınlama ve proje
export const flModulesD=[
 ['fl-test','Test'],['fl-platform','Platform'],['fl-perf','Performans ve erişilebilirlik'],['fl-yayin','Yayınlama ve proje'],
]
export const FD=[
 fl('fl-test','fl-widget-test-giris','Widget testine giriş','testWidgets, pumpWidget ve expect.',
 "Widget testi, bir widget’ı gerçek cihaz olmadan, test ortamında çizip davranışını doğrular. testWidgets bir WidgetTester verir; tester.pumpWidget widget’ı ekrana koyar, find ile öğeyi bulur, expect ile beklentiyi kontrol edersin.\n\nBu derste önce test edilecek widget’ı yazarsın. Testin kendisi çözüm metninde gösterilir; Flutter SDK ile `flutter test` komutuyla çalıştırılır.",
 ['testWidgets ile test yazmak','find.text ve expect kullanmak'],
 {example:F`
testWidgets('başlık görünür', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Selam()));
  expect(find.text('Merhaba'), findsOneWidget);
});`,task:"Ekranda 'Merhaba' yazan Selam widget’ını yaz (Scaffold içinde, ortada). Sonra bunu doğrulayan testi düşün: find.text('Merhaba') findsOneWidget olmalı.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Selam()));

class Selam extends StatelessWidget {
  const Selam({super.key});
  @override
  Widget build(BuildContext context) {
    // TODO: ortada 'Merhaba' yazan Scaffold döndür
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Selam()));

class Selam extends StatelessWidget {
  const Selam({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold(body: Center(child: Text('Merhaba')));
  }
}`,text:"Test, widget’ı MaterialApp içine koyar çünkü Scaffold ve Text bir MediaQuery/Directionality ister. find.text('Merhaba') ekranda bu metni arar; findsOneWidget tam bir tane bulunmasını bekler.",
 hints:['Scaffold(body: Center(child: Text(...))) yeterli.','Testte widget’ı MaterialApp ile sarmayı unutma.'],
 wtest:F`
testWidgets('Selam Merhaba gösterir', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Selam()));
  expect(find.text('Merhaba'), findsOneWidget);
});`,sources:[S.testing,S.widgetTest],minutes:20}),

 fl('fl-test','fl-test-etkilesim','Dokunma ve yazma testi','tester.tap, enterText ve pump.',
 "Etkileşimi test etmek için tester.tap ve tester.enterText kullanılır. Bir eylemden sonra arayüzün yenilenmesi için tester.pump() (tek kare) ya da pumpAndSettle() (animasyonlar bitene dek) çağrılır.\n\nButon ya da alanı güvenle bulmak için widget’a Key vermek iyi bir alışkanlıktır: find.byKey(const Key('artir')).",
 ['tap ile düğmeye basmak','pump ile durumu yenilemek','Key ile widget bulmak'],
 {example:F`
await tester.tap(find.byKey(const Key('artir')));
await tester.pump();
expect(find.text('1'), findsOneWidget);`,task:"Sayaç widget’ı yaz: ortada sayı (başta 0), 'artir' anahtarlı bir FloatingActionButton, basınca sayı bir artsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Sayac()));

class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int n = 0;
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Sayac()));

class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int n = 0;
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('§n')),
      floatingActionButton: FloatingActionButton(
        key: const Key('artir'),
        onPressed: () => setState(() => n++),
        child: const Icon(Icons.add),
      ),
    );
  }
}`,text:"setState sonrası arayüz bir sonraki karede güncellenir; testte bunu tester.pump() ile tetiklersin. Key sayesinde test, düğmeyi metne ya da ikona bağımlı olmadan bulur.",
 hints:['FloatingActionButton’a key: const Key(\'artir\') ver.','onPressed içinde setState(() => n++).'],
 wtest:F`
testWidgets('düğme sayıyı artırır', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Sayac()));
  expect(find.text('0'), findsOneWidget);
  await tester.tap(find.byKey(const Key('artir')));
  await tester.pump();
  expect(find.text('1'), findsOneWidget);
});`,sources:[S.tapTest,S.widgetTest],minutes:22}),

 fl('fl-test','fl-test-form','Form testi','enterText ve doğrulama mesajı.',
 "Yazma alanlarını test ederken tester.enterText(finder, 'metin') kullanılır. Doğrulama hatası gibi görsel sonuçlar için önce eylemi yap, sonra pump() ile ekranı yenile ve find.text ile beklenen mesajı ara.\n\nİyi test, kullanıcının yaptığı adımları sırayla tekrarlar: yaz, bas, sonucu gör.",
 ['enterText ile alan doldurmak','Hata mesajını test etmek'],
 {example:F`
await tester.enterText(find.byType(TextField), 'a');
await tester.tap(find.text('Gönder'));
await tester.pump();
expect(find.text('En az 3 karakter'), findsOneWidget);`,task:"Tek alanlı bir form yaz: alan boşken veya 3 karakterden kısayken 'Gönder' düğmesi 'En az 3 karakter' hatasını göstersin; yeterliyse 'Tamam' yazsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Giris()));

class Giris extends StatefulWidget {
  const Giris({super.key});
  @override
  State<Giris> createState() => _GirisState();
}

class _GirisState extends State<Giris> {
  final c = TextEditingController();
  String? mesaj;
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Giris()));

class Giris extends StatefulWidget {
  const Giris({super.key});
  @override
  State<Giris> createState() => _GirisState();
}

class _GirisState extends State<Giris> {
  final c = TextEditingController();
  String? mesaj;

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  void gonder() {
    setState(() => mesaj = c.text.length < 3 ? 'En az 3 karakter' : 'Tamam');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            TextField(controller: c),
            ElevatedButton(onPressed: gonder, child: const Text('Gönder')),
            if (mesaj != null) Text(mesaj!),
          ],
        ),
      ),
    );
  }
}`,text:"Durum (mesaj) setState ile değişir ve ekranda koşullu bir Text olarak görünür. Controller’ı dispose’da bırakmak sızıntıyı önler.",
 hints:['mesaj null değilse Text(mesaj!) göster.','c.text.length < 3 kontrolü yap.'],
 wtest:F`
testWidgets('kısa metin hata verir', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Giris()));
  await tester.enterText(find.byType(TextField), 'a');
  await tester.tap(find.text('Gönder'));
  await tester.pump();
  expect(find.text('En az 3 karakter'), findsOneWidget);
});`,sources:[S.tapTest,S.testing],minutes:22}),

 fl('fl-platform','fl-asset-gorsel','Varlık ve görseller','Image.asset ve errorBuilder.',
 "Uygulamaya gömülen resimler, yazı tipleri gibi dosyalara asset denir. Önce pubspec.yaml içindeki flutter: bölümünde `assets:` altında dosya yolunu bildirirsin, sonra Image.asset('assets/logo.png') ile gösterirsin.\n\nDosya eksik ya da yanlışsa uygulama çökmesin diye errorBuilder ile yedek bir arayüz verebilirsin.",
 ['pubspec’te asset bildirmek','Image.asset ve errorBuilder kullanmak'],
 {example:F`
Image.asset(
  'assets/logo.png',
  width: 96,
  errorBuilder: (_, __, ___) => const Icon(Icons.image_not_supported),
)`,task:"'assets/logo.png' görselini 96 genişlikte gösteren bir ekran yaz. Dosya bulunamazsa errorBuilder ile image_not_supported ikonunu göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Logo()));

class Logo extends StatelessWidget {
  const Logo({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Logo()));

class Logo extends StatelessWidget {
  const Logo({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: Image.asset(
          'assets/logo.png',
          width: 96,
          errorBuilder: (context, error, stack) =>
              const Icon(Icons.image_not_supported, size: 48),
        ),
      ),
    );
  }
}`,text:"errorBuilder, görsel yüklenemediğinde çağrılır. Gerçek projede ayrıca pubspec.yaml’a şu bildirim eklenir: flutter: / assets: / - assets/logo.png (girintilere dikkat).",
 hints:['errorBuilder: (context, error, stack) => ...','pubspec’teki girinti YAML’da anlam taşır.'],
 wtest:'',sources:[S.assets],minutes:16}),

 fl('fl-platform','fl-platform-kanali','Platform kanalı (MethodChannel)','Dart’tan yerel koda çağrı.',
 "Flutter, Android ve iOS’a özgü bir özelliğe (örneğin pil seviyesi) doğrudan erişemez. Bunun için MethodChannel kullanılır: Dart tarafı kanala bir yöntem adıyla çağrı yollar, yerel taraf (Kotlin/Swift) yanıt verir.\n\nYerel taraf yoksa ya da yöntem tanınmazsa PlatformException ya da MissingPluginException fırlar; bu yüzden çağrıyı try/catch içine al.",
 ['MethodChannel ile çağrı yapmak','Hataları yakalamak'],
 {example:F`
const kanal = MethodChannel('ornek/pil');
final seviye = await kanal.invokeMethod<int>('pilSeviyesi');`,task:"'ornek/pil' kanalından 'pilSeviyesi' yöntemini çağıran bir yardımcı fonksiyon yaz. Hata olursa null döndürsün.",
 starter:F`
import 'package:flutter/services.dart';

const kanal = MethodChannel('ornek/pil');

Future<int?> pilSeviyesi() async {
  // TODO
  return null;
}

void main() async {
  print(await pilSeviyesi());
}`,sol:F`
import 'package:flutter/services.dart';

const kanal = MethodChannel('ornek/pil');

Future<int?> pilSeviyesi() async {
  try {
    return await kanal.invokeMethod<int>('pilSeviyesi');
  } on PlatformException {
    return null;
  } on MissingPluginException {
    return null;
  }
}`,text:"invokeMethod<int> dönüş tipini belirtir. Yerel taraf yazılmadıysa MissingPluginException oluşur; yakalayıp null döndürmek uygulamayı ayakta tutar. Çoğu zaman hazır bir paket (plugin) bu işi senin yerine yapar.",
 hints:['try { return await kanal.invokeMethod<int>(...); }','PlatformException ve MissingPluginException yakala.'],
 wtest:'',sources:[S.platform],minutes:20}),

 fl('fl-platform','fl-platform-ayirt','Platforma göre arayüz','defaultTargetPlatform ile dallanmak.',
 "Aynı kod bazı platformlarda farklı görünmek isteyebilir. foundation kütüphanesindeki defaultTargetPlatform değeri çalışılan platformu verir (android, iOS, windows…). dart:io’daki Platform sınıfı web’de çalışmaz; defaultTargetPlatform ise her yerde güvenlidir.\n\nBir switch ifadesi ile platforma özel metin ya da ikon seçebilirsin.",
 ['defaultTargetPlatform kullanmak','switch ile platforma göre seçim'],
 {example:F`
final ad = switch (defaultTargetPlatform) {
  TargetPlatform.iOS => 'iPhone',
  TargetPlatform.android => 'Android',
  _ => 'Diğer',
};`,task:"Platform adını Text olarak gösteren bir ekran yaz: iOS için 'iPhone', Android için 'Android', diğerleri için 'Diğer'.",
 starter:F`
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Platformum()));

class Platformum extends StatelessWidget {
  const Platformum({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Platformum()));

class Platformum extends StatelessWidget {
  const Platformum({super.key});
  @override
  Widget build(BuildContext context) {
    final ad = switch (defaultTargetPlatform) {
      TargetPlatform.iOS => 'iPhone',
      TargetPlatform.android => 'Android',
      _ => 'Diğer',
    };
    return Scaffold(body: Center(child: Text(ad)));
  }
}`,text:"switch ifadesi bir değer döndürür; _ kalan tüm durumları kapsar. Web’de çalışacak kodda dart:io yerine foundation’daki bu değeri tercih et.",
 hints:['final ad = switch (defaultTargetPlatform) { ... };','Son kol _ => ... olmalı.'],
 wtest:'',sources:[S.platform,S.responsive],minutes:16}),

 fl('fl-perf','fl-const-widget','const widget ile yeniden çizimi azaltmak','const kurucular ve kapsam.',
 "Bir widget const ise Flutter onu yeniden oluşturmak zorunda kalmaz; aynı örnek yeniden kullanılır. Ağaçtaki değişmeyen parçaları const yapmak, setState sırasında gereksiz işi azaltır.\n\nİkinci kural: setState’i mümkün olduğunca küçük bir widget’ta çağır. Büyük bir ekranı tek State’e koymak, her tıklamada hepsini yeniden kurar.",
 ['const widget’ın yararını anlamak','State’i küçük tutmak'],
 {example:F`
Column(children: [
  const Text('Sabit başlık'),
  SayacMetni(),   // sadece bu yeniden kurulur
])`,task:"Sabit bir başlık (const Text) ile altında kendi State’i olan küçük bir Sayac widget’ı yaz; düğmeye basınca yalnızca sayı değişsin.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Ekran()));

class Ekran extends StatelessWidget {
  const Ekran({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}

class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int n = 0;
  @override
  Widget build(BuildContext context) => const SizedBox();
}`,sol:F`
void main() => runApp(const MaterialApp(home: Ekran()));

class Ekran extends StatelessWidget {
  const Ekran({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Sabit başlık'),
            Sayac(),
          ],
        ),
      ),
    );
  }
}

class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int n = 0;
  @override
  Widget build(BuildContext context) {
    return TextButton(
      onPressed: () => setState(() => n++),
      child: Text('Sayı: §n'),
    );
  }
}`,text:"setState yalnızca _SayacState’in build’ini yeniden çalıştırır. Üstteki Ekran ve const Text yeniden kurulmaz. Analiz aracı prefer_const_constructors uyarısı vererek const eklemeni hatırlatır.",
 hints:['Ekran’ı const Scaffold ile yaz, içindeki parçalar da const olsun.','setState sadece Sayac içinde çağrılsın.'],
 wtest:'',sources:[S.perf],minutes:18}),

 fl('fl-perf','fl-builder-listeler','Uzun listelerde builder','ListView.builder ile tembel üretim.',
 "ListView(children: [...]) tüm öğeleri baştan oluşturur. Binlerce öğede bu yavaştır. ListView.builder yalnızca ekranda görünen öğeleri üretir (lazy). itemCount toplam sayıyı, itemBuilder her sıranın widget’ını belirler.\n\nAynı fikir GridView.builder için de geçerlidir.",
 ['ListView.builder kullanmak','itemCount ve itemBuilder’ı tanımak'],
 {example:F`
ListView.builder(
  itemCount: 1000,
  itemBuilder: (context, i) => ListTile(title: Text('Öğe §i')),
)`,task:"1000 öğeli ListView.builder yaz; her satır 'Satır 0', 'Satır 1' … şeklinde ListTile olsun.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Uzun()));

class Uzun extends StatelessWidget {
  const Uzun({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Uzun()));

class Uzun extends StatelessWidget {
  const Uzun({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ListView.builder(
        itemCount: 1000,
        itemBuilder: (context, i) => ListTile(title: Text('Satır §i')),
      ),
    );
  }
}`,text:"itemBuilder yalnızca görünür satırlar için çağrılır; kaydırdıkça yeni satırlar üretilir. Bu yüzden 1000 öğe bile akıcıdır.",
 hints:['ListView.builder(itemCount: ..., itemBuilder: (context, i) => ...)','Metinde \'Satır §i\' enterpolasyonu kullan.'],
 wtest:'',sources:[S.listview,S.perf],minutes:16}),

 fl('fl-perf','fl-erisilebilirlik','Erişilebilirlik: Semantics','Ekran okuyucu için anlam eklemek.',
 "Erişilebilirlik, ekran okuyucu (TalkBack, VoiceOver) kullanan kişilerin de uygulamayı kullanabilmesidir. Metinli widget’lar çoğunlukla kendiliğinden okunur; ama yalnızca ikon olan düğmelerde açıklama gerekir.\n\nIconButton’ın tooltip alanı hem uzun basınca ipucu gösterir hem de okuyucuya ad verir. Daha genel durumlarda Semantics(label: ...) widget’ı kullanılır. Ayrıca dokunma hedefi en az yaklaşık 48×48 olmalıdır.",
 ['tooltip ve Semantics kullanmak','Yalnızca ikonlu düğmeye ad vermek'],
 {example:F`
IconButton(
  tooltip: 'Sepete ekle',
  onPressed: () {},
  icon: const Icon(Icons.add_shopping_cart),
)`,task:"AppBar’da 'Paylaş' tooltip’i olan bir IconButton (Icons.share) ve gövdede Semantics(label: 'Hoş geldin görseli') ile sarılmış bir Icon (Icons.waving_hand) göster.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Erisim()));

class Erisim extends StatelessWidget {
  const Erisim({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Erisim()));

class Erisim extends StatelessWidget {
  const Erisim({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Erişilebilir'),
        actions: [
          IconButton(
            tooltip: 'Paylaş',
            onPressed: () {},
            icon: const Icon(Icons.share),
          ),
        ],
      ),
      body: Center(
        child: Semantics(
          label: 'Hoş geldin görseli',
          child: const Icon(Icons.waving_hand, size: 64),
        ),
      ),
    );
  }
}`,text:"Ekran okuyucu 'Paylaş' ve 'Hoş geldin görseli' ifadelerini okur. Etiket, ikonun ne yaptığını ya da neyi gösterdiğini kısa ve açık söylemelidir.",
 hints:['IconButton(tooltip: ...)','Semantics(label: ..., child: ...)'],
 wtest:'',sources:[S.a11y],minutes:18}),

 fl('fl-yayin','fl-surum-modlari','Debug ve release modları','kDebugMode, kReleaseMode, sürüm.',
 "Flutter üç modda çalışır: debug (geliştirme, hot reload var, yavaş), profile (performans ölçümü) ve release (yayın, en hızlı). Performansı yalnızca profile/release’te ölç.\n\nfoundation içindeki kDebugMode ve kReleaseMode sabitleri hangi modda olduğunu söyler; geliştirme ayrıntılarını yalnızca debug’da göstermek için kullanılır. Sürüm numarası pubspec.yaml’daki version: 1.0.0+1 satırından gelir (ad+yapı numarası).",
 ['Üç çalışma modunu ayırmak','kDebugMode ile koşullu gösterim'],
 {example:F`
if (kDebugMode) {
  debugPrint('Yalnızca geliştirirken görünür');
}`,task:"Debug modundaysa ekranda 'DEBUG' etiketi, değilse 'SÜRÜM' yazan bir Text göstersin.",
 starter:F`
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Mod()));

class Mod extends StatelessWidget {
  const Mod({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Mod()));

class Mod extends StatelessWidget {
  const Mod({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text(kDebugMode ? 'DEBUG' : 'SÜRÜM')),
    );
  }
}`,text:"kDebugMode derleme zamanında bilinen bir sabittir; release derlemesinde debug dalı koddan tamamen çıkarılır. Yayın için örnek komutlar: flutter build apk (Android), flutter build ipa (iOS).",
 hints:['Text(kDebugMode ? ... : ...)','kDebugMode, foundation.dart içindedir.'],
 wtest:'',sources:[S.release,S.perf],minutes:16}),

 fl('fl-yayin','fl-hata-yakalama','Hata yakalama','FlutterError.onError ve ErrorWidget.',
 "Yayındaki bir uygulamada beklenmeyen hataları kaydetmek önemlidir. Flutter çerçevesi içindeki hatalar FlutterError.onError’a gider; burada günlüğe yazabilir ya da bir raporlama servisine gönderebilirsin.\n\nÇizim sırasında bir widget hata verirse, release modda kullanıcıya gri bir kutu görünür. ErrorWidget.builder ile bunu daha anlaşılır bir mesajla değiştirebilirsin.",
 ['FlutterError.onError’ı ayarlamak','ErrorWidget.builder’ı özelleştirmek'],
 {example:F`
FlutterError.onError = (ayrinti) {
  debugPrint('Hata: §{ayrinti.exceptionAsString()}');
};`,task:"main içinde FlutterError.onError ile hatayı debugPrint’e yazdır ve ErrorWidget.builder ile 'Bir şeyler ters gitti' metni gösteren bir widget döndür.",
 starter:F`
import 'package:flutter/material.dart';

void main() {
  // TODO: hata yakalayıcıları kur
  runApp(const MaterialApp(home: Scaffold(body: Center(child: Text('Hazır')))));
}`,sol:F`
void main() {
  FlutterError.onError = (ayrinti) {
    debugPrint('Hata: §{ayrinti.exceptionAsString()}');
  };
  ErrorWidget.builder = (ayrinti) {
    return const Center(child: Text('Bir şeyler ters gitti'));
  };
  runApp(const MaterialApp(home: Scaffold(body: Center(child: Text('Hazır')))));
}`,text:"Bu iki ayar runApp’tan önce yapılır. Gerçek projelerde onError içinde hata, Crashlytics ya da Sentry gibi bir servise de yollanır.",
 hints:['FlutterError.onError = (ayrinti) { ... };','ErrorWidget.builder = (ayrinti) { return ...; };'],
 wtest:'',sources:[S.release],minutes:18}),

 fl('fl-yayin','fl-final-proje','Final: yapılacaklar uygulaması','Form, liste ve durum bir arada.',
 "Bu son derste öğrendiklerini birleştirirsin: TextField ile giriş, ListView.builder ile liste, setState ile durum, Dismissible ile kaydırarak silme ve Key kullanımı.\n\nUygulama: bir görev yazılır, Ekle’ye basılır, görev listeye eklenir; satır sağa/sola kaydırılınca silinir. Bu, gerçek projelerin küçük bir özetidir.",
 ['Form + liste + durumu birleştirmek','Dismissible ile silme'],
 {example:F`
Dismissible(
  key: ValueKey(gorev),
  onDismissed: (_) => setState(() => liste.remove(gorev)),
  child: ListTile(title: Text(gorev)),
)`,task:"Yapılacaklar uygulamasını yaz: bir TextField ve 'Ekle' düğmesi; eklenen görevler ListView.builder ile listelenir; her görev Dismissible ile kaydırılarak silinebilir.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Gorevler()));

class Gorevler extends StatefulWidget {
  const Gorevler({super.key});
  @override
  State<Gorevler> createState() => _GorevlerState();
}

class _GorevlerState extends State<Gorevler> {
  final c = TextEditingController();
  final liste = <String>[];
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Gorevler()));

class Gorevler extends StatefulWidget {
  const Gorevler({super.key});
  @override
  State<Gorevler> createState() => _GorevlerState();
}

class _GorevlerState extends State<Gorevler> {
  final c = TextEditingController();
  final liste = <String>[];

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  void ekle() {
    final metin = c.text.trim();
    if (metin.isEmpty) return;
    setState(() => liste.add(metin));
    c.clear();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Görevler')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                Expanded(child: TextField(controller: c)),
                const SizedBox(width: 8),
                ElevatedButton(onPressed: ekle, child: const Text('Ekle')),
              ],
            ),
          ),
          Expanded(
            child: ListView.builder(
              itemCount: liste.length,
              itemBuilder: (context, i) {
                final gorev = liste[i];
                return Dismissible(
                  key: ValueKey('§gorev-§i'),
                  onDismissed: (_) => setState(() => liste.removeAt(i)),
                  child: ListTile(title: Text(gorev)),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}`,text:"Durum liste ve controller’dır; her değişiklik setState ile ekrana yansır. Dismissible her öğe için benzersiz bir Key ister. Boş metin eklenmez ve ekledikten sonra alan temizlenir.",
 hints:['Row içinde Expanded(child: TextField(...)) kullan.','Dismissible için ValueKey ver.','Boş metni ekleme.'],
 wtest:F`
testWidgets('görev eklenir', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Gorevler()));
  await tester.enterText(find.byType(TextField), 'Süt al');
  await tester.tap(find.text('Ekle'));
  await tester.pump();
  expect(find.text('Süt al'), findsOneWidget);
});`,sources:[S.listview,S.textfield,S.state],minutes:30,xp:80}),
]
