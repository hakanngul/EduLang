import {F,fl,flSources as S} from './flutter-helpers.mjs'
// Modül 9-12: Navigasyon, Animasyon, Ağ ve veri, Mimari
export const flModulesC=[
 ['fl-nav','Navigasyon'],['fl-anim','Animasyon'],['fl-ag','Ağ ve veri'],['fl-mimari','Mimari'],
]
export const FC=[
 fl('fl-nav','fl-navigator-temel','Navigator: push ve pop','Ekranlar arasında gidip gelmek.',
 "Flutter’da ekranlara route denir ve Navigator bunları bir yığın (stack) olarak yönetir. Navigator.push yeni bir ekranı yığının üstüne koyar, Navigator.pop üstteki ekranı kaldırarak geri döner. Material uygulamalarında AppBar, geri düğmesini senin yerine ekler.\n\nYeni ekran MaterialPageRoute ile sarılır; builder fonksiyonu o ekranın widget’ını döndürür.",
 ['push ve pop ile ekran değiştirmek','MaterialPageRoute’un görevini bilmek'],
 {example:F`
Navigator.push(context,
  MaterialPageRoute(builder: (_) => const Detay()));
Navigator.pop(context);`,task:"Ana ekranda 'Detaya git' düğmesi olsun; basınca Detay ekranı açılsın. Detay ekranında 'Geri dön' düğmesi Navigator.pop çağırsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Ana()));

class Ana extends StatelessWidget {
  const Ana({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(body: Center(child: ElevatedButton(onPressed: () {}, child: const Text('Detaya git'))));
  }
}

class Detay extends StatelessWidget {
  const Detay({super.key});
  @override
  Widget build(BuildContext context) {
    return const Scaffold(body: Center(child: Text('Detay')));
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Ana()));

class Ana extends StatelessWidget {
  const Ana({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: ElevatedButton(
          onPressed: () => Navigator.push(
            context,
            MaterialPageRoute(builder: (_) => const Detay()),
          ),
          child: const Text('Detaya git'),
        ),
      ),
    );
  }
}

class Detay extends StatelessWidget {
  const Detay({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Detay')),
      body: Center(
        child: ElevatedButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Geri dön'),
        ),
      ),
    );
  }
}`,text:"push, builder’ın döndürdüğü ekranı yığına ekler; pop onu kaldırır. context, Navigator’ı bulmak için gereklidir, bu yüzden butonun onPressed’i içinde build’in context’ini kullanırız.",
 hints:['Navigator.push(context, MaterialPageRoute(...)) kullan.','Geri dönmek için Navigator.pop(context).'],sources:[S.nav],minutes:18}),

 fl('fl-nav','fl-rota-adlari','Adlandırılmış rotalar','routes haritası ve onGenerateRoute.',
 "Çok ekranlı uygulamada her ekrana bir ad (yol) vermek düzen sağlar. MaterialApp’in routes parametresi ad–builder haritasıdır; initialRoute ilk açılacak ekranı seçer. Navigator.pushNamed(context, '/ayarlar') ile rotaya gidersin.\n\nResmî belgeler, karmaşık uygulamalar ve web bağlantıları için Router tabanlı çözümleri (go_router gibi) önerir; ancak temel mantık aynıdır: ad ver, ada göre git.",
 ['routes ve initialRoute kullanmak','pushNamed ile gezinmek'],
 {example:F`
MaterialApp(
  initialRoute: '/',
  routes: {'/': (_) => const Ana(), '/ayarlar': (_) => const Ayarlar()},
)`,task:"İki rotalı uygulama yaz: '/' (Ana) ve '/ayarlar' (Ayarlar). Ana ekrandaki düğme Navigator.pushNamed(context, '/ayarlar') çağırsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp());

class Ana extends StatelessWidget {
  const Ana({super.key});
  @override
  Widget build(BuildContext context) => const Scaffold(body: Center(child: Text('Ana')));
}

class Ayarlar extends StatelessWidget {
  const Ayarlar({super.key});
  @override
  Widget build(BuildContext context) => const Scaffold(body: Center(child: Text('Ayarlar')));
}`,sol:F`
void main() {
  runApp(MaterialApp(
    initialRoute: '/',
    routes: {
      '/': (_) => const Ana(),
      '/ayarlar': (_) => const Ayarlar(),
    },
  ));
}

class Ana extends StatelessWidget {
  const Ana({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: ElevatedButton(
          onPressed: () => Navigator.pushNamed(context, '/ayarlar'),
          child: const Text('Ayarlar'),
        ),
      ),
    );
  }
}

class Ayarlar extends StatelessWidget {
  const Ayarlar({super.key});
  @override
  Widget build(BuildContext context) =>
      const Scaffold(body: Center(child: Text('Ayarlar')));
}`,text:"routes haritasında '/' varsa home vermemelisin; ikisi birlikte olmaz. Rota adlarını sabitlere (static const) koymak yazım hatalarını önler.",
 hints:['routes bir Map<String, WidgetBuilder>’dır.','home ve routes’taki "/" aynı anda kullanılmaz.'],sources:[S.namedRoutes,S.nav],minutes:18}),

 fl('fl-nav','fl-veri-gecirme','Ekranlar arası veri','Kurucu ile veri gönder, pop ile sonuç al.',
 "Yeni ekrana veri göndermenin en basit yolu, hedef widget’ın kurucusuna parametre vermektir. Geri dönerken bir sonuç iletmek için Navigator.pop(context, değer) kullanılır; push ise bir Future döndürür ve await ile bu sonucu alırsın.\n\nasync fonksiyonda context kullanırken, await’ten sonra widget’ın hâlâ ekranda olduğunu kontrol etmelisin (context.mounted).",
 ['Kurucu ile veri aktarmak','pop ile sonuç döndürmek'],
 {example:F`
final secim = await Navigator.push<String>(context,
  MaterialPageRoute(builder: (_) => const Secim()));`,task:"Secim ekranı iki düğme göstersin: 'Elma' ve 'Armut'; basılınca Navigator.pop ile o metni döndürsün. Ana ekran push'u await etsin ve dönen değeri bir Text'te göstersin (State kullan).",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Ana()));

class Ana extends StatefulWidget {
  const Ana({super.key});
  @override
  State<Ana> createState() => _AnaState();
}

class _AnaState extends State<Ana> {
  String _sonuc = 'Henüz seçilmedi';
  @override
  Widget build(BuildContext context) {
    return Scaffold(body: Center(child: Text(_sonuc)));
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Ana()));

class Ana extends StatefulWidget {
  const Ana({super.key});
  @override
  State<Ana> createState() => _AnaState();
}

class _AnaState extends State<Ana> {
  String _sonuc = 'Henüz seçilmedi';

  Future<void> _sec() async {
    final secim = await Navigator.push<String>(
      context,
      MaterialPageRoute(builder: (_) => const Secim()),
    );
    if (!mounted || secim == null) return;
    setState(() => _sonuc = secim);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Center(child: Text(_sonuc)),
          ElevatedButton(onPressed: _sec, child: const Text('Seç')),
        ],
      ),
    );
  }
}

class Secim extends StatelessWidget {
  const Secim({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          ElevatedButton(onPressed: () => Navigator.pop(context, 'Elma'), child: const Text('Elma')),
          ElevatedButton(onPressed: () => Navigator.pop(context, 'Armut'), child: const Text('Armut')),
        ],
      ),
    );
  }
}`,text:"await’ten sonra State.mounted kontrolü, ekran kapanmışsa setState çağırmayı önler. Geri tuşuyla dönülürse sonuç null olur; bu durumu da ele almak gerekir.",
 hints:['Navigator.push<String> bir Future<String?> döndürür.','await sonrası mounted kontrolü yap.'],sources:[S.passData,S.nav],minutes:22}),

 fl('fl-anim','fl-implicit','Örtük animasyonlar','AnimatedContainer ve arkadaşları.',
 "Örtük (implicit) animasyonlar, bir özellik değiştiğinde eski değerden yeniye geçişi senin yerine canlandırır. AnimatedContainer, AnimatedOpacity, AnimatedAlign gibi widget’larda yalnızca duration ve hedef değerleri verirsin; geçişi Flutter yönetir.\n\nBu, animasyona başlamanın en kolay yoludur: setState ile hedefi değiştir, gerisi otomatik.",
 ['Örtük animasyonun mantığını anlamak','AnimatedContainer kullanmak'],
 {example:F`
AnimatedContainer(
  duration: const Duration(milliseconds: 300),
  width: genis ? 200 : 100,
  color: Colors.pink,
)`,task:"Dokununca genişliği 100 ile 200 arasında değişen, 400 ms süren bir AnimatedContainer yap. GestureDetector ile dokunmayı yakala, bir bool'u setState ile çevir.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Kutu()));

class Kutu extends StatefulWidget {
  const Kutu({super.key});
  @override
  State<Kutu> createState() => _KutuState();
}

class _KutuState extends State<Kutu> {
  bool _genis = false;
  @override
  Widget build(BuildContext context) {
    return const Scaffold();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Kutu()));

class Kutu extends StatefulWidget {
  const Kutu({super.key});
  @override
  State<Kutu> createState() => _KutuState();
}

class _KutuState extends State<Kutu> {
  bool _genis = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: GestureDetector(
          onTap: () => setState(() => _genis = !_genis),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 400),
            width: _genis ? 200 : 100,
            height: 100,
            color: Colors.pink,
          ),
        ),
      ),
    );
  }
}`,text:"AnimatedContainer, build her yeniden çalıştığında yeni width değerini eskisiyle karşılaştırır ve aradaki değerleri 400 ms boyunca üretir. curve parametresiyle hızlanma eğrisini de seçebilirsin.",
 hints:['duration zorunludur.','Tıklayınca _genis değerini tersine çevir.'],sources:[S.implicit,S.anim],minutes:18}),

 fl('fl-anim','fl-tween-explicit','AnimationController ve Tween','Animasyonu elle yönetmek.',
 "Daha fazla kontrol gerektiğinde açık (explicit) animasyon kullanılır. AnimationController zamanı üretir (0.0 ile 1.0 arası); Tween bu değeri istediğin aralığa (ör. 0 ile 300 piksel) çevirir. Controller bir TickerProvider ister; State sınıfına SingleTickerProviderStateMixin ekleyerek bunu sağlarsın.\n\nController dispose edilmelidir. AnimatedBuilder, her kare değiştiğinde yalnızca ilgili alt ağacı yeniden çizer.",
 ['AnimationController kurmak','Tween ve AnimatedBuilder kullanmak'],
 {example:F`
_c = AnimationController(vsync: this, duration: const Duration(seconds: 1))
  ..repeat(reverse: true);
final boyut = Tween<double>(begin: 50, end: 150).animate(_c);`,task:"1 saniyelik, ileri-geri tekrar eden bir animasyon yaz: Container'ın boyutu 50 ile 150 arasında gidip gelsin. AnimationController, Tween ve AnimatedBuilder kullan; dispose'ta controller'ı kapat.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Nefes()));

class Nefes extends StatefulWidget {
  const Nefes({super.key});
  @override
  State<Nefes> createState() => _NefesState();
}

class _NefesState extends State<Nefes> {
  @override
  Widget build(BuildContext context) => const Scaffold();
}`,sol:F`
void main() => runApp(const MaterialApp(home: Nefes()));

class Nefes extends StatefulWidget {
  const Nefes({super.key});
  @override
  State<Nefes> createState() => _NefesState();
}

class _NefesState extends State<Nefes> with SingleTickerProviderStateMixin {
  late final AnimationController _c;
  late final Animation<double> _boyut;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(vsync: this, duration: const Duration(seconds: 1))
      ..repeat(reverse: true);
    _boyut = Tween<double>(begin: 50, end: 150).animate(_c);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: AnimatedBuilder(
          animation: _boyut,
          builder: (context, _) => Container(
            width: _boyut.value,
            height: _boyut.value,
            color: Colors.pink,
          ),
        ),
      ),
    );
  }
}`,text:"vsync: this, ekran kapalıyken gereksiz kare üretilmesini engeller. repeat(reverse: true) animasyonu sonsuza kadar ileri-geri oynatır; dispose’ta controller kapatılmazsa sızıntı olur.",
 hints:['State sınıfına with SingleTickerProviderStateMixin ekle.','Tween(...).animate(controller) bir Animation döndürür.'],sources:[S.explicit,S.anim],minutes:25}),

 fl('fl-anim','fl-gecis-animasyonlari','Hero ve AnimatedSwitcher','Ekran geçişi ve içerik değişimi.',
 "AnimatedSwitcher, child değiştiğinde eski widget’ı söndürüp yenisini görünür kılar; yeni child’ın farklı bir key’i olmalıdır ki Flutter değiştiğini anlasın. Hero ise iki ekranda aynı tag’e sahip widget’ı ekran geçişi sırasında uçurarak taşır.\n\nİkisi de az kodla göz alıcı sonuç verir; tag veya key çakışırsa animasyon çalışmaz.",
 ['AnimatedSwitcher’da key’in önemini bilmek','Hero tag eşleşmesini anlamak'],
 {example:F`
AnimatedSwitcher(
  duration: const Duration(milliseconds: 300),
  child: Text('§sayi', key: ValueKey(sayi)),
)`,task:"Sayaç düğmesine her basışta artan sayıyı AnimatedSwitcher içinde göster. Text'e ValueKey(sayi) ver ki geçiş animasyonu çalışsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Sayac()));

class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int _sayi = 0;
  @override
  Widget build(BuildContext context) => const Scaffold();
}`,sol:F`
void main() => runApp(const MaterialApp(home: Sayac()));

class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int _sayi = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 300),
          child: Text('§_sayi', key: ValueKey(_sayi), style: const TextStyle(fontSize: 48)),
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => _sayi++),
        child: const Icon(Icons.add),
      ),
    );
  }
}`,text:"Key aynı kalsaydı AnimatedSwitcher yeni widget’ı eskisinin güncellenmiş hâli sanır ve geçiş oynatmazdı. ValueKey(_sayi) her değerde farklı olduğu için geçiş çalışır.",
 hints:['Text widget’ına key: ValueKey(...) ver.','setState içinde sayıyı artır.'],sources:[S.implicit,S.anim],minutes:18}),

 fl('fl-ag','fl-future-async','Future, async ve await','Beklenen değerlerle çalışmak.',
 "Ağ isteği, dosya okuma gibi uzun süren işler Future döndürür. async fonksiyon içinde await, sonucu gelene kadar o fonksiyonu bekletir ama arayüzü dondurmaz. Hata olursa try/catch ile yakalanır.\n\nGerçek bir ağ yerine Future.delayed kullanarak istek gecikmesini taklit edebilirsin; mantık aynıdır.",
 ['Future ve async/await kullanmak','Hataları try/catch ile yakalamak'],
 {example:F`
Future<String> getir() async {
  await Future.delayed(const Duration(seconds: 1));
  return 'veri';
}`,task:"Future<int> sayiGetir(bool basarili) yaz: 300 ms bekledikten sonra başarılıysa 42 döndürsün, değilse Exception('hata') fırlatsın. Bir ekranda düğmeye basınca sonucu göster, hata olursa 'Hata oluştu' yazdır.",
 starter:F`
import 'package:flutter/material.dart';

Future<int> sayiGetir(bool basarili) async {
  return 0;
}

void main() => runApp(const MaterialApp(home: Scaffold()));`,sol:F`
Future<int> sayiGetir(bool basarili) async {
  await Future.delayed(const Duration(milliseconds: 300));
  if (!basarili) throw Exception('hata');
  return 42;
}

void main() => runApp(const MaterialApp(home: Ekran()));

class Ekran extends StatefulWidget {
  const Ekran({super.key});
  @override
  State<Ekran> createState() => _EkranState();
}

class _EkranState extends State<Ekran> {
  String _metin = 'Hazır';

  Future<void> _yukle(bool ok) async {
    try {
      final s = await sayiGetir(ok);
      if (!mounted) return;
      setState(() => _metin = 'Sonuç: §s');
    } catch (_) {
      if (!mounted) return;
      setState(() => _metin = 'Hata oluştu');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(_metin),
          ElevatedButton(onPressed: () => _yukle(true), child: const Text('Başarılı')),
          ElevatedButton(onPressed: () => _yukle(false), child: const Text('Hatalı')),
        ],
      ),
    );
  }
}`,text:"async fonksiyonlar her zaman Future döndürür. throw edilen hata, await eden yerde try/catch ile yakalanır. Her await’ten sonra mounted kontrolü yapmak iyi bir alışkanlıktır.",
 hints:['Future.delayed ile bekleme yap.','try/catch içinde await kullan.'],sources:[S.futures],minutes:22}),

 fl('fl-ag','fl-json','JSON ve model sınıfları','jsonDecode ile veriyi nesneye çevirmek.',
 "Ağdan gelen veri çoğunlukla JSON metnidir. dart:convert içindeki jsonDecode bunu Map ve List yapılarına çevirir. Tür güvenliği için bu Map’i bir model sınıfına dönüştüren fromJson fabrikası yazılır.\n\nKüçük projelerde elle yazmak yeterlidir; büyüdüğünde json_serializable gibi kod üreticiler tercih edilir.",
 ['jsonDecode kullanmak','fromJson ile model üretmek'],
 {example:F`
final map = jsonDecode('{"ad":"Ayşe","yas":30}') as Map<String, dynamic>;`,task:"Kisi sınıfı yaz (ad: String, yas: int) ve factory Kisi.fromJson(Map<String, dynamic>) ekle. Bir JSON metnini çözüp 'Ayşe (30)' biçiminde bir Text'te göster.",
 starter:F`
import 'dart:convert';
import 'package:flutter/material.dart';

class Kisi {
  Kisi(this.ad, this.yas);
  final String ad;
  final int yas;
}

void main() => runApp(const MaterialApp(home: Scaffold()));`,sol:F`
import 'dart:convert';
import 'package:flutter/material.dart';

class Kisi {
  Kisi(this.ad, this.yas);
  final String ad;
  final int yas;

  factory Kisi.fromJson(Map<String, dynamic> json) =>
      Kisi(json['ad'] as String, json['yas'] as int);
}

void main() {
  final kisi = Kisi.fromJson(
    jsonDecode('{"ad":"Ayşe","yas":30}') as Map<String, dynamic>,
  );
  runApp(MaterialApp(
    home: Scaffold(body: Center(child: Text('§{kisi.ad} (§{kisi.yas})'))),
  ));
}`,text:"jsonDecode dynamic döndürür; as ile beklenen türe çevirmek hataları erkene taşır. Alan eksik veya tür yanlışsa bu noktada istisna oluşur, arayüze bozuk veri sızmaz.",
 hints:['jsonDecode sonucunu Map<String, dynamic> olarak çevir.','factory kurucu içinde alanları json[...] ile oku.'],sources:[S.json],minutes:20}),

 fl('fl-ag','fl-stream','Stream ve StreamBuilder','Zamana yayılan veri akışı.',
 "Future tek bir değer verir, Stream ise zaman içinde birçok değer üretir (ör. her saniye bir sayı, bir soket mesajı). StreamBuilder, akıştan her yeni değer geldiğinde kendini yeniden çizer; snapshot.hasData ile değerin gelip gelmediğini kontrol edersin.\n\nStream.periodic basit bir sayaç akışı üretmek için uygundur.",
 ['Future ile Stream farkını bilmek','StreamBuilder kullanmak'],
 {example:F`
final akis = Stream<int>.periodic(const Duration(seconds: 1), (i) => i);`,task:"Her saniye 0, 1, 2… üreten bir Stream<int> kur ve StreamBuilder ile ekranda göster. Veri gelmediyse 'Bekleniyor…' yaz.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold()));`,sol:F`
void main() => runApp(const MaterialApp(home: Zamanlayici()));

class Zamanlayici extends StatelessWidget {
  const Zamanlayici({super.key});

  @override
  Widget build(BuildContext context) {
    final akis = Stream<int>.periodic(const Duration(seconds: 1), (i) => i);
    return Scaffold(
      body: Center(
        child: StreamBuilder<int>(
          stream: akis,
          builder: (context, snapshot) {
            if (!snapshot.hasData) return const Text('Bekleniyor…');
            return Text('Saniye: §{snapshot.data}');
          },
        ),
      ),
    );
  }
}`,text:"Akışı build içinde oluşturmak her yeniden çizimde yeni akış yaratır; gerçek uygulamada akışı State’te veya bir üst katmanda bir kez oluştur. Burada ders sadeliği için build içinde kurulmuştur.",
 hints:['Stream<int>.periodic(Duration, (i) => i) kullan.','snapshot.hasData ile kontrol et.'],sources:[S.streamBuilder],minutes:20}),

 fl('fl-mimari','fl-katmanlar','Katmanlı mimari','Arayüzü veriden ayırmak.',
 "Uygulama büyüdükçe arayüz kodunu veri ve iş mantığından ayırmak gerekir. Resmî mimari önerisi katmanlıdır: UI (view) katmanı ekranları çizer; ViewModel durumu ve ekran mantığını tutar; Repository veriye erişimi soyutlar. Her katman yalnızca bir alttakini bilir.\n\nBöylece ekran, verinin nereden geldiğini (ağ, veritabanı, sahte veri) bilmez ve test etmek kolaylaşır.",
 ['UI, ViewModel ve Repository rollerini ayırmak','Katman bağımlılık yönünü anlamak'],
 {example:F`
class UrunRepository {
  Future<List<String>> getir() async => ['Elma', 'Armut'];
}`,task:"UrunRepository (getir: Future<List<String>>) yaz; bir ChangeNotifier olan UrunViewModel bunu çağırıp urunler listesini tutsun ve notifyListeners çağırsın. Ekran ListenableBuilder ile listeyi göstersin.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold()));`,sol:F`
class UrunRepository {
  Future<List<String>> getir() async {
    await Future.delayed(const Duration(milliseconds: 200));
    return ['Elma', 'Armut', 'Muz'];
  }
}

class UrunViewModel extends ChangeNotifier {
  UrunViewModel(this._repo);
  final UrunRepository _repo;
  List<String> urunler = [];

  Future<void> yukle() async {
    urunler = await _repo.getir();
    notifyListeners();
  }
}

void main() => runApp(const MaterialApp(home: UrunEkrani()));

class UrunEkrani extends StatefulWidget {
  const UrunEkrani({super.key});
  @override
  State<UrunEkrani> createState() => _UrunEkraniState();
}

class _UrunEkraniState extends State<UrunEkrani> {
  final _vm = UrunViewModel(UrunRepository());

  @override
  void initState() {
    super.initState();
    _vm.yukle();
  }

  @override
  void dispose() {
    _vm.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ListenableBuilder(
        listenable: _vm,
        builder: (context, _) => ListView(
          children: [for (final u in _vm.urunler) ListTile(title: Text(u))],
        ),
      ),
    );
  }
}`,text:"UI yalnızca ViewModel’i, ViewModel yalnızca Repository’yi bilir. Repository’yi sahte (fake) bir sürümle değiştirerek ekranı ağ olmadan test edebilirsin.",
 hints:['ViewModel, ChangeNotifier’dan türesin.','ListenableBuilder, listenable değiştikçe yeniden çizer.'],sources:[S.arch],minutes:28}),

 fl('fl-mimari','fl-degismez-model','Değişmez model ve copyWith','Güvenli durum güncellemesi.',
 "Model sınıflarını değişmez (immutable) yapmak, durumun beklenmedik yerlerde değişmesini önler. Tüm alanlar final olur; güncelleme gerektiğinde copyWith yöntemi, değişen alanlarla yeni bir kopya üretir.\n\nDeğişmez modeller, state management çözümlerinde durumun değiştiğini anlamayı da kolaylaştırır.",
 ['final alanlı model yazmak','copyWith yazmak'],
 {example:F`
class Ayar {
  const Ayar({required this.koyu});
  final bool koyu;
  Ayar copyWith({bool? koyu}) => Ayar(koyu: koyu ?? this.koyu);
}`,task:"Gorev sınıfı yaz (baslik: String, bitti: bool). copyWith ekle. Bir görev listesi göster; satıra dokununca o görevi bitti=true olan kopyasıyla değiştir ve üstü çizili göster.",
 starter:F`
import 'package:flutter/material.dart';

class Gorev {
  const Gorev(this.baslik, this.bitti);
  final String baslik;
  final bool bitti;
}

void main() => runApp(const MaterialApp(home: Scaffold()));`,sol:F`
class Gorev {
  const Gorev(this.baslik, this.bitti);
  final String baslik;
  final bool bitti;

  Gorev copyWith({String? baslik, bool? bitti}) =>
      Gorev(baslik ?? this.baslik, bitti ?? this.bitti);
}

void main() => runApp(const MaterialApp(home: Liste()));

class Liste extends StatefulWidget {
  const Liste({super.key});
  @override
  State<Liste> createState() => _ListeState();
}

class _ListeState extends State<Liste> {
  List<Gorev> _gorevler = const [Gorev('Süt al', false), Gorev('Kod yaz', false)];

  void _bitir(int i) {
    setState(() {
      final yeni = [..._gorevler];
      yeni[i] = yeni[i].copyWith(bitti: true);
      _gorevler = yeni;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: ListView.builder(
        itemCount: _gorevler.length,
        itemBuilder: (context, i) {
          final g = _gorevler[i];
          return ListTile(
            title: Text(
              g.baslik,
              style: TextStyle(decoration: g.bitti ? TextDecoration.lineThrough : null),
            ),
            onTap: () => _bitir(i),
          );
        },
      ),
    );
  }
}`,text:"Eski nesneyi değiştirmek yerine yeni bir kopya oluşturup listeyi de yeni bir liste ile değiştirdik. ?? operatörü, verilmeyen alanlar için eski değeri korur.",
 hints:['copyWith opsiyonel (nullable) parametreler alır.','Listeyi kopyalayıp elemanı değiştir.'],sources:[S.arch,S.state],minutes:22}),

 fl('fl-mimari','fl-bagimlilik-enjeksiyonu','Bağımlılık enjeksiyonu','Bağımlılıkları dışarıdan vermek.',
 "Bir sınıf ihtiyaç duyduğu nesneleri kendi içinde oluşturmak yerine kurucu parametresi olarak alırsa (bağımlılık enjeksiyonu), onu farklı gerçeklemelerle kullanabilirsin: gerçek ağ istemcisi ya da test için sahte bir sürüm.\n\nBunun için bir soyut sınıf (arayüz) tanımlanır; hem gerçek hem sahte gerçekleme onu uygular.",
 ['Soyut sınıfla arayüz tanımlamak','Bağımlılığı kurucudan vermek'],
 {example:F`
abstract class HavaDeposu { Future<int> derece(); }
class SahteDepo implements HavaDeposu { @override Future<int> derece() async => 21; }`,task:"HavaDeposu soyut sınıfı, SahteDepo gerçeklemesi ve HavaEkrani widget’ı yaz. HavaEkrani deposunu kurucudan alsın ve FutureBuilder ile derece değerini '21°' gibi göstersin.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold()));`,sol:F`
abstract class HavaDeposu {
  Future<int> derece();
}

class SahteDepo implements HavaDeposu {
  @override
  Future<int> derece() async => 21;
}

class HavaEkrani extends StatelessWidget {
  const HavaEkrani({super.key, required this.depo});
  final HavaDeposu depo;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(
        child: FutureBuilder<int>(
          future: depo.derece(),
          builder: (context, snapshot) {
            if (!snapshot.hasData) return const CircularProgressIndicator();
            return Text('§{snapshot.data}°');
          },
        ),
      ),
    );
  }
}

void main() => runApp(MaterialApp(home: HavaEkrani(depo: SahteDepo())));`,text:"HavaEkrani hangi gerçeklemeyle çalıştığını bilmez. Testte SahteDepo, üretimde gerçek ağ deposu verilir. Bu, mimarinin en pratik kazanımlarından biridir.",
 hints:['implements ile arayüzü gerçekle.','Bağımlılığı required this.depo ile al.'],sources:[S.arch],minutes:22}),
]
