import {
  formatDate,
  formatCurrency,
  formatNumber,
  parseJSON,
  debounce,
  throttle,
  groupBy,
  sortBy,
  filterBy,
  uniqueBy,
  chunk,
  flatten,
  deepClone,
  mergeDeep,
  pick,
  omit,
  isEmpty,
  calculatePercentage,
  calculateAverage,
  calculateMedian,
} from '../dataProcessing'

describe('dataProcessing utilities', () => {
  describe('formatDate', () => {
    it('should format date with default format', () => {
      const date = new Date('2024-01-15T10:30:00')
      const formatted = formatDate(date)
      expect(formatted).toBe('2024-01-15')
    })

    it('should format date with custom format', () => {
      const date = new Date('2024-01-15T10:30:00')
      const formatted = formatDate(date, 'yyyy년 MM월 dd일')
      expect(formatted).toBe('2024년 01월 15일')
    })

    it('should handle string input', () => {
      const formatted = formatDate('2024-01-15', 'yyyy-MM-dd')
      expect(formatted).toBe('2024-01-15')
    })

    it('should return empty string for invalid date', () => {
      const formatted = formatDate('invalid-date')
      expect(formatted).toBe('')
    })
  })

  describe('formatCurrency', () => {
    it('should format number as KRW currency', () => {
      const formatted = formatCurrency(1234567)
      expect(formatted).toBe('₩1,234,567')
    })

    it('should format with custom currency', () => {
      const formatted = formatCurrency(1234.56, 'USD')
      expect(formatted).toBe('$1,234.56')
    })

    it('should handle zero', () => {
      const formatted = formatCurrency(0)
      expect(formatted).toBe('₩0')
    })

    it('should handle negative numbers', () => {
      const formatted = formatCurrency(-1000)
      expect(formatted).toBe('-₩1,000')
    })
  })

  describe('formatNumber', () => {
    it('should format number with thousand separators', () => {
      const formatted = formatNumber(1234567)
      expect(formatted).toBe('1,234,567')
    })

    it('should format with decimal places', () => {
      const formatted = formatNumber(1234.5678, 2)
      expect(formatted).toBe('1,234.57')
    })

    it('should handle zero', () => {
      const formatted = formatNumber(0)
      expect(formatted).toBe('0')
    })
  })

  describe('parseJSON', () => {
    it('should parse valid JSON', () => {
      const result = parseJSON('{"name": "test", "value": 123}')
      expect(result).toEqual({ name: 'test', value: 123 })
    })

    it('should return default value for invalid JSON', () => {
      const result = parseJSON('invalid json', { default: true })
      expect(result).toEqual({ default: true })
    })

    it('should return null for invalid JSON without default', () => {
      const result = parseJSON('invalid json')
      expect(result).toBeNull()
    })
  })

  describe('debounce', () => {
    jest.useFakeTimers()

    it('should debounce function calls', () => {
      const fn = jest.fn()
      const debounced = debounce(fn, 100)

      debounced('first')
      debounced('second')
      debounced('third')

      expect(fn).not.toHaveBeenCalled()

      jest.advanceTimersByTime(100)
      expect(fn).toHaveBeenCalledTimes(1)
      expect(fn).toHaveBeenCalledWith('third')
    })

    it('should cancel pending calls', () => {
      const fn = jest.fn()
      const debounced = debounce(fn, 100)

      debounced('test')
      debounced.cancel()
      jest.advanceTimersByTime(100)

      expect(fn).not.toHaveBeenCalled()
    })

    jest.useRealTimers()
  })

  describe('throttle', () => {
    jest.useFakeTimers()

    it('should throttle function calls', () => {
      const fn = jest.fn()
      const throttled = throttle(fn, 100)

      throttled('first')
      throttled('second')
      throttled('third')

      expect(fn).toHaveBeenCalledTimes(1)
      expect(fn).toHaveBeenCalledWith('first')

      jest.advanceTimersByTime(100)
      throttled('fourth')

      expect(fn).toHaveBeenCalledTimes(2)
      expect(fn).toHaveBeenCalledWith('fourth')
    })

    jest.useRealTimers()
  })

  describe('groupBy', () => {
    it('should group array by key', () => {
      const data = [
        { category: 'A', value: 1 },
        { category: 'B', value: 2 },
        { category: 'A', value: 3 },
      ]
      const grouped = groupBy(data, 'category')

      expect(grouped).toEqual({
        A: [{ category: 'A', value: 1 }, { category: 'A', value: 3 }],
        B: [{ category: 'B', value: 2 }],
      })
    })

    it('should group by function', () => {
      const data = [1, 2, 3, 4, 5]
      const grouped = groupBy(data, (n) => n % 2 === 0 ? 'even' : 'odd')

      expect(grouped).toEqual({
        odd: [1, 3, 5],
        even: [2, 4],
      })
    })
  })

  describe('sortBy', () => {
    it('should sort array by key', () => {
      const data = [
        { name: 'Charlie', age: 30 },
        { name: 'Alice', age: 25 },
        { name: 'Bob', age: 35 },
      ]
      const sorted = sortBy(data, 'age')

      expect(sorted[0].age).toBe(25)
      expect(sorted[2].age).toBe(35)
    })

    it('should sort in descending order', () => {
      const data = [3, 1, 4, 1, 5]
      const sorted = sortBy(data, null, 'desc')

      expect(sorted).toEqual([5, 4, 3, 1, 1])
    })
  })

  describe('filterBy', () => {
    it('should filter array by predicate', () => {
      const data = [1, 2, 3, 4, 5]
      const filtered = filterBy(data, (n) => n > 3)

      expect(filtered).toEqual([4, 5])
    })

    it('should filter objects by key-value', () => {
      const data = [
        { status: 'active', id: 1 },
        { status: 'inactive', id: 2 },
        { status: 'active', id: 3 },
      ]
      const filtered = filterBy(data, { status: 'active' })

      expect(filtered).toHaveLength(2)
      expect(filtered[0].id).toBe(1)
      expect(filtered[1].id).toBe(3)
    })
  })

  describe('uniqueBy', () => {
    it('should remove duplicates by key', () => {
      const data = [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
        { id: 1, name: 'C' },
      ]
      const unique = uniqueBy(data, 'id')

      expect(unique).toHaveLength(2)
      expect(unique[0].name).toBe('A')
      expect(unique[1].name).toBe('B')
    })

    it('should remove duplicates from primitive array', () => {
      const data = [1, 2, 2, 3, 3, 3, 4]
      const unique = uniqueBy(data)

      expect(unique).toEqual([1, 2, 3, 4])
    })
  })

  describe('chunk', () => {
    it('should chunk array into specified size', () => {
      const data = [1, 2, 3, 4, 5, 6, 7]
      const chunks = chunk(data, 3)

      expect(chunks).toEqual([[1, 2, 3], [4, 5, 6], [7]])
    })

    it('should handle empty array', () => {
      const chunks = chunk([], 3)
      expect(chunks).toEqual([])
    })
  })

  describe('flatten', () => {
    it('should flatten nested array', () => {
      const nested = [[1, 2], [3, [4, 5]], 6]
      const flat = flatten(nested)

      expect(flat).toEqual([1, 2, 3, 4, 5, 6])
    })

    it('should flatten to specified depth', () => {
      const nested = [[1, [2, [3, [4]]]]]
      const flat = flatten(nested, 2)

      expect(flat).toEqual([1, 2, [3, [4]]])
    })
  })

  describe('deepClone', () => {
    it('should deep clone object', () => {
      const original = {
        a: 1,
        b: { c: 2, d: [3, 4] },
        e: new Date('2024-01-01'),
      }
      const cloned = deepClone(original)

      expect(cloned).toEqual(original)
      expect(cloned).not.toBe(original)
      expect(cloned.b).not.toBe(original.b)
      expect(cloned.b.d).not.toBe(original.b.d)
    })
  })

  describe('mergeDeep', () => {
    it('should deep merge objects', () => {
      const obj1 = { a: 1, b: { c: 2 } }
      const obj2 = { b: { d: 3 }, e: 4 }
      const merged = mergeDeep(obj1, obj2)

      expect(merged).toEqual({
        a: 1,
        b: { c: 2, d: 3 },
        e: 4,
      })
    })
  })

  describe('pick', () => {
    it('should pick specified keys', () => {
      const obj = { a: 1, b: 2, c: 3, d: 4 }
      const picked = pick(obj, ['a', 'c'])

      expect(picked).toEqual({ a: 1, c: 3 })
    })
  })

  describe('omit', () => {
    it('should omit specified keys', () => {
      const obj = { a: 1, b: 2, c: 3, d: 4 }
      const omitted = omit(obj, ['b', 'd'])

      expect(omitted).toEqual({ a: 1, c: 3 })
    })
  })

  describe('isEmpty', () => {
    it('should check if value is empty', () => {
      expect(isEmpty(null)).toBe(true)
      expect(isEmpty(undefined)).toBe(true)
      expect(isEmpty('')).toBe(true)
      expect(isEmpty([])).toBe(true)
      expect(isEmpty({})).toBe(true)

      expect(isEmpty('text')).toBe(false)
      expect(isEmpty([1])).toBe(false)
      expect(isEmpty({ a: 1 })).toBe(false)
      expect(isEmpty(0)).toBe(false)
    })
  })

  describe('calculatePercentage', () => {
    it('should calculate percentage', () => {
      expect(calculatePercentage(25, 100)).toBe(25)
      expect(calculatePercentage(33, 100, 2)).toBe(33)
      expect(calculatePercentage(1, 3, 2)).toBe(33.33)
    })

    it('should handle division by zero', () => {
      expect(calculatePercentage(10, 0)).toBe(0)
    })
  })

  describe('calculateAverage', () => {
    it('should calculate average of numbers', () => {
      expect(calculateAverage([1, 2, 3, 4, 5])).toBe(3)
      expect(calculateAverage([10, 20, 30])).toBe(20)
    })

    it('should handle empty array', () => {
      expect(calculateAverage([])).toBe(0)
    })
  })

  describe('calculateMedian', () => {
    it('should calculate median of odd count', () => {
      expect(calculateMedian([1, 2, 3, 4, 5])).toBe(3)
    })

    it('should calculate median of even count', () => {
      expect(calculateMedian([1, 2, 3, 4])).toBe(2.5)
    })

    it('should handle unsorted array', () => {
      expect(calculateMedian([5, 1, 3, 2, 4])).toBe(3)
    })

    it('should handle empty array', () => {
      expect(calculateMedian([])).toBe(0)
    })
  })
})