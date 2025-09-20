'use client';

import { useState } from 'react';
import { CommitmentDisplayProps } from '../../types';
import { SalaryRangeService } from '../../services/salaryRangeService';
import { RolesService } from '../../services/rolesService';
import Image from 'next/image';

export default function CommitmentDisplay({
  commitmentData,
  onEdit,
  onContinue,
  className = ''
}: CommitmentDisplayProps) {
  const [showSalt, setShowSalt] = useState(false);
  const [copiedCommitment, setCopiedCommitment] = useState(false);
  const [copiedSalt, setCopiedSalt] = useState(false);

  const selectedRole = RolesService.getRoleById(commitmentData.roleId);
  const jobTitle = selectedRole ? selectedRole.title : 'Unknown Role';

  const copyToClipboard = async (text: string, type: 'commitment' | 'salt') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for environments where clipboard API is not available
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      if (type === 'commitment') {
        setCopiedCommitment(true);
        setTimeout(() => setCopiedCommitment(false), 2000);
      } else {
        setCopiedSalt(true);
        setTimeout(() => setCopiedSalt(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className={`w-full max-w-3xl mx-auto ${className}`}>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Commitment Created Successfully
          </h2>
          <div className="flex items-center text-sm text-green-600">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            ZK Commitment Generated
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-green-800 mb-2">
            What happens next?
          </h3>
          <p className="text-sm text-green-700">
            Your salary has been cryptographically committed. You can now prove you earn above or below
            specific thresholds without revealing your exact salary amount.
          </p>
        </div>

        {/* Commitment Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>

            {commitmentData.company && (
              <div className="bg-indigo-50 p-4 rounded-lg">
                <div className="text-base font-semibold text-indigo-900">
                  {commitmentData.company}
                </div>
              </div>
            )}

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-blue-600 mb-1">Job Title</div>
              <div className="text-base font-semibold text-blue-900">
                {jobTitle}
              </div>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-purple-600 mb-1">Experience</div>
              <div className="text-base font-semibold text-purple-900">
                {commitmentData.experienceYears} years
              </div>
            </div>
          </div>

          {/* Cryptographic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Cryptographic Data</h3>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-600">Commitment Hash</div>
                <button
                  onClick={() => copyToClipboard(commitmentData.commitment, 'commitment')}
                  className="text-xs text-gray-600 hover:text-gray-800 flex items-center"
                >
                  {copiedCommitment ? (
                    <>
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="text-sm font-mono text-gray-900 break-all">
                {commitmentData.commitment}
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-yellow-600">Salt (Keep Secret!)</div>
                <div className="flex items-center space-x-2">
                  {showSalt && (
                    <button
                      onClick={() => copyToClipboard(commitmentData.salt, 'salt')}
                      className="text-xs text-black flex items-center"
                    >
                      {copiedSalt ? (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Copied!
                        </>
                      ) : (
                        <>
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => setShowSalt(!showSalt)}
                    className="text-xs text-black flex items-center"
                  >
                    {showSalt ? (
                      <>
                        <Image src="/uil--eye-slash.svg" alt="Hide" width={14} height={14} className='mr-1' />
                        Hide
                      </>
                    ) : (
                      <>
                        <Image src="/uil--eye.svg" alt="Show" width={14} height={14} className='mr-1' />
                        Show
                      </>
                    )}
                  </button>
                </div>
              </div>
              <div className="text-sm font-mono text-yellow-900 break-all">
                {showSalt
                  ? commitmentData.salt
                  : '••••••••••••••••••••••••••••••••'
                }
              </div>
              {showSalt && (
                <div className="text-xs text-yellow-700 mt-2">
                  {"⚠️ Keep this salt secret! You'll need it to generate proofs."}
                </div>
              )}
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm font-medium text-green-600 mb-1">Privacy Range</div>
              <div className="text-base font-semibold text-green-900">
                {SalaryRangeService.formatSalaryRange(commitmentData.salaryRange.range)}
              </div>
              <div className="text-xs text-green-700 mt-1">
                Only this range will be used for market analytics
              </div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-medium text-red-800 mb-2">
            🔒 Security Notice
          </h3>
          <ul className="text-sm text-red-700 space-y-1">
            <li>{"• Keep your salt secret and secure - it's needed for generating proofs"}</li>
            <li>{"• Your commitment hash is public and can be shared safely"}</li>
            <li>{"• Never share your salt with anyone or store it insecurely"}</li>
            <li>{"• Back up your salt in a secure location"}</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex-1 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Edit Information
            </button>
          )}

          {onContinue && (
            <button
              onClick={onContinue}
              className="flex-1 px-4 py-3 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Continue to Verification
            </button>
          )}
        </div>
      </div>
    </div>
  );
}