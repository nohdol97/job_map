import { prisma } from '../../lib/prisma';
import { validateJobData, validateSearchParams } from '@/utils/validation';
import { JobPostingInput, JobSearchParams, JobWithCompany } from '@/types/job';
import { BusinessError, ValidationError } from '@/utils/errors';
import { BUSINESS_RULES } from '@/constants/businessRules';
import { normalizeJobData, calculateDistance } from '@/utils/dataProcessing';

/**
 * 채용 공고 서비스 레이어
 */
export class JobService {
  /**
   * 채용 공고 목록 조회
   */
  static async getJobs(params: JobSearchParams): Promise<JobWithCompany[]> {
    // 검색 파라미터 검증
    const validatedParams = validateSearchParams(params);

    const {
      keyword,
      location,
      experienceLevel,
      salaryMin,
      salaryMax,
      employmentType,
      companyIds,
      page = 1,
      limit = BUSINESS_RULES.PAGINATION.DEFAULT_LIMIT,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      userLat,
      userLng,
      maxDistance
    } = validatedParams;

    // 페이지네이션 계산
    const skip = (page - 1) * limit;

    // 검색 조건 구성
    const where: any = {
      status: 'ACTIVE',
      deadline: {
        gte: new Date()
      }
    };

    // 키워드 검색
    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
        { company: { name: { contains: keyword, mode: 'insensitive' } } }
      ];
    }

    // 위치 필터
    if (location) {
      where.location = { contains: location, mode: 'insensitive' };
    }

    // 경력 필터
    if (experienceLevel) {
      where.experienceLevel = experienceLevel;
    }

    // 급여 범위 필터
    if (salaryMin !== undefined || salaryMax !== undefined) {
      where.salary = {};
      if (salaryMin !== undefined) {
        where.salary.gte = salaryMin;
      }
      if (salaryMax !== undefined) {
        where.salary.lte = salaryMax;
      }
    }

    // 고용 형태 필터
    if (employmentType) {
      where.employmentType = employmentType;
    }

    // 회사 ID 필터
    if (companyIds && companyIds.length > 0) {
      where.companyId = { in: companyIds };
    }

    // 정렬 옵션 구성
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    // 데이터 조회
    const [jobs, total] = await Promise.all([
      prisma.jobPosting.findMany({
        where,
        include: {
          company: true,
          _count: {
            select: { applications: true }
          }
        },
        skip,
        take: limit,
        orderBy
      }),
      prisma.jobPosting.count({ where })
    ]);

    // 거리 기반 필터링 (사용자 위치가 제공된 경우)
    let processedJobs = jobs;
    if (userLat && userLng && maxDistance) {
      processedJobs = jobs.filter(job => {
        if (!job.company.latitude || !job.company.longitude) return true;

        const distance = calculateDistance(
          userLat,
          userLng,
          job.company.latitude,
          job.company.longitude
        );

        return distance <= maxDistance;
      });
    }

    // 데이터 정규화
    const normalizedJobs = processedJobs.map(job => normalizeJobData(job));

    return normalizedJobs;
  }

  /**
   * 채용 공고 상세 조회
   */
  static async getJobById(id: string): Promise<JobWithCompany> {
    const job = await prisma.jobPosting.findUnique({
      where: { id },
      include: {
        company: true,
        _count: {
          select: { applications: true }
        }
      }
    });

    if (!job) {
      throw new BusinessError('채용 공고를 찾을 수 없습니다.', 'JOB_NOT_FOUND');
    }

    // 비활성 공고 접근 제한
    if (job.status !== 'ACTIVE') {
      throw new BusinessError('해당 채용 공고는 현재 확인할 수 없습니다.', 'JOB_INACTIVE');
    }

    // 마감된 공고 확인
    if (job.deadline < new Date()) {
      throw new BusinessError('마감된 채용 공고입니다.', 'JOB_EXPIRED');
    }

    // 조회수 증가 (비동기 처리)
    prisma.jobPosting.update({
      where: { id },
      data: { viewCount: { increment: 1 } }
    }).catch(error => {
      console.error('Failed to increment view count:', error);
    });

    return normalizeJobData(job);
  }

  /**
   * 채용 공고 생성
   */
  static async createJob(data: JobPostingInput): Promise<JobWithCompany> {
    // 데이터 검증
    const validatedData = validateJobData(data);

    // 회사 존재 여부 확인
    const company = await prisma.company.findUnique({
      where: { id: validatedData.companyId }
    });

    if (!company) {
      throw new BusinessError('존재하지 않는 회사입니다.', 'COMPANY_NOT_FOUND');
    }

    // 비즈니스 규칙 검증
    this.validateBusinessRules(validatedData);

    // 채용 공고 생성
    const job = await prisma.jobPosting.create({
      data: {
        ...validatedData,
        status: 'ACTIVE',
        viewCount: 0
      },
      include: {
        company: true,
        _count: {
          select: { applications: true }
        }
      }
    });

    return normalizeJobData(job);
  }

  /**
   * 채용 공고 수정
   */
  static async updateJob(id: string, data: Partial<JobPostingInput>): Promise<JobWithCompany> {
    // 기존 공고 확인
    const existingJob = await prisma.jobPosting.findUnique({
      where: { id }
    });

    if (!existingJob) {
      throw new BusinessError('채용 공고를 찾을 수 없습니다.', 'JOB_NOT_FOUND');
    }

    // 수정 권한 검증 (추후 인증 시스템과 연동)
    // this.checkUpdatePermission(existingJob, userId);

    // 데이터 검증
    const validatedData = validateJobData({ ...existingJob, ...data });

    // 비즈니스 규칙 검증
    this.validateBusinessRules(validatedData);

    // 채용 공고 수정
    const updatedJob = await prisma.jobPosting.update({
      where: { id },
      data: validatedData,
      include: {
        company: true,
        _count: {
          select: { applications: true }
        }
      }
    });

    return normalizeJobData(updatedJob);
  }

  /**
   * 채용 공고 삭제 (소프트 삭제)
   */
  static async deleteJob(id: string): Promise<void> {
    const job = await prisma.jobPosting.findUnique({
      where: { id }
    });

    if (!job) {
      throw new BusinessError('채용 공고를 찾을 수 없습니다.', 'JOB_NOT_FOUND');
    }

    // 삭제 권한 검증 (추후 인증 시스템과 연동)
    // this.checkDeletePermission(job, userId);

    // 지원자가 있는 경우 삭제 제한
    const applicationCount = await prisma.application.count({
      where: { jobPostingId: id }
    });

    if (applicationCount > 0) {
      throw new BusinessError(
        '지원자가 있는 채용 공고는 삭제할 수 없습니다.',
        'JOB_HAS_APPLICATIONS'
      );
    }

    // 소프트 삭제 (상태 변경)
    await prisma.jobPosting.update({
      where: { id },
      data: { status: 'CLOSED' }
    });
  }

  /**
   * 비즈니스 규칙 검증
   */
  private static validateBusinessRules(data: JobPostingInput): void {
    const { salary, salaryMax, experienceLevel, deadline } = data;

    // 급여 범위 검증
    if (salary && salaryMax) {
      if (salary > salaryMax) {
        throw new ValidationError('최소 급여가 최대 급여보다 클 수 없습니다.');
      }

      if (salaryMax - salary > BUSINESS_RULES.SALARY.MAX_RANGE) {
        throw new ValidationError('급여 범위가 너무 넓습니다.');
      }
    }

    // 경력 요구사항 검증
    if (experienceLevel === 'JUNIOR' && salary) {
      if (salary > BUSINESS_RULES.SALARY.JUNIOR_MAX) {
        throw new ValidationError('주니어 포지션의 급여가 기준을 초과했습니다.');
      }
    }

    // 마감일 검증
    const deadlineDate = new Date(deadline);
    const minDeadline = new Date();
    minDeadline.setDate(minDeadline.getDate() + BUSINESS_RULES.DEADLINE.MIN_DAYS);

    if (deadlineDate < minDeadline) {
      throw new ValidationError(`마감일은 최소 ${BUSINESS_RULES.DEADLINE.MIN_DAYS}일 이후여야 합니다.`);
    }

    const maxDeadline = new Date();
    maxDeadline.setDate(maxDeadline.getDate() + BUSINESS_RULES.DEADLINE.MAX_DAYS);

    if (deadlineDate > maxDeadline) {
      throw new ValidationError(`마감일은 최대 ${BUSINESS_RULES.DEADLINE.MAX_DAYS}일 이내여야 합니다.`);
    }
  }

  /**
   * 인기 채용 공고 조회
   */
  static async getPopularJobs(limit: number = 10): Promise<JobWithCompany[]> {
    const jobs = await prisma.jobPosting.findMany({
      where: {
        status: 'ACTIVE',
        deadline: { gte: new Date() }
      },
      include: {
        company: true,
        _count: {
          select: { applications: true }
        }
      },
      orderBy: [
        { viewCount: 'desc' },
        { _count: { applications: 'desc' } }
      ],
      take: Math.min(limit, BUSINESS_RULES.PAGINATION.MAX_LIMIT)
    });

    return jobs.map(job => normalizeJobData(job));
  }

  /**
   * 유사 채용 공고 추천
   */
  static async getSimilarJobs(jobId: string, limit: number = 5): Promise<JobWithCompany[]> {
    const targetJob = await this.getJobById(jobId);

    const similarJobs = await prisma.jobPosting.findMany({
      where: {
        id: { not: jobId },
        status: 'ACTIVE',
        deadline: { gte: new Date() },
        OR: [
          { experienceLevel: targetJob.experienceLevel },
          { employmentType: targetJob.employmentType },
          { companyId: targetJob.company.id }
        ]
      },
      include: {
        company: true,
        _count: {
          select: { applications: true }
        }
      },
      take: limit
    });

    return similarJobs.map(job => normalizeJobData(job));
  }
}