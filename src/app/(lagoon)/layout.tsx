import type { ReactNode } from 'react';
import '@/styles/base.css';
import '@/styles/shell.css';
import '@/styles/home.css';
import '@/styles/case.css';
import { LightDialog } from '@/components/hero/lagos-clock';
import { RouteMemory } from '@/components/navigation/route-memory';
import { SiteNav } from '@/components/navigation/site-nav';
import { HuntShell } from '@/components/treasure-hunt/hunt-shell';
import { Document } from '@/components/ui/document';

export { viewport } from '@/lib/seo/metadata';

export default function LagoonLayout({ children }: { children: ReactNode }) {
  return (
    <Document light>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <SiteNav />
      <div id="content" tabIndex={-1}>
        {children}
      </div>
      <LightDialog />
      <HuntShell />
      <RouteMemory />
    </Document>
  );
}
