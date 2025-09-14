import Navigation from '@/components/Navigation'
import Link from 'next/link'
import { MapPin, Briefcase, Search, TrendingUp, Users, Building2 } from 'lucide-react'

const features = [
  {
    icon: MapPin,
    title: '지도 기반 검색',
    description: '원하는 지역의 채용 공고를 지도에서 직접 확인하세요.',
  },
  {
    icon: Search,
    title: '스마트 필터링',
    description: '직군, 경력, 연봉 등 다양한 조건으로 맞춤 검색이 가능합니다.',
  },
  {
    icon: Building2,
    title: '기업 정보',
    description: '기업의 위치, 규모, 복지 등 상세 정보를 한눈에 확인하세요.',
  },
]

const stats = [
  { label: '등록된 기업', value: '1,000+', icon: Building2 },
  { label: '활성 공고', value: '5,000+', icon: Briefcase },
  { label: '일일 방문자', value: '10,000+', icon: Users },
  { label: '취업 성공률', value: '85%', icon: TrendingUp },
]

export default function HomePage() {
  return (
    <>
      <Navigation />
      <main>
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-blue-600 to-blue-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                지도로 찾는 <span className="text-yellow-300">완벽한 직장</span>
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                전국의 채용 정보를 한눈에 확인하고, 나에게 맞는 기업을 찾아보세요
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <MapPin className="mr-2 h-5 w-5" />
                  지도에서 찾기
                </Link>
                <Link
                  href="/jobs"
                  className="inline-flex items-center justify-center px-8 py-4 bg-blue-700 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors border border-blue-500"
                >
                  <Briefcase className="mr-2 h-5 w-5" />
                  전체 공고 보기
                </Link>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-gray-50 to-transparent"></div>
        </section>

        {/* Features Section */}
        <section className="py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                왜 JobMap Korea인가요?
              </h2>
              <p className="text-lg text-gray-600">
                취업 준비생과 이직 희망자를 위한 최고의 선택
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div
                    key={index}
                    className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-lg mb-4">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <div key={index} className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 text-white rounded-full mb-3">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {stat.value}
                    </div>
                    <div className="text-gray-600">{stat.label}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24 bg-blue-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              지금 바로 시작하세요
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              수천 개의 기업이 당신을 기다리고 있습니다
            </p>
            <Link
              href="/map"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              <MapPin className="mr-2 h-5 w-5" />
              지도로 채용 공고 찾기
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}