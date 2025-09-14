import apiClient, { createCancelToken, handleApiError } from '../client';
import type {
  Job,
  JobFilter,
  JobSearchParams,
  JobStatistics,
  JobBookmark,
  JobApplication,
  ApiResponse,
  PaginatedResponse,
} from '../types';

// Job Service API endpoints
const ENDPOINTS = {
  JOBS: '/jobs',
  JOB_DETAIL: (id: string) => `/jobs/${id}`,
  JOB_SEARCH: '/jobs/search',
  JOB_STATISTICS: '/jobs/statistics',
  JOB_RECOMMENDATIONS: '/jobs/recommendations',
  JOB_SIMILAR: (id: string) => `/jobs/${id}/similar`,
  JOB_BOOKMARK: (id: string) => `/jobs/${id}/bookmark`,
  JOB_APPLY: (id: string) => `/jobs/${id}/apply`,
  USER_BOOKMARKS: '/user/bookmarks',
  USER_APPLICATIONS: '/user/applications',
};

class JobService {
  /**
   * Get all jobs with optional pagination
   */
  async getJobs(params?: { page?: number; pageSize?: number }) {
    try {
      const response = await apiClient.get<ApiResponse<PaginatedResponse<Job>>>(
        ENDPOINTS.JOBS,
        { params }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get single job details
   */
  async getJobById(id: string) {
    try {
      const response = await apiClient.get<ApiResponse<Job>>(
        ENDPOINTS.JOB_DETAIL(id)
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Search jobs with filters
   */
  async searchJobs(params: JobSearchParams) {
    const cancelToken = createCancelToken();

    try {
      const response = await apiClient.post<ApiResponse<PaginatedResponse<Job>>>(
        ENDPOINTS.JOB_SEARCH,
        params,
        {
          cancelToken: cancelToken.token,
        }
      );
      return {
        data: response.data,
        cancel: () => cancelToken.cancel('Search cancelled'),
      };
    } catch (error) {
      if (apiClient.isCancel(error)) {
        throw new Error('Search cancelled');
      }
      throw handleApiError(error);
    }
  }

  /**
   * Get jobs by location with radius
   */
  async getJobsByLocation(
    lat: number,
    lng: number,
    radius: number = 5,
    filters?: JobFilter
  ) {
    try {
      const params: JobSearchParams = {
        filters: {
          ...filters,
          location: {
            lat,
            lng,
            radius,
          },
        },
      };

      const response = await apiClient.post<ApiResponse<PaginatedResponse<Job>>>(
        ENDPOINTS.JOB_SEARCH,
        params
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get job statistics
   */
  async getJobStatistics() {
    try {
      const response = await apiClient.get<ApiResponse<JobStatistics>>(
        ENDPOINTS.JOB_STATISTICS
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get job recommendations for user
   */
  async getRecommendations(userId?: string, limit: number = 10) {
    try {
      const response = await apiClient.get<ApiResponse<Job[]>>(
        ENDPOINTS.JOB_RECOMMENDATIONS,
        {
          params: { userId, limit },
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get similar jobs
   */
  async getSimilarJobs(jobId: string, limit: number = 5) {
    try {
      const response = await apiClient.get<ApiResponse<Job[]>>(
        ENDPOINTS.JOB_SIMILAR(jobId),
        {
          params: { limit },
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Bookmark a job
   */
  async bookmarkJob(jobId: string) {
    try {
      const response = await apiClient.post<ApiResponse<JobBookmark>>(
        ENDPOINTS.JOB_BOOKMARK(jobId)
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Remove bookmark from job
   */
  async unbookmarkJob(jobId: string) {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        ENDPOINTS.JOB_BOOKMARK(jobId)
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Apply to a job
   */
  async applyToJob(
    jobId: string,
    application: {
      coverLetter?: string;
      resume?: File | string;
    }
  ) {
    try {
      const formData = new FormData();
      if (application.coverLetter) {
        formData.append('coverLetter', application.coverLetter);
      }
      if (application.resume) {
        formData.append('resume', application.resume);
      }

      const response = await apiClient.post<ApiResponse<JobApplication>>(
        ENDPOINTS.JOB_APPLY(jobId),
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get user's bookmarked jobs
   */
  async getUserBookmarks(userId?: string) {
    try {
      const response = await apiClient.get<ApiResponse<JobBookmark[]>>(
        ENDPOINTS.USER_BOOKMARKS,
        {
          params: { userId },
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Get user's job applications
   */
  async getUserApplications(userId?: string) {
    try {
      const response = await apiClient.get<ApiResponse<JobApplication[]>>(
        ENDPOINTS.USER_APPLICATIONS,
        {
          params: { userId },
        }
      );
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  /**
   * Batch fetch multiple jobs
   */
  async getJobsBatch(ids: string[]) {
    try {
      const promises = ids.map(id => this.getJobById(id));
      const results = await Promise.allSettled(promises);

      return results.map((result, index) => ({
        id: ids[index],
        success: result.status === 'fulfilled',
        data: result.status === 'fulfilled' ? result.value.data : null,
        error: result.status === 'rejected' ? result.reason : null,
      }));
    } catch (error) {
      throw handleApiError(error);
    }
  }
}

// Export singleton instance
const jobService = new JobService();
export default jobService;