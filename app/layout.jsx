import { Inter } from "next/font/google";
import "./globals.css";
import GradientBackground from './components/GradientBackground';
import FloatingSocials from './components/FloatingSocials';
import LiquidGlassRuntime from './components/LiquidGlassRuntime';
import MusicIsland from './components/MusicIsland';

// Apple devices use SF Pro through the system font stack in globals.css.
// Inter is the closest match everywhere else.
const inter = Inter({
  subsets: ["latin"],
  display: 'swap',
  variable: '--font-inter',
});

export const viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e6eefc' },
    { media: '(prefers-color-scheme: dark)', color: '#050b18' },
  ],
};

export const metadata = {
  title: "Joel Kayyalakam",
  description: "Welcome to my portfolio! Explore my journey through software development, innovative projects, and professional experiences.",
  icons: {
    icon: { url: '/favicon.png', type: 'image/png' },
  },
  openGraph: {
    title: 'Joel Kayyalakam',
    description: 'Welcome to my portfolio! Explore my journey through software development, innovative projects, and professional experiences.',
    url: 'https://joelkayy.vercel.app',
    siteName: 'Joel Kayyalakam Portfolio',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Joel Kayyalakam Portfolio Preview'
      }
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Joel Kayyalakam',
    description: 'Welcome to my portfolio! Explore my journey through software development, innovative projects, and professional experiences.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                document.documentElement.dataset.theme = localStorage.getItem('portfolio-theme') || 'dark';
              } catch (error) {
                document.documentElement.dataset.theme = 'dark';
              }
            `,
          }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <GradientBackground />
        <LiquidGlassRuntime />
        {children}
        <FloatingSocials />
        <MusicIsland />
      </body>
    </html>
  );
} 