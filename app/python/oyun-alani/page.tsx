import Link from 'next/link'
import {CodeEditor} from '@/components/editor'
import {neonStyle} from '@/lib/academy-theme'
export const metadata={title:'Python Oyun Alanı | EduLang'}
export default function PythonPlayground(){return <main className="shell interior py-surface neon" style={neonStyle('python')}><div className="eyebrow section-label"><span/> PYTHON ACADEMY / OYUN ALANI</div><h1>Python kodunu dene.</h1><p className="page-lead">Kodunu düzenle ve gerçek Python çıktısını gör. Bu alan serbest deneme içindir; ilerlemen ders testlerini tamamladığında kaydedilir.</p><p className="small">Kod EduLang’in izole çalıştırıcısında çalışır (ağ erişimi yok, süre ve bellek sınırlı). Gizli anahtar veya özel veri yazma.</p><CodeEditor language="python" starter={'print("Merhaba, Python!")\n'}/><p className="save-note"><Link href="/python/dersler">İlk Python dersine geç →</Link></p></main>}
