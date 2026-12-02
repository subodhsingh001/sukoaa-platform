import Link from 'next/link';
import {SiteFrame,Crumbs} from '@/components/marketing/SiteFrame';
import {learningModules} from '@/lib/learning/modules';
import {publishedReleases} from '@/lib/marketing/releases';
import {extensionLinks,pageMetadata} from '@/lib/marketing/site';
import {browserReleaseUrl} from '@/lib/marketing/browser-release';

export const metadata = pageMetadata('Developer Project Starter Downloads', 'Download FastAPI, PostgreSQL, Node.js, PHP, Laravel and Tailwind project starters. Read the setup steps and continue learning on your computer.', '/downloads');
export const dynamic = 'force-dynamic';

export default async function Downloads(){
 const {releases,unavailable} = await publishedReleases();
 const links = extensionLinks();
 const githubRelease = browserReleaseUrl();
 const stores = ([['quick-replies','Quick Replies'],['web-pdf-studio','Web PDF Studio']] as const).flatMap(([slug,name])=>links[slug]?[{slug,name,url:links[slug]!}]:[]);
 return <SiteFrame>
  <Crumbs name="Project downloads"/>
  <section className="collection-intro"><h1>Developer project downloads</h1><p>Start in a browser lab, then download a project to continue on your computer. Each starter includes files and setup instructions. Check its requirements before running it locally.</p></section>
  <section className="download-section" aria-labelledby="starter-title">
   <h2 id="starter-title">Backend, database and styling starters</h2>
   <div className="download-grid">{learningModules.map(module=><article key={module.id}><h3>{module.name}</h3><p>{module.description}</p><p><strong>You’ll need:</strong> {module.requirements}</p><a className="product-button dark" href={'/api/learning/starters/'+module.id}>Download {module.name} starter</a><Link className="download-detail-link" href={module.lab}>Try the {module.name} lab</Link></article>)}</div>
  </section>
  <section className="product-note"><h2>Next.js starter</h2><p>A minimal starter for local development. For the files you edited in Project Studio, use Export inside your workspace.</p><a href="/templates/sukoaa-nextjs-starter.zip" download>Download Next.js starter</a></section>
  {(unavailable||releases.length>0||githubRelease)&&<section className="download-section" id="browser"><h2>Browser releases</h2>
   {unavailable&&<p role="status">Browser package downloads are temporarily unavailable. The developer starters above are still available.</p>}
   {githubRelease&&<p><a href={githubRelease} target="_blank" rel="noopener noreferrer">View the browser release on GitHub</a></p>}
   {releases.length>0&&<><div className="download-grid">{releases.map(release=><article key={release.id}><p className="package-platform">{release.platform}</p><h3>{release.title}</h3><p>Version {release.version}</p><a className="product-button dark" href={release.download_url} target="_blank" rel="noopener noreferrer">Download package</a><details><summary>Show SHA256 checksum</summary><code>{release.sha256}</code></details></article>)}</div><p>Compare the checksum with your downloaded file. A matching checksum does not establish publisher identity or safety.</p></>}
  </section>}
  {stores.length>0&&<section className="download-section"><h2>Published Chrome extensions</h2><div className="download-grid">{stores.map(store=><article key={store.slug}><h3>{store.name}</h3><a className="product-button dark" href={store.url} target="_blank" rel="noopener noreferrer">View in Chrome Web Store</a></article>)}</div></section>}
  <section className="product-note"><h2>Keep learning in the browser</h2><p><Link href="/learn/python">Python tutorial</Link> · <Link href="/practice">Coding practice</Link> · <Link href="/learn/gen-ai">GenAI engineering course</Link></p></section>
 </SiteFrame>;
}
