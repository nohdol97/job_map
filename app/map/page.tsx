'use client'

import Navigation from '@/components/Navigation'
import { useState, useEffect } from 'react'
import { Search, Filter, MapPin, Briefcase, Building2, X } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamic import for Kakao Map to avoid SSR issues
const KakaoMap = dynamic(() => import('@/components/KakaoMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 animate-pulse flex items-center justify-center">
      <p className="text-gray-500">지도를 불러오는 중...</p>
    </div>
  ),
})

// Mock data for companies with locations
const mockCompanies = [
  {
    id: 1,
    name: '테크스타트업 A',
    position: { lat: 37.4967, lng: 127.0276 },
    address: '서울 강남구 테헤란로 123',
    jobCount: 3,
    jobs: ['프론트엔드 개발자', 'UI/UX 디자이너', 'QA 엔지니어'],
  },
  {
    id: 2,
    name: '핀테크 B',
    position: { lat: 37.5547, lng: 126.9707 },
    address: '서울 마포구 월드컵북로 21',
    jobCount: 2,
    jobs: ['백엔드 개발자', 'DevOps 엔지니어'],
  },
  {
    id: 3,
    name: '이커머스 C',
    position: { lat: 37.3595, lng: 127.1052 },
    address: '경기도 성남시 분당구 판교역로 235',
    jobCount: 4,
    jobs: ['풀스택 개발자', '데이터 분석가', '프로덕트 매니저', 'iOS 개발자'],
  },
  {
    id: 4,
    name: '클라우드 솔루션 D',
    position: { lat: 37.4845, lng: 126.8959 },
    address: '서울 구로구 디지털로 272',
    jobCount: 1,
    jobs: ['클라우드 아키텍트'],
  },
  {
    id: 5,
    name: '모바일 스타트업 E',
    position: { lat: 37.5447, lng: 127.0559 },
    address: '서울 성동구 성수동2가 289-10',
    jobCount: 2,
    jobs: ['Android 개발자', 'React Native 개발자'],
  },
]

export default function MapPage() {
  const [selectedCompany, setSelectedCompany] = useState<typeof mockCompanies[0] | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    // Simulate map loading
    const timer = setTimeout(() => setMapLoaded(true), 1000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <Navigation />
      <main className="h-screen flex flex-col">
        {/* Search Bar */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="지역, 회사명, 직무 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center"
              >
                <Filter className="h-5 w-5 mr-2" />
                필터
              </button>
            </div>

            {/* Filter Options */}
            {showFilters && (
              <div className="mt-3 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <select className="px-3 py-2 border border-gray-300 rounded-lg bg-white">
                    <option>전체 지역</option>
                    <option>서울</option>
                    <option>경기</option>
                    <option>인천</option>
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded-lg bg-white">
                    <option>전체 직군</option>
                    <option>개발</option>
                    <option>디자인</option>
                    <option>기획</option>
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded-lg bg-white">
                    <option>경력 전체</option>
                    <option>신입</option>
                    <option>경력</option>
                    <option>경력무관</option>
                  </select>
                  <select className="px-3 py-2 border border-gray-300 rounded-lg bg-white">
                    <option>기업 규모</option>
                    <option>스타트업</option>
                    <option>중소기업</option>
                    <option>대기업</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          <KakaoMap
            companies={mockCompanies}
            onMarkerClick={setSelectedCompany}
          />

          {/* Company Info Sidebar */}
          {selectedCompany && (
            <div className="absolute top-4 left-4 w-80 bg-white rounded-lg shadow-lg p-4 z-10">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedCompany.name}
                </h3>
                <button
                  onClick={() => setSelectedCompany(null)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </button>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-start">
                  <MapPin className="h-4 w-4 text-gray-400 mt-0.5 mr-2 flex-shrink-0" />
                  <p className="text-sm text-gray-600">{selectedCompany.address}</p>
                </div>
                <div className="flex items-center">
                  <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                  <p className="text-sm text-gray-600">
                    채용 중인 포지션 {selectedCompany.jobCount}개
                  </p>
                </div>
              </div>

              <div className="border-t pt-3">
                <h4 className="text-sm font-medium text-gray-900 mb-2">채용 중인 포지션</h4>
                <div className="space-y-2">
                  {selectedCompany.jobs.map((job, index) => (
                    <div
                      key={index}
                      className="text-sm text-gray-600 hover:text-blue-600 cursor-pointer flex items-center"
                    >
                      <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-2"></span>
                      {job}
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                상세 정보 보기
              </button>
            </div>
          )}

          {/* Map Stats */}
          <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-3 z-10">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center">
                <Building2 className="h-4 w-4 text-blue-600 mr-1" />
                <span className="text-gray-700">
                  <strong>{mockCompanies.length}</strong> 기업
                </span>
              </div>
              <div className="flex items-center">
                <Briefcase className="h-4 w-4 text-green-600 mr-1" />
                <span className="text-gray-700">
                  <strong>{mockCompanies.reduce((acc, c) => acc + c.jobCount, 0)}</strong> 공고
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}