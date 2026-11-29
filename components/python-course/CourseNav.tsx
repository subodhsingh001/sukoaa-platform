import {pythonGroups,pythonHref,pythonLabel,pythonSummaries} from '@/lib/python-course/catalog';
export function CourseNav({active}:{active?:string}){
 function links(){return <nav aria-label="Python course lessons"><a className="py-course-home" href="/learn/python">Python course overview</a>{pythonGroups.map(group=><div key={group}><h2>{group}</h2><ol>{pythonSummaries.filter(x=>x.group===group).map(item=><li key={item.id}><a href={pythonHref(item.id)} aria-current={active===item.id?'page':undefined}>{pythonLabel(item)}</a></li>)}</ol></div>)}</nav>;}
 return <><aside className="py-desktop-nav">{links()}</aside><details data-dropdown className="py-mobile-nav"><summary>Chapters &amp; project tracks</summary>{links()}</details></>;
}
