import { Request, Response, NextFunction } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import * as jobsService from '../services/jobs.service';

export const getJobs = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const filters = {
      keyword: req.query.keyword as string,
      location: req.query.location as string,
      jobType: req.query.jobType as string,
      experience: req.query.experience as string,
      salary: req.query.salary ? parseInt(req.query.salary as string) : undefined,
      companyName: req.query.companyName as string,
    };

    const result = await jobsService.getJobs(page, limit, filters);

    res.status(200).json({
      success: true,
      data: result.jobs,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit),
      },
    });
  }
);

export const getJobsInBounds = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const bounds = {
      swLat: parseFloat(req.query.swLat as string),
      swLng: parseFloat(req.query.swLng as string),
      neLat: parseFloat(req.query.neLat as string),
      neLng: parseFloat(req.query.neLng as string),
    };
    const zoom = req.query.zoom ? parseInt(req.query.zoom as string) : undefined;

    const jobs = await jobsService.getJobsInBounds(bounds, zoom);

    res.status(200).json({
      success: true,
      data: jobs,
      count: jobs.length,
    });
  }
);

export const getJobById = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await jobsService.getJobById(req.params.id);

    res.status(200).json({
      success: true,
      data: job,
    });
  }
);

export const getJobStatistics = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const stats = await jobsService.getJobStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  }
);

export const createJob = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await jobsService.createJob(req.body);

    res.status(201).json({
      success: true,
      data: job,
    });
  }
);

export const updateJob = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const job = await jobsService.updateJob(req.params.id, req.body);

    res.status(200).json({
      success: true,
      data: job,
    });
  }
);

export const deleteJob = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    await jobsService.deleteJob(req.params.id);

    res.status(204).json({
      success: true,
      data: {},
    });
  }
);

export const bookmarkJob = asyncHandler(
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const jobId = req.params.id;

    const bookmark = await jobsService.bookmarkJob(userId, jobId);

    res.status(200).json({
      success: true,
      data: bookmark,
    });
  }
);

export const removeBookmark = asyncHandler(
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user!.id;
    const jobId = req.params.id;

    await jobsService.removeBookmark(userId, jobId);

    res.status(204).json({
      success: true,
      data: {},
    });
  }
);