'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ThresholdVerification from '../components/ThresholdVerification';
import { SubmissionRetrievalService } from '../../services/submissionRetrievalService';
import { SalarySubmission, ZKProof } from '../../types';

export default function GenerateProofPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [submission, setSubmission] = useState<SalarySubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubmissionData();
  }, []);

  const loadSubmissionData = async () => {
    try {
      // Get submission ID from URL parameters
      const submissionId = searchParams.get('id');

      if (!submissionId) {
        setError('No submission ID provided in URL');
        setLoading(false);
        return;
      }

      // Load submission data from backend
      const result = await SubmissionRetrievalService.getSubmissionForVerification(submissionId);

      if (!result.success || !result.data) {
        setError(result.error || 'Failed to load submission data');
        setLoading(false);
        return;
      }

      setSubmission(result.data);
      setLoading(false);

    } catch (error) {
      console.error('Error loading submission data:', error);
      setError('An unexpected error occurred while loading submission data');
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  const handleProofGenerated = (proof: ZKProof) => {
    console.log('Proof generated:', proof);
    // Store proof in localStorage for potential future use
    localStorage.setItem('lastGeneratedProof', JSON.stringify(proof));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Submission</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Submission Found</h2>
          <p className="text-gray-600 mb-4">Please complete the salary submission first.</p>
          <button
            onClick={() => router.push('/')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <ThresholdVerification
      submission={submission}
      onBack={handleBack}
      onProofGenerated={handleProofGenerated}
    />
  );
}