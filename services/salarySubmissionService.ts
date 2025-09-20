import { supabase } from '../lib/supabase'
import { SalaryRangeResult } from '../types'

export interface SalarySubmission {
  id: string
  commitment_hash: string
  role_id: string
  experience_years: number
  salary_range_min: number
  salary_range_max: number
  submission_date: string
  created_at: string
  updated_at: string
}

export interface CreateSalarySubmissionData {
  commitment_hash: string
  role_id: string
  experience_years: number
  salary_range: SalaryRangeResult
}

export interface SalarySubmissionResult {
  success: boolean
  data?: SalarySubmission
  error?: string
}

export class SalarySubmissionService {
  /**
   * Create a new salary submission
   */
  static async createSubmission(
    submissionData: CreateSalarySubmissionData
  ): Promise<SalarySubmissionResult> {
    try {
      const { data, error } = await supabase
        .from('salary_submissions')
        .insert({
          commitment_hash: submissionData.commitment_hash,
          role_id: submissionData.role_id,
          experience_years: submissionData.experience_years,
          salary_range_min: submissionData.salary_range.range.min,
          salary_range_max: submissionData.salary_range.range.max,
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating salary submission:', error)
        return {
          success: false,
          error: error.message
        }
      }

      return {
        success: true,
        data: data as SalarySubmission
      }
    } catch (err) {
      console.error('Unexpected error creating salary submission:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'An unexpected error occurred'
      }
    }
  }

  /**
   * Find a salary submission by its ID
   */
  static async getSubmissionById(id: string): Promise<SalarySubmissionResult> {
    try {
      const { data, error } = await supabase
        .from('salary_submissions')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Error fetching salary submission:', error)
        return {
          success: false,
          error: error.message
        }
      }

      if (!data) {
        return {
          success: false,
          error: 'Salary submission not found'
        }
      }

      return {
        success: true,
        data: data as SalarySubmission
      }
    } catch (err) {
      console.error('Unexpected error fetching salary submission:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'An unexpected error occurred'
      }
    }
  }

  /**
   * Find a salary submission by its commitment hash
   */
  static async getSubmissionByCommitmentHash(
    commitmentHash: string
  ): Promise<SalarySubmissionResult> {
    try {
      const { data, error } = await supabase
        .from('salary_submissions')
        .select('*')
        .eq('commitment_hash', commitmentHash)
        .single()

      if (error) {
        console.error('Error fetching salary submission by hash:', error)
        return {
          success: false,
          error: error.message
        }
      }

      if (!data) {
        return {
          success: false,
          error: 'Salary submission not found'
        }
      }

      return {
        success: true,
        data: data as SalarySubmission
      }
    } catch (err) {
      console.error('Unexpected error fetching salary submission by hash:', err)
      return {
        success: false,
        error: err instanceof Error ? err.message : 'An unexpected error occurred'
      }
    }
  }

  /**
   * Check if a commitment hash already exists
   */
  static async commitmentExists(commitmentHash: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('salary_submissions')
        .select('id')
        .eq('commitment_hash', commitmentHash)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 is "not found" error
        console.error('Error checking commitment existence:', error)
        return false
      }

      return !!data
    } catch (err) {
      console.error('Unexpected error checking commitment existence:', err)
      return false
    }
  }
}