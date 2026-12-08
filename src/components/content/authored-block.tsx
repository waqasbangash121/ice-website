import Link from '@/components/ui/public-link';
import type {BlockContent} from '@/lib/blocks/schema';
import type {Service} from '@/types/content';
import {LinkedText} from './rich-content';
import {MediaSlots} from './media-slots';
export function AuthoredBlock({block,services=[],preview=false}:{block:BlockContent;services?:Service[];preview?:boolean}){
  if(!block.authored)return null;
  return <>{block.authored.groups.map((group,gi)=><section className="authored-group" key={group.id} id={`authored-${block.id}-${group.id}`}>
    {group.title&&<h3><LinkedText block={block} field={`/authored/groups/${gi}/title`}/></h3>}
    {group.introduction&&<p className="block-copy"><LinkedText block={block} field={`/authored/groups/${gi}/introduction`}/></p>}
    <div className={block.type==='B15'?'faq-list':'service-grid'}>{group.items.filter(item=>preview||!item.serviceId||services.some(service=>service.id===item.serviceId)).map(item=>{const Heading=group.title?"h4":"h3";const ii=group.items.indexOf(item),content=<><MediaSlots block={block} slot="card" targetId={item.serviceId||item.id} preview={preview}/>{block.type!=='B15'&&item.title&&<Heading><LinkedText block={block} field={`/authored/groups/${gi}/items/${ii}/title`}/></Heading>}{item.text&&<p className="block-copy"><LinkedText block={block} field={`/authored/groups/${gi}/items/${ii}/text`}/></p>}{item.helper&&<p className="block-copy"><LinkedText block={block} field={`/authored/groups/${gi}/items/${ii}/helper`}/></p>}{item.links.map((link,li)=><div key={li}><Link href={link.href}>{link.label}</Link>{link.summary&&<p className="block-copy">{link.summary}</p>}</div>)}</>;
      return block.type==='B15'?<details key={item.id}><summary><LinkedText block={block} field={`/authored/groups/${gi}/items/${ii}/title`}/></summary>{content}</details>:<article className="service-card" key={item.id}>{content}</article>;
    })}</div>
  </section>)}</>;
}
