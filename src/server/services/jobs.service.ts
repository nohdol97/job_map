import { prisma } from '../config/database';
import { AppError } from '../middleware/errorHandler';

interface JobFilters {
  keyword?: string;
  location?: string;
  jobType?: string;
  experience?: string;
  salary?: number;
  companyName?: string;
}

interface MapBounds {
  swLat: number;
  swLng: number;
  neLat: number;
  neLng: number;
}

export async function getJobs(page: number, limit: number, filters: JobFilters) {
  const skip = (page - 1) * limit;

  const where: any = {};

  if (filters.keyword) {
    where.OR = [
      { title: { contains: filters.keyword, mode: 'insensitive' } },
      { description: { contains: filters.keyword, mode: 'insensitive' } },
    ];
  }

  if (filters.location) {
    where.location = { contains: filters.location, mode: 'insensitive' };
  }

  if (filters.jobType) {
    where.jobType = filters.jobType;
  }

  if (filters.experience) {
    where.experience = filters.experience;
  }

  if (filters.companyName) {
    where.company = {
      name: { contains: filters.companyName, mode: 'insensitive' },
    };
  }

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where,
      skip,
      take: limit,
      include: {
        company: {
          select: {
            id: true,
            name: true,
            logo: true,
            industry: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.job.count({ where }),
  ]);

  return { jobs, total };
}

export async function getJobsInBounds(bounds: MapBounds, zoom?: number) {
  const jobs = await prisma.job.findMany({
    where: {
      latitude: {
        gte: bounds.swLat,
        lte: bounds.neLat,
      },
      longitude: {
        gte: bounds.swLng,
        lte: bounds.neLng,
      },
      isActive: true,
    },
    include: {
      company: {
        select: {
          id: true,
          name: true,
          logo: true,
        },
      },
    },
  });

  // Cluster jobs based on zoom level if needed
  if (zoom && zoom < 12) {
    // Implement clustering logic here
    return jobs;
  }

  return jobs;
}

export async function getJobById(id: string) {
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      company: {
        include: {
          _count: {
            select: { jobs: true },
          },
        },
      },
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404);
  }

  // Increment view count
  await prisma.job.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
  });

  return job;
}

export async function getJobStatistics() {
  const [totalJobs, activeJobs, companies, jobsByType, jobsByExperience] = await Promise.all([
    prisma.job.count(),
    prisma.job.count({ where: { isActive: true } }),
    prisma.company.count(),
    prisma.job.groupBy({
      by: ['jobType'],
      _count: true,
    }),
    prisma.job.groupBy({
      by: ['experience'],
      _count: true,
    }),
  ]);

  return {
    totalJobs,
    activeJobs,
    companies,
    jobsByType,
    jobsByExperience,
  };
}

export async function createJob(data: any) {
  const job = await prisma.job.create({
    data: {
      ...data,
      isActive: true,
    },
    include: {
      company: true,
    },
  });

  return job;
}

export async function updateJob(id: string, data: any) {
  const job = await prisma.job.update({
    where: { id },
    data,
    include: {
      company: true,
    },
  });

  return job;
}

export async function deleteJob(id: string) {
  await prisma.job.delete({
    where: { id },
  });
}

export async function bookmarkJob(userId: string, jobId: string) {
  const existingBookmark = await prisma.bookmark.findUnique({
    where: {
      userId_jobId: {
        userId,
        jobId,
      },
    },
  });

  if (existingBookmark) {
    throw new AppError('Job already bookmarked', 400);
  }

  const bookmark = await prisma.bookmark.create({
    data: {
      userId,
      jobId,
    },
    include: {
      job: {
        include: {
          company: true,
        },
      },
    },
  });

  return bookmark;
}

export async function removeBookmark(userId: string, jobId: string) {
  await prisma.bookmark.delete({
    where: {
      userId_jobId: {
        userId,
        jobId,
      },
    },
  });
}