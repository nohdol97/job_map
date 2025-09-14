import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface Job {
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
}

interface Filter {
  keyword?: string;
  location?: string;
  experience?: string;
  salary?: {
    min?: number;
    max?: number;
  };
  tags?: string[];
}

interface AppState {
  // Job related
  jobs: Job[];
  selectedJob: Job | null;
  filteredJobs: Job[];

  // Filter related
  filters: Filter;
  isFilterOpen: boolean;

  // UI State
  isSidebarOpen: boolean;
  isMapView: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setJobs: (jobs: Job[]) => void;
  selectJob: (job: Job | null) => void;
  setFilters: (filters: Filter) => void;
  resetFilters: () => void;
  toggleSidebar: () => void;
  toggleMapView: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  toggleFilter: () => void;
  applyFilters: () => void;
}

const useStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        jobs: [],
        selectedJob: null,
        filteredJobs: [],
        filters: {},
        isFilterOpen: false,
        isSidebarOpen: true,
        isMapView: true,
        isLoading: false,
        error: null,

        // Actions
        setJobs: (jobs) => set({ jobs, filteredJobs: jobs }),

        selectJob: (job) => set({ selectedJob: job }),

        setFilters: (filters) => set({ filters }),

        resetFilters: () => set({ filters: {}, filteredJobs: get().jobs }),

        toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

        toggleMapView: () => set((state) => ({ isMapView: !state.isMapView })),

        setLoading: (loading) => set({ isLoading: loading }),

        setError: (error) => set({ error }),

        toggleFilter: () => set((state) => ({ isFilterOpen: !state.isFilterOpen })),

        applyFilters: () => {
          const { jobs, filters } = get();
          let filtered = [...jobs];

          // Keyword filter
          if (filters.keyword) {
            const keyword = filters.keyword.toLowerCase();
            filtered = filtered.filter(job =>
              job.title.toLowerCase().includes(keyword) ||
              job.company.toLowerCase().includes(keyword) ||
              job.description?.toLowerCase().includes(keyword)
            );
          }

          // Location filter
          if (filters.location) {
            const location = filters.location.toLowerCase();
            filtered = filtered.filter(job =>
              job.location.address.toLowerCase().includes(location)
            );
          }

          // Experience filter
          if (filters.experience) {
            filtered = filtered.filter(job =>
              job.experience === filters.experience
            );
          }

          // Salary filter
          if (filters.salary?.min || filters.salary?.max) {
            // Implementation would depend on salary format
          }

          // Tags filter
          if (filters.tags && filters.tags.length > 0) {
            filtered = filtered.filter(job =>
              filters.tags?.some(tag => job.tags?.includes(tag))
            );
          }

          set({ filteredJobs: filtered });
        }
      }),
      {
        name: 'job-map-storage',
        partialize: (state) => ({
          filters: state.filters,
          isMapView: state.isMapView
        })
      }
    )
  )
);

export default useStore;