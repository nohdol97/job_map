import prisma from '@/lib/prisma'
import { Prisma } from '@prisma/client'

// 사용자 생성
export async function createUser(data: {
  email: string
  name?: string
  password?: string
  provider?: 'GOOGLE' | 'KAKAO' | 'NAVER' | 'GITHUB'
  providerId?: string
}) {
  return prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: data.password,
      provider: data.provider as any,
      providerId: data.providerId,
    },
  })
}

// 사용자 조회
export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      profileImage: true,
      preferredJobTypes: true,
      preferredCategories: true,
      preferredLocations: true,
      emailNotification: true,
      pushNotification: true,
    },
  })
}

// 이메일로 사용자 조회
export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  })
}

// OAuth 사용자 조회
export async function getUserByProvider(
  provider: 'GOOGLE' | 'KAKAO' | 'NAVER' | 'GITHUB',
  providerId: string
) {
  return prisma.user.findUnique({
    where: {
      provider_providerId: {
        provider: provider as any,
        providerId,
      },
    },
  })
}

// 사용자 프로필 업데이트
export async function updateUserProfile(
  userId: string,
  data: {
    name?: string
    phone?: string
    resume?: string
    portfolioUrl?: string
    preferredJobTypes?: string[]
    preferredCategories?: string[]
    preferredLocations?: string[]
  }
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ...data,
      preferredJobTypes: data.preferredJobTypes as any,
    },
  })
}

// 북마크 추가
export async function addBookmark(
  userId: string,
  type: 'JOB' | 'COMPANY',
  targetId: string,
  note?: string
) {
  const data: Prisma.BookmarkCreateInput = {
    user: { connect: { id: userId } },
    type: type as any,
    note,
  }

  if (type === 'JOB') {
    data.jobPosting = { connect: { id: targetId } }
  } else {
    data.company = { connect: { id: targetId } }
  }

  return prisma.bookmark.create({ data })
}

// 북마크 삭제
export async function removeBookmark(userId: string, bookmarkId: string) {
  return prisma.bookmark.deleteMany({
    where: {
      id: bookmarkId,
      userId,
    },
  })
}

// 사용자 북마크 목록 조회
export async function getUserBookmarks(
  userId: string,
  type?: 'JOB' | 'COMPANY'
) {
  const where: Prisma.BookmarkWhereInput = { userId }
  if (type) {
    where.type = type as any
  }

  return prisma.bookmark.findMany({
    where,
    include: {
      jobPosting: {
        include: {
          company: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
            },
          },
        },
      },
      company: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  })
}

// 지원 내역 추가
export async function applyToJob(
  userId: string,
  jobPostingId: string,
  note?: string
) {
  return prisma.application.create({
    data: {
      userId,
      jobPostingId,
      note,
    },
  })
}

// 사용자 지원 내역 조회
export async function getUserApplications(userId: string) {
  return prisma.application.findMany({
    where: { userId },
    include: {
      jobPosting: {
        include: {
          company: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
            },
          },
        },
      },
    },
    orderBy: {
      appliedAt: 'desc',
    },
  })
}

// 검색 기록 저장
export async function saveSearchHistory(
  userId: string,
  query: string | null,
  filters: any,
  resultCount: number
) {
  return prisma.searchHistory.create({
    data: {
      userId,
      query,
      filters,
      resultCount,
    },
  })
}

// 사용자 검색 기록 조회
export async function getUserSearchHistory(userId: string, limit = 10) {
  return prisma.searchHistory.findMany({
    where: { userId },
    orderBy: {
      createdAt: 'desc',
    },
    take: limit,
  })
}

// 알림 생성
export async function createNotification(
  userId: string,
  type: 'NEW_JOB' | 'DEADLINE' | 'APPLICATION' | 'COMPANY' | 'SYSTEM',
  title: string,
  message: string,
  data?: any
) {
  return prisma.notification.create({
    data: {
      userId,
      type: type as any,
      title,
      message,
      data,
    },
  })
}

// 사용자 알림 조회
export async function getUserNotifications(
  userId: string,
  unreadOnly = false
) {
  const where: Prisma.NotificationWhereInput = { userId }
  if (unreadOnly) {
    where.isRead = false
  }

  return prisma.notification.findMany({
    where,
    orderBy: {
      createdAt: 'desc',
    },
  })
}

// 알림 읽음 처리
export async function markNotificationAsRead(
  userId: string,
  notificationId: string
) {
  return prisma.notification.updateMany({
    where: {
      id: notificationId,
      userId,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  })
}

// 모든 알림 읽음 처리
export async function markAllNotificationsAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  })
}