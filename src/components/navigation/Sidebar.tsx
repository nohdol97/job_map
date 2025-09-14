import React from 'react';
import { ChevronRight, MapPin, Briefcase, Calendar, DollarSign } from 'lucide-react';
import useStore from '@/store/useStore';
import { Card } from '../layout/Card';
import { Badge } from '../display/Badge';

export const Sidebar: React.FC = () => {
  const { isSidebarOpen, filteredJobs, selectJob, selectedJob } = useStore();

  if (!isSidebarOpen) return null;

  return (
    <aside className="fixed left-0 top-16 h-[calc(100vh-64px)] w-80 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          채용 공고 목록
        </h2>

        <div className="space-y-3">
          {filteredJobs.map((job) => (
            <Card
              key={job.id}
              padding="sm"
              shadow="sm"
              hover
              onClick={() => selectJob(job)}
              className={selectedJob?.id === job.id ? 'ring-2 ring-blue-500' : ''}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">
                    {job.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {job.company}
                  </p>

                  <div className="mt-2 space-y-1">
                    <div className="flex items-center text-xs text-gray-500">
                      <MapPin className="h-3 w-3 mr-1" />
                      <span className="truncate">{job.location.address}</span>
                    </div>

                    {job.experience && (
                      <div className="flex items-center text-xs text-gray-500">
                        <Briefcase className="h-3 w-3 mr-1" />
                        <span>{job.experience}</span>
                      </div>
                    )}

                    {job.salary && (
                      <div className="flex items-center text-xs text-gray-500">
                        <DollarSign className="h-3 w-3 mr-1" />
                        <span>{job.salary}</span>
                      </div>
                    )}

                    {job.deadline && (
                      <div className="flex items-center text-xs text-gray-500">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span>{job.deadline}</span>
                      </div>
                    )}
                  </div>

                  {job.tags && job.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {job.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="secondary" size="sm">
                          {tag}
                        </Badge>
                      ))}
                      {job.tags.length > 3 && (
                        <Badge variant="ghost" size="sm">
                          +{job.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0 ml-2" />
              </div>
            </Card>
          ))}
        </div>

        {filteredJobs.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">검색 결과가 없습니다.</p>
          </div>
        )}
      </div>
    </aside>
  );
};