// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

// Job related types
export interface Job {
  id: string;
  title: string;
  company: Company;
  location: Location;
  salary?: Salary;
  experience?: ExperienceLevel;
  employment?: EmploymentType;
  deadline: string;
  postedAt: string;
  description: string;
  requirements?: string[];
  benefits?: string[];
  tags: string[];
  url?: string;
  viewCount?: number;
  applyCount?: number;
  bookmarkCount?: number;
  status: JobStatus;
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  website?: string;
  industry?: string;
  size?: CompanySize;
  description?: string;
  founded?: number;
  employeeCount?: number;
}

export interface Location {
  lat: number;
  lng: number;
  address: string;
  city: string;
  district?: string;
  postalCode?: string;
  country: string;
  formattedAddress?: string;
}

export interface Salary {
  min?: number;
  max?: number;
  currency: string;
  period: SalaryPeriod;
  isNegotiable: boolean;
  display?: string;
}

// Enums
export enum ExperienceLevel {
  ENTRY = 'ENTRY',
  JUNIOR = 'JUNIOR',
  MID = 'MID',
  SENIOR = 'SENIOR',
  LEAD = 'LEAD',
  EXECUTIVE = 'EXECUTIVE',
}

export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  FREELANCE = 'FREELANCE',
  INTERNSHIP = 'INTERNSHIP',
  TEMPORARY = 'TEMPORARY',
}

export enum CompanySize {
  STARTUP = 'STARTUP',
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
  ENTERPRISE = 'ENTERPRISE',
}

export enum SalaryPeriod {
  HOURLY = 'HOURLY',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}

export enum JobStatus {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  DRAFT = 'DRAFT',
  EXPIRED = 'EXPIRED',
}

// Filter and search types
export interface JobFilter {
  keyword?: string;
  location?: LocationFilter;
  experience?: ExperienceLevel[];
  employment?: EmploymentType[];
  salary?: SalaryFilter;
  tags?: string[];
  companies?: string[];
  postedAfter?: string;
  status?: JobStatus;
}

export interface LocationFilter {
  city?: string;
  district?: string;
  radius?: number; // in kilometers
  lat?: number;
  lng?: number;
}

export interface SalaryFilter {
  min?: number;
  max?: number;
  currency?: string;
  period?: SalaryPeriod;
}

export interface JobSearchParams {
  filters?: JobFilter;
  sort?: JobSortOption;
  page?: number;
  pageSize?: number;
}

export interface JobSortOption {
  field: 'postedAt' | 'deadline' | 'salary' | 'company' | 'relevance';
  direction: 'asc' | 'desc';
}

// Statistics types
export interface JobStatistics {
  totalJobs: number;
  activeJobs: number;
  newJobsToday: number;
  averageSalary?: number;
  topCompanies: CompanyStats[];
  topLocations: LocationStats[];
  topTags: TagStats[];
}

export interface CompanyStats {
  company: Company;
  jobCount: number;
  averageSalary?: number;
}

export interface LocationStats {
  location: string;
  jobCount: number;
  coordinates?: { lat: number; lng: number };
}

export interface TagStats {
  tag: string;
  count: number;
  trending: boolean;
}

// User interaction types
export interface JobBookmark {
  id: string;
  jobId: string;
  userId: string;
  createdAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  userId: string;
  status: ApplicationStatus;
  appliedAt: string;
  coverLetter?: string;
  resume?: string;
}

export enum ApplicationStatus {
  PENDING = 'PENDING',
  REVIEWING = 'REVIEWING',
  INTERVIEW = 'INTERVIEW',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}