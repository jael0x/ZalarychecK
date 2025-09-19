'use client';

import { useState } from 'react';
import XMLUpload from './components/XMLUpload';
import SalaryDisplay from './components/SalaryDisplay';
import { XMLSalaryParser, SalaryData } from './lib/xmlParser';

type AppState = 'upload' | 'display' | 'processing';

export default function Home() {
  const [state, setState] = useState<AppState>('upload');
  const [salaryData, setSalaryData] = useState<SalaryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File, content: string) => {
    setState('processing');
    setError(null);

    try {
      const parser = new XMLSalaryParser();
      const result = parser.extractSalaryData(content);

      if (result.success && result.data) {
        setSalaryData(result.data);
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
    setError(null);
  };

  const handleProceed = (data: SalaryData) => {
    // TODO: Implement ZK commitment flow
    console.log('Proceeding with salary data:', data);
    alert('ZK commitment flow will be implemented next!');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">
                Salary Check
              </h1>
            </div>
            <div className="text-sm text-gray-500">
              Privacy-preserving salary verification
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-8">
            <div className={`flex items-center ${state !== 'upload' ? 'text-green-600' : 'text-blue-600'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${state !== 'upload' ? 'bg-green-100' : 'bg-blue-100'
                }`}>
                {state !== 'upload' ? '✓' : '1'}
              </div>
              <span className="ml-2 font-medium">Upload XML</span>
            </div>

            <div className={`h-px w-16 ${state === 'display' ? 'bg-green-400' : 'bg-gray-300'}`}></div>

            <div className={`flex items-center ${state === 'display' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${state === 'display' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                2
              </div>
              <span className="ml-2 font-medium">Review Data</span>
            </div>

            <div className="h-px w-16 bg-gray-300"></div>

            <div className="flex items-center text-gray-400">
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium">
                3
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
          <XMLUpload onFileSelect={handleFileSelect} />
        )}

        {state === 'processing' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Processing XML File
              </h3>
              <p className="text-gray-600">
                Extracting salary information from your XML file...
              </p>
            </div>
          </div>
        )}

        {state === 'display' && salaryData && (
          <SalaryDisplay
            data={salaryData}
            onEdit={handleEdit}
            onProceed={handleProceed}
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
