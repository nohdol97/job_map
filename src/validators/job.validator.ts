import { z } from 'zod';

export const jobFilterSchema = z.object({
  title: z.string().optional(),
  company: z.string().optional(),
  location: z.string().optional(),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'internship', 'freelance']).optional(),
  experienceLevel: z.enum(['entry', 'junior', 'mid', 'senior', 'executive']).optional(),
  minSalary: z.number().min(0).optional(),
  maxSalary: z.number().min(0).optional(),
  skills: z.array(z.string()).optional(),
  remote: z.boolean().optional(),
  postedAfter: z.string().datetime().optional(),
  postedBefore: z.string().datetime().optional()
}).optional();

export const paginationSchema = z.object({
  page: z.string().transform(Number).pipe(z.number().min(1)).optional().default('1'),
  limit: z.string().transform(Number).pipe(z.number().min(1).max(100)).optional().default('20'),
  sort: z.string().optional().default('-createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc')
}).optional();

export const createJobSchema = z.object({
  title: z.string().min(1).max(200),
  company: z.string().min(1).max(100),
  location: z.string().min(1).max(200),
  description: z.string().min(10).max(10000),
  requirements: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  jobType: z.enum(['full-time', 'part-time', 'contract', 'internship', 'freelance']),
  experienceLevel: z.enum(['entry', 'junior', 'mid', 'senior', 'executive']),
  salary: z.object({
    min: z.number().min(0).optional(),
    max: z.number().min(0).optional(),
    currency: z.string().default('KRW'),
    period: z.enum(['yearly', 'monthly', 'hourly']).default('yearly')
  }).optional(),
  remote: z.boolean().default(false),
  benefits: z.array(z.string()).optional(),
  applicationUrl: z.string().url(),
  deadline: z.string().datetime().optional(),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180)
  }).optional()
});

export const updateJobSchema = createJobSchema.partial();