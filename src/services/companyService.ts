import { prisma } from '../../lib/prisma';
import { validateCompanyData } from '@/utils/validation';
import { BusinessError, NotFoundError } from '@/utils/errors';
import { BUSINESS_RULES } from '@/constants/businessRules';
import { Company } from '@/types/job';

/**
 * 회사 서비스 레이어
 */
export class CompanyService {
  /**
   * 회사 목록 조회
   */
  static async getCompanies(params: {
    keyword?: string;
    industry?: string;
    size?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      keyword,
      industry,
      size,
      page = 1,
      limit = BUSINESS_RULES.PAGINATION.DEFAULT_LIMIT
    } = params;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (keyword) {
      where.OR = [
        { name: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
        { industry: { contains: keyword, mode: 'insensitive' } }
      ];
    }

    if (industry) {
      where.industry = industry;
    }

    if (size) {
      where.size = size;
    }

    const [companies, total] = await Promise.all([
      prisma.company.findMany({
        where,
        include: {
          _count: {
            select: { jobPostings: true }
          }
        },
        skip,
        take: limit,
        orderBy: { name: 'asc' }
      }),
      prisma.company.count({ where })
    ]);

    return {
      data: companies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * 회사 상세 조회
   */
  static async getCompanyById(id: string): Promise<Company> {
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        _count: {
          select: { jobPostings: true }
        }
      }
    });

    if (!company) {
      throw new NotFoundError('회사');
    }

    return company;
  }

  /**
   * 회사의 활성 채용 공고 조회
   */
  static async getCompanyJobs(companyId: string, page: number = 1, limit: number = 20) {
    const company = await this.getCompanyById(companyId);

    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      prisma.jobPosting.findMany({
        where: {
          companyId,
          status: 'ACTIVE',
          deadline: { gte: new Date() }
        },
        include: {
          _count: {
            select: { applications: true }
          }
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.jobPosting.count({
        where: {
          companyId,
          status: 'ACTIVE',
          deadline: { gte: new Date() }
        }
      })
    ]);

    return {
      company,
      jobs: {
        data: jobs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    };
  }

  /**
   * 회사 생성
   */
  static async createCompany(data: any): Promise<Company> {
    const validatedData = validateCompanyData(data);

    // 중복 회사명 체크
    const existing = await prisma.company.findFirst({
      where: { name: validatedData.name }
    });

    if (existing) {
      throw new BusinessError('이미 등록된 회사명입니다.', 'COMPANY_ALREADY_EXISTS');
    }

    const company = await prisma.company.create({
      data: validatedData
    });

    return company;
  }

  /**
   * 회사 정보 수정
   */
  static async updateCompany(id: string, data: Partial<Company>): Promise<Company> {
    const existing = await this.getCompanyById(id);

    const validatedData = validateCompanyData({ ...existing, ...data });

    // 회사명 변경 시 중복 체크
    if (data.name && data.name !== existing.name) {
      const duplicate = await prisma.company.findFirst({
        where: {
          name: data.name,
          id: { not: id }
        }
      });

      if (duplicate) {
        throw new BusinessError('이미 사용 중인 회사명입니다.', 'COMPANY_NAME_DUPLICATE');
      }
    }

    const updated = await prisma.company.update({
      where: { id },
      data: validatedData
    });

    return updated;
  }

  /**
   * 회사 통계 조회
   */
  static async getCompanyStatistics(companyId: string) {
    const company = await this.getCompanyById(companyId);

    const [
      totalJobs,
      activeJobs,
      totalApplications,
      recentApplications
    ] = await Promise.all([
      prisma.jobPosting.count({
        where: { companyId }
      }),
      prisma.jobPosting.count({
        where: {
          companyId,
          status: 'ACTIVE',
          deadline: { gte: new Date() }
        }
      }),
      prisma.application.count({
        where: {
          jobPosting: { companyId }
        }
      }),
      prisma.application.count({
        where: {
          jobPosting: { companyId },
          appliedAt: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30일
          }
        }
      })
    ]);

    return {
      company,
      statistics: {
        totalJobs,
        activeJobs,
        totalApplications,
        recentApplications,
        averageApplicationsPerJob: totalJobs > 0 ? Math.round(totalApplications / totalJobs) : 0
      }
    };
  }
}