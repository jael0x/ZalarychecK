'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SubmissionRetrievalService, DashboardSubmission } from '../../services/submissionRetrievalService';

interface DashboardProps {
  onCreateNew: () => void;
}

export default function Dashboard({ onCreateNew }: DashboardProps) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<DashboardSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await SubmissionRetrievalService.getAllSubmissionsForDashboard();

      if (!result.success) {
        setError(result.error || 'Failed to load submissions');
        return;
      }

      setSubmissions(result.data || []);
    } catch (error) {
      console.error('Error loading submissions:', error);
      setError('An unexpected error occurred while loading submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateProof = (submissionId: string) => {
    router.push(`/generate-proof?id=${submissionId}`);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your submissions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Submissions</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadSubmissions}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Your Submissions</h2>
          <p className="text-gray-600 mt-1">
            {submissions.length} submission{submissions.length !== 1 ? 's' : ''} available for proof generation
          </p>
        </div>
        <button
          onClick={onCreateNew}
          className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
        >
          + Create New Submission
        </button>
      </div>

      {/* Submissions Grid */}
      {submissions.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Submissions Found</h3>
          <p className="text-gray-600 mb-4">Create your first salary submission to get started with ZK proofs.</p>
          <button
            onClick={onCreateNew}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Create Your First Submission
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {submissions.map((submission) => (
            <div
              key={submission.id}
              className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-200"
            >
              {/* Card Header */}
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {submission.roleTitle}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {submission.experienceYears} years experience
                    </p>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-400 rounded-full mr-2"></div>
                    <span className="text-xs text-green-600 font-medium">Active</span>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6">
                <div className="space-y-4">
                  {/* Salary Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Salary Range
                    </label>
                    <div className="text-lg font-semibold text-gray-900">
                      {submission.salaryRange.formatted}
                    </div>
                  </div>

                  {/* Commitment Hash */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Commitment ID
                    </label>
                    <div className="font-mono text-xs text-gray-600 bg-gray-50 p-2 rounded border">
                      {submission.commitment.slice(0, 20)}...
                    </div>
                  </div>

                  {/* Created Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Created
                    </label>
                    <div className="text-sm text-gray-600">
                      {formatDate(submission.createdAt)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-4 bg-gray-50 rounded-b-lg">
                <button
                  onClick={() => handleGenerateProof(submission.id)}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium transition-colors duration-200"
                >
                  Generate ZK Proof
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stats Section */}
      {submissions.length > 0 && (
        <div className="mt-12 bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {submissions.length}
              </div>
              <div className="text-sm text-gray-600">Total Submissions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {submissions.filter(s => s.canGenerateProof).length}
              </div>
              <div className="text-sm text-gray-600">Ready for Proofs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 mb-1">
                {new Set(submissions.map(s => s.roleTitle)).size}
              </div>
              <div className="text-sm text-gray-600">Unique Roles</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}