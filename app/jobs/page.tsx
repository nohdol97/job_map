'use client'

import Navigation from '@/components/Navigation'
import { useState } from 'react'
import { Search, Filter, MapPin, Calendar, Building2, DollarSign, ChevronRight } from 'lucide-react'
import Link from 'next/link'

// Mock data for job listings
const mockJobs = [
  {
    id: 1,
    title: '프론트엔드 개발자',
    company: '테크스타트업 A',
    location: '서울 강남구',
    salary: '4,000 - 6,000만원',
    type: '정규직',
    experience: '경력 3년 이상',
    posted: '3일 전',
    tags: ['React', 'TypeScript', 'Next.js'],
  },
  {
    id: 2,
    title: '백엔드 개발자',
    company: '핀테크 B',
    location: '서울 마포구',
    salary: '5,000 - 7,000만원',
    type: '정규직',
    experience: '경력 5년 이상',
    posted: '1주일 전',
    tags: ['Node.js', 'AWS', 'MongoDB'],
  },
  {
    id: 3,
    title: '풀스택 개발자',
    company: '이커머스 C',
    location: '판교',
    salary: '협의',
    type: '정규직',
    experience: '경력무관',
    posted: '2일 전',
    tags: ['React', 'Node.js', 'PostgreSQL'],
  },
  {
    id: 4,
    title: 'DevOps 엔지니어',
    company: '클라우드 솔루션 D',
    location: '서울 구로구',
    salary: '5,500 - 8,000만원',
    type: '정규직',
    experience: '경력 4년 이상',
    posted: '5일 전',
    tags: ['Kubernetes', 'Docker', 'AWS', 'CI/CD'],
  },
  {
    id: 5,
    title: 'iOS 개발자',
    company: '모바일 스타트업 E',
    location: '서울 성수동',
    salary: '4,500 - 6,500만원',
    type: '정규직',
    experience: '경력 2년 이상',
    posted: '1일 전',
    tags: ['Swift', 'SwiftUI', 'iOS'],
  },
]

const filters = {
  locations: ['전체', '서울', '경기', '인천', '부산', '대구', '대전', '광주'],
  jobTypes: ['전체', '정규직', '계약직', '인턴', '파트타임'],
  experience: ['전체', '신입', '경력 1-3년', '경력 3-5년', '경력 5년 이상'],
  salary: ['전체', '3,000만원 이하', '3,000-5,000만원', '5,000-7,000만원', '7,000만원 이상'],
}

export default function JobsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLocation, setSelectedLocation] = useState('전체')
  const [selectedJobType, setSelectedJobType] = useState('전체')
  const [selectedExperience, setSelectedExperience] = useState('전체')
  const [showFilters, setShowFilters] = useState(false)

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-gray-50">
        {/* Search Section */}
        <section className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="직무, 회사, 키워드 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="md:hidden flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                <Filter className="h-5 w-5 mr-2" />
                필터
              </button>
              <button className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                검색
              </button>
            </div>

            {/* Filters */}
            <div className={`mt-4 ${showFilters ? 'block' : 'hidden md:flex'} flex-wrap gap-3`}>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {filters.locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
              <select
                value={selectedJobType}
                onChange={(e) => setSelectedJobType(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {filters.jobTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <select
                value={selectedExperience}
                onChange={(e) => setSelectedExperience(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {filters.experience.map((exp) => (
                  <option key={exp} value={exp}>
                    {exp}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Job Listings */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">채용 공고</h1>
            <p className="text-gray-600 mt-1">총 {mockJobs.length}개의 공고가 있습니다</p>
          </div>

          <div className="grid gap-4">
            {mockJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <h2 className="text-xl font-semibold text-gray-900 hover:text-blue-600">
                        {job.title}
                      </h2>
                      <span className="text-sm text-gray-500">{job.posted}</span>
                    </div>

                    <div className="flex items-center gap-4 mb-3 text-gray-600">
                      <div className="flex items-center">
                        <Building2 className="h-4 w-4 mr-1" />
                        <span className="font-medium">{job.company}</span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-1" />
                        <span>{job.salary}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
                        {job.type}
                      </span>
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                        {job.experience}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-50 text-gray-600 text-xs rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="ml-4 p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-8 flex justify-center">
            <nav className="flex items-center gap-2">
              <button className="px-3 py-2 text-gray-500 hover:text-gray-700">이전</button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg">1</button>
              <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">2</button>
              <button className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">3</button>
              <button className="px-3 py-2 text-gray-500 hover:text-gray-700">다음</button>
            </nav>
          </div>
        </section>
      </main>
    </>
  )
}