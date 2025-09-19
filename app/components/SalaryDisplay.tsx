'use client';

import { SalaryData } from '../lib/xmlParser';

interface SalaryDisplayProps {
  data: SalaryData;
  className?: string;
  onEdit?: () => void;
  onProceed?: (data: SalaryData) => void;
}

export default function SalaryDisplay({
  data,
  className = '',
  onEdit,
  onProceed
}: SalaryDisplayProps) {

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Extracted Salary Information
          </h2>
          <div className="flex items-center text-sm text-green-600">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            XML Parsed Successfully
          </div>
        </div>

        {/* Main Salary Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-lg font-semibold text-blue-900">
              {data.company}
            </div>
            <div className="text-sm font-semibold text-gray-600">
              {data.ruc}
            </div>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm font-medium text-green-600 mb-1">Monthly Salary</div>
            <div className="text-2xl font-bold text-green-900">
              {formatCurrency(data.salary)}
            </div>
          </div>
        </div>

        {/* Additional Invoice Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-purple-50 p-3 rounded-lg">
            <div className="text-xs font-medium text-purple-600 mb-1">Invoice Date</div>
            <div className="text-sm font-semibold text-purple-900">
              {data.invoiceDate}
            </div>
          </div>

          <div className="bg-yellow-50 p-3 rounded-lg md:col-span-2">
            <div className="text-xs font-medium text-yellow-600 mb-1">Access Key</div>
            <div className="text-xs font-mono text-yellow-900 truncate">
              {data.keyAccess}
            </div>
          </div>
        </div>

        {/* Salary Range Preview */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-indigo-800 mb-2">
            Privacy Range
          </h3>
          <p className="text-sm text-indigo-700 mb-3">
            Your exact salary will be hidden. Only this range will be stored for market analytics:
          </p>
          <div className="bg-white p-3 rounded border border-indigo-200">
            <div className="text-sm font-semibold text-indigo-900">
              {getSalaryRange(data.salary)}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Upload Different File
            </button>
          )}

          {onProceed && (
            <button
              onClick={() => onProceed(data)}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Proceed with This Data
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

// Helper function to categorize salary into privacy ranges
function getSalaryRange(salary: number): string {
  const ranges = [
    { min: 0, max: 1000 },
    { min: 1000, max: 2000 },
    { min: 2000, max: 3000 },
    { min: 3000, max: 4000 },
    { min: 4000, max: 5000 },
    { min: 5000, max: 7500 },
    { min: 7500, max: 10000 },
    { min: 10000, max: 15000 },
    { min: 15000, max: 25000 },
    { min: 25000, max: 50000 },
  ];

  const range = ranges.find(r => salary >= r.min && salary < r.max);
  const selectedRange = range || { min: 50000, max: 100000 };

  const formatAmount = (amount: number) => {
    return `$${amount.toLocaleString()}`;
  };

  return `${formatAmount(selectedRange.min)} - ${formatAmount(selectedRange.max)}`;
}