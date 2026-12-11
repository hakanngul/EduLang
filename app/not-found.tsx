import Link from 'next/link'
export default function NotFound(){
 return <div className="shell interior"><h1>Sayfa bulunamadı</h1><p className="page-lead">Ders listesinden öğrenmeye devam edebilirsin.</p><Link className="button button-primary" href="/dersler">Dersleri göster</Link></div>
}
