// Core data interfaces
export interface SalaryData {
  salary: number;
  company: string;
  ruc: string;
  keyAccess: string;
  invoiceDate: string;
  source: 'xml' | 'pdf';
}

export interface XMLParseResult {
  success: boolean;
  data?: SalaryData;
  error?: string;
  rawData?: unknown;
}

// Salary range interfaces
export interface SalaryRange {
  min: number;
  max: number;
}

export interface SalaryRangeResult {
  range: SalaryRange;
  formatted: string;
}

// Component prop interfaces
export interface SalaryDisplayProps {
  data: SalaryData;
  jobTitle: string;
  experienceYears: number;
  className?: string;
  onEdit?: () => void;
  onProceed?: (data: SalaryData, jobTitle: string, experienceYears: number) => void;
}

export interface XMLUploadProps {
  onFileSelect: (file: File, content: string, jobTitle: string, experienceYears: number) => void;
  className?: string;
}

// Upload state types
export interface UploadState {
  isDragActive: boolean;
  isProcessing: boolean;
  error: string | null;
  file: File | null;
  content: string | null;
}

// App state types
export type AppState = 'upload' | 'display' | 'processing' | 'commitment' | 'manual-input';

// Commitment-related interfaces
export interface CommitmentData {
  commitment: string;
  salt: string;
  salaryRange: SalaryRange;
  jobTitle: string;
  experienceYears: number;
  company?: string;
  createdAt: string;
}

export interface CommitmentFormData {
  salary: number;
  jobTitle: string;
  experienceYears: number;
  company?: string;
}

export interface CommitmentDisplayProps {
  commitmentData: CommitmentData;
  onEdit?: () => void;
  onContinue?: () => void;
  className?: string;
}