import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filters, sort, page = 1, pageSize = 20 } = body;

    // Mock search implementation
    // TODO: Replace with actual database search logic
    const mockResults = [
      {
        id: '3',
        title: 'Full Stack Developer',
        company: {
          id: 'c3',
          name: 'Digital Agency',
          logo: '/logos/agency.png',
          website: 'https://agency.com',
          industry: 'Technology',
          size: 'MEDIUM',
        },
        location: {
          lat: 37.4979,
          lng: 127.0276,
          address: '서울특별시 강남구 역삼동 123',
          city: '서울',
          district: '강남구',
          country: 'Korea',
        },
        salary: {
          min: 55000000,
          max: 75000000,
          currency: 'KRW',
          period: 'YEARLY',
          isNegotiable: true,
          display: '5,500 - 7,500만원',
        },
        experience: 'MID',
        employment: 'FULL_TIME',
        deadline: '2024-12-20',
        postedAt: '2024-11-12',
        description: 'Looking for a full stack developer to join our team...',
        requirements: ['React', 'Node.js', 'MongoDB', '3+ years'],
        benefits: ['Health insurance', 'Gym membership', 'Lunch provided'],
        tags: ['React', 'Node.js', 'MongoDB', 'Full Stack'],
        status: 'ACTIVE',
      },
    ];

    // Apply filters (mock implementation)
    let filteredResults = [...mockResults];

    if (filters?.keyword) {
      filteredResults = filteredResults.filter(job =>
        job.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.company.name.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        job.description.toLowerCase().includes(filters.keyword.toLowerCase())
      );
    }

    if (filters?.location?.city) {
      filteredResults = filteredResults.filter(job =>
        job.location.city.includes(filters.location.city)
      );
    }

    if (filters?.experience?.length > 0) {
      filteredResults = filteredResults.filter(job =>
        filters.experience.includes(job.experience)
      );
    }

    // Calculate pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedResults = filteredResults.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      data: {
        items: paginatedResults,
        total: filteredResults.length,
        page,
        pageSize,
        totalPages: Math.ceil(filteredResults.length / pageSize),
        hasMore: endIndex < filteredResults.length,
      },
    });
  } catch (error) {
    console.error('Error searching jobs:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Search failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}