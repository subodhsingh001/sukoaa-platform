'use client';
import {learningTagline} from '@/lib/marketing/home-content';
import {ChevronUp} from 'lucide-react';
import {footerGroups} from '@/lib/navigation';
import {SukoaaLogo} from '@/components/SukoaaLogo';

function FooterLinks() {
  return <div className="site-footer-columns">{footerGroups.map(group => <nav key={group.label} aria-label={`${group.label} footer links`}><h2>{group.label}</h2>{group.links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</nav>)}</div>;
}
export function SiteFooter({compact = false}: {compact?: boolean}) {
  if (compact) return <footer className="site-footer-compact"><details data-dropdown><summary>Site links <ChevronUp size={14} aria-hidden="true"/></summary><div className="site-footer-popover"><FooterLinks/><p>© {new Date().getFullYear()} Sukoaa</p></div></details></footer>;
  return <footer className="site-footer"><div className="site-footer-inner"><div className="site-footer-brand"><a href="/" aria-label="Sukoaa home"><SukoaaLogo height={38}/></a><p>{learningTagline}</p></div><FooterLinks/><p className="site-copyright">© {new Date().getFullYear()} Sukoaa</p></div></footer>;
}
