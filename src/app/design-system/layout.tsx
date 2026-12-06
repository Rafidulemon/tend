import type { Metadata } from 'next';
import '../../../tokens/dist/variables.css';

export const metadata: Metadata = {
  title: 'Pawly design system',
  description: 'Moss & Marigold: colour, type, spacing, elevation, grid, icons, illustrations, components and tokens for every Pawly app.',
};

export default function DesignSystemLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
