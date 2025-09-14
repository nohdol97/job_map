import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // 회사 데이터 생성
  const companies = await Promise.all([
    prisma.company.create({
      data: {
        name: '네이버',
        description: '네이버는 한국 최대의 포털 사이트를 운영하는 IT 기업입니다.',
        industry: 'IT/인터넷',
        employeeCount: '1000-5000명',
        website: 'https://www.navercorp.com',
        logoUrl: 'https://s.pstatic.net/static/www/mobile/edit/2016/0705/mobile_212852414260.png',
        headquarters: '경기도 성남시 분당구 정자일로 95',
        address: '경기도 성남시 분당구 정자일로 95 네이버 그린팩토리',
        latitude: 37.359468,
        longitude: 127.104874,
        locations: {
          create: [
            {
              name: '네이버 1784',
              address: '경기도 성남시 분당구 정자일로 95',
              latitude: 37.359468,
              longitude: 127.104874,
              type: 'HEADQUARTERS'
            },
            {
              name: '네이버 스퀘어',
              address: '경기도 성남시 분당구 불정로 6',
              latitude: 37.358757,
              longitude: 127.105062,
              type: 'OFFICE'
            }
          ]
        }
      }
    }),
    prisma.company.create({
      data: {
        name: '카카오',
        description: '카카오는 모바일 메신저 카카오톡을 운영하는 IT 기업입니다.',
        industry: 'IT/인터넷',
        employeeCount: '5000-10000명',
        website: 'https://www.kakaocorp.com',
        logoUrl: 'https://t1.kakaocdn.net/kakaocorp/kakaocorp/admin/5f9c58c2017800001.png',
        headquarters: '제주특별자치도 제주시 첨단로 242',
        address: '제주특별자치도 제주시 첨단로 242',
        latitude: 33.450705,
        longitude: 126.570954,
        locations: {
          create: [
            {
              name: '카카오 스페이스닷원',
              address: '제주특별자치도 제주시 첨단로 242',
              latitude: 33.450705,
              longitude: 126.570954,
              type: 'HEADQUARTERS'
            },
            {
              name: '카카오 판교아지트',
              address: '경기도 성남시 분당구 판교역로 166',
              latitude: 37.402056,
              longitude: 127.108212,
              type: 'OFFICE'
            }
          ]
        }
      }
    }),
    prisma.company.create({
      data: {
        name: '삼성전자',
        description: '삼성전자는 글로벌 전자제품 제조 기업입니다.',
        industry: '제조/전자',
        employeeCount: '10000명 이상',
        website: 'https://www.samsung.com',
        logoUrl: 'https://images.samsung.com/is/image/samsung/assets/global/about-us/brand/logo/pc/720_600_1.png',
        headquarters: '경기도 수원시 영통구 삼성로 129',
        address: '경기도 수원시 영통구 삼성로 129',
        latitude: 37.257080,
        longitude: 127.053607,
        locations: {
          create: [
            {
              name: '삼성전자 수원사업장',
              address: '경기도 수원시 영통구 삼성로 129',
              latitude: 37.257080,
              longitude: 127.053607,
              type: 'HEADQUARTERS'
            },
            {
              name: '삼성전자 서울R&D캠퍼스',
              address: '서울특별시 서초구 서초대로74길 11',
              latitude: 37.495699,
              longitude: 127.024273,
              type: 'RND_CENTER'
            }
          ]
        }
      }
    }),
    prisma.company.create({
      data: {
        name: '토스',
        description: '토스는 간편송금 서비스로 시작한 핀테크 기업입니다.',
        industry: '금융/핀테크',
        employeeCount: '1000-5000명',
        website: 'https://toss.im',
        logoUrl: 'https://static.toss.im/assets/toss-im/brand/logo-toss-blue.png',
        headquarters: '서울특별시 강남구 테헤란로 133',
        address: '서울특별시 강남구 테헤란로 133 토스센터',
        latitude: 37.500622,
        longitude: 127.036456,
        locations: {
          create: {
            name: '토스센터',
            address: '서울특별시 강남구 테헤란로 133',
            latitude: 37.500622,
            longitude: 127.036456,
            type: 'HEADQUARTERS'
          }
        }
      }
    }),
    prisma.company.create({
      data: {
        name: '쿠팡',
        description: '쿠팡은 한국 최대의 이커머스 기업입니다.',
        industry: '유통/이커머스',
        employeeCount: '10000명 이상',
        website: 'https://www.coupang.com',
        logoUrl: 'https://image9.coupangcdn.com/image/coupang/common/logo_coupang_w350.png',
        headquarters: '서울특별시 송파구 송파대로 570',
        address: '서울특별시 송파구 송파대로 570 타워730',
        latitude: 37.486123,
        longitude: 127.108800,
        locations: {
          create: {
            name: '쿠팡 타워730',
            address: '서울특별시 송파구 송파대로 570',
            latitude: 37.486123,
            longitude: 127.108800,
            type: 'HEADQUARTERS'
          }
        }
      }
    })
  ])

  console.log(`✅ Created ${companies.length} companies`)

  // 채용공고 데이터 생성
  const jobPostings = await Promise.all([
    // 네이버 채용공고
    prisma.jobPosting.create({
      data: {
        companyId: companies[0].id,
        locationId: (await prisma.companyLocation.findFirst({
          where: { companyId: companies[0].id }
        }))?.id,
        title: '백엔드 개발자 (Java/Spring)',
        description: '네이버 검색 서비스 백엔드 개발을 담당하실 개발자를 모집합니다.',
        requirements: '• Java/Spring 개발 경력 3년 이상\n• RESTful API 설계 및 개발 경험\n• 대규모 트래픽 처리 경험',
        preferredSkills: '• MSA 구축 경험\n• Kubernetes, Docker 사용 경험\n• 오픈소스 기여 경험',
        benefits: '• 유연 근무제\n• 자기계발비 지원\n• 사내 카페테리아\n• 건강검진 지원',
        jobType: 'FULL_TIME',
        experienceLevel: 'MIDLEVEL',
        minExperience: 3,
        maxExperience: 8,
        education: '학사 이상',
        salaryMin: 6000,
        salaryMax: 10000,
        salaryType: 'ANNUAL',
        category: '백엔드',
        subCategory: 'Java',
        tags: ['Java', 'Spring', 'MSA', 'Kubernetes', 'Docker'],
        sourceUrl: 'https://recruit.navercorp.com',
        sourceSite: 'OTHER',
        sourceId: 'naver-001',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-01-31')
      }
    }),
    prisma.jobPosting.create({
      data: {
        companyId: companies[0].id,
        title: '프론트엔드 개발자 (React)',
        description: '네이버 웨일 브라우저 UI/UX 개발을 담당하실 프론트엔드 개발자를 모집합니다.',
        requirements: '• React 개발 경력 2년 이상\n• TypeScript 사용 경험\n• 웹 표준 및 접근성 이해',
        preferredSkills: '• Chrome Extension 개발 경험\n• 성능 최적화 경험\n• 오픈소스 기여 경험',
        benefits: '• 유연 근무제\n• 자기계발비 지원\n• 사내 카페테리아\n• 건강검진 지원',
        jobType: 'FULL_TIME',
        experienceLevel: 'JUNIOR',
        minExperience: 2,
        maxExperience: 5,
        education: '학사 이상',
        salaryMin: 5000,
        salaryMax: 8000,
        salaryType: 'ANNUAL',
        category: '프론트엔드',
        subCategory: 'React',
        tags: ['React', 'TypeScript', 'JavaScript', 'HTML/CSS', 'Web'],
        sourceUrl: 'https://recruit.navercorp.com',
        sourceSite: 'OTHER',
        sourceId: 'naver-002',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-01-31')
      }
    }),
    // 카카오 채용공고
    prisma.jobPosting.create({
      data: {
        companyId: companies[1].id,
        locationId: (await prisma.companyLocation.findFirst({
          where: {
            companyId: companies[1].id,
            name: '카카오 판교아지트'
          }
        }))?.id,
        title: 'iOS 개발자',
        description: '카카오톡 iOS 앱 개발을 담당하실 개발자를 모집합니다.',
        requirements: '• iOS 앱 개발 경력 3년 이상\n• Swift 숙련자\n• 대규모 사용자 서비스 개발 경험',
        preferredSkills: '• RxSwift, Combine 사용 경험\n• CI/CD 구축 경험\n• 앱 성능 최적화 경험',
        benefits: '• 유연 근무제\n• 리프레시 휴가\n• 자기계발비 지원\n• 사내 카페',
        jobType: 'FULL_TIME',
        experienceLevel: 'MIDLEVEL',
        minExperience: 3,
        maxExperience: 10,
        education: '학사 이상',
        salaryMin: 6000,
        salaryMax: 12000,
        salaryType: 'ANNUAL',
        category: '모바일',
        subCategory: 'iOS',
        tags: ['iOS', 'Swift', 'Objective-C', 'RxSwift', 'Mobile'],
        sourceUrl: 'https://careers.kakao.com',
        sourceSite: 'OTHER',
        sourceId: 'kakao-001',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-02-15')
      }
    }),
    prisma.jobPosting.create({
      data: {
        companyId: companies[1].id,
        title: '데이터 엔지니어',
        description: '카카오 데이터 플랫폼 구축 및 운영을 담당하실 데이터 엔지니어를 모집합니다.',
        requirements: '• 데이터 엔지니어링 경력 3년 이상\n• Python, Scala 중 1개 이상 숙련\n• Spark, Hadoop 생태계 이해',
        preferredSkills: '• Airflow, Kubernetes 운영 경험\n• 실시간 데이터 처리 경험\n• AWS, GCP 사용 경험',
        benefits: '• 유연 근무제\n• 리프레시 휴가\n• 자기계발비 지원\n• 사내 카페',
        jobType: 'FULL_TIME',
        experienceLevel: 'MIDLEVEL',
        minExperience: 3,
        maxExperience: 8,
        education: '학사 이상',
        salaryMin: 7000,
        salaryMax: 11000,
        salaryType: 'ANNUAL',
        category: '데이터',
        subCategory: '데이터 엔지니어',
        tags: ['Python', 'Scala', 'Spark', 'Hadoop', 'Airflow', 'Kubernetes'],
        sourceUrl: 'https://careers.kakao.com',
        sourceSite: 'OTHER',
        sourceId: 'kakao-002',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-02-28')
      }
    }),
    // 삼성전자 채용공고
    prisma.jobPosting.create({
      data: {
        companyId: companies[2].id,
        title: '반도체 소프트웨어 엔지니어',
        description: '반도체 설계 자동화 소프트웨어 개발을 담당하실 엔지니어를 모집합니다.',
        requirements: '• C++ 개발 경력 5년 이상\n• 알고리즘 및 자료구조 이해\n• Linux 환경 개발 경험',
        preferredSkills: '• EDA 툴 개발 경험\n• 반도체 설계 프로세스 이해\n• Python 스크립팅 경험',
        benefits: '• 성과급\n• 자녀 학자금 지원\n• 사내 피트니스\n• 복지포인트',
        jobType: 'FULL_TIME',
        experienceLevel: 'SENIOR',
        minExperience: 5,
        maxExperience: 15,
        education: '석사 이상',
        salaryMin: 8000,
        salaryMax: 15000,
        salaryType: 'ANNUAL',
        category: '시스템/임베디드',
        subCategory: 'C++',
        tags: ['C++', 'Linux', 'Algorithm', 'EDA', 'Semiconductor'],
        sourceUrl: 'https://careers.samsung.com',
        sourceSite: 'OTHER',
        sourceId: 'samsung-001',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-03-31')
      }
    }),
    // 토스 채용공고
    prisma.jobPosting.create({
      data: {
        companyId: companies[3].id,
        title: '결제 시스템 백엔드 개발자',
        description: '토스 결제 시스템의 안정성과 확장성을 책임질 백엔드 개발자를 모집합니다.',
        requirements: '• Java/Kotlin 개발 경력 3년 이상\n• 금융 도메인 이해\n• 대용량 트랜잭션 처리 경험',
        preferredSkills: '• 결제 시스템 개발 경험\n• Spring WebFlux 경험\n• Event Driven Architecture 경험',
        benefits: '• 유연 근무제\n• 무제한 휴가\n• 최고 사양 장비 지원\n• 점심/저녁 식대 지원',
        jobType: 'FULL_TIME',
        experienceLevel: 'MIDLEVEL',
        minExperience: 3,
        maxExperience: 10,
        education: '학사 이상',
        salaryMin: 7000,
        salaryMax: 13000,
        salaryType: 'ANNUAL',
        salaryNegotiable: true,
        category: '백엔드',
        subCategory: 'Java/Kotlin',
        tags: ['Java', 'Kotlin', 'Spring', 'MSA', 'Payment', 'Fintech'],
        sourceUrl: 'https://toss.im/career',
        sourceSite: 'OTHER',
        sourceId: 'toss-001',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-02-28')
      }
    }),
    // 쿠팡 채용공고
    prisma.jobPosting.create({
      data: {
        companyId: companies[4].id,
        title: '물류 시스템 개발자',
        description: '쿠팡 물류 시스템 고도화를 담당하실 개발자를 모집합니다.',
        requirements: '• Python/Go 개발 경력 3년 이상\n• 분산 시스템 설계 경험\n• 실시간 데이터 처리 경험',
        preferredSkills: '• 물류/SCM 도메인 경험\n• Kafka, RabbitMQ 사용 경험\n• 머신러닝 적용 경험',
        benefits: '• 유연 근무제\n• RSU 지급\n• 건강검진\n• 자녀 학자금 지원',
        jobType: 'FULL_TIME',
        experienceLevel: 'MIDLEVEL',
        minExperience: 3,
        maxExperience: 8,
        education: '학사 이상',
        salaryMin: 6500,
        salaryMax: 11000,
        salaryType: 'ANNUAL',
        category: '백엔드',
        subCategory: 'Python/Go',
        tags: ['Python', 'Go', 'Kafka', 'Logistics', 'SCM', 'Distributed System'],
        sourceUrl: 'https://www.coupang.jobs',
        sourceSite: 'OTHER',
        sourceId: 'coupang-001',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-03-15')
      }
    }),
    // 추가 채용공고 - 신입
    prisma.jobPosting.create({
      data: {
        companyId: companies[0].id,
        title: '2025 상반기 신입 개발자',
        description: '네이버에서 함께 성장할 신입 개발자를 모집합니다.',
        requirements: '• 컴퓨터공학 또는 관련 전공\n• 프로그래밍 언어 1개 이상 숙련\n• 알고리즘 문제해결 능력',
        preferredSkills: '• 개인/팀 프로젝트 경험\n• 오픈소스 기여 경험\n• 해커톤 수상 경력',
        benefits: '• 신입 교육 프로그램\n• 멘토링 제도\n• 자기계발비 지원\n• 사내 카페테리아',
        jobType: 'FULL_TIME',
        experienceLevel: 'ENTRY',
        minExperience: 0,
        maxExperience: 0,
        education: '학사 이상 (졸업예정자 가능)',
        salaryMin: 4500,
        salaryMax: 5500,
        salaryType: 'ANNUAL',
        category: '신입',
        tags: ['신입', '공채', 'Java', 'Python', 'JavaScript'],
        sourceUrl: 'https://recruit.navercorp.com',
        sourceSite: 'OTHER',
        sourceId: 'naver-003',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-01-15')
      }
    }),
    // 인턴십
    prisma.jobPosting.create({
      data: {
        companyId: companies[1].id,
        title: '겨울 인턴십 프로그램',
        description: '카카오 겨울 인턴십 프로그램에 참여할 인턴을 모집합니다.',
        requirements: '• 재학생 또는 졸업예정자\n• 2개월 full-time 근무 가능\n• 프로그래밍 기초 역량',
        preferredSkills: '• 개인 프로젝트 경험\n• 팀 프로젝트 경험',
        benefits: '• 인턴십 활동비\n• 우수 인턴 정규직 전환 기회\n• 실무 프로젝트 참여',
        jobType: 'INTERNSHIP',
        experienceLevel: 'ENTRY',
        minExperience: 0,
        maxExperience: 0,
        education: '대학 재학 이상',
        salaryMin: 200,
        salaryMax: 250,
        salaryType: 'MONTHLY',
        category: '인턴',
        tags: ['인턴', '인턴십', 'Java', 'Python', 'React'],
        sourceUrl: 'https://careers.kakao.com',
        sourceSite: 'OTHER',
        sourceId: 'kakao-003',
        status: 'ACTIVE',
        deadlineAt: new Date('2025-01-10')
      }
    })
  ])

  console.log(`✅ Created ${jobPostings.length} job postings`)

  // 테스트 사용자 생성
  const testUser = await prisma.user.create({
    data: {
      email: 'test@example.com',
      name: '테스트 사용자',
      password: '$2a$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // secret42
      preferredJobTypes: ['FULL_TIME'],
      preferredCategories: ['백엔드', '프론트엔드'],
      preferredLocations: ['서울', '경기']
    }
  })

  console.log('✅ Created test user')

  // 북마크 생성
  await Promise.all([
    prisma.bookmark.create({
      data: {
        userId: testUser.id,
        jobPostingId: jobPostings[0].id,
        type: 'JOB',
        note: '관심있는 포지션'
      }
    }),
    prisma.bookmark.create({
      data: {
        userId: testUser.id,
        companyId: companies[1].id,
        type: 'COMPANY',
        note: '관심있는 회사'
      }
    })
  ])

  console.log('✅ Created bookmarks')

  // 검색 기록 생성
  await prisma.searchHistory.create({
    data: {
      userId: testUser.id,
      query: '백엔드 개발자',
      filters: {
        experienceLevel: 'MIDLEVEL',
        jobType: 'FULL_TIME',
        location: '서울'
      },
      resultCount: 25
    }
  })

  console.log('✅ Created search history')

  // 알림 생성
  await Promise.all([
    prisma.notification.create({
      data: {
        userId: testUser.id,
        type: 'NEW_JOB',
        title: '새로운 채용공고',
        message: '네이버에서 백엔드 개발자를 모집합니다.',
        data: {
          jobPostingId: jobPostings[0].id
        }
      }
    }),
    prisma.notification.create({
      data: {
        userId: testUser.id,
        type: 'DEADLINE',
        title: '마감 임박',
        message: '관심 공고의 마감일이 3일 남았습니다.',
        data: {
          jobPostingId: jobPostings[8].id
        }
      }
    })
  ])

  console.log('✅ Created notifications')

  // 크롤링 로그 생성
  await prisma.crawlLog.create({
    data: {
      sourceSite: 'SARAMIN',
      status: 'COMPLETED',
      startedAt: new Date('2025-01-01T00:00:00Z'),
      completedAt: new Date('2025-01-01T00:30:00Z'),
      totalFound: 150,
      newCreated: 45,
      updated: 80,
      failed: 5,
      metadata: {
        duration: 1800,
        averageProcessingTime: 12
      }
    }
  })

  console.log('✅ Created crawl log')

  console.log('🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })