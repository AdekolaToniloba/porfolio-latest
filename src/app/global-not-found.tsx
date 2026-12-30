import type { Metadata } from 'next';
import '@/styles/base.css';
import '@/styles/shell.css';
import '@/styles/lost.css';
import { Lost } from '@/components/lost/lost';
import { Document } from '@/components/ui/document';
import { icons } from '@/lib/seo/metadata';

export { viewport } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'Page not found, 404 · Toni Adekola',
  description: 'A wrong turn at sea.',
  robots: { index: false },
  icons,
};

export default function NotFound() {
  return (
    <Document light>
      <Lost />
    </Document>
  );
}
