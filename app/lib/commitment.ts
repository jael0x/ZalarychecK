import { createHash } from 'crypto';

export class SalaryCommitment {
  /**
   * Generate a cryptographically secure salt
   */
  static async generateSalt(): Promise<string> {
    const randomBytes = new Uint8Array(32);
    if (typeof window !== 'undefined' && window.crypto) {
      // Browser environment
      window.crypto.getRandomValues(randomBytes);
    } else {
      // Node.js environment
      const crypto = await import('crypto');
      const buffer = crypto.randomBytes(32);
      randomBytes.set(buffer);
    }

    return Array.from(randomBytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Compute commitment using SHA256 (placeholder for Poseidon hash)
   * TODO: Replace with actual Poseidon hash implementation when Noir circuit is ready
   */
  static computeCommitment(salary: number, salt: string): string {
    const input = `${salary}-${salt}`;
    return createHash('sha256').update(input).digest('hex');
  }

  /**
   * Categorize salary into privacy-preserving ranges
   */
  static categorizeToRange(salary: number): { min: number; max: number } {
    const ranges = [
      { min: 0, max: 1000 },
      { min: 1000, max: 2000 },
      { min: 2000, max: 3000 },
      { min: 3000, max: 4000 },
      { min: 4000, max: 5000 },
      { min: 5000, max: 7500 },
      { min: 7500, max: 10000 },
      { min: 10000, max: 15000 },
      { min: 15000, max: 25000 },
      { min: 25000, max: 50000 },
    ];

    const range = ranges.find(r => salary >= r.min && salary < r.max);
    return range || { min: 50000, max: 100000 }; // Default high range
  }

  /**
   * Validate salary amount
   */
  static validateSalary(salary: number): { valid: boolean; error?: string } {
    if (!Number.isFinite(salary)) {
      return { valid: false, error: 'Salary must be a valid number' };
    }

    if (salary < 0) {
      return { valid: false, error: 'Salary cannot be negative' };
    }

    if (salary < 100) {
      return { valid: false, error: 'Salary must be at least $100' };
    }

    if (salary > 1000000) {
      return { valid: false, error: 'Salary cannot exceed $1,000,000' };
    }

    return { valid: true };
  }

  /**
   * Create a complete commitment package
   */
  static async createCommitmentPackage(
    salary: number,
    jobTitle: string,
    experienceYears: number,
    company?: string
  ): Promise<{
    commitment: string;
    salt: string;
    salaryRange: { min: number; max: number };
    metadata: {
      jobTitle: string;
      experienceYears: number;
      company?: string;
      createdAt: string;
    };
  }> {
    const validation = this.validateSalary(salary);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const salt = await this.generateSalt();
    const commitment = this.computeCommitment(salary, salt);
    const salaryRange = this.categorizeToRange(salary);

    return {
      commitment,
      salt,
      salaryRange,
      metadata: {
        jobTitle: jobTitle.trim(),
        experienceYears,
        company: company?.trim(),
        createdAt: new Date().toISOString(),
      },
    };
  }

  /**
   * Verify a commitment against provided salary and salt
   */
  static verifyCommitment(
    salary: number,
    salt: string,
    expectedCommitment: string
  ): boolean {
    try {
      const computedCommitment = this.computeCommitment(salary, salt);
      return computedCommitment === expectedCommitment;
    } catch {
      return false;
    }
  }

  /**
   * Generate a hash of the salt for secure storage
   * The actual salt should never be stored in plaintext
   */
  static hashSalt(salt: string): string {
    return createHash('sha256').update(salt).digest('hex');
  }
}

export interface CommitmentPackage {
  commitment: string;
  salt: string;
  salaryRange: { min: number; max: number };
  metadata: {
    jobTitle: string;
    experienceYears: number;
    company?: string;
    createdAt: string;
  };
}

export interface CommitmentVerificationResult {
  valid: boolean;
  error?: string;
}