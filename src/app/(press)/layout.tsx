import type { ReactNode } from 'react';
import '@/styles/base.css';
import '@/styles/press.css';
import { Colophon, Strap } from '@/components/press/masthead';
import { Document } from '@/components/ui/document';

export { viewport } from '@/lib/seo/metadata';

export default function PressLayout({ children }: { children: ReactNode }) {
  return (
    <Document>
      <a className="jump" href="#main">
        Skip to content
      </a>
      <Strap />
      {children}
      <Colophon />
    </Document>
  );
}
