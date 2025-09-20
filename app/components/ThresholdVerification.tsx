'use client';

import { useState } from 'react';
import { ZKProof, ThresholdVerificationProps } from '../../types';
import { RolesService } from '@/services/rolesService';

export default function ThresholdVerification({
  submission,
  onBack,
  onProofGenerated
}: ThresholdVerificationProps) {
  const [threshold, setThreshold] = useState<string>('');
  const [comparisonType, setComparisonType] = useState<'above' | 'below'>('above');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [proof, setProof] = useState<ZKProof | null>(null);

  const handleGenerateProof = async () => {
    if (!threshold || isNaN(Number(threshold))) {
      setError('Please enter a valid threshold amount');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // TODO: Implement actual ZK proof generation
      // For now, we'll simulate the proof generation
      console.log('Generating proof for:', {
        threshold: Number(threshold),
        comparisonType,
        commitment: submission.commitment,
        salt: submission.salt
      });

      // Simulate async proof generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const mockProof: ZKProof = {
        threshold: Number(threshold),
        comparisonType,
        result: comparisonType === 'above'
          ? submission.salaryRange.range.min >= Number(threshold)
          : submission.salaryRange.range.min < Number(threshold),
        proofData: `proof_${Date.now()}`, // Mock proof data
        timestamp: new Date().toISOString()
      };

      setProof(mockProof);
      onProofGenerated?.(mockProof);

    } catch (err) {
      setError('Failed to generate proof. Please try again.');
      console.error('Proof generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewVerification = () => {
    setThreshold('');
    setProof(null);
    setError(null);
  };

  if (proof) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center">
                <button
                  onClick={onBack}
                  className="mr-4 p-2 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                </button>
                <h1 className="text-3xl font-bold text-gray-900">
                  ZK Proof Results
                </h1>
              </div>
              <div className="text-sm text-gray-500">
                Verification completed successfully
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Success State */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Proof Generated Successfully! 🎉
              </h2>
              <p className="text-gray-600">
                Your zero-knowledge proof has been created and verified.
              </p>
            </div>

            {/* Proof Details */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Verification Result
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Threshold</div>
                  <div className="text-lg font-semibold">
                    ${proof.threshold.toLocaleString()}
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Comparison</div>
                  <div className="text-lg font-semibold capitalize">
                    {proof.comparisonType} threshold
                  </div>
                </div>
              </div>

              <div className="bg-white border-l-4 border-green-500 p-4 rounded-r-lg">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-green-800">
                      Verification Result: {proof.result ? 'TRUE' : 'FALSE'}
                    </p>
                    <p className="text-sm text-green-700">
                      Your salary is {proof.result ? '' : 'NOT '}{proof.comparisonType} the specified threshold
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Proof Data (Technical Details) */}
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Technical Details
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Zero-Knowledge Proof ID
                  </label>
                  <div className="bg-white p-3 rounded border font-mono text-sm break-all">
                    {proof.proofData}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Generated At
                  </label>
                  <div className="bg-white p-3 rounded border font-mono text-sm">
                    {new Date(proof.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleNewVerification}
                className="flex-1 px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Generate Another Proof
              </button>

              <button
                onClick={onBack}
                className="flex-1 px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="mr-4 p-2 text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h1 className="text-3xl font-bold text-gray-900">
                Generate ZK Proof
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              Privacy-preserving threshold verification
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Subheader */}
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Threshold Verification
            </h2>
            <p className="text-gray-600">
              Prove your salary meets a threshold without revealing the exact amount
            </p>
          </div>

          {/* Current Submission Info */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Your Submission Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600">Role</div>
                <div className="font-semibold text-blue-900">{RolesService.getRoleById(submission.roleId)?.title}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Experience</div>
                <div className="font-semibold text-blue-900">{submission.experienceYears} years</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Salary Range</div>
                <div className="font-semibold text-blue-900">
                  {submission.salaryRange.formatted}
                </div>
              </div>
            </div>
          </div>

          {/* Threshold Input Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Threshold Amount ($)
              </label>
              <input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                placeholder="Enter threshold amount (e.g., 3000)"
                className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                step="100"
              />
              <p className="mt-2 text-sm text-gray-500">
                Enter the salary threshold you want to verify against
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Comparison Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="relative">
                  <input
                    type="radio"
                    value="above"
                    checked={comparisonType === 'above'}
                    onChange={(e) => setComparisonType(e.target.value as 'above')}
                    className="sr-only"
                  />
                  <div className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${comparisonType === 'above'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-900">Above</div>
                      <div className="text-sm text-gray-600">Salary ≥ threshold</div>
                    </div>
                  </div>
                </label>

                <label className="relative">
                  <input
                    type="radio"
                    value="below"
                    checked={comparisonType === 'below'}
                    onChange={(e) => setComparisonType(e.target.value as 'below')}
                    className="sr-only"
                  />
                  <div className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${comparisonType === 'below'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                    }`}>
                    <div className="text-center">
                      <div className="text-lg font-semibold text-gray-900">Below</div>
                      <div className="text-sm text-gray-600">Salary &lt; threshold</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-8">
            <button
              onClick={onBack}
              className="flex-1 px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Back
            </button>

            <button
              onClick={handleGenerateProof}
              disabled={!threshold || isGenerating}
              className="flex-1 px-6 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Proof...
                </div>
              ) : (
                'Generate Proof'
              )}
            </button>
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-800">
                  <strong>Privacy Notice:</strong> This proof will demonstrate whether your salary meets the threshold without revealing your exact salary amount. The proof is cryptographically verifiable but preserves your privacy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}