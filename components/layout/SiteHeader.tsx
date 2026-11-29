'use client';

import {type MouseEventHandler, type ReactNode} from 'react';
import {ChevronDown, Menu} from 'lucide-react';
import {AccountNav} from '@/components/AccountSession';
import {SukoaaLogo} from '@/components/SukoaaLogo';
import {CommandPalette} from '@/components/marketing/CommandPalette';
import {learningLinks, primaryLinks, resourceLinks, type SiteLink} from '@/lib/navigation';

type ContextLink = SiteLink & {onClick?: MouseEventHandler<HTMLAnchorElement>};
type Props = {
  variant?: 'document' | 'editor';
  className?: string;
  children?: ReactNode;
  contextLinks?: ContextLink[];
};

function LinkList({links}: {links: ContextLink[]}) {
  return <>{links.map(link => <a key={link.href} href={link.href} onClick={link.onClick}>{link.label}</a>)}</>;
}

export function SiteHeader({variant = 'document', className = '', children, contextLinks = []}: Props) {
  return <header className={`site-header site-header--${variant} ${className}`}>
    <a className="site-skip" href="#main-content">Skip to content</a>
    <a className="site-brand" href="/" aria-label="Sukoaa home"><SukoaaLogo height={42}/></a>
    <nav className="site-primary" aria-label="Primary navigation"><LinkList links={primaryLinks}/></nav>
    {contextLinks.length > 0 && <nav className="site-context" aria-label="Workspace navigation"><LinkList links={contextLinks}/></nav>}
    <div className="site-header-actions">
      <details data-dropdown className="site-menu site-learn"><summary>Learn <ChevronDown size={15} aria-hidden="true"/></summary><nav className="site-menu-panel" aria-label="Learning navigation"><LinkList links={learningLinks}/></nav></details>
      <details data-dropdown className="site-menu site-resources"><summary>Resources <ChevronDown size={15} aria-hidden="true"/></summary><nav className="site-menu-panel" aria-label="Resource navigation"><LinkList links={resourceLinks}/></nav></details>
      <CommandPalette/>
      {children && <div className="site-header-context">{children}</div>}
      <AccountNav/>
      <details data-dropdown className="site-menu site-mobile-menu"><summary aria-label="Open navigation"><Menu size={20} aria-hidden="true"/></summary><nav className="site-menu-panel" aria-label="Mobile navigation">
        <div className="site-menu-group"><span>Navigation</span><LinkList links={[...primaryLinks, ...contextLinks]}/></div>
        <div className="site-menu-group"><span>Learn</span><LinkList links={learningLinks}/></div>
        <div className="site-menu-group"><span>Resources</span><LinkList links={resourceLinks}/></div>
      </nav></details>
    </div>
  </header>;
}
