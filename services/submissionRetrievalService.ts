import { SalarySubmissionService } from './salarySubmissionService';
import { SaltStorageService } from '../lib/saltStorage';
import { RolesService } from './rolesService';
import { SalaryRangeService } from './salaryRangeService';
import { SalarySubmission as ThresholdSubmission } from '../types';

export interface SubmissionRetrievalResult {
  success: boolean;
  data?: ThresholdSubmission;
  error?: string;
}

export class SubmissionRetrievalService {
  /**
   * Retrieve a complete submission for threshold verification by ID
   * This reconstructs the submission with all necessary data for the ThresholdVerification component
   */
  static async getSubmissionForVerification(submissionId: string): Promise<SubmissionRetrievalResult> {
    try {
      // 1. Get the submission from the database
      const submissionResult = await SalarySubmissionService.getSubmissionById(submissionId);

      if (!submissionResult.success || !submissionResult.data) {
        return {
          success: false,
          error: submissionResult.error || 'Submission not found'
        };
      }

      const submission = submissionResult.data;

      // 2. Get the salt from localStorage
      const salt = SaltStorageService.getSaltBySubmissionId(submissionId);
      if (!salt) {
        return {
          success: false,
          error: 'Salt not found. This submission may have been created on a different device or the local data has been cleared.'
        };
      }

      // 3. Get role information
      const role = RolesService.getRoleById(submission.role_id);
      if (!role) {
        return {
          success: false,
          error: `Role not found for ID: ${submission.role_id}`
        };
      }

      // 4. Reconstruct salary range
      const salaryRange = {
        range: {
          min: submission.salary_range_min,
          max: submission.salary_range_max
        },
        formatted: SalaryRangeService.formatSalaryRange({
          min: submission.salary_range_min,
          max: submission.salary_range_max
        })
      };

      // 6. Construct the ThresholdSubmission object
      const thresholdSubmission: ThresholdSubmission = {
        commitment: submission.commitment_hash,
        salt: salt,
        salaryRange,
        roleId: submission.role_id,
        experienceYears: submission.experience_years,
      };

      return {
        success: true,
        data: thresholdSubmission
      };

    } catch (error) {
      console.error('Error retrieving submission for verification:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unexpected error occurred'
      };
    }
  }

  /**
   * Check if a submission can be used for verification
   * (i.e., if we have both the submission data and the salt)
   */
  static async canGenerateProofFor(submissionId: string): Promise<boolean> {
    try {
      // Check if submission exists
      const submissionResult = await SalarySubmissionService.getSubmissionById(submissionId);
      if (!submissionResult.success) {
        return false;
      }

      // Check if salt exists in localStorage
      const salt = SaltStorageService.getSaltBySubmissionId(submissionId);
      return !!salt;

    } catch (error) {
      console.error('Error checking if proof can be generated:', error);
      return false;
    }
  }

  /**
   * Get all submissions that can be used for proof generation
   * This would be useful for a dashboard where users can see their submissions
   */
  static getAvailableSubmissionsForProof(): string[] {
    try {
      // Get all stored salts and return their submission IDs
      const allSalts = SaltStorageService.getAllSalts();
      return allSalts.map(saltData => saltData.submissionId);
    } catch (error) {
      console.error('Error getting available submissions for proof:', error);
      return [];
    }
  }
}