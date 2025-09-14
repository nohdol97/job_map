import Link from 'next/link'
import { Home, MapPin, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
            <MapPin className="h-10 w-10 text-blue-600" />
          </div>
          <h1 className="text-6xl font-bold text-gray-900 mb-2">404</h1>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            페이지를 찾을 수 없습니다
          </h2>
          <p className="text-gray-600 mb-8">
            요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/"
            className="flex items-center justify-center w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home className="mr-2 h-5 w-5" />
            홈으로 돌아가기
          </Link>

          <div className="flex gap-3">
            <Link
              href="/map"
              className="flex-1 flex items-center justify-center px-4 py-3 bg-white text-blue-600 font-semibold rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors"
            >
              <MapPin className="mr-2 h-5 w-5" />
              지도 보기
            </Link>
            <Link
              href="/jobs"
              className="flex-1 flex items-center justify-center px-4 py-3 bg-white text-blue-600 font-semibold rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors"
            >
              <Search className="mr-2 h-5 w-5" />
              채용 공고
            </Link>
          </div>
        </div>

        <div className="mt-8 text-sm text-gray-500">
          오류가 계속되면 고객센터로 문의해주세요
        </div>
      </div>
    </div>
  )
}