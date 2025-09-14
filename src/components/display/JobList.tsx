import React from 'react';
import { JobCard } from './JobCard';
import { Loader } from './Loader';
import { EmptyState } from './EmptyState';
import useStore from '@/store/useStore';

export const JobList: React.FC = () => {
  const { filteredJobs, isLoading, error } = useStore();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="오류가 발생했습니다"
        description={error}
        action={{
          label: '다시 시도',
          onClick: () => window.location.reload()
        }}
      />
    );
  }

  if (filteredJobs.length === 0) {
    return (
      <EmptyState
        title="검색 결과가 없습니다"
        description="다른 검색 조건으로 다시 시도해보세요"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {filteredJobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onApply={() => {
            // Handle apply action
            console.log('Apply to job:', job.id);
          }}
          onSave={() => {
            // Handle save action
            console.log('Save job:', job.id);
          }}
        />
      ))}
    </div>
  );
};