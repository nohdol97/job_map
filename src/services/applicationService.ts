import { prisma } from '../../lib/prisma';
import { validateApplicationData } from '@/utils/validation';
import { BusinessError, NotFoundError, ConflictError } from '@/utils/errors';
import { BUSINESS_RULES } from '@/constants/businessRules';
import { Application, ApplicationStatus } from '@/types/job';
import { formatDate } from '@/utils/dataProcessing';

/**
 * 지원서 서비스 레이어
 */
export class ApplicationService {
  /**
   * 지원서 제출
   */
  static async submitApplication(data: any): Promise<Application> {
    const validatedData = validateApplicationData(data);

    // 채용 공고 확인
    const job = await prisma.jobPosting.findUnique({
      where: { id: validatedData.jobPostingId }
    });

    if (!job) {
      throw new NotFoundError('채용 공고');
    }

    if (job.status !== 'ACTIVE') {
      throw new BusinessError('해당 채용 공고는 현재 지원할 수 없습니다.', 'JOB_NOT_ACTIVE');
    }

    if (job.deadline < new Date()) {
      throw new BusinessError('마감된 채용 공고입니다.', 'JOB_EXPIRED');
    }

    // 중복 지원 체크 (30일 이내)
    const duplicateCheckDate = new Date();
    duplicateCheckDate.setDate(duplicateCheckDate.getDate() - BUSINESS_RULES.APPLICATION.DUPLICATE_CHECK_DAYS);

    const existingApplication = await prisma.application.findFirst({
      where: {
        jobPostingId: validatedData.jobPostingId,
        applicantEmail: validatedData.applicantEmail,
        appliedAt: { gte: duplicateCheckDate }
      }
    });

    if (existingApplication) {
      throw new ConflictError('이미 지원한 채용 공고입니다.');
    }

    // 일일 지원 횟수 체크
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayApplicationCount = await prisma.application.count({
      where: {
        applicantEmail: validatedData.applicantEmail,
        appliedAt: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    if (todayApplicationCount >= BUSINESS_RULES.APPLICATION.MAX_PER_USER_PER_DAY) {
      throw new BusinessError(
        `일일 최대 지원 횟수(${BUSINESS_RULES.APPLICATION.MAX_PER_USER_PER_DAY}회)를 초과했습니다.`,
        'DAILY_LIMIT_EXCEEDED'
      );
    }

    // 공고당 최대 지원자 수 체크
    const applicationCount = await prisma.application.count({
      where: { jobPostingId: validatedData.jobPostingId }
    });

    if (applicationCount >= BUSINESS_RULES.APPLICATION.MAX_PER_JOB) {
      throw new BusinessError('해당 공고의 지원 인원이 마감되었습니다.', 'APPLICATION_LIMIT_REACHED');
    }

    // 지원서 생성
    const application = await prisma.application.create({
      data: {
        ...validatedData,
        status: 'PENDING',
        appliedAt: new Date()
      },
      include: {
        jobPosting: {
          include: { company: true }
        }
      }
    });

    // 지원 완료 알림 (비동기 처리)
    this.sendApplicationNotification(application).catch(error => {
      console.error('Failed to send application notification:', error);
    });

    return application;
  }

  /**
   * 지원서 상태 변경
   */
  static async updateApplicationStatus(
    applicationId: string,
    status: ApplicationStatus,
    notes?: string
  ): Promise<Application> {
    const application = await prisma.application.findUnique({
      where: { id: applicationId }
    });

    if (!application) {
      throw new NotFoundError('지원서');
    }

    // 상태 전환 규칙 검증
    this.validateStatusTransition(application.status, status);

    const updated = await prisma.application.update({
      where: { id: applicationId },
      data: {
        status,
        updatedAt: new Date()
      },
      include: {
        jobPosting: {
          include: { company: true }
        }
      }
    });

    // 상태 변경 알림
    this.sendStatusChangeNotification(updated).catch(error => {
      console.error('Failed to send status change notification:', error);
    });

    return updated;
  }

  /**
   * 지원 취소
   */
  static async withdrawApplication(applicationId: string, applicantEmail: string): Promise<void> {
    const application = await prisma.application.findUnique({
      where: { id: applicationId }
    });

    if (!application) {
      throw new NotFoundError('지원서');
    }

    // 지원자 본인 확인
    if (application.applicantEmail !== applicantEmail) {
      throw new BusinessError('본인의 지원서만 취소할 수 있습니다.', 'UNAUTHORIZED_WITHDRAWAL');
    }

    // 취소 가능 기간 확인
    const withdrawalDeadline = new Date(application.appliedAt);
    withdrawalDeadline.setDate(withdrawalDeadline.getDate() + BUSINESS_RULES.APPLICATION.WITHDRAWAL_ALLOWED_DAYS);

    if (new Date() > withdrawalDeadline) {
      throw new BusinessError(
        `지원 후 ${BUSINESS_RULES.APPLICATION.WITHDRAWAL_ALLOWED_DAYS}일이 지나 취소할 수 없습니다.`,
        'WITHDRAWAL_PERIOD_EXPIRED'
      );
    }

    // 이미 처리된 지원서는 취소 불가
    if (application.status !== 'PENDING' && application.status !== 'REVIEWING') {
      throw new BusinessError('이미 처리된 지원서는 취소할 수 없습니다.', 'CANNOT_WITHDRAW_PROCESSED');
    }

    await prisma.application.update({
      where: { id: applicationId },
      data: {
        status: 'WITHDRAWN',
        updatedAt: new Date()
      }
    });
  }

  /**
   * 지원자의 지원 내역 조회
   */
  static async getApplicationsByApplicant(
    applicantEmail: string,
    page: number = 1,
    limit: number = 20
  ) {
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where: { applicantEmail },
        include: {
          jobPosting: {
            include: { company: true }
          }
        },
        skip,
        take: limit,
        orderBy: { appliedAt: 'desc' }
      }),
      prisma.application.count({
        where: { applicantEmail }
      })
    ]);

    return {
      data: applications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * 채용 공고의 지원자 목록 조회 (기업용)
   */
  static async getApplicationsByJob(
    jobPostingId: string,
    status?: ApplicationStatus,
    page: number = 1,
    limit: number = 20
  ) {
    const skip = (page - 1) * limit;

    const where: any = { jobPostingId };
    if (status) {
      where.status = status;
    }

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { appliedAt: 'desc' }
      }),
      prisma.application.count({ where })
    ]);

    return {
      data: applications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      statistics: await this.getApplicationStatistics(jobPostingId)
    };
  }

  /**
   * 지원 통계 조회
   */
  private static async getApplicationStatistics(jobPostingId: string) {
    const [total, pending, reviewing, accepted, rejected, withdrawn] = await Promise.all([
      prisma.application.count({ where: { jobPostingId } }),
      prisma.application.count({ where: { jobPostingId, status: 'PENDING' } }),
      prisma.application.count({ where: { jobPostingId, status: 'REVIEWING' } }),
      prisma.application.count({ where: { jobPostingId, status: 'ACCEPTED' } }),
      prisma.application.count({ where: { jobPostingId, status: 'REJECTED' } }),
      prisma.application.count({ where: { jobPostingId, status: 'WITHDRAWN' } })
    ]);

    return {
      total,
      pending,
      reviewing,
      accepted,
      rejected,
      withdrawn,
      acceptanceRate: total > 0 ? (accepted / total * 100).toFixed(2) : '0'
    };
  }

  /**
   * 상태 전환 규칙 검증
   */
  private static validateStatusTransition(currentStatus: string, newStatus: string): void {
    const validTransitions: Record<string, string[]> = {
      PENDING: ['REVIEWING', 'REJECTED', 'WITHDRAWN'],
      REVIEWING: ['ACCEPTED', 'REJECTED', 'WITHDRAWN'],
      ACCEPTED: [],
      REJECTED: [],
      WITHDRAWN: []
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BusinessError(
        `${currentStatus}에서 ${newStatus}로 상태를 변경할 수 없습니다.`,
        'INVALID_STATUS_TRANSITION'
      );
    }
  }

  /**
   * 지원 완료 알림 발송 (비동기)
   */
  private static async sendApplicationNotification(application: any): Promise<void> {
    // 이메일 발송 로직 구현
    console.log(`Application notification sent to ${application.applicantEmail}`);
  }

  /**
   * 상태 변경 알림 발송 (비동기)
   */
  private static async sendStatusChangeNotification(application: any): Promise<void> {
    // 이메일 발송 로직 구현
    console.log(`Status change notification sent to ${application.applicantEmail}`);
  }
}