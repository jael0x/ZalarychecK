'use client';

import { useState, useCallback } from 'react';
import { XMLUploadProps, UploadState } from '../../types';
import { JobRolesService } from '../../services/jobRolesService';

export default function XMLUpload({ onFileSelect, className = '' }: XMLUploadProps) {
  const [state, setState] = useState<UploadState>({
    isDragActive: false,
    isProcessing: false,
    error: null,
    file: null,
    content: null
  });

  const [jobTitle, setJobTitle] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(0);

  const validateXMLFile = (file: File): string | null => {
    // Check file extension
    if (!file.name.toLowerCase().endsWith('.xml')) {
      return 'Please select an XML file (.xml extension required)';
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return 'File size must be less than 5MB';
    }

    return null;
  };

  const processFile = useCallback(async (file: File) => {
    setState(prev => ({ ...prev, isProcessing: true, error: null }));

    try {
      const validation = validateXMLFile(file);
      if (validation) {
        setState(prev => ({ ...prev, error: validation, isProcessing: false }));
        return;
      }

      const content = await file.text();

      // Basic XML validation
      if (!content.trim().startsWith('<?xml') && !content.trim().startsWith('<')) {
        setState(prev => ({
          ...prev,
          error: 'Invalid XML format',
          isProcessing: false
        }));
        return;
      }

      setState(prev => ({
        ...prev,
        file,
        content,
        isProcessing: false,
        error: null
      }));

    } catch (error) {
      console.error('Error processing file:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to read file',
        isProcessing: false
      }));
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setState(prev => ({ ...prev, isDragActive: false }));

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setState(prev => ({ ...prev, isDragActive: true }));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setState(prev => ({ ...prev, isDragActive: false }));
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, [processFile]);

  const handleClear = useCallback(() => {
    setState({
      isDragActive: false,
      isProcessing: false,
      error: null,
      file: null,
      content: null
    });
  }, []);

  const handleProceed = () => {
    if (state.file && state.content && jobTitle.trim() && experienceYears > 0) {
      onFileSelect(state.file, state.content, jobTitle.trim(), experienceYears);
    }
  };

  const canProceed = state.file && state.content && jobTitle.trim().length > 0 && experienceYears > 0;

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Job Information */}
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Job Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-2">
              Position / Role
            </label>
            <select
              id="jobTitle"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            >
              <option value="">Select your position</option>
              {JobRolesService.getCategories().map(category => (
                <optgroup key={category} label={category}>
                  {JobRolesService.getRolesBySpecificCategory(category).map(role => (
                    <option key={role.id} value={role.title}>
                      {role.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="experienceYears" className="block text-sm font-medium text-gray-700 mb-2">
              Years of Experience
            </label>
            <input
              type="number"
              id="experienceYears"
              value={experienceYears === 0 ? '' : experienceYears}
              onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
              min="0"
              max="50"
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="5"
            />
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-4 mt-6">
          Upload XML Invoice
        </h2>

        <p className="text-gray-600 mb-6">
          Upload your XML invoice file to extract salary information for zero-knowledge verification.
        </p>

        {/* Upload Area */}
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${state.isDragActive
            ? 'border-blue-500 bg-blue-50'
            : state.error
              ? 'border-red-300 bg-red-50'
              : 'border-gray-300 hover:border-gray-400'
            }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {state.isProcessing ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Processing XML file...</p>
            </div>
          ) : state.file ? (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-lg font-semibold text-gray-900 mb-2">
                {state.file.name}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                {(state.file.size / 1024).toFixed(1)} KB
              </p>
              <button
                onClick={handleClear}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Upload Different File
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-900 mb-2">
                Drop your XML file here
              </p>
              <p className="text-sm text-gray-500 mb-4">
                or click to browse files
              </p>
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".xml"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
                <span className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  Choose File
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Error Message */}
        {state.error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{state.error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Proceed Button */}
        <div className="mt-6">
          <button
            onClick={handleProceed}
            disabled={!canProceed}
            className={`w-full px-4 py-3 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${canProceed
                ? 'text-white bg-blue-600 hover:bg-blue-700'
                : 'text-gray-400 bg-gray-100 cursor-not-allowed'
              }`}
          >
            {canProceed ? 'Proceed to Review Data' : 'Complete all fields and upload XML to proceed'}
          </button>
        </div>

        {/* File Format Help */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h3 className="text-sm font-medium text-blue-800 mb-2">
            Supported Format
          </h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• XML files (.xml extension)</li>
            <li>• Maximum file size: 5MB</li>
            <li>• Invoice or payroll XML formats</li>
            <li>• Files containing salary/wage information</li>
          </ul>
        </div>
      </div>
    </div>
  );
}