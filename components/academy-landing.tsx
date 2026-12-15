import type {ReactNode} from 'react'
import Link from 'next/link'
import {ArrowRight,BookOpen,ExternalLink,Layers3} from 'lucide-react'

/** Rust ve Test Otomasyonu landing sayfalarının ortak parçaları. Renkler `.neon` + `--ac` değişkenlerinden gelir. */
export function AcademyHero({title,lead,actions,stats,demo}:{title:string;lead:string;actions:ReactNode;stats:string;demo:ReactNode}){
 return <section className="ac-hero"><div><h1>{title}</h1><p className="page-lead">{lead}</p><div className="ac-actions">{actions}</div><p className="small">{stats}</p></div><div className="ac-demo">{demo}</div></section>
}

export type PathCardItem={id:string;href:string;title:string;description:string;label:string;lessons:number;modules?:number}

export function PathCards({items,heading,intro}:{items:PathCardItem[];heading:string;intro:string}){
 return <section className="ac-paths" id="ogrenme-yollari"><div className="eyebrow section-label"><span/> ÖĞRENME YOLLARI</div><h2>{heading}</h2><p>{intro}</p>
  <div className="ac-path-grid">{items.map((item,index)=><Link className="ac-path-card" href={item.href} key={item.id}><span className="ac-path-icon">{index<3?<BookOpen size={22}/>:<Layers3 size={22}/>}</span><small>{item.label}</small><h3>{item.title}</h3><p>{item.description}</p><span className="ac-path-foot">{item.modules?`${item.modules} modül · `:''}{item.lessons} ders <ArrowRight size={17}/></span></Link>)}</div></section>
}

export function ResourcesSection({links,children}:{links:{href:string;label:string}[];children:ReactNode}){
 return <section className="go-sources ac-sources"><h2>Kaynaklar ve araçlar</h2><p>{children}</p><p className="ac-source-links">{links.map(l=><a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} <ExternalLink size={14}/></a>)}</p></section>
}
