import Link from 'next/link'
import {CodeEditor} from '@/components/editor'
import {neonStyle} from '@/lib/academy-theme'
export const metadata={title:'Dart Oyun Alanı | EduLang'}
export default function DartPlayground(){return <main className="shell interior dart-surface neon" style={neonStyle('flutter-dart')}><div className="eyebrow section-label"><span/> FLUTTER + DART ACADEMY / OYUN ALANI</div><h1>Dart kodunu dene.</h1><p className="page-lead">Kodunu düzenle ve gerçek Dart çıktısını gör. Bu alan serbest deneme içindir; ilerlemen ders testlerini tamamladığında kaydedilir.</p><p className="small">Kod EduLang’in izole çalıştırıcısında çalışır (ağ erişimi yok, süre ve bellek sınırlı). Gizli anahtar veya özel veri yazma.</p><CodeEditor language="dart" starter={"void main() {\n  print('Merhaba, Dart!');\n}\n"}/><p className="save-note"><Link href="/dart/dersler">İlk Dart dersine geç →</Link></p></main>}
