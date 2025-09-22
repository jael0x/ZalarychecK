import { zkRangeProofService } from "@/lib/zkProof";
import { CommitmentData } from "@/types";
import { SalaryRangeService } from "./salaryRangeService";

type CommitmentServiceProps = {
  salary: number;
  roleId: string;
  experienceYears: number;
}

export class commitmentService {

  static async generateCommitment(props: CommitmentServiceProps): Promise<CommitmentData> {

    const salt = await this.generateSalt();
    const salaryRange = SalaryRangeService.getSalaryRange(props.salary);

    const commitment = await zkRangeProofService.generateProof({
      salary: props.salary,
      salt,
      minSalary: salaryRange.range.min,
      maxSalary: salaryRange.range.max
    });

    const commitmentData: CommitmentData = {
      commitment: commitment.returnValue?.toString() ?? '',
      salt,
      salaryRange: salaryRange,
      roleId: props.roleId,
      experienceYears: props.experienceYears,
      createdAt: new Date().toISOString(),
    };

    return commitmentData;
  }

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
}
