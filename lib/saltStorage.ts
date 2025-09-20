export interface StoredSalt {
  salt: string
  submissionId: string
}

export class SaltStorageService {
  private static readonly STORAGE_KEY = 'zk_salary_salts'

  /**
   * Store a salt in localStorage
   */
  static storeSalt(
    submissionId: string,
    salt: string,
  ): void {
    try {
      const saltData: StoredSalt = {
        salt,
        submissionId,
      }

      const existingSalts = this.getAllSalts()
      const updatedSalts = [...existingSalts, saltData]

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedSalts))
    } catch (error) {
      console.error('Failed to store salt:', error)
    }
  }

  /**
   * Retrieve a salt by submission ID
   */
  static getSaltBySubmissionId(submissionId: string): string | null {
    try {
      const salts = this.getAllSalts()
      const saltData = salts.find(s => s.submissionId === submissionId)
      return saltData ? saltData.salt : null
    } catch (error) {
      console.error('Failed to retrieve salt:', error)
      return null
    }
  }

  /**
   * Get all stored salts
   */
  static getAllSalts(): StoredSalt[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('Failed to retrieve salts:', error)
      return []
    }
  }

  /**
   * Remove a salt by submission ID
   */
  static removeSalt(submissionId: string): void {
    try {
      const salts = this.getAllSalts()
      const filteredSalts = salts.filter(s => s.submissionId !== submissionId)
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredSalts))
    } catch (error) {
      console.error('Failed to remove salt:', error)
    }
  }

  /**
   * Clear all stored salts
   */
  static clearAllSalts(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (error) {
      console.error('Failed to clear salts:', error)
    }
  }

  /**
   * Get salt data with salt for verification
   */
  static getSaltData(submissionId: string): StoredSalt | null {
    try {
      const salts = this.getAllSalts()
      return salts.find(s => s.submissionId === submissionId) || null
    } catch (error) {
      console.error('Failed to retrieve salt data:', error)
      return null
    }
  }

  /**
   * Check if localStorage is available
   */
  static isAvailable(): boolean {
    try {
      const test = '__localStorage_test__'
      localStorage.setItem(test, test)
      localStorage.removeItem(test)
      return true
    } catch {
      return false
    }
  }
}