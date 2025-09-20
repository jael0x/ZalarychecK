'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import XMLUpload from '../components/XMLUpload';
import SalaryDisplay from '../components/SalaryDisplay';
import CommitmentDisplay from '../components/CommitmentDisplay';
import { XMLSalaryParser } from '../lib/xmlParser';
import { SalaryCommitment } from '../lib/commitment';
import { SalarySubmissionService } from '../../services/salarySubmissionService';
import { SaltStorageService } from '../../lib/saltStorage';
import { SubmissionRetrievalService } from '../../services/submissionRetrievalService';
import { AppState, SalaryData, CommitmentData } from '../../types';

export default function CreateSubmissionPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState>('upload');
  const [salaryData, setSalaryData] = useState<SalaryData | null>(null);
  const [roleId, setRoleId] = useState<string>('');
  const [experienceYears, setExperienceYears] = useState<number>(0);
  const [commitmentData, setCommitmentData] = useState<CommitmentData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submissionIdCreated, setSubmissionIdCreated] = useState<string | null>(null);
  const [hasExistingSubmissions, setHasExistingSubmissions] = useState<boolean>(false);

  useEffect(() => {
    // Check if there are existing submissions on component mount
    const checkExistingSubmissions = () => {
      const hasSubmissions = SubmissionRetrievalService.hasSubmissions();
      setHasExistingSubmissions(hasSubmissions);
    };

    checkExistingSubmissions();
  }, []);

  const handleFileSelect = async (_file: File, content: string, roleId: string, experienceYears: number) => {
    setState('processing');
    setError(null);

    try {
      const parser = new XMLSalaryParser();
      const result = parser.extractSalaryData(content);

      if (result.success && result.data) {
        setSalaryData(result.data);
        setRoleId(roleId);
        setExperienceYears(experienceYears);
        setState('display');
      } else {
        setError(result.error || 'Failed to parse salary data from XML');
        setState('upload');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setState('upload');
    }
  };

  const handleEdit = () => {
    setState('upload');
    setSalaryData(null);
    setRoleId('');
    setExperienceYears(0);
    setError(null);
  };

  const handleProceed = async (data: SalaryData, selectedRoleId: string, selectedExperienceYears: number) => {
    setState('processing');
    setError(null);

    try {
      const commitmentPackage = await SalaryCommitment.createCommitmentPackage(
        data.salary,
        selectedRoleId,
        selectedExperienceYears,
        data.company
      );

      const commitment: CommitmentData = {
        commitment: commitmentPackage.commitment,
        salt: commitmentPackage.salt,
        salaryRange: commitmentPackage.salaryRange,
        roleId: selectedRoleId,
        experienceYears: commitmentPackage.metadata.experienceYears,
        company: commitmentPackage.metadata.company,
        createdAt: commitmentPackage.metadata.createdAt,
      };

      // Save commitment to database
      const submissionResult = await SalarySubmissionService.createSubmission({
        commitment_hash: commitmentPackage.commitment,
        role_id: selectedRoleId,
        experience_years: selectedExperienceYears,
        salary_range: commitmentPackage.salaryRange
      });

      if (!submissionResult.success) {
        setError(`Failed to save commitment: ${submissionResult.error}`);
        setState('display');
        return;
      }

      const submissionId = submissionResult?.data?.id;
      if (!submissionId) {
        setError('Failed to save commitment: Submission ID is missing');
        setState('display');
        return;
      }

      // Store salt and submission ID in localStorage
      SaltStorageService.storeSalt(
        submissionId,
        commitmentPackage.salt,
      );

      setSubmissionIdCreated(submissionId);
      setCommitmentData(commitment);
      setState('commitment');

      // Update submissions check since we just created a new one
      setHasExistingSubmissions(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create commitment');
      setState('display');
    }
  };

  const handleCommitmentEdit = () => {
    // Go back to dashboard if there are submissions, otherwise restart
    if (hasExistingSubmissions) {
      router.push('/');
    } else {
      setState('upload');
      setSalaryData(null);
      setRoleId('');
      setExperienceYears(0);
      setCommitmentData(null);
      setError(null);
      setSubmissionIdCreated(null);
    }
  };

  const handleCommitmentContinue = () => {
    // Navigate to proof generation route with submission ID as parameter
    router.push(`/generate-proof?id=${submissionIdCreated}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                Create New Submission
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              {hasExistingSubmissions && (
                <button
                  onClick={() => router.push('/')}
                  className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 hover:border-blue-300 transition-colors duration-200"
                >
                  Go to Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            <div className={`flex items-center ${['upload', 'manual-input'].includes(state) ? 'text-blue-600' :
              ['display', 'processing', 'commitment'].includes(state) ? 'text-green-600' : 'text-gray-400'
              }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${['upload', 'manual-input'].includes(state) ? 'bg-blue-100' :
                ['display', 'processing', 'commitment'].includes(state) ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                {['display', 'processing', 'commitment'].includes(state) ? '✓' : '1'}
              </div>
              <span className="ml-2 font-medium">Input Data</span>
            </div>

            <div className={`h-px w-12 ${['display', 'processing', 'commitment'].includes(state) ? 'bg-green-400' :
              state === 'upload' || state === 'manual-input' ? 'bg-blue-400' : 'bg-gray-300'
              }`}></div>

            <div className={`flex items-center ${state === 'display' ? 'text-blue-600' :
              ['processing', 'commitment'].includes(state) ? 'text-green-600' : 'text-gray-400'
              }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${state === 'display' ? 'bg-blue-100' :
                ['processing', 'commitment'].includes(state) ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                {['processing', 'commitment'].includes(state) ? '✓' : '2'}
              </div>
              <span className="ml-2 font-medium">Review Data</span>
            </div>

            <div className={`h-px w-12 ${state === 'commitment' ? 'bg-green-400' :
              state === 'processing' ? 'bg-blue-400' : 'bg-gray-300'
              }`}></div>

            <div className={`flex items-center ${state === 'commitment' ? 'text-green-600' :
              state === 'processing' ? 'text-blue-600' : 'text-gray-400'
              }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${state === 'commitment' ? 'bg-green-100' :
                state === 'processing' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                {state === 'commitment' ? '✓' : '3'}
              </div>
              <span className="ml-2 font-medium">Create Commitment</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 max-w-2xl mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Parsing Error
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    {error}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content based on state */}
        {state === 'upload' && (
          <div className="space-y-6">
            <XMLUpload onFileSelect={handleFileSelect} />
          </div>
        )}

        {state === 'processing' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {salaryData ? 'Processing XML File' : 'Creating Commitment'}
              </h3>
              <p className="text-gray-600">
                {salaryData
                  ? 'Extracting salary information from your XML file...'
                  : 'Generating cryptographic commitment for your salary data...'}
              </p>
            </div>
          </div>
        )}

        {state === 'display' && salaryData && (
          <SalaryDisplay
            data={salaryData}
            roleId={roleId}
            experienceYears={experienceYears}
            onEdit={handleEdit}
            onProceed={handleProceed}
          />
        )}

        {state === 'commitment' && commitmentData && (
          <CommitmentDisplay
            commitmentData={commitmentData}
            onEdit={handleCommitmentEdit}
            onContinue={handleCommitmentContinue}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Powered by Zero-Knowledge Cryptography
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}