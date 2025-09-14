/**
 * 채용 공고 관련 타입 정의
 */

export interface JobPosting {
  id: string;
  title: string;
  description: string;
  companyId: string;
  location: string;
  salary?: number;
  salaryMax?: number;
  experienceLevel: ExperienceLevel;
  employmentType: EmploymentType;
  skills?: string[];
  benefits?: string[];
  requirements?: string;
  preferredQualifications?: string;
  deadline: Date;
  status: JobStatus;
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Company {
  id: string;
  name: string;
  description?: string;
  industry: string;
  size: CompanySize;
  website?: string;
  logo?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobWithCompany extends JobPosting {
  company: Company;
  formattedSalary?: string;
  formattedDeadline?: string;
  remainingDays?: number;
  experienceLevelLabel?: string;
  employmentTypeLabel?: string;
  isNew?: boolean;
  isUrgent?: boolean;
  applicationCount?: number;
}

export interface Application {
  id: string;
  jobPostingId: string;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  resume?: string;
  coverLetter?: string;
  portfolio?: string;
  status: ApplicationStatus;
  appliedAt: Date;
  updatedAt: Date;
}

export interface JobPostingInput {
  title: string;
  description: string;
  companyId: string;
  location: string;
  salary?: number;
  salaryMax?: number;
  experienceLevel: ExperienceLevel;
  employmentType: EmploymentType;
  skills?: string[];
  benefits?: string[];
  requirements?: string;
  preferredQualifications?: string;
  deadline: Date | string;
}

export interface JobSearchParams {
  keyword?: string;
  location?: string;
  experienceLevel?: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  employmentType?: EmploymentType;
  companyIds?: string[];
  page?: number;
  limit?: number;
  sortBy?: SortField;
  sortOrder?: SortOrder;
  userLat?: number;
  userLng?: number;
  maxDistance?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export enum ExperienceLevel {
  INTERN = 'INTERN',
  JUNIOR = 'JUNIOR',
  SENIOR = 'SENIOR',
  LEAD = 'LEAD',
  EXECUTIVE = 'EXECUTIVE'
}

export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  FREELANCE = 'FREELANCE',
  INTERNSHIP = 'INTERNSHIP'
}

export enum CompanySize {
  STARTUP = 'STARTUP',
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
  ENTERPRISE = 'ENTERPRISE'
}

export enum JobStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CLOSED = 'CLOSED',
  EXPIRED = 'EXPIRED'
}

export enum ApplicationStatus {
  PENDING = 'PENDING',
  REVIEWING = 'REVIEWING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN'
}

export type SortField = 'createdAt' | 'deadline' | 'salary' | 'viewCount';
export type SortOrder = 'asc' | 'desc';

export interface JobFilter {
  experienceLevels?: ExperienceLevel[];
  employmentTypes?: EmploymentType[];
  locations?: string[];
  salaryRange?: {
    min?: number;
    max?: number;
  };
  skills?: string[];
  companyIds?: string[];
}

export interface JobStatistics {
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  averageSalary: number;
  topCompanies: Array<{
    company: Company;
    jobCount: number;
  }>;
  topSkills: Array<{
    skill: string;
    count: number;
  }>;
}