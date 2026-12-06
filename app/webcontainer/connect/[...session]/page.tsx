import type {Metadata} from 'next';
import {PreviewConnect} from '@/components/studio/PreviewConnect';
export const metadata:Metadata={title:'Connect project preview',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default function ConnectPreviewPage(){return <main style={{maxWidth:620,margin:'10vh auto',padding:24}}><h1>Connecting your project preview</h1><PreviewConnect/></main>}
