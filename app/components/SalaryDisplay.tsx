'use client';

import { useState } from 'react';
import { SalaryDisplayProps } from '../../types';
import { SalaryRangeService } from '../../services/salaryRangeService';
import { RolesService } from '../../services/rolesService';
import eye from '../../public/uil--eye.svg';
import eyeSlash from '../../public/uil--eye-slash.svg';
import Image from 'next/image';

export default function SalaryDisplay({
  data,
  roleId,
  experienceYears,
  className = '',
  onEdit,
  onProceed
}: SalaryDisplayProps) {
  const [showSalary, setShowSalary] = useState(false);

  const selectedRole = RolesService.getRoleById(roleId);
  const jobTitle = selectedRole ? selectedRole.title : 'Unknown Role';

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Review Your Information
          </h2>
          <div className="flex items-center text-sm text-green-600">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Data Ready
          </div>
        </div>

        {/* Job Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-blue-800 mb-3">
            Job Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-3 rounded border border-blue-200">
              <div className="text-xs font-medium text-blue-600 mb-1">Position / Role</div>
              <div className="text-sm font-semibold text-blue-900">
                {jobTitle}
              </div>
            </div>
            <div className="bg-white p-3 rounded border border-blue-200">
              <div className="text-xs font-medium text-blue-600 mb-1">Years of Experience</div>
              <div className="text-sm font-semibold text-blue-900">
                {experienceYears} years
              </div>
            </div>
          </div>
        </div>

        {/* Company & Salary Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-lg font-semibold text-gray-900">
              {data.company}
            </div>
            <div className="text-sm font-medium text-gray-500">
              RUC: {data.ruc}
            </div>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <div className="text-xs font-medium text-green-600">Monthly Salary</div>
              <button
                onClick={() => setShowSalary(!showSalary)}
                className="text-xs text-black flex items-center"
              >
                {showSalary ? (
                  <>
                    <Image src={eyeSlash} alt="Hide" width={15} height={15} className='mr-1' />
                    Hide
                  </>
                ) : (
                  <>
                    <Image src={eye} alt="Show" width={15} height={15} className='mr-1' />
                    Show
                  </>
                )}
              </button>
            </div>
            <div className={`text-2xl font-bold text-green-700 ${showSalary ? '' : 'opacity-25'}`}>
              {showSalary ? formatCurrency(data.salary) : '$••••.••'}
            </div>
          </div>
        </div>

        {/* Additional Invoice Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-purple-50 p-3 rounded-lg">
            <div className="text-xs font-medium text-purple-600 mb-1">Invoice Date</div>
            <div className="text-sm font-semibold text-purple-900">
              {data.invoiceDate}
            </div>
          </div>

          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="text-xs font-medium text-yellow-600 mb-1">Access Key</div>
            <div className="text-xs font-mono text-yellow-900">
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
              {SalaryRangeService.getSalaryRange(data.salary).formatted}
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
              onClick={() => onProceed && onProceed(data, roleId, experienceYears)}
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