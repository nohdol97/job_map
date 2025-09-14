import { PrismaClient } from '@prisma/client';

describe('Database Integration Tests', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient();
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('Database Connection', () => {
    it('should connect to database successfully', async () => {
      const connection = await prisma.$connect();
      expect(connection).toBeDefined();
    });

    it('should execute a simple query', async () => {
      const result = await prisma.$queryRaw`SELECT 1 as test`;
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('User Operations', () => {
    let testUserId: string;

    afterEach(async () => {
      // Clean up test data
      if (testUserId) {
        try {
          await prisma.user.delete({
            where: { id: testUserId }
          });
        } catch (error) {
          // User might not exist, ignore error
        }
      }
    });

    it('should create a new user', async () => {
      const userData = {
        email: 'test@database.com',
        password: 'hashedPassword123',
        name: 'Test User',
        role: 'USER' as const
      };

      const user = await prisma.user.create({
        data: userData
      });

      testUserId = user.id;
      expect(user).toBeDefined();
      expect(user.email).toBe(userData.email);
      expect(user.name).toBe(userData.name);
    });

    it('should find user by email', async () => {
      const userData = {
        email: 'findme@database.com',
        password: 'hashedPassword',
        name: 'Find Me'
      };

      const createdUser = await prisma.user.create({
        data: userData
      });
      testUserId = createdUser.id;

      const foundUser = await prisma.user.findUnique({
        where: { email: userData.email }
      });

      expect(foundUser).toBeDefined();
      expect(foundUser?.id).toBe(createdUser.id);
    });

    it('should update user information', async () => {
      const user = await prisma.user.create({
        data: {
          email: 'update@database.com',
          password: 'password',
          name: 'Original Name'
        }
      });
      testUserId = user.id;

      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { name: 'Updated Name' }
      });

      expect(updatedUser.name).toBe('Updated Name');
    });

    it('should handle unique constraint violations', async () => {
      const email = 'unique@database.com';

      await prisma.user.create({
        data: {
          email,
          password: 'password1',
          name: 'User 1'
        }
      });

      await expect(
        prisma.user.create({
          data: {
            email,
            password: 'password2',
            name: 'User 2'
          }
        })
      ).rejects.toThrow();
    });
  });

  describe('Job and Company Relations', () => {
    let companyId: string;
    let jobId: string;

    afterEach(async () => {
      // Clean up test data
      if (jobId) {
        try {
          await prisma.job.delete({ where: { id: jobId } });
        } catch {}
      }
      if (companyId) {
        try {
          await prisma.company.delete({ where: { id: companyId } });
        } catch {}
      }
    });

    it('should create company with jobs', async () => {
      const company = await prisma.company.create({
        data: {
          name: 'Tech Corp',
          description: 'Technology company',
          industry: 'IT',
          size: 'LARGE',
          location: 'Seoul',
          address: '123 Tech Street',
          latitude: 37.5665,
          longitude: 126.9780,
          jobs: {
            create: [
              {
                title: 'Senior Developer',
                description: 'Senior role',
                requirements: ['5+ years', 'React', 'Node.js'],
                location: 'Seoul',
                salary: '100000000',
                employmentType: 'FULL_TIME',
                experienceLevel: 'SENIOR',
                status: 'ACTIVE'
              },
              {
                title: 'Junior Developer',
                description: 'Junior role',
                requirements: ['1+ year', 'JavaScript'],
                location: 'Seoul',
                salary: '50000000',
                employmentType: 'FULL_TIME',
                experienceLevel: 'JUNIOR',
                status: 'ACTIVE'
              }
            ]
          }
        },
        include: {
          jobs: true
        }
      });

      companyId = company.id;
      expect(company.jobs).toHaveLength(2);
      expect(company.jobs[0].companyId).toBe(company.id);

      if (company.jobs[0]) jobId = company.jobs[0].id;
    });

    it('should handle cascading deletes properly', async () => {
      const company = await prisma.company.create({
        data: {
          name: 'Delete Test Corp',
          industry: 'IT',
          size: 'SMALL',
          location: 'Seoul'
        }
      });

      const job = await prisma.job.create({
        data: {
          title: 'Test Job',
          companyId: company.id,
          description: 'Test',
          requirements: [],
          location: 'Seoul',
          employmentType: 'FULL_TIME',
          experienceLevel: 'JUNIOR',
          status: 'ACTIVE'
        }
      });

      await prisma.company.delete({
        where: { id: company.id }
      });

      const deletedJob = await prisma.job.findUnique({
        where: { id: job.id }
      });

      expect(deletedJob).toBeNull();
    });
  });

  describe('Transaction Operations', () => {
    it('should handle transactions correctly', async () => {
      const result = await prisma.$transaction(async (tx) => {
        const company = await tx.company.create({
          data: {
            name: 'Transaction Test',
            industry: 'Finance',
            size: 'MEDIUM',
            location: 'Seoul'
          }
        });

        const job = await tx.job.create({
          data: {
            title: 'Transaction Job',
            companyId: company.id,
            description: 'Test transaction',
            requirements: [],
            location: 'Seoul',
            employmentType: 'CONTRACT',
            experienceLevel: 'INTERMEDIATE',
            status: 'ACTIVE'
          }
        });

        return { company, job };
      });

      expect(result.company).toBeDefined();
      expect(result.job).toBeDefined();
      expect(result.job.companyId).toBe(result.company.id);

      // Clean up
      await prisma.job.delete({ where: { id: result.job.id } });
      await prisma.company.delete({ where: { id: result.company.id } });
    });

    it('should rollback transaction on error', async () => {
      let companyId: string | null = null;

      try {
        await prisma.$transaction(async (tx) => {
          const company = await tx.company.create({
            data: {
              name: 'Rollback Test',
              industry: 'Test',
              size: 'SMALL',
              location: 'Seoul'
            }
          });
          companyId = company.id;

          // This should fail due to missing required fields
          await tx.job.create({
            data: {
              title: null as any, // Intentional error
              companyId: company.id,
              description: 'Test',
              requirements: [],
              location: 'Seoul',
              employmentType: 'FULL_TIME',
              experienceLevel: 'JUNIOR',
              status: 'ACTIVE'
            }
          });
        });
      } catch (error) {
        // Expected error
      }

      if (companyId) {
        const company = await prisma.company.findUnique({
          where: { id: companyId }
        });
        expect(company).toBeNull();
      }
    });
  });

  describe('Complex Queries', () => {
    beforeAll(async () => {
      // Setup test data
      const companies = await Promise.all([
        prisma.company.create({
          data: {
            name: 'Search Company 1',
            industry: 'IT',
            size: 'LARGE',
            location: 'Seoul',
            jobs: {
              create: [
                {
                  title: 'React Developer',
                  description: 'React job',
                  requirements: ['React', 'TypeScript'],
                  location: 'Seoul',
                  salary: '70000000',
                  employmentType: 'FULL_TIME',
                  experienceLevel: 'INTERMEDIATE',
                  status: 'ACTIVE'
                }
              ]
            }
          }
        }),
        prisma.company.create({
          data: {
            name: 'Search Company 2',
            industry: 'Finance',
            size: 'MEDIUM',
            location: 'Busan',
            jobs: {
              create: [
                {
                  title: 'Backend Developer',
                  description: 'Backend job',
                  requirements: ['Node.js', 'PostgreSQL'],
                  location: 'Busan',
                  salary: '80000000',
                  employmentType: 'FULL_TIME',
                  experienceLevel: 'SENIOR',
                  status: 'ACTIVE'
                }
              ]
            }
          }
        })
      ]);
    });

    it('should perform complex filtering', async () => {
      const jobs = await prisma.job.findMany({
        where: {
          AND: [
            { location: { contains: 'Seoul' } },
            { employmentType: 'FULL_TIME' },
            { experienceLevel: { in: ['JUNIOR', 'INTERMEDIATE'] } }
          ]
        },
        include: {
          company: true
        }
      });

      expect(jobs).toBeDefined();
      expect(Array.isArray(jobs)).toBe(true);
      jobs.forEach(job => {
        expect(job.location).toContain('Seoul');
        expect(job.employmentType).toBe('FULL_TIME');
      });
    });

    it('should perform aggregation queries', async () => {
      const jobStats = await prisma.job.groupBy({
        by: ['experienceLevel'],
        _count: {
          id: true
        },
        where: {
          status: 'ACTIVE'
        }
      });

      expect(jobStats).toBeDefined();
      expect(Array.isArray(jobStats)).toBe(true);
      jobStats.forEach(stat => {
        expect(stat).toHaveProperty('experienceLevel');
        expect(stat).toHaveProperty('_count');
      });
    });

    it('should handle pagination correctly', async () => {
      const pageSize = 5;
      const page = 1;

      const jobs = await prisma.job.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: {
          createdAt: 'desc'
        }
      });

      expect(jobs.length).toBeLessThanOrEqual(pageSize);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain referential integrity', async () => {
      const company = await prisma.company.create({
        data: {
          name: 'Integrity Test',
          industry: 'Test',
          size: 'SMALL',
          location: 'Seoul'
        }
      });

      // Try to create a job with non-existent company
      await expect(
        prisma.job.create({
          data: {
            title: 'Invalid Job',
            companyId: 'non-existent-id',
            description: 'Test',
            requirements: [],
            location: 'Seoul',
            employmentType: 'FULL_TIME',
            experienceLevel: 'JUNIOR',
            status: 'ACTIVE'
          }
        })
      ).rejects.toThrow();

      // Clean up
      await prisma.company.delete({ where: { id: company.id } });
    });

    it('should handle concurrent updates', async () => {
      const user = await prisma.user.create({
        data: {
          email: 'concurrent@test.com',
          password: 'password',
          name: 'Concurrent User'
        }
      });

      const updates = await Promise.all([
        prisma.user.update({
          where: { id: user.id },
          data: { name: 'Update 1' }
        }),
        prisma.user.update({
          where: { id: user.id },
          data: { name: 'Update 2' }
        })
      ]);

      const finalUser = await prisma.user.findUnique({
        where: { id: user.id }
      });

      expect(finalUser).toBeDefined();
      expect(['Update 1', 'Update 2']).toContain(finalUser?.name);

      // Clean up
      await prisma.user.delete({ where: { id: user.id } });
    });
  });
});