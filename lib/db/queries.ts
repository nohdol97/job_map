import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'

// 지도 범위 내의 채용공고 조회
export async function getJobPostingsInBounds(
  northEast: { lat: number; lng: number },
  southWest: { lat: number; lng: number },
  filters?: {
    categories?: string[]
    experienceLevels?: string[]
    jobTypes?: string[]
    salaryMin?: number
    salaryMax?: number
  }
) {
  const where: Prisma.JobPostingWhereInput = {
    status: 'ACTIVE',
    company: {
      latitude: {
        gte: southWest.lat,
        lte: northEast.lat,
      },
      longitude: {
        gte: southWest.lng,
        lte: northEast.lng,
      },
    },
  }

  if (filters) {
    if (filters.categories?.length) {
      where.category = { in: filters.categories }
    }
    if (filters.experienceLevels?.length) {
      where.experienceLevel = { in: filters.experienceLevels as any }
    }
    if (filters.jobTypes?.length) {
      where.jobType = { in: filters.jobTypes as any }
    }
    if (filters.salaryMin) {
      where.salaryMin = { gte: filters.salaryMin }
    }
    if (filters.salaryMax) {
      where.salaryMax = { lte: filters.salaryMax }
    }
  }

  return prisma.jobPosting.findMany({
    where,
    include: {
      company: {
        select: {
          id: true,
          name: true,
          logoUrl: true,
          latitude: true,
          longitude: true,
          industry: true,
        },
      },
      location: {
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
        },
      },
    },
    orderBy: {
      postedAt: 'desc',
    },
  })
}

// 회사별 채용공고 그룹화
export async function getCompaniesWithJobCount(
  bounds?: {
    northEast: { lat: number; lng: number }
    southWest: { lat: number; lng: number }
  }
) {
  const where: Prisma.CompanyWhereInput = {}

  if (bounds) {
    where.latitude = {
      gte: bounds.southWest.lat,
      lte: bounds.northEast.lat,
    }
    where.longitude = {
      gte: bounds.southWest.lng,
      lte: bounds.northEast.lng,
    }
  }

  return prisma.company.findMany({
    where,
    include: {
      _count: {
        select: {
          jobPostings: {
            where: {
              status: 'ACTIVE',
            },
          },
        },
      },
      jobPostings: {
        where: {
          status: 'ACTIVE',
        },
        select: {
          id: true,
          title: true,
          category: true,
          experienceLevel: true,
          jobType: true,
        },
        take: 5,
        orderBy: {
          postedAt: 'desc',
        },
      },
    },
  })
}

// 채용공고 상세 조회
export async function getJobPostingDetail(id: string) {
  return prisma.jobPosting.findUnique({
    where: { id },
    include: {
      company: true,
      location: true,
      applications: {
        select: {
          _count: true,
        },
      },
      bookmarks: {
        select: {
          _count: true,
        },
      },
    },
  })
}

// 회사 상세 조회
export async function getCompanyDetail(id: string) {
  return prisma.company.findUnique({
    where: { id },
    include: {
      locations: true,
      jobPostings: {
        where: {
          status: 'ACTIVE',
        },
        orderBy: {
          postedAt: 'desc',
        },
      },
      _count: {
        select: {
          jobPostings: {
            where: {
              status: 'ACTIVE',
            },
          },
        },
      },
    },
  })
}

// 인기 검색어
export async function getPopularSearchKeywords(limit = 10) {
  const searches = await prisma.searchHistory.groupBy({
    by: ['query'],
    _count: {
      query: true,
    },
    orderBy: {
      _count: {
        query: 'desc',
      },
    },
    take: limit,
  })

  return searches.map(s => ({
    keyword: s.query,
    count: s._count.query,
  }))
}

// 카테고리별 통계
export async function getCategoryStats() {
  const stats = await prisma.jobPosting.groupBy({
    by: ['category'],
    where: {
      status: 'ACTIVE',
    },
    _count: {
      category: true,
    },
    _avg: {
      salaryMin: true,
      salaryMax: true,
    },
  })

  return stats.map(s => ({
    category: s.category,
    count: s._count.category,
    avgSalaryMin: s._avg.salaryMin,
    avgSalaryMax: s._avg.salaryMax,
  }))
}

// 최근 추가된 채용공고
export async function getRecentJobPostings(limit = 10) {
  return prisma.jobPosting.findMany({
    where: {
      status: 'ACTIVE',
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          logoUrl: true,
        },
      },
    },
    orderBy: {
      postedAt: 'desc',
    },
    take: limit,
  })
}

// 마감 임박 채용공고
export async function getDeadlineApproachingJobs(days = 7) {
  const deadlineDate = new Date()
  deadlineDate.setDate(deadlineDate.getDate() + days)

  return prisma.jobPosting.findMany({
    where: {
      status: 'ACTIVE',
      deadlineAt: {
        gte: new Date(),
        lte: deadlineDate,
      },
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          logoUrl: true,
        },
      },
    },
    orderBy: {
      deadlineAt: 'asc',
    },
  })
}