'use client';

import React, { useState } from 'react';
import { useJobs, useJobSearch, useInfiniteJobs } from '@/hooks/useJobs';
import LoadingState from '@/components/LoadingState';
import ApiErrorFallback from '@/components/ApiErrorFallback';
import { parseError } from '@/lib/api/errorHandler';
import { ExperienceLevel, EmploymentType } from '@/lib/api/types';
import { MapPin, Calendar, Building, DollarSign, ChevronDown } from 'lucide-react';

const JobListWithApi: React.FC = () => {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedExperience, setSelectedExperience] = useState<ExperienceLevel | ''>('');
  const [selectedEmployment, setSelectedEmployment] = useState<EmploymentType | ''>('');

  // Using regular pagination
  const { data, isLoading, error, refetch } = useJobs(1, 10);

  // Using search with filters
  const {
    data: searchData,
    isLoading: isSearching,
    error: searchError,
    search,
    searchParams,
  } = useJobSearch();

  // Using infinite scroll
  const {
    data: infiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isLoadingInfinite,
    error: infiniteError,
  } = useInfiniteJobs();

  const handleSearch = () => {
    const filters: any = {};

    if (searchKeyword) {
      filters.keyword = searchKeyword;
    }

    if (selectedExperience) {
      filters.experience = [selectedExperience];
    }

    if (selectedEmployment) {
      filters.employment = [selectedEmployment];
    }

    search({
      filters,
      page: 1,
      pageSize: 10,
    });
  };

  const handleLoadMore = () => {
    fetchNextPage();
  };

  // Handle loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <LoadingState message="채용 정보를 불러오는 중..." size="large" />
      </div>
    );
  }

  // Handle error state
  if (error) {
    const errorDetail = parseError(error);
    return (
      <div className="p-8">
        <ApiErrorFallback
          error={errorDetail}
          onRetry={() => refetch()}
          onGoHome={() => window.location.href = '/'}
        />
      </div>
    );
  }

  const jobs = data?.items || [];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">채용 정보 목록</h1>

      {/* Search Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">검색 필터</h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="키워드 검색..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={selectedExperience}
            onChange={(e) => setSelectedExperience(e.target.value as ExperienceLevel | '')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">경력 선택</option>
            <option value={ExperienceLevel.ENTRY}>신입</option>
            <option value={ExperienceLevel.JUNIOR}>주니어</option>
            <option value={ExperienceLevel.MID}>미드레벨</option>
            <option value={ExperienceLevel.SENIOR}>시니어</option>
            <option value={ExperienceLevel.LEAD}>리드</option>
          </select>

          <select
            value={selectedEmployment}
            onChange={(e) => setSelectedEmployment(e.target.value as EmploymentType | '')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">고용 형태</option>
            <option value={EmploymentType.FULL_TIME}>정규직</option>
            <option value={EmploymentType.PART_TIME}>파트타임</option>
            <option value={EmploymentType.CONTRACT}>계약직</option>
            <option value={EmploymentType.FREELANCE}>프리랜서</option>
            <option value={EmploymentType.INTERNSHIP}>인턴</option>
          </select>

          <button
            onClick={handleSearch}
            disabled={isSearching}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSearching ? '검색 중...' : '검색'}
          </button>
        </div>

        {searchError && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg">
            검색 중 오류가 발생했습니다.
          </div>
        )}
      </div>

      {/* Job Statistics */}
      {data && (
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-700">
            총 <span className="font-semibold">{data.total}개</span>의 채용 공고가 있습니다.
            (페이지 {data.page}/{data.totalPages})
          </p>
        </div>
      )}

      {/* Job List */}
      <div className="space-y-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {job.title}
                </h3>
                <div className="flex items-center text-gray-600 text-sm">
                  <Building className="w-4 h-4 mr-1" />
                  <span>{job.company.name}</span>
                </div>
              </div>
              {job.salary && (
                <div className="text-right">
                  <div className="flex items-center text-green-600">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-medium">{job.salary.display}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{job.location.city} {job.location.district}</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                <span>마감: {new Date(job.deadline).toLocaleDateString()}</span>
              </div>
            </div>

            <p className="text-gray-700 text-sm mb-3 line-clamp-2">
              {job.description}
            </p>

            <div className="flex flex-wrap gap-2">
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button (for infinite scroll demo) */}
      {jobs.length > 0 && (
        <div className="mt-8 text-center">
          <button
            onClick={handleLoadMore}
            disabled={!hasNextPage || isFetchingNextPage}
            className="inline-flex items-center px-6 py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isFetchingNextPage ? (
              <>
                <LoadingState size="small" />
                <span className="ml-2">불러오는 중...</span>
              </>
            ) : hasNextPage ? (
              <>
                <ChevronDown className="w-5 h-5 mr-2" />
                더 보기
              </>
            ) : (
              '모든 채용 공고를 불러왔습니다'
            )}
          </button>
        </div>
      )}

      {/* Empty State */}
      {jobs.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-500">채용 공고가 없습니다.</p>
        </div>
      )}
    </div>
  );
};

export default JobListWithApi;