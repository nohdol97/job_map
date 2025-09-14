import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mock data for development (replace with actual database queries)
const mockJobs = [
  {
    id: '1',
    title: 'Senior Frontend Developer',
    company: {
      id: 'c1',
      name: 'Tech Corp',
      logo: '/logos/techcorp.png',
      website: 'https://techcorp.com',
      industry: 'Technology',
      size: 'LARGE',
    },
    location: {
      lat: 37.5665,
      lng: 126.9780,
      address: '서울특별시 중구 을지로 100',
      city: '서울',
      district: '중구',
      country: 'Korea',
    },
    salary: {
      min: 60000000,
      max: 80000000,
      currency: 'KRW',
      period: 'YEARLY',
      isNegotiable: true,
      display: '6,000 - 8,000만원',
    },
    experience: 'SENIOR',
    employment: 'FULL_TIME',
    deadline: '2024-12-31',
    postedAt: '2024-11-01',
    description: 'We are looking for a senior frontend developer...',
    requirements: ['React', 'TypeScript', '5+ years experience'],
    benefits: ['Health insurance', 'Remote work', 'Stock options'],
    tags: ['React', 'TypeScript', 'Next.js'],
    status: 'ACTIVE',
  },
  {
    id: '2',
    title: 'Backend Engineer',
    company: {
      id: 'c2',
      name: 'Startup Inc',
      logo: '/logos/startup.png',
      website: 'https://startup.com',
      industry: 'Technology',
      size: 'STARTUP',
    },
    location: {
      lat: 37.5172,
      lng: 127.0473,
      address: '서울특별시 강남구 테헤란로 152',
      city: '서울',
      district: '강남구',
      country: 'Korea',
    },
    salary: {
      min: 50000000,
      max: 70000000,
      currency: 'KRW',
      period: 'YEARLY',
      isNegotiable: false,
      display: '5,000 - 7,000만원',
    },
    experience: 'MID',
    employment: 'FULL_TIME',
    deadline: '2024-12-15',
    postedAt: '2024-11-10',
    description: 'Join our growing team as a backend engineer...',
    requirements: ['Node.js', 'PostgreSQL', '3+ years experience'],
    benefits: ['Flexible hours', 'Learning budget', 'Team events'],
    tags: ['Node.js', 'PostgreSQL', 'Docker'],
    status: 'ACTIVE',
  },
];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    // Calculate pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedJobs = mockJobs.slice(startIndex, endIndex);

    // Simulate network delay in development
    if (process.env.NODE_ENV === 'development') {
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Return paginated response
    return NextResponse.json({
      success: true,
      data: {
        items: paginatedJobs,
        total: mockJobs.length,
        page,
        pageSize,
        totalPages: Math.ceil(mockJobs.length / pageSize),
        hasMore: endIndex < mockJobs.length,
      },
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch jobs',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // TODO: Implement job creation logic
    // const newJob = await prisma.job.create({ data: body });

    return NextResponse.json({
      success: true,
      data: { ...body, id: Date.now().toString() },
      message: 'Job created successfully',
    });
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create job',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}