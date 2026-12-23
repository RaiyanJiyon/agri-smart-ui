import type { Metadata } from 'next';
import './globals.css';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryProvider } from './query-provider';

export const metadata: Metadata = {
  title: {
    default: 'AgriSmart — AI Crop Recommendations & Disease Detection',
    template: '%s | AgriSmart',
  },
  description:
    'AgriSmart is an AI platform for farmers: crop recommendations from your soil data, instant plant disease detection from a photo, and a farming assistant.',
  icons: {
    icon: '/assets/agrismart_logo.png',
    shortcut: '/assets/agrismart_logo.png',
    apple: '/assets/agrismart_logo.png',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground antialiased">
        <TooltipProvider>
          <QueryProvider>{children}</QueryProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
