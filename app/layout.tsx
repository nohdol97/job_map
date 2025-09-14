import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../src/styles/globals.css'
import ReactQueryProvider from '@/providers/ReactQueryProvider'
import ErrorBoundary from '@/components/ErrorBoundary'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'JobMap Korea - 지도로 보는 채용정보',
  description: '한국 취업 공고를 지도 기반으로 시각화하여 회사 위치와 채용 정보를 직관적으로 확인할 수 있는 웹 서비스',
  keywords: '채용, 취업, 지도, 한국, 구직, 일자리',
  openGraph: {
    title: 'JobMap Korea',
    description: '지도로 보는 채용정보',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        <ReactQueryProvider>
          <ErrorBoundary>
            <div className="min-h-screen bg-gray-50">
              {children}
            </div>
          </ErrorBoundary>
        </ReactQueryProvider>
      </body>
    </html>
  )
}