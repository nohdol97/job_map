import { validateInput, validateJobPosting, validateSearchParams, sanitizeInput } from '../validation'
import { ValidationError } from '../errors'

describe('validation utilities', () => {
  describe('validateInput', () => {
    it('should validate input successfully with valid data', () => {
      const schema = {
        name: { type: 'string' as const, required: true, minLength: 2, maxLength: 50 },
        age: { type: 'number' as const, required: false, min: 0, max: 120 },
      }

      const validData = { name: 'John Doe', age: 30 }
      const result = validateInput(validData, schema)

      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
      expect(result.data).toEqual(validData)
    })

    it('should return validation errors for invalid data', () => {
      const schema = {
        name: { type: 'string' as const, required: true, minLength: 2, maxLength: 50 },
        email: { type: 'email' as const, required: true },
      }

      const invalidData = { name: 'J', email: 'invalid-email' }
      const result = validateInput(invalidData, schema)

      expect(result.isValid).toBe(false)
      expect(result.errors).toHaveLength(2)
      expect(result.errors).toContainEqual({
        field: 'name',
        message: expect.stringContaining('must be at least 2 characters'),
      })
      expect(result.errors).toContainEqual({
        field: 'email',
        message: expect.stringContaining('valid email'),
      })
    })

    it('should handle missing required fields', () => {
      const schema = {
        name: { type: 'string' as const, required: true },
        description: { type: 'string' as const, required: true },
      }

      const incompleteData = { name: 'Test' }
      const result = validateInput(incompleteData, schema)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'description',
        message: expect.stringContaining('required'),
      })
    })

    it('should validate URL format', () => {
      const schema = {
        website: { type: 'url' as const, required: false },
      }

      const validUrl = { website: 'https://example.com' }
      const invalidUrl = { website: 'not-a-url' }

      const validResult = validateInput(validUrl, schema)
      expect(validResult.isValid).toBe(true)

      const invalidResult = validateInput(invalidUrl, schema)
      expect(invalidResult.isValid).toBe(false)
      expect(invalidResult.errors).toContainEqual({
        field: 'website',
        message: expect.stringContaining('valid URL'),
      })
    })

    it('should validate date format', () => {
      const schema = {
        deadline: { type: 'date' as const, required: true },
      }

      const validDate = { deadline: '2024-12-31' }
      const invalidDate = { deadline: 'invalid-date' }

      const validResult = validateInput(validDate, schema)
      expect(validResult.isValid).toBe(true)

      const invalidResult = validateInput(invalidDate, schema)
      expect(invalidResult.isValid).toBe(false)
    })

    it('should validate enum values', () => {
      const schema = {
        status: {
          type: 'enum' as const,
          required: true,
          values: ['active', 'inactive', 'pending']
        },
      }

      const validEnum = { status: 'active' }
      const invalidEnum = { status: 'unknown' }

      const validResult = validateInput(validEnum, schema)
      expect(validResult.isValid).toBe(true)

      const invalidResult = validateInput(invalidEnum, schema)
      expect(invalidResult.isValid).toBe(false)
      expect(invalidResult.errors).toContainEqual({
        field: 'status',
        message: expect.stringContaining('one of'),
      })
    })
  })

  describe('validateJobPosting', () => {
    const validJobPosting = {
      title: 'Senior Software Engineer',
      description: 'We are looking for an experienced software engineer to join our team and help build amazing products.',
      companyId: '550e8400-e29b-41d4-a716-446655440000',
      location: 'Seoul, South Korea',
      salary: 70000000,
      salaryMax: 100000000,
      experienceLevel: 'SENIOR' as const,
      employmentType: 'FULL_TIME' as const,
      skills: ['JavaScript', 'TypeScript', 'React'],
      benefits: ['Health insurance', 'Stock options'],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      requirements: 'Bachelor\'s degree in Computer Science',
      preferredQualifications: 'Experience with cloud platforms',
    }

    it('should validate a complete job posting', () => {
      const result = validateJobPosting(validJobPosting)
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('should reject job posting with short title', () => {
      const invalidPosting = { ...validJobPosting, title: 'Job' }
      const result = validateJobPosting(invalidPosting)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'title',
        message: expect.stringContaining('최소 5자'),
      })
    })

    it('should reject job posting with invalid company ID', () => {
      const invalidPosting = { ...validJobPosting, companyId: 'invalid-uuid' }
      const result = validateJobPosting(invalidPosting)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'companyId',
        message: expect.stringContaining('유효한 회사 ID'),
      })
    })

    it('should reject job posting with past deadline', () => {
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      const invalidPosting = { ...validJobPosting, deadline: pastDate }
      const result = validateJobPosting(invalidPosting)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'deadline',
        message: expect.stringContaining('현재 시간 이후'),
      })
    })

    it('should reject job posting with too many skills', () => {
      const tooManySkills = Array.from({ length: 25 }, (_, i) => `Skill ${i}`)
      const invalidPosting = { ...validJobPosting, skills: tooManySkills }
      const result = validateJobPosting(invalidPosting)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'skills',
        message: expect.stringContaining('최대 20개'),
      })
    })

    it('should accept job posting with optional fields omitted', () => {
      const minimalPosting = {
        title: 'Junior Developer Position',
        description: 'Looking for a junior developer to join our growing team. Great opportunity to learn and grow.',
        companyId: '550e8400-e29b-41d4-a716-446655440000',
        location: 'Seoul',
        experienceLevel: 'JUNIOR' as const,
        employmentType: 'FULL_TIME' as const,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }

      const result = validateJobPosting(minimalPosting)
      expect(result.isValid).toBe(true)
    })
  })

  describe('validateSearchParams', () => {
    it('should validate valid search parameters', () => {
      const validParams = {
        keyword: 'developer',
        location: 'Seoul',
        experienceLevel: 'SENIOR' as const,
        salaryMin: 50000000,
        salaryMax: 100000000,
        employmentType: 'FULL_TIME' as const,
        page: 1,
        limit: 20,
        sortBy: 'createdAt' as const,
      }

      const result = validateSearchParams(validParams)
      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    })

    it('should reject search with long keyword', () => {
      const longKeyword = 'a'.repeat(60)
      const invalidParams = { keyword: longKeyword }
      const result = validateSearchParams(invalidParams)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'keyword',
        message: expect.stringContaining('최대 50자'),
      })
    })

    it('should reject search with invalid page number', () => {
      const invalidParams = { page: 0 }
      const result = validateSearchParams(invalidParams)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'page',
        message: expect.stringContaining('1 이상'),
      })
    })

    it('should reject search with too high limit', () => {
      const invalidParams = { limit: 150 }
      const result = validateSearchParams(invalidParams)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'limit',
        message: expect.stringContaining('최대 100개'),
      })
    })

    it('should reject search with negative salary', () => {
      const invalidParams = { salaryMin: -1000 }
      const result = validateSearchParams(invalidParams)

      expect(result.isValid).toBe(false)
      expect(result.errors).toContainEqual({
        field: 'salaryMin',
        message: expect.stringContaining('0 이상'),
      })
    })

    it('should accept empty search parameters', () => {
      const emptyParams = {}
      const result = validateSearchParams(emptyParams)

      expect(result.isValid).toBe(true)
      expect(result.errors).toEqual([])
    })
  })

  describe('sanitizeInput', () => {
    it('should remove HTML tags from string', () => {
      const input = '<script>alert("XSS")</script>Hello World'
      const sanitized = sanitizeInput(input)
      expect(sanitized).toBe('Hello World')
    })

    it('should trim whitespace', () => {
      const input = '  Hello World  '
      const sanitized = sanitizeInput(input)
      expect(sanitized).toBe('Hello World')
    })

    it('should handle SQL injection attempts', () => {
      const input = "'; DROP TABLE users; --"
      const sanitized = sanitizeInput(input)
      expect(sanitized).not.toContain('DROP TABLE')
    })

    it('should preserve normal text', () => {
      const input = 'This is a normal text with numbers 123 and symbols !@#'
      const sanitized = sanitizeInput(input)
      expect(sanitized).toBe(input)
    })

    it('should handle empty string', () => {
      const input = ''
      const sanitized = sanitizeInput(input)
      expect(sanitized).toBe('')
    })

    it('should handle null and undefined', () => {
      expect(sanitizeInput(null as any)).toBe('')
      expect(sanitizeInput(undefined as any)).toBe('')
    })

    it('should escape special characters', () => {
      const input = 'Text with & < > " \' characters'
      const sanitized = sanitizeInput(input)
      expect(sanitized).not.toContain('<')
      expect(sanitized).not.toContain('>')
    })
  })
})