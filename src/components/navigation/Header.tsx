import React from 'react';
import { Menu, MapPin, List, Filter, X } from 'lucide-react';
import useStore from '@/store/useStore';
import { Button } from '../forms/Button';

export const Header: React.FC = () => {
  const {
    toggleSidebar,
    toggleMapView,
    isMapView,
    toggleFilter,
    isFilterOpen,
    filteredJobs
  } = useStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section */}
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-md hover:bg-gray-100 transition-colors"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5 text-gray-600" />
            </button>

            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-blue-600" />
              <h1 className="text-xl font-semibold text-gray-900">
                JobMap Korea
              </h1>
            </div>
          </div>

          {/* Center section - Results count */}
          <div className="hidden md:flex items-center">
            <span className="text-sm text-gray-600">
              {filteredJobs.length}개의 채용공고
            </span>
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFilter}
              className="relative"
            >
              {isFilterOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Filter className="h-4 w-4" />
              )}
              <span className="ml-2 hidden sm:inline">필터</span>
            </Button>

            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => !isMapView && toggleMapView()}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  isMapView
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>지도</span>
                </div>
              </button>
              <button
                onClick={() => isMapView && toggleMapView()}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  !isMapView
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center space-x-1">
                  <List className="h-4 w-4" />
                  <span>목록</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};