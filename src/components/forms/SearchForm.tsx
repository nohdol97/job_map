import React, { useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Input } from './Input';
import { Select } from './Select';
import { Checkbox } from './Checkbox';
import { Button } from './Button';
import useStore from '@/store/useStore';
import { Card } from '../layout/Card';

export const SearchForm: React.FC = () => {
  const { filters, setFilters, applyFilters, resetFilters, isFilterOpen } = useStore();
  const [localFilters, setLocalFilters] = useState(filters);

  const experienceOptions = [
    { value: '', label: '경력 무관' },
    { value: 'intern', label: '인턴' },
    { value: 'entry', label: '신입' },
    { value: '1-3', label: '1-3년' },
    { value: '3-5', label: '3-5년' },
    { value: '5-10', label: '5-10년' },
    { value: '10+', label: '10년 이상' }
  ];

  const locationOptions = [
    { value: '', label: '지역 전체' },
    { value: 'seoul', label: '서울' },
    { value: 'gyeonggi', label: '경기' },
    { value: 'incheon', label: '인천' },
    { value: 'busan', label: '부산' },
    { value: 'daegu', label: '대구' },
    { value: 'gwangju', label: '광주' },
    { value: 'daejeon', label: '대전' },
    { value: 'ulsan', label: '울산' },
    { value: 'sejong', label: '세종' }
  ];

  const techTags = [
    'React', 'Vue', 'Angular', 'TypeScript', 'JavaScript',
    'Node.js', 'Python', 'Java', 'Spring', 'AWS',
    'Docker', 'Kubernetes', 'MySQL', 'PostgreSQL', 'MongoDB'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(localFilters);
    applyFilters();
  };

  const handleReset = () => {
    setLocalFilters({});
    resetFilters();
  };

  const handleTagToggle = (tag: string) => {
    const currentTags = localFilters.tags || [];
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];

    setLocalFilters({ ...localFilters, tags: newTags });
  };

  if (!isFilterOpen) return null;

  return (
    <div className="fixed top-16 right-0 h-[calc(100vh-64px)] w-96 bg-white border-l border-gray-200 shadow-lg overflow-y-auto z-40">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">상세 검색</h2>
          <button
            onClick={() => useStore.getState().toggleFilter()}
            className="p-1 rounded-md hover:bg-gray-100"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="검색어"
            placeholder="직무, 회사명으로 검색"
            icon={<Search className="h-4 w-4" />}
            value={localFilters.keyword || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, keyword: e.target.value })}
            fullWidth
          />

          <Select
            label="지역"
            options={locationOptions}
            value={localFilters.location || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, location: e.target.value })}
            fullWidth
          />

          <Select
            label="경력"
            options={experienceOptions}
            value={localFilters.experience || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, experience: e.target.value })}
            fullWidth
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              기술 스택
            </label>
            <div className="flex flex-wrap gap-2">
              {techTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={clsx(
                    'px-3 py-1 rounded-full text-sm font-medium transition-colors',
                    localFilters.tags?.includes(tag)
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex space-x-3">
              <Button
                type="button"
                variant="secondary"
                onClick={handleReset}
                fullWidth
              >
                초기화
              </Button>
              <Button type="submit" fullWidth>
                검색
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

function clsx(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}