'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Dashboard from './components/Dashboard';
import { SubmissionRetrievalService } from '../services/submissionRetrievalService';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check if user has any submissions
    const hasSubmissions = SubmissionRetrievalService.hasSubmissions();

    // If no submissions, redirect to create submission page
    if (!hasSubmissions) {
      router.push('/create-submission');
      return;
    }
  }, [router]);

  const handleCreateNew = () => {
    router.push('/create-submission');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                Zalary ChecK
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              Manage your ZK salary submissions
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <Dashboard onCreateNew={handleCreateNew} />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Powered by Zero-Knowledge Cryptography
            </div>
            <div className="text-sm text-gray-500">
              <button
                onClick={handleCreateNew}
                className="text-blue-600 hover:text-blue-700"
              >
                Create New Submission
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
