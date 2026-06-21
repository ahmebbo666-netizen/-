import type {Metadata} from 'next';
import './globals.css';
import { FinanceProvider } from '@/context/FinanceContext';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';

export const metadata: Metadata = {
  title: 'MoneyFlow Pro | موني فلو برو',
  description: 'مدير مالي متطور للأعمال والأفراد',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Inter:wght@400;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen bg-slate-50/50 dark:bg-zinc-950">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FinanceProvider>
            {children}
            <Toaster />
          </FinanceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

// Custom font helper inside tailwind config later, but using it here for UI consistency
