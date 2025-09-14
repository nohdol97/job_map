import request from 'supertest';
import app from '../../../src/server/app';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/server/config/environment';

const prisma = new PrismaClient();

describe('Jobs API Integration Tests', () => {
  let authToken: string;
  let testUserId: string;
  let testJobId: string;
  let testCompanyId: string;

  beforeAll(async () => {
    // Create test user and generate token
    testUserId = 'test-user-id';
    authToken = jwt.sign(
      { userId: testUserId, email: 'test@example.com' },
      env.JWT_SECRET || 'test_secret',
      { expiresIn: '1h' }
    );

    // Create test company
    testCompanyId = 'test-company-id';
    (prisma.company.create as jest.Mock).mockResolvedValue({
      id: testCompanyId,
      name: 'Test Company',
      description: 'Test company description',
      industry: 'IT',
      size: 'MEDIUM',
      website: 'https://testcompany.com',
      logo: null,
      location: 'Seoul',
      address: '123 Test Street',
      latitude: 37.5665,
      longitude: 126.9780,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('GET /api/v1/jobs', () => {
    it('should return a list of jobs', async () => {
      const mockJobs = [
        {
          id: '1',
          title: 'Frontend Developer',
          companyId: testCompanyId,
          company: {
            name: 'Test Company',
            location: 'Seoul'
          },
          description: 'Job description',
          requirements: ['React', 'TypeScript'],
          location: 'Seoul',
          salary: '60000000',
          employmentType: 'FULL_TIME',
          experienceLevel: 'JUNIOR',
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      (prisma.job.findMany as jest.Mock).mockResolvedValue(mockJobs);
      (prisma.job.count as jest.Mock).mockResolvedValue(1);

      const response = await request(app)
        .get('/api/v1/jobs')
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('jobs');
      expect(Array.isArray(response.body.data.jobs)).toBe(true);
    });

    it('should filter jobs by location', async () => {
      (prisma.job.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.job.count as jest.Mock).mockResolvedValue(0);

      const response = await request(app)
        .get('/api/v1/jobs?location=Seoul')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(prisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            location: expect.objectContaining({
              contains: 'Seoul'
            })
          })
        })
      );
    });

    it('should paginate results', async () => {
      (prisma.job.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.job.count as jest.Mock).mockResolvedValue(50);

      const response = await request(app)
        .get('/api/v1/jobs?page=2&limit=10')
        .expect(200);

      expect(response.body.data).toHaveProperty('pagination');
      expect(response.body.data.pagination).toMatchObject({
        page: 2,
        limit: 10,
        total: 50,
        totalPages: 5
      });
    });
  });

  describe('GET /api/v1/jobs/:id', () => {
    it('should return a single job by id', async () => {
      const mockJob = {
        id: 'job-1',
        title: 'Backend Developer',
        companyId: testCompanyId,
        company: {
          name: 'Test Company',
          location: 'Seoul'
        },
        description: 'Detailed job description',
        requirements: ['Node.js', 'PostgreSQL'],
        location: 'Seoul',
        salary: '70000000',
        employmentType: 'FULL_TIME',
        experienceLevel: 'SENIOR',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.job.findUnique as jest.Mock).mockResolvedValue(mockJob);

      const response = await request(app)
        .get('/api/v1/jobs/job-1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('title', 'Backend Developer');
    });

    it('should return 404 for non-existent job', async () => {
      (prisma.job.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/v1/jobs/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /api/v1/jobs', () => {
    it('should create a new job when authenticated', async () => {
      const newJob = {
        title: 'Full Stack Developer',
        companyId: testCompanyId,
        description: 'New job description',
        requirements: ['React', 'Node.js'],
        location: 'Seoul',
        salary: '80000000',
        employmentType: 'FULL_TIME',
        experienceLevel: 'INTERMEDIATE'
      };

      const createdJob = {
        id: 'new-job-id',
        ...newJob,
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.job.create as jest.Mock).mockResolvedValue(createdJob);

      const response = await request(app)
        .post('/api/v1/jobs')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newJob)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data.title).toBe(newJob.title);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/jobs')
        .send({
          title: 'Test Job',
          companyId: testCompanyId
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Authentication required');
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/v1/jobs')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Incomplete Job'
          // Missing required fields
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('PUT /api/v1/jobs/:id', () => {
    it('should update an existing job', async () => {
      const updateData = {
        title: 'Updated Job Title',
        salary: '90000000'
      };

      const updatedJob = {
        id: 'job-1',
        title: updateData.title,
        salary: updateData.salary,
        companyId: testCompanyId,
        description: 'Description',
        requirements: [],
        location: 'Seoul',
        employmentType: 'FULL_TIME',
        experienceLevel: 'SENIOR',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      (prisma.job.findUnique as jest.Mock).mockResolvedValue(updatedJob);
      (prisma.job.update as jest.Mock).mockResolvedValue(updatedJob);

      const response = await request(app)
        .put('/api/v1/jobs/job-1')
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(updateData.title);
    });

    it('should return 404 for non-existent job', async () => {
      (prisma.job.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .put('/api/v1/jobs/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/jobs/:id', () => {
    it('should delete a job', async () => {
      const jobToDelete = {
        id: 'job-to-delete',
        title: 'Job to Delete',
        companyId: testCompanyId,
        status: 'ACTIVE'
      };

      (prisma.job.findUnique as jest.Mock).mockResolvedValue(jobToDelete);
      (prisma.job.delete as jest.Mock).mockResolvedValue(jobToDelete);

      const response = await request(app)
        .delete('/api/v1/jobs/job-to-delete')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent job', async () => {
      (prisma.job.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .delete('/api/v1/jobs/non-existent')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/jobs/search', () => {
    it('should search jobs by keyword', async () => {
      const mockSearchResults = [
        {
          id: '1',
          title: 'React Developer',
          company: { name: 'Tech Co' },
          location: 'Seoul'
        }
      ];

      (prisma.job.findMany as jest.Mock).mockResolvedValue(mockSearchResults);
      (prisma.job.count as jest.Mock).mockResolvedValue(1);

      const response = await request(app)
        .get('/api/v1/jobs/search?q=React')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.jobs).toHaveLength(1);
    });

    it('should filter by multiple criteria', async () => {
      (prisma.job.findMany as jest.Mock).mockResolvedValue([]);
      (prisma.job.count as jest.Mock).mockResolvedValue(0);

      const response = await request(app)
        .get('/api/v1/jobs/search?q=Developer&location=Seoul&employmentType=FULL_TIME&experienceLevel=JUNIOR')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(prisma.job.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            AND: expect.arrayContaining([
              expect.objectContaining({
                OR: expect.arrayContaining([
                  expect.objectContaining({
                    title: expect.objectContaining({
                      contains: 'Developer'
                    })
                  })
                ])
              })
            ])
          })
        })
      );
    });
  });
});