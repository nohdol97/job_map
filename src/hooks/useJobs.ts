import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useState, useCallback } from 'react';
import jobService from '@/lib/api/services/jobService';
import type { Job, JobSearchParams, JobFilter } from '@/lib/api/types';
import useStore from '@/store/useStore';

// Query keys
export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (filters?: JobFilter) => [...jobKeys.lists(), filters] as const,
  details: () => [...jobKeys.all, 'detail'] as const,
  detail: (id: string) => [...jobKeys.details(), id] as const,
  search: (params: JobSearchParams) => [...jobKeys.all, 'search', params] as const,
  statistics: () => [...jobKeys.all, 'statistics'] as const,
  recommendations: (userId?: string) => [...jobKeys.all, 'recommendations', userId] as const,
  similar: (jobId: string) => [...jobKeys.all, 'similar', jobId] as const,
  bookmarks: (userId?: string) => [...jobKeys.all, 'bookmarks', userId] as const,
  applications: (userId?: string) => [...jobKeys.all, 'applications', userId] as const,
  location: (lat: number, lng: number, radius: number) =>
    [...jobKeys.all, 'location', { lat, lng, radius }] as const,
};

/**
 * Hook to fetch all jobs with pagination
 */
export const useJobs = (page: number = 1, pageSize: number = 20) => {
  const { setJobs, setLoading, setError } = useStore();

  return useQuery({
    queryKey: jobKeys.list(),
    queryFn: async () => {
      setLoading(true);
      try {
        const response = await jobService.getJobs({ page, pageSize });
        if (response.success && response.data) {
          setJobs(response.data.items);
        }
        return response.data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch jobs';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

/**
 * Hook to fetch job details
 */
export const useJob = (id: string) => {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: async () => {
      const response = await jobService.getJobById(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to search jobs with filters
 */
export const useJobSearch = (initialParams?: JobSearchParams) => {
  const [searchParams, setSearchParams] = useState<JobSearchParams>(initialParams || {});
  const { setJobs, setLoading, setError } = useStore();

  const query = useQuery({
    queryKey: jobKeys.search(searchParams),
    queryFn: async () => {
      setLoading(true);
      try {
        const { data } = await jobService.searchJobs(searchParams);
        if (data.success && data.data) {
          setJobs(data.data.items);
        }
        return data.data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Search failed';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    enabled: !!searchParams.filters || searchParams.page !== undefined,
    staleTime: 3 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  const search = useCallback((params: JobSearchParams) => {
    setSearchParams(params);
  }, []);

  return {
    ...query,
    search,
    searchParams,
  };
};

/**
 * Hook for infinite scrolling jobs
 */
export const useInfiniteJobs = (filters?: JobFilter, pageSize: number = 20) => {
  const { setLoading, setError } = useStore();

  return useInfiniteQuery({
    queryKey: jobKeys.list(filters),
    queryFn: async ({ pageParam = 1 }) => {
      setLoading(true);
      try {
        const response = await jobService.searchJobs({
          filters,
          page: pageParam,
          pageSize,
        });
        return response.data.data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load more jobs';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    getNextPageParam: (lastPage) => {
      if (lastPage && lastPage.hasMore) {
        return lastPage.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to fetch jobs by location
 */
export const useJobsByLocation = (
  lat: number,
  lng: number,
  radius: number = 5,
  filters?: JobFilter
) => {
  const { setJobs, setLoading, setError } = useStore();

  return useQuery({
    queryKey: jobKeys.location(lat, lng, radius),
    queryFn: async () => {
      setLoading(true);
      try {
        const response = await jobService.getJobsByLocation(lat, lng, radius, filters);
        if (response.success && response.data) {
          setJobs(response.data.items);
        }
        return response.data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch nearby jobs';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    enabled: !!lat && !!lng,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to fetch job statistics
 */
export const useJobStatistics = () => {
  return useQuery({
    queryKey: jobKeys.statistics(),
    queryFn: async () => {
      const response = await jobService.getJobStatistics();
      return response.data;
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

/**
 * Hook to fetch job recommendations
 */
export const useJobRecommendations = (userId?: string, limit: number = 10) => {
  return useQuery({
    queryKey: jobKeys.recommendations(userId),
    queryFn: async () => {
      const response = await jobService.getRecommendations(userId, limit);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to fetch similar jobs
 */
export const useSimilarJobs = (jobId: string, limit: number = 5) => {
  return useQuery({
    queryKey: jobKeys.similar(jobId),
    queryFn: async () => {
      const response = await jobService.getSimilarJobs(jobId, limit);
      return response.data;
    },
    enabled: !!jobId,
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });
};

/**
 * Hook to bookmark/unbookmark a job
 */
export const useJobBookmark = () => {
  const queryClient = useQueryClient();

  const bookmarkMutation = useMutation({
    mutationFn: (jobId: string) => jobService.bookmarkJob(jobId),
    onSuccess: (_, jobId) => {
      // Invalidate bookmarks list
      queryClient.invalidateQueries({ queryKey: jobKeys.bookmarks() });
      // Update the job detail if it's cached
      queryClient.setQueryData(jobKeys.detail(jobId), (oldData: any) => {
        if (oldData) {
          return {
            ...oldData,
            isBookmarked: true,
          };
        }
        return oldData;
      });
    },
  });

  const unbookmarkMutation = useMutation({
    mutationFn: (jobId: string) => jobService.unbookmarkJob(jobId),
    onSuccess: (_, jobId) => {
      queryClient.invalidateQueries({ queryKey: jobKeys.bookmarks() });
      queryClient.setQueryData(jobKeys.detail(jobId), (oldData: any) => {
        if (oldData) {
          return {
            ...oldData,
            isBookmarked: false,
          };
        }
        return oldData;
      });
    },
  });

  return {
    bookmark: bookmarkMutation.mutate,
    unbookmark: unbookmarkMutation.mutate,
    isBookmarking: bookmarkMutation.isPending || unbookmarkMutation.isPending,
  };
};

/**
 * Hook to apply to a job
 */
export const useJobApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      jobId,
      application,
    }: {
      jobId: string;
      application: { coverLetter?: string; resume?: File | string };
    }) => jobService.applyToJob(jobId, application),
    onSuccess: (_, { jobId }) => {
      // Invalidate applications list
      queryClient.invalidateQueries({ queryKey: jobKeys.applications() });
      // Update the job detail if it's cached
      queryClient.setQueryData(jobKeys.detail(jobId), (oldData: any) => {
        if (oldData) {
          return {
            ...oldData,
            hasApplied: true,
          };
        }
        return oldData;
      });
    },
  });
};

/**
 * Hook to fetch user's bookmarked jobs
 */
export const useUserBookmarks = (userId?: string) => {
  return useQuery({
    queryKey: jobKeys.bookmarks(userId),
    queryFn: async () => {
      const response = await jobService.getUserBookmarks(userId);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

/**
 * Hook to fetch user's job applications
 */
export const useUserApplications = (userId?: string) => {
  return useQuery({
    queryKey: jobKeys.applications(userId),
    queryFn: async () => {
      const response = await jobService.getUserApplications(userId);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};