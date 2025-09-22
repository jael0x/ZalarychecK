import { InputValue } from "@noir-lang/types";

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
  roleId: string;
  experienceYears: number;
  className?: string;
  onEdit?: () => void;
  onProceed?: (data: SalaryData, roleId: string, experienceYears: number) => void;
}

export interface XMLUploadProps {
  onFileSelect: (file: File, content: string, roleId: string, experienceYears: number) => void;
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
  salaryRange: SalaryRangeResult;
  roleId: string;
  experienceYears: number;
  createdAt: string;
}

export interface CommitmentFormData {
  salary: number;
  roleId: string;
  experienceYears: number;
  company?: string;
}

export interface CommitmentDisplayProps {
  commitmentData: CommitmentData;
  onEdit?: () => void;
  onContinue?: () => void;
  className?: string;
}

// Salary submission interface for threshold verification
export interface SalarySubmission {
  commitment: string;
  salt: string;
  salaryRange: SalaryRangeResult;
  roleId: string;
  experienceYears: number;
}

// ZK Proof interfaces
export interface ZKProof {
  threshold: number;
  comparisonType: 'above' | 'below';
  result: boolean;
  proofData: Uint8Array | null;
  timestamp: string;
}

export interface ThresholdProofInputs {
  salary: number;
  salt: string;
  commitment: string;
  threshold: number;
  aboveThreshold: boolean;
}

export interface ProofResult {
  witness: Uint8Array | null;
  returnValue: InputValue | null;
  isValid: boolean;
}

export interface RangeProofInputs {
  salary: number;
  salt: string;
  minSalary: number;
  maxSalary: number;
}

export interface ThresholdVerificationProps {
  submission: SalarySubmission;
  onBack: () => void;
  onProofGenerated?: (proof: ZKProof) => void;
}