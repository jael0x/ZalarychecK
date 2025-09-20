import { SalaryRange, SalaryRangeResult } from '../types';

export class SalaryRangeService {
  private static readonly SALARY_RANGES: SalaryRange[] = [
    { min: 0, max: 500 },
    { min: 500, max: 1000 },
    { min: 1000, max: 2000 },
    { min: 2000, max: 3000 },
    { min: 3000, max: 4000 },
    { min: 4000, max: 5000 },
    { min: 5000, max: 6000 },
    { min: 6000, max: 7000 },
    { min: 7000, max: 8000 },
    { min: 8000, max: 9000 },
    { min: 9000, max: 10000 },
    { min: 10000, max: 12500 },
    { min: 12500, max: 15000 },
    { min: 15000, max: 25000 },
  ];

  private static readonly DEFAULT_HIGH_RANGE: SalaryRange = { min: 25000, max: Infinity };

  /**
   * Categorize a salary amount into a privacy-preserving range
   */
  static getSalaryRange(salary: number): SalaryRangeResult {
    const range = this.SALARY_RANGES.find(r => salary >= r.min && salary < r.max);
    const selectedRange = range || this.DEFAULT_HIGH_RANGE;

    return {
      range: selectedRange,
      formatted: this.formatSalaryRange(selectedRange)
    };
  }

  /**
   * Format a salary range for display
   */
  static formatSalaryRange(range: SalaryRange): string {
    const formatAmount = (amount: number) => {
      return `$${amount.toLocaleString()}`;
    };

    return `${formatAmount(range.min)} - ${formatAmount(range.max)}`;
  }

  /**
   * Get all available salary ranges
   */
  static getAllRanges(): SalaryRange[] {
    return [...this.SALARY_RANGES, this.DEFAULT_HIGH_RANGE];
  }

  /**
   * Check if a salary falls within a specific range
   */
  static isInRange(salary: number, range: SalaryRange): boolean {
    return salary >= range.min && salary < range.max;
  }

  /**
   * Get the range index for a given salary (useful for analytics)
   */
  static getRangeIndex(salary: number): number {
    const rangeIndex = this.SALARY_RANGES.findIndex(r => salary >= r.min && salary < r.max);
    return rangeIndex !== -1 ? rangeIndex : this.SALARY_RANGES.length; // High range index
  }

  /**
   * Get range statistics (for future market analytics)
   */
  static getRangeStats(): Array<{ range: SalaryRange; formatted: string; index: number }> {
    const allRanges = this.getAllRanges();
    return allRanges.map((range, index) => ({
      range,
      formatted: this.formatSalaryRange(range),
      index
    }));
  }
}