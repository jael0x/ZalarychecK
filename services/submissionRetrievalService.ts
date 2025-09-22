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

export interface DashboardSubmission {
  id: string;
  commitment: string;
  roleId: string;
  roleTitle: string;
  experienceYears: number;
  salaryRange: {
    min: number;
    max: number;
    formatted: string;
  };
  createdAt: string;
  canGenerateProof: boolean;
}

export interface DashboardResult {
  success: boolean;
  data?: DashboardSubmission[];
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
      const saltData = SaltStorageService.getSaltData(submissionId);
      if (!saltData) {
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
        salt: saltData.salt,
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

  /**
   * Get all submissions for dashboard display
   * Fetches submission data from backend for all IDs stored in localStorage
   */
  static async getAllSubmissionsForDashboard(): Promise<DashboardResult> {
    try {
      // Get all submission IDs from localStorage
      const allSalts = SaltStorageService.getAllSalts();

      if (allSalts.length === 0) {
        return {
          success: true,
          data: []
        };
      }

      // Fetch all submissions from backend
      const submissionPromises = allSalts.map(async (saltData) => {
        try {
          const submissionResult = await SalarySubmissionService.getSubmissionById(saltData.submissionId);

          if (!submissionResult.success || !submissionResult.data) {
            console.warn(`Failed to fetch submission ${saltData.submissionId}:`, submissionResult.error);
            return null;
          }

          const submission = submissionResult.data;
          const role = RolesService.getRoleById(submission.role_id);

          const dashboardSubmission: DashboardSubmission = {
            id: submission.id,
            commitment: submission.commitment_hash,
            roleId: submission.role_id,
            roleTitle: role?.title || 'Unknown Role',
            experienceYears: submission.experience_years,
            salaryRange: {
              min: submission.salary_range_min,
              max: submission.salary_range_max,
              formatted: SalaryRangeService.formatSalaryRange({
                min: submission.salary_range_min,
                max: submission.salary_range_max
              })
            },
            createdAt: submission.created_at,
            canGenerateProof: true // If it's in localStorage, it can generate proofs
          };

          return dashboardSubmission;
        } catch (error) {
          console.error(`Error fetching submission ${saltData.submissionId}:`, error);
          return null;
        }
      });

      // Wait for all submissions to be fetched
      const results = await Promise.all(submissionPromises);

      // Filter out failed fetches and sort by creation date (newest first)
      const validSubmissions = results
        .filter((submission): submission is DashboardSubmission => submission !== null)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return {
        success: true,
        data: validSubmissions
      };

    } catch (error) {
      console.error('Error getting all submissions for dashboard:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An unexpected error occurred'
      };
    }
  }

  /**
   * Check if there are any submissions available for dashboard
   */
  static hasSubmissions(): boolean {
    try {
      const allSalts = SaltStorageService.getAllSalts();
      return allSalts.length > 0;
    } catch (error) {
      console.error('Error checking if submissions exist:', error);
      return false;
    }
  }
}