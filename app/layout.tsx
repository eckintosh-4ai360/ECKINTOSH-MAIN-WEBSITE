import type { Metadata } from 'next'
import '../src/index.css'

export const metadata: Metadata = {
  title: 'Eckintosh — Software for your business',
  description: 'Eckintosh creates future-driven software, systems, and digital experiences for ambitious businesses.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>
}
