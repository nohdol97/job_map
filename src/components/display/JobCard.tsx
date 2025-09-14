import React from 'react';
import { MapPin, Briefcase, Calendar, DollarSign, Clock, Building } from 'lucide-react';
import { Card, CardHeader, CardBody, CardFooter } from '../layout/Card';
import { Badge } from './Badge';
import { Button } from '../forms/Button';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

interface JobCardProps {
  job: {
    id: string;
    title: string;
    company: string;
    location: {
      lat: number;
      lng: number;
      address: string;
    };
    salary?: string;
    experience?: string;
    deadline?: string;
    description?: string;
    tags?: string[];
    postedAt?: string;
    employmentType?: string;
  };
  onApply?: () => void;
  onSave?: () => void;
  isSaved?: boolean;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onApply,
  onSave,
  isSaved = false
}) => {
  const formatDeadline = (deadline: string) => {
    try {
      const date = new Date(deadline);
      return format(date, 'MM월 dd일 마감', { locale: ko });
    } catch {
      return deadline;
    }
  };

  const formatPostedAt = (postedAt: string) => {
    try {
      const date = new Date(postedAt);
      const now = new Date();
      const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

      if (diffInHours < 1) return '방금 전';
      if (diffInHours < 24) return `${diffInHours}시간 전`;
      if (diffInHours < 48) return '어제';
      if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}일 전`;

      return format(date, 'yyyy.MM.dd', { locale: ko });
    } catch {
      return postedAt;
    }
  };

  return (
    <Card shadow="lg" className="hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
            <div className="flex items-center mt-2 text-gray-600">
              <Building className="h-4 w-4 mr-1" />
              <span className="font-medium">{job.company}</span>
            </div>
          </div>
          {job.postedAt && (
            <Badge variant="ghost" size="sm">
              <Clock className="h-3 w-3 mr-1" />
              {formatPostedAt(job.postedAt)}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardBody>
        <div className="space-y-3">
          <div className="flex items-center text-gray-600">
            <MapPin className="h-4 w-4 mr-2 flex-shrink-0" />
            <span className="text-sm">{job.location.address}</span>
          </div>

          {job.experience && (
            <div className="flex items-center text-gray-600">
              <Briefcase className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="text-sm">{job.experience}</span>
            </div>
          )}

          {job.salary && (
            <div className="flex items-center text-gray-600">
              <DollarSign className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="text-sm">{job.salary}</span>
            </div>
          )}

          {job.deadline && (
            <div className="flex items-center text-gray-600">
              <Calendar className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="text-sm">{formatDeadline(job.deadline)}</span>
            </div>
          )}

          {job.employmentType && (
            <div className="mt-2">
              <Badge variant="secondary">{job.employmentType}</Badge>
            </div>
          )}

          {job.description && (
            <p className="text-gray-700 text-sm mt-4 line-clamp-3">
              {job.description}
            </p>
          )}

          {job.tags && job.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {job.tags.map((tag, index) => (
                <Badge key={index} variant="ghost" size="sm">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardBody>

      <CardFooter>
        <div className="flex space-x-3">
          {onSave && (
            <Button
              variant={isSaved ? 'secondary' : 'ghost'}
              onClick={onSave}
              fullWidth
            >
              {isSaved ? '저장됨' : '저장'}
            </Button>
          )}
          {onApply && (
            <Button onClick={onApply} fullWidth>
              지원하기
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};