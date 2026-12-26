import {F,fl,flSources as S} from './flutter-helpers.mjs'
// Modül 5-8: Listeler, Etkileşim ve formlar, StatefulWidget, State management
export const flModulesB=[
 ['fl-liste','Listeler'],['fl-form','Etkileşim ve formlar'],['fl-stateful','StatefulWidget'],['fl-state','State management'],
]
export const FB=[
 fl('fl-liste','fl-listview','ListView','Kaydırılabilir listeler.',
 "ListView, çocuklarını dikey (ya da yatay) kaydırılabilir bir liste olarak dizer. Az sayıda sabit öğe için ListView(children: [...]) yeterlidir.\n\nÖğe sayısı çoksa ListView.builder kullan: yalnızca ekranda görünen öğeler üretilir, böylece bellek ve süre kazanırsın. itemCount toplam sayıyı, itemBuilder ise i. öğenin widget’ını verir.",
 ['ListView ile sabit liste kurmak','ListView.builder’ın neden verimli olduğunu açıklamak'],
 {example:F`
ListView.builder(
  itemCount: 100,
  itemBuilder: (context, i) => ListTile(title: Text('Öğe §i')),
)`,task:"ListView.builder ile 20 öğelik bir liste yap. Her öğe ListTile olsun ve başlığı 'Ders 1', 'Ders 2' ... biçiminde (i + 1) yazılsın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Dersler())));

class Dersler extends StatelessWidget {
  const Dersler({super.key});

  @override
  Widget build(BuildContext context) {
    // ListView.builder kullan
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Dersler())));

class Dersler extends StatelessWidget {
  const Dersler({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      itemCount: 20,
      itemBuilder: (context, i) => ListTile(title: Text('Ders §{i + 1}')),
    );
  }
}`,text:"itemBuilder yalnızca görünür satırlar için çağrılır; liste 20 ya da 20.000 öğe olsa da ilk ekranın maliyeti benzerdir.",
 hints:['itemCount ve itemBuilder birlikte verilir.','Metinde interpolasyon: Text(\'Ders §{i + 1}\').'],sources:[S.listview],minutes:18}),

 fl('fl-liste','fl-list-veri','Veriden liste üretmek','Modelden widget’a: map ve ListView.',
 "Gerçek uygulamada liste, bir veri koleksiyonundan gelir. Önce küçük bir model sınıfı tanımla, sonra ListView.builder içinde veri[i] alanlarını widget’lara çevir.\n\nSabit veriyi const liste olarak tutmak, hem okunabilirlik hem performans için iyi bir başlangıçtır. Ayırıcı çizgi gerekiyorsa ListView.separated kullanılır.",
 ['Model sınıfından liste üretmek','ListView.separated’ı tanımak'],
 {example:F`
final dersler = [Ders('Dart', 12), Ders('Flutter', 30)];
ListView.separated(
  itemCount: dersler.length,
  separatorBuilder: (_, __) => const Divider(),
  itemBuilder: (_, i) => Text(dersler[i].ad),
)`,task:"Ders sınıfı (ad, dakika) tanımla. Üç dersten oluşan bir liste yap ve ListView.separated ile 'ad · dakika dk' biçiminde göster; öğeler arasında Divider olsun.",
 starter:F`
import 'package:flutter/material.dart';

class Ders {
  const Ders(this.ad, this.dakika);
  final String ad;
  final int dakika;
}

const dersler = [Ders('Dart', 12), Ders('Widget', 20), Ders('State', 25)];

void main() => runApp(const MaterialApp(home: Scaffold(body: Liste())));

class Liste extends StatelessWidget {
  const Liste({super.key});

  @override
  Widget build(BuildContext context) {
    // ListView.separated kullan
    return const SizedBox();
  }
}`,sol:F`
class Ders {
  const Ders(this.ad, this.dakika);
  final String ad;
  final int dakika;
}

const dersler = [Ders('Dart', 12), Ders('Widget', 20), Ders('State', 25)];

void main() => runApp(const MaterialApp(home: Scaffold(body: Liste())));

class Liste extends StatelessWidget {
  const Liste({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      itemCount: dersler.length,
      separatorBuilder: (context, i) => const Divider(),
      itemBuilder: (context, i) {
        final d = dersler[i];
        return ListTile(title: Text('§{d.ad} · §{d.dakika} dk'));
      },
    );
  }
}`,text:"separatorBuilder, öğeler arasına ayırıcı koyar; son öğeden sonra ayırıcı eklenmez.",
 hints:['dersler[i] ile i. kaydı al.','separatorBuilder de bir builder fonksiyonudur.'],sources:[S.listview],minutes:18}),

 fl('fl-liste','fl-gridview','GridView','Izgara düzeni.',
 "GridView, öğeleri satır ve sütunlardan oluşan bir ızgarada gösterir. GridView.count sütun sayısını sabitler; GridView.builder ise büyük listeler için tembel üretim yapar ve gridDelegate ile ızgaranın kuralını alır.\n\nSliverGridDelegateWithFixedCrossAxisCount sabit sütun, SliverGridDelegateWithMaxCrossAxisExtent ise öğe genişliğine göre sütun sayısı belirler; ikincisi farklı ekran boyutlarına uyum için daha esnektir.",
 ['GridView.count ve builder farkını bilmek','gridDelegate ile sütun sayısını belirlemek'],
 {example:F`
GridView.count(
  crossAxisCount: 3,
  children: [for (var i = 0; i < 9; i++) Card(child: Center(child: Text('§i')))],
)`,task:"GridView.builder ile 12 öğelik, 3 sütunlu bir ızgara yap. Her hücre Card içinde ortalanmış 'Kart i' yazısı (i 1'den başlasın) göstersin.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Izgara())));

class Izgara extends StatelessWidget {
  const Izgara({super.key});

  @override
  Widget build(BuildContext context) {
    // GridView.builder + SliverGridDelegateWithFixedCrossAxisCount
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Izgara())));

class Izgara extends StatelessWidget {
  const Izgara({super.key});

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      itemCount: 12,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 3),
      itemBuilder: (context, i) => Card(child: Center(child: Text('Kart §{i + 1}'))),
    );
  }
}`,text:"gridDelegate ızgaranın kuralını (kaç sütun, aralık, en-boy oranı) tanımlar; öğeleri itemBuilder üretir.",
 hints:['crossAxisCount sütun sayısıdır.','Card widget’ı gölgeli bir yüzey verir.'],sources:[S.grid],minutes:18}),

 fl('fl-liste','fl-liste-etkilesim','Kaydır, sil, yenile','Dismissible ve RefreshIndicator.',
 "Listeyle etkileşim sık gerekir. Dismissible, bir öğenin kaydırılarak silinmesini sağlar; her öğe benzersiz bir key ister ki Flutter hangi öğenin silindiğini doğru bilsin. RefreshIndicator ise listeyi aşağı çekerek yenileme davranışı ekler.\n\nBunlar durum değiştirir: silinen öğe gerçekten listeden çıkarılmalıdır. Bunun için StatefulWidget gerekir; bu konuyu ilerleyen modüllerde işleyeceğiz. Şimdilik yapıyı ve key kavramını öğren.",
 ['Dismissible ve key ilişkisini anlamak','RefreshIndicator’ın görevini bilmek'],
 {example:F`
Dismissible(
  key: ValueKey(ad),
  onDismissed: (_) {},
  child: ListTile(title: Text(ad)),
)`,task:"Üç öğelik bir listede her öğeyi Dismissible ile sar. key olarak ValueKey(ad) kullan ve arka planda kırmızı bir Container göster (background parametresi).",
 starter:F`
import 'package:flutter/material.dart';

const adlar = ['Dart', 'Flutter', 'Test'];

void main() => runApp(const MaterialApp(home: Scaffold(body: Liste())));

class Liste extends StatelessWidget {
  const Liste({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      children: [
        for (final ad in adlar) ListTile(title: Text(ad)),
      ],
    );
  }
}`,sol:F`
const adlar = ['Dart', 'Flutter', 'Test'];

void main() => runApp(const MaterialApp(home: Scaffold(body: Liste())));

class Liste extends StatelessWidget {
  const Liste({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      children: [
        for (final ad in adlar)
          Dismissible(
            key: ValueKey(ad),
            background: Container(color: Colors.red),
            child: ListTile(title: Text(ad)),
          ),
      ],
    );
  }
}`,text:"Key, Flutter’ın öğeleri yeniden yapılanma sırasında doğru eşleştirmesini sağlar. Sabit olmayan listelerde her öğeye anlamlı, benzersiz bir key ver.",
 hints:['Dismissible key ister.','background bir widget’tır.'],sources:[S.listview],minutes:18}),

 fl('fl-form','fl-textfield','TextField','Metin girişi ve controller.',
 "TextField, kullanıcıdan metin almanın temel widget’ıdır. onChanged her değişimde bir geri çağrı verir. Metni okumak ve programla değiştirmek için TextEditingController kullanılır.\n\nController’ı kullanan widget bittiğinde dispose etmen gerekir; bunu StatefulWidget modülünde pratiğe dökeceğiz. InputDecoration ile etiket, ipucu ve kenarlık verebilirsin.",
 ['TextField’ı InputDecoration ile kurmak','Controller’ın amacını bilmek'],
 {example:F`
TextField(
  decoration: const InputDecoration(labelText: 'Ad', border: OutlineInputBorder()),
  onChanged: (v) => print(v),
)`,task:"Etiketi 'E-posta', ipucu metni 'ad@ornek.com' olan, kenarlıklı bir TextField yaz. klavye tipi e-posta olsun (keyboardType).",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Padding(padding: EdgeInsets.all(16), child: Alan()))));

class Alan extends StatelessWidget {
  const Alan({super.key});

  @override
  Widget build(BuildContext context) {
    // TextField + InputDecoration
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Padding(padding: EdgeInsets.all(16), child: Alan()))));

class Alan extends StatelessWidget {
  const Alan({super.key});

  @override
  Widget build(BuildContext context) {
    return const TextField(
      keyboardType: TextInputType.emailAddress,
      decoration: InputDecoration(
        labelText: 'E-posta',
        hintText: 'ad@ornek.com',
        border: OutlineInputBorder(),
      ),
    );
  }
}`,text:"InputDecoration giriş alanının görünümünü tek yerde toplar. keyboardType, mobilde doğru klavyenin açılmasını sağlar.",
 hints:['labelText ve hintText InputDecoration içindedir.','TextInputType.emailAddress'],sources:[S.textfield],minutes:15}),

 fl('fl-form','fl-form-dogrulama','Form ve doğrulama','Form, GlobalKey ve validator.',
 "Form widget’ı, birden çok alanı birlikte doğrulamak için bir kapsayıcıdır. İçindeki alanlar TextFormField olur; her birinin validator fonksiyonu hata metni döndürür (geçerliyse null).\n\nForm’a bir GlobalKey<FormState> verirsin; formKey.currentState!.validate() tüm alanları doğrular ve hepsi geçerliyse true döner.",
 ['Form ve TextFormField kullanmak','validator’ın null/hata sözleşmesini bilmek'],
 {example:F`
final anahtar = GlobalKey<FormState>();
TextFormField(validator: (v) => (v ?? '').isEmpty ? 'Boş olamaz' : null)`,task:"validator yazan bir fonksiyon tanımla: String? gerekli(String? v) → v null ya da boşsa 'Bu alan gerekli', değilse null döndürsün. TextFormField'ın validator'ı bu fonksiyon olsun.",
 starter:F`
import 'package:flutter/material.dart';

String? gerekli(String? v) {
  // boşsa hata metni, değilse null
  return null;
}

void main() => runApp(const MaterialApp(home: Scaffold(body: Padding(padding: EdgeInsets.all(16), child: Kayit()))));

class Kayit extends StatelessWidget {
  const Kayit({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
String? gerekli(String? v) {
  if (v == null || v.trim().isEmpty) return 'Bu alan gerekli';
  return null;
}

void main() => runApp(const MaterialApp(home: Scaffold(body: Padding(padding: EdgeInsets.all(16), child: Kayit()))));

class Kayit extends StatelessWidget {
  const Kayit({super.key});

  @override
  Widget build(BuildContext context) {
    return Form(
      child: Column(
        children: [
          TextFormField(
            decoration: const InputDecoration(labelText: 'Ad'),
            validator: gerekli,
          ),
        ],
      ),
    );
  }
}`,text:"Doğrulama mantığını ayrı bir fonksiyona almak, onu widget’tan bağımsız test etmeni sağlar.",
 hints:['validator String? döndürür.','trim() baştaki/sondaki boşlukları atar.'],sources:[S.forms],minutes:20,
 wtest:F`
import 'package:flutter_test/flutter_test.dart';
test('gerekli boş', () => expect(gerekli(''), isNotNull));`}),

 fl('fl-form','fl-secim-widgetlari','Switch, Checkbox ve Slider','Seçim ve değer widget’ları.',
 "Switch açma/kapama, Checkbox işaretleme, Slider ise bir aralıktan değer seçtirir. Hepsi aynı deseni izler: güncel değeri sen verirsin (value), kullanıcı değiştirince onChanged çağrılır ve sen durumu güncelleyip arayüzü yeniden çizdirirsin.\n\nBu 'kontrollü bileşen' deseni Flutter’da yaygındır. Durumu tutan widget’ı bir sonraki modülde (StatefulWidget) öğreneceksin.",
 ['value/onChanged desenini anlamak','Üç seçim widget’ını tanımak'],
 {example:F`
Switch(value: true, onChanged: (v) {})
Slider(value: 0.5, onChanged: (v) {})`,task:"Dört satırlı bir Column yap: Switch (value true), Checkbox (value false, tristate yok), Slider (value 0.3, min 0, max 1), her biri boş onChanged ile. onChanged'i boş fonksiyon ver.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Secimler())));

class Secimler extends StatelessWidget {
  const Secimler({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Secimler())));

class Secimler extends StatelessWidget {
  const Secimler({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Switch(value: true, onChanged: (v) {}),
        Checkbox(value: false, onChanged: (v) {}),
        Slider(value: 0.3, min: 0, max: 1, onChanged: (v) {}),
      ],
    );
  }
}`,text:"onChanged null verilirse widget devre dışı görünür. Gerçek bir uygulamada onChanged içinde setState çağırırsın.",
 hints:['Slider value min ile max arasında olmalı.','Checkbox değeri bool? alır.'],sources:[S.buttons,S.forms],minutes:15}),

 fl('fl-stateful','fl-stateful-temel','StatefulWidget ve setState','Değişen arayüz.',
 "StatelessWidget değişmez; ekranı zamanla değişen bir şey (sayaç, açık/kapalı) için StatefulWidget gerekir. İki sınıfa ayrılır: widget sınıfı sabit yapılandırmayı, State sınıfı değişen durumu tutar.\n\nDurumu değiştirmek için setState içinde alanı güncellersin; Flutter build’i yeniden çağırır ve arayüz tazelenir. setState dışında alan değiştirirsen arayüz güncellenmez.",
 ['StatefulWidget’ın iki sınıfını ayırt etmek','setState ile arayüzü güncellemek'],
 {example:F`
class Sayac extends StatefulWidget {
  const Sayac({super.key});
  @override
  State<Sayac> createState() => _SayacState();
}`,task:"Sayaç uygulaması yaz: ekranda sayı ve bir '+' FloatingActionButton olsun. Düğmeye basınca sayı 1 artsın (setState).",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Sayac()));

class Sayac extends StatefulWidget {
  const Sayac({super.key});

  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int sayi = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('§sayi')),
      // FloatingActionButton ekle
    );
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Sayac()));

class Sayac extends StatefulWidget {
  const Sayac({super.key});

  @override
  State<Sayac> createState() => _SayacState();
}

class _SayacState extends State<Sayac> {
  int sayi = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('§sayi')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => sayi++),
        child: const Icon(Icons.add),
      ),
    );
  }
}`,text:"setState’in içine koyduğun değişiklik, build’in yeniden çalışmasını planlar. Ağır işi setState içine koyma; yalnızca durumu güncelle.",
 hints:['floatingActionButton Scaffold’un parametresidir.','setState(() => sayi++)'],sources:[S.state,S.ephemeral],minutes:20,
 wtest:F`
testWidgets('artar', (t) async { await t.pumpWidget(const MaterialApp(home: Sayac())); await t.tap(find.byIcon(Icons.add)); await t.pump(); expect(find.text('1'), findsOneWidget); });`}),

 fl('fl-stateful','fl-yasam-dongusu','State yaşam döngüsü','initState, dispose ve controller.',
 "State nesnesinin yaşam döngüsü: initState bir kez, ilk build’den önce çalışır; build her güncellemede; dispose ise widget ağaçtan kalkarken çalışır. Controller, zamanlayıcı ve abonelikler initState’te kurulur, dispose’ta kapatılır.\n\nTextEditingController tipik örnektir: dispose edilmezse bellek sızıntısı olur. initState içinde super.initState(), dispose içinde super.dispose() çağırmayı unutma.",
 ['initState ve dispose görevlerini bilmek','Controller’ı doğru yönetmek'],
 {example:F`
final _c = TextEditingController();
@override
void dispose() {
  _c.dispose();
  super.dispose();
}`,task:"Bir TextField'ı TextEditingController ile bağla. Controller'ı State içinde alan olarak tanımla ve dispose'ta kapat. Altında controller.text'i gösteren bir Text olsun (onChanged ile setState).",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Padding(padding: EdgeInsets.all(16), child: Selam()))));

class Selam extends StatefulWidget {
  const Selam({super.key});

  @override
  State<Selam> createState() => _SelamState();
}

class _SelamState extends State<Selam> {
  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Padding(padding: EdgeInsets.all(16), child: Selam()))));

class Selam extends StatefulWidget {
  const Selam({super.key});

  @override
  State<Selam> createState() => _SelamState();
}

class _SelamState extends State<Selam> {
  final _c = TextEditingController();

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        TextField(controller: _c, onChanged: (_) => setState(() {})),
        Text('Merhaba §{_c.text}'),
      ],
    );
  }
}`,text:"dispose içinde önce kaynakları kapat, sonra super.dispose() çağır. Aksi halde controller ağaçtan sonra bile yaşar.",
 hints:['controller: parametresi TextField’da.','dispose içinde _c.dispose().'],sources:[S.state,S.textfield],minutes:20}),

 fl('fl-stateful','fl-state-kaldirma','State’i yukarı taşımak','Ortak durumu üst widget’ta tut.',
 "İki kardeş widget aynı durumu paylaşacaksa durumu ortak üst widget’a taşırsın ('lifting state up'). Üst widget değeri ve değiştirme fonksiyonunu çocuklara parametre olarak verir; çocuklar yalnızca gösterir ve olay bildirir.\n\nBu, veri akışını tek yönlü ve takibi kolay tutar: veri aşağı, olaylar yukarı.",
 ['Durumu ortak üst widget’a taşımak','Veri aşağı, olay yukarı ilkesini uygulamak'],
 {example:F`
Baslik(sayi: sayi)
Dugme(onBas: () => setState(() => sayi++))`,task:"Üst StatefulWidget 'Ana' sayı tutsun. Alt StatelessWidget 'Goster(sayi)' sayıyı yazsın; 'Artir(onBas)' bir ElevatedButton olsun. Ana ikisini bağlasın.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Ana())));

class Goster extends StatelessWidget {
  const Goster({super.key, required this.sayi});
  final int sayi;
  @override
  Widget build(BuildContext context) => Text('§sayi');
}

class Artir extends StatelessWidget {
  const Artir({super.key, required this.onBas});
  final VoidCallback onBas;
  @override
  Widget build(BuildContext context) => ElevatedButton(onPressed: onBas, child: const Text('Artır'));
}

class Ana extends StatefulWidget {
  const Ana({super.key});
  @override
  State<Ana> createState() => _AnaState();
}

class _AnaState extends State<Ana> {
  int sayi = 0;
  @override
  Widget build(BuildContext context) {
    // Column içinde Goster ve Artir kullan
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Ana())));

class Goster extends StatelessWidget {
  const Goster({super.key, required this.sayi});
  final int sayi;
  @override
  Widget build(BuildContext context) => Text('§sayi');
}

class Artir extends StatelessWidget {
  const Artir({super.key, required this.onBas});
  final VoidCallback onBas;
  @override
  Widget build(BuildContext context) => ElevatedButton(onPressed: onBas, child: const Text('Artır'));
}

class Ana extends StatefulWidget {
  const Ana({super.key});
  @override
  State<Ana> createState() => _AnaState();
}

class _AnaState extends State<Ana> {
  int sayi = 0;
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Goster(sayi: sayi),
        Artir(onBas: () => setState(() => sayi++)),
      ],
    );
  }
}`,text:"Çocuklar durumu doğrudan değiştirmez; üst widget’ın verdiği geri çağrıyı çağırır.",
 hints:['Goster(sayi: sayi)','Artir(onBas: () => setState(...))'],sources:[S.state,S.stateMgmt],minutes:20}),

 fl('fl-stateful','fl-gelecek-arayuz','FutureBuilder','Asenkron veriyi arayüzde göstermek.',
 "FutureBuilder, bir Future’ın sonucuna göre arayüz çizer. snapshot.connectionState bekleniyor mu, hata mı, veri mi olduğunu söyler. Üç durumu da ele almak iyi bir alışkanlıktır: yükleniyor, hata, veri.\n\nFuture’ı build içinde her seferinde yeniden oluşturma; State alanında bir kez üret, yoksa her yeniden çizimde istek tekrar başlar.",
 ['FutureBuilder’ın üç durumunu işlemek','Future’ı build dışında oluşturmak'],
 {example:F`
FutureBuilder<String>(
  future: _veri,
  builder: (context, s) => s.hasData ? Text(s.data!) : const CircularProgressIndicator(),
)`,task:"2 sn sonra 'Hazır' dönen bir Future (Future.delayed) tanımla. FutureBuilder ile bekleme sırasında CircularProgressIndicator, bitince veriyi göster. Future'ı State alanında tut.",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Yukle()))));

class Yukle extends StatefulWidget {
  const Yukle({super.key});
  @override
  State<Yukle> createState() => _YukleState();
}

class _YukleState extends State<Yukle> {
  // late final Future<String> _veri = ...

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(const MaterialApp(home: Scaffold(body: Center(child: Yukle()))));

class Yukle extends StatefulWidget {
  const Yukle({super.key});
  @override
  State<Yukle> createState() => _YukleState();
}

class _YukleState extends State<Yukle> {
  late final Future<String> _veri =
      Future.delayed(const Duration(seconds: 2), () => 'Hazır');

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<String>(
      future: _veri,
      builder: (context, s) {
        if (s.hasError) return Text('Hata: §{s.error}');
        if (!s.hasData) return const CircularProgressIndicator();
        return Text(s.data!);
      },
    );
  }
}`,text:"Hata, bekleme ve veri durumlarını açıkça ayırmak, ekranın hiçbir anda boş ya da çökmüş görünmemesini sağlar.",
 hints:['late final alanı tek sefer üretir.','s.hasData / s.hasError'],sources:[S.futureBuilder,S.futures],minutes:20}),

 fl('fl-state','fl-inherited','InheritedWidget ve of(context)','Ağaçta veri paylaşmak.',
 "Durumu çok aşağıdaki widget’lara tek tek parametreyle taşımak yorucudur. InheritedWidget, ağacın bir noktasından altındaki tüm widget’lara veri sunar; alt widget MyInherited.of(context) ile erişir ve değer değişince otomatik yeniden çizilir.\n\nTheme.of(context) ve MediaQuery.of(context) aynı desenle çalışır. Paketler (Provider, Riverpod) bu deseni kolaylaştırır.",
 ['InheritedWidget fikrini kavramak','of(context) desenini tanımak'],
 {example:F`
final renk = Theme.of(context).colorScheme.primary;
final genislik = MediaQuery.of(context).size.width;`,task:"Theme.of(context).colorScheme.primary rengini arka plan yapan bir Container içinde, MediaQuery ile okunan ekran genişliğini yazan bir Text göster: 'Genişlik: x' (x.toInt()).",
 starter:F`
import 'package:flutter/material.dart';

void main() => runApp(MaterialApp(
      theme: ThemeData(colorSchemeSeed: Colors.teal),
      home: const Scaffold(body: Bilgi()),
    ));

class Bilgi extends StatelessWidget {
  const Bilgi({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
void main() => runApp(MaterialApp(
      theme: ThemeData(colorSchemeSeed: Colors.teal),
      home: const Scaffold(body: Bilgi()),
    ));

class Bilgi extends StatelessWidget {
  const Bilgi({super.key});

  @override
  Widget build(BuildContext context) {
    final genislik = MediaQuery.of(context).size.width;
    return Container(
      color: Theme.of(context).colorScheme.primary,
      padding: const EdgeInsets.all(24),
      child: Text('Genişlik: §{genislik.toInt()}'),
    );
  }
}`,text:"of(context) çağrısı, o widget’ı ilgili değere bağlar: değer değişince yalnızca ona bağlı widget’lar yeniden çizilir.",
 hints:['MediaQuery.of(context).size','colorScheme.primary'],sources:[S.stateMgmt],minutes:18}),

 fl('fl-state','fl-valuenotifier','ValueNotifier ve ChangeNotifier','Yerleşik, bağımlılıksız durum yönetimi.',
 "ValueNotifier<T> tek bir değeri tutar ve değişince dinleyicilerini haberdar eder; ValueListenableBuilder ile arayüze bağlanır. Birden çok alan için ChangeNotifier’ı genişletip notifyListeners() çağırırsın; ListenableBuilder dinler.\n\nBu araçlar Flutter’ın kendisiyle gelir. Küçük ve orta uygulamalarda yeterli olur ve Provider’ın temelini oluşturur.",
 ['ValueNotifier’ı arayüze bağlamak','ChangeNotifier ile notifyListeners kullanmak'],
 {example:F`
final sayac = ValueNotifier<int>(0);
ValueListenableBuilder<int>(
  valueListenable: sayac,
  builder: (context, v, _) => Text('§v'),
)`,task:"Sepet adında bir ChangeNotifier sınıfı yaz: ürün adları listesi, ekle(String) metodu (notifyListeners çağırsın). ListenableBuilder ile ürün sayısını göster ve bir düğmeyle 'Ürün' ekle.",
 starter:F`
import 'package:flutter/material.dart';

class Sepet extends ChangeNotifier {
  final List<String> urunler = [];
  // ekle(String ad) yaz
}

final sepet = Sepet();

void main() => runApp(const MaterialApp(home: Scaffold(body: Ekran())));

class Ekran extends StatelessWidget {
  const Ekran({super.key});

  @override
  Widget build(BuildContext context) {
    return const SizedBox();
  }
}`,sol:F`
class Sepet extends ChangeNotifier {
  final List<String> urunler = [];

  void ekle(String ad) {
    urunler.add(ad);
    notifyListeners();
  }
}

final sepet = Sepet();

void main() => runApp(const MaterialApp(home: Scaffold(body: Ekran())));

class Ekran extends StatelessWidget {
  const Ekran({super.key});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: sepet,
      builder: (context, _) => Column(
        children: [
          Text('Ürün sayısı: §{sepet.urunler.length}'),
          ElevatedButton(onPressed: () => sepet.ekle('Ürün'), child: const Text('Ekle')),
        ],
      ),
    );
  }
}`,text:"notifyListeners çağrılmazsa dinleyiciler değişikliği bilmez. Değişiklik yöntemlerini notifier sınıfının içinde topla.",
 hints:['ListenableBuilder(listenable: ..., builder: ...)','Değiştirdikten sonra notifyListeners().'],sources:[S.simple,S.stateMgmt],minutes:22}),

 fl('fl-state','fl-provider-fikri','Provider yaklaşımı','Durumu ağaca enjekte etmek.',
 "provider paketi, bir ChangeNotifier’ı ağaca ChangeNotifierProvider ile koyar; alt widget’lar context.watch<T>() ile dinler, context.read<T>() ile yalnızca olay tetikler. watch değişince yeniden çizer, read çizmez.\n\nBu derste paketi değil deseni öğreniyoruz: nesneyi ağacın tepesine koy, altta watch/read ile eriş. Gerçek projede pubspec.yaml’a provider eklenir.",
 ['watch ile read farkını bilmek','Durumu ağacın tepesinde sunma fikrini anlamak'],
 {example:F`
// pubspec.yaml: provider: ^6.1.0
ChangeNotifierProvider(create: (_) => Sepet(), child: const Uygulama());
final n = context.watch<Sepet>().urunler.length;`,task:"Provider paketi bu ortamda olmadığı için deseni elle kur: bir InheritedNotifier<Sepet> sınıfı yaz (SepetKapsayici) ve alt widget'ta SepetKapsayici.of(context) ile erişim sağla; ürün sayısını göster.",
 starter:F`
import 'package:flutter/material.dart';

class Sepet extends ChangeNotifier {
  int adet = 0;
  void artir() {
    adet++;
    notifyListeners();
  }
}

// SepetKapsayici sınıfını yaz (InheritedNotifier<Sepet>)

void main() {
  runApp(const MaterialApp(home: Scaffold(body: Center(child: Text('0')))));
}`,sol:F`
class Sepet extends ChangeNotifier {
  int adet = 0;
  void artir() {
    adet++;
    notifyListeners();
  }
}

class SepetKapsayici extends InheritedNotifier<Sepet> {
  const SepetKapsayici({super.key, required Sepet sepet, required super.child})
      : super(notifier: sepet);

  static Sepet of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<SepetKapsayici>()!.notifier!;
}

class Sayi extends StatelessWidget {
  const Sayi({super.key});
  @override
  Widget build(BuildContext context) => Text('§{SepetKapsayici.of(context).adet}');
}

void main() {
  final sepet = Sepet();
  runApp(MaterialApp(
    home: Scaffold(
      body: SepetKapsayici(sepet: sepet, child: const Center(child: Sayi())),
      floatingActionButton: FloatingActionButton(onPressed: sepet.artir, child: const Icon(Icons.add)),
    ),
  ));
}`,text:"Provider, tam olarak bu deseni (InheritedNotifier + ChangeNotifier) sarmalar ve yazımı kısaltır. Önce deseni anlamak, paketi doğru kullanmanı sağlar.",
 hints:['dependOnInheritedWidgetOfExactType ağaçta yukarı bakar.','InheritedNotifier notifier değişince çocuğu yeniden çizer.'],sources:[S.stateMgmt,S.simple],minutes:25}),

 fl('fl-state','fl-state-secimi','Hangi yaklaşımı seçmeli?','Yerel state, ChangeNotifier, Provider, Riverpod, Bloc.',
 "Tek bir widget’ı ilgilendiren geçici durum için (form metni, animasyon, sekme seçimi) setState yeter; belgeler buna 'ephemeral state' der. Birden çok ekranın paylaştığı durum için 'app state' gerekir: ChangeNotifier+Provider, Riverpod ya da Bloc gibi çözümlerden biri.\n\nDoğru çözüm yoktur; ekibin bildiği, test edilebilir ve ölçeğe uyan çözümü seç. Küçükten başla, ihtiyaç doğdukça yükselt.",
 ['Ephemeral ve app state ayrımını yapmak','Bir yaklaşımı gerekçeyle seçmek'],
 {example:F`
// Ephemeral: setState
// App state: ChangeNotifier + Provider / Riverpod / Bloc`,task:"Bir sınıflandırma fonksiyonu yaz: String durumTuru(bool birdenCokEkran) → true ise 'app state', false ise 'ephemeral state' döndürsün. main'de ikisini de debugPrint ile yazdır.",
 starter:F`
import 'package:flutter/foundation.dart';

String durumTuru(bool birdenCokEkran) {
  return '';
}

void main() {
  debugPrint(durumTuru(true));
  debugPrint(durumTuru(false));
}`,sol:F`
import 'package:flutter/foundation.dart';

String durumTuru(bool birdenCokEkran) {
  return birdenCokEkran ? 'app state' : 'ephemeral state';
}

void main() {
  debugPrint(durumTuru(true));
  debugPrint(durumTuru(false));
}`,text:"Karar basit: durum tek bir widget’a aitse yerelde tut; ekranlar arası paylaşılıyorsa yukarı taşı ve bir state management çözümü kullan.",
 hints:['Üçlü (?:) ifadesi kullan.'],sources:[S.ephemeral,S.stateMgmt],minutes:12}),
]
