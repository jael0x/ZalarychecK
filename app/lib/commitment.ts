import { SalaryRangeService } from '@/services/salaryRangeService';
import { SalaryRangeResult } from '@/types';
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
  static computeCommitment(salary: number, roleId: string, salt: string): string {
    const input = `${salary}-${roleId}-${salt}`;
    return createHash('sha256').update(input).digest('hex');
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
    roleId: string,
    experienceYears: number,
    company?: string
  ): Promise<{
    commitment: string;
    salt: string;
    salaryRange: SalaryRangeResult;
    metadata: {
      roleId: string;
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
    const commitment = this.computeCommitment(salary, roleId, salt);
    const salaryRange = SalaryRangeService.getSalaryRange(salary);

    return {
      commitment,
      salt,
      salaryRange,
      metadata: {
        roleId: roleId.trim(),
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
    roleId: string,
    salt: string,
    expectedCommitment: string
  ): boolean {
    try {
      const computedCommitment = this.computeCommitment(salary, roleId, salt);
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
    roleId: string;
    experienceYears: number;
    company?: string;
    createdAt: string;
  };
}

export interface CommitmentVerificationResult {
  valid: boolean;
  error?: string;
}