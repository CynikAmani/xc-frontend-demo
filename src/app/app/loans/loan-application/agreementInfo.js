'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';

const BASEURL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/uploads`;


const AgreementInfo = ({ loanApplicationId, toggleAgreementInfo }) => {
  const [agreementInfo, setAgreementInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getAgreementInfo();
  }, []);

  const getAgreementInfo = async () => {
    try {
      const response = await axios.post('/api/getAgreementInfo', {
        loanApplicationId: loanApplicationId
      });

      setAgreementInfo(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching agreement info', error);
      setLoading(false);
      setError('Failed to load agreement information. Please try again.');
    }
  };

  const formatCurrency = (amount) => {
    return `MWK${Number(amount).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const formatDate = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  const calculateReturnDate = (date, weeks) => {
    const appliedDate = new Date(date);
    appliedDate.setDate(appliedDate.getDate() + weeks * 7);
    return formatDate(appliedDate);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-12 !text-gray-800 dark:!text-gray-200">
        <BeatLoader color="#f59e0b" size={15} />
        <p>Loading agreement details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-12 !text-red-500 text-center">
        <i className="bi bi-exclamation-triangle-fill text-3xl"></i>
        <p>{error}</p>
        <button 
          className="px-4 py-2 rounded-md !bg-amber-50 !text-amber-600 font-medium hover:!bg-amber-600 hover:!text-white transition-all flex items-center gap-2"
          onClick={getAgreementInfo}
        >
          <i className="bi bi-arrow-clockwise"></i> Retry
        </button>
      </div>
    );
  }

  const returnDate = calculateReturnDate(
    agreementInfo.dateApplied,
    agreementInfo.numWeeks
  );

  const totalRepayable = formatCurrency(
    Number(agreementInfo.loanAmount) +
    (Number(agreementInfo.loanAmount) * Number(agreementInfo.interestRate)) / 100
  );

  return (
    <div className="max-w-[900px] mx-auto mt-4 !bg-white dark:!bg-gray-900 !text-gray-800 dark:!text-gray-200 rounded-xl overflow-hidden shadow-lg transition-all duration-300">
      {/* Header */}
      <div className="p-6 !bg-amber-500 !text-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full !bg-white/20 flex items-center justify-center text-2xl">
            <i className="bi bi-file-earmark-text"></i>
          </div>
          <div>
            <h2 className="text-2xl font-bold m-0">XANDER CREDITORS</h2>
            <h3 className="text-lg font-medium m-0 opacity-90">LOAN AGREEMENT</h3>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-8 md:p-6 sm:p-4">
        {/* Agreement Text */}
        <div className="mb-6">
          <p className="leading-relaxed">
            I/WE, <strong>{agreementInfo.applicantFullName}</strong>, have seen the need to borrow money from Xander Creditors
            amounting to <strong>{formatCurrency(agreementInfo.loanAmount)}</strong> on{' '}
            <strong>{formatDate(agreementInfo.dateApplied)}</strong>, which is to be paid back on{' '}
            <strong>{returnDate}</strong> in a total of <strong>{totalRepayable}</strong> with <strong>{agreementInfo.interestRate}%</strong> Interest.
          </p>
        </div>

        {/* Note Box */}
        <div className="mb-6 p-4 rounded-lg !bg-blue-50 dark:!bg-blue-900/10 flex gap-3 items-start">
          <i className="bi bi-exclamation-circle-fill !text-amber-500 text-xl mt-0.5"></i>
          <p className="m-0">
            <strong>Note:</strong> The interest is prone to adjustments upon agreement between Xander Creditors and the
            prospective borrower, respective of the period to be taken for the amount stated earlier to be paid back.
            I/We am/are also aware of Xander Creditors principle of collecting an asset as a collateral.
          </p>
        </div>

        {/* Warning Box */}
        <div className="mb-6 p-4 rounded-lg !bg-orange-50 dark:!bg-orange-900/20 flex gap-3 items-start">
          <i className="bi bi-exclamation-triangle-fill !text-amber-600 text-xl mt-0.5"></i>
          <p className="m-0">
            <strong>Important:</strong> The collateral value must match or exceed the borrowed amount.
            If no asset is available, proper procedures must be followed by both parties.
          </p>
        </div>

        {/* Documents Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {/* National ID Card */}
          <div className="!bg-gray-50 dark:!bg-gray-800 rounded-lg p-5 border !border-gray-200 dark:!border-gray-700">
            <h4 className="text-base mt-0 mb-4 flex items-center gap-2 !text-gray-800 dark:!text-gray-200">
              <i className="bi bi-person-badge text-lg !text-amber-500"></i> National ID Verification
            </h4>

            {agreementInfo.nationalIdImageName ? (
              <div className="flex flex-col gap-3">
                <img
                  src={`${BASEURL}/${agreementInfo.nationalIdImageName}`}
                  alt="National ID"
                  className="w-full max-h-48 object-contain rounded border !border-gray-200 dark:!border-gray-700 !bg-white"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-8 !text-gray-500 dark:!text-gray-400 border border-dashed !border-gray-200 dark:!border-gray-700 rounded">
                <i className="bi bi-image-alt text-3xl opacity-50"></i>
                <p className="m-0 text-center">National ID not available</p>
              </div>
            )}
          </div>

          {/* Signature Card */}
          <div className="!bg-gray-50 dark:!bg-gray-800 rounded-lg p-5 border !border-gray-200 dark:!border-gray-700">
            <h4 className="text-base mt-0 mb-4 flex items-center gap-2 !text-gray-800 dark:!text-gray-200">
              <i className="bi bi-pen text-lg !text-amber-500"></i> Digital Signature
            </h4>

            {agreementInfo.signatureData ? (
              <div className="flex flex-col gap-3">
                <img
                  src={agreementInfo.signatureData}
                  alt="Signature"
                  className="w-full h-24 object-contain rounded border !border-gray-200 dark:!border-gray-700 !bg-white p-2"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 p-8 !text-gray-500 dark:!text-gray-400 border border-dashed !border-gray-200 dark:!border-gray-700 rounded">
                <i className="bi bi-x-circle text-3xl opacity-50"></i>
                <p className="m-0 text-center">Signature not available</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8">
          <button 
            className="w-full py-4 px-4 rounded-lg !bg-amber-500 !text-white font-medium hover:!bg-amber-600 transition-all flex items-center justify-center gap-2"
            onClick={toggleAgreementInfo}
          >
            <i className="bi bi-check-circle"></i> I Understand & Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgreementInfo;