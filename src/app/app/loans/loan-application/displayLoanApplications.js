'use client';
import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import NoLoanRecords from './noLoanRecords';
import DollarWaveLoader from '../../../../util/loaders/loader';

const DisplayLoanApplications = ({ loanApplications, showForm, loading, onEdit, refreshCallback }) => {

  const handleDelete = async (loanApplicationId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this loan application? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'No, keep it'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete('/api/deleteLoanApplication', { data: { loanApplicationId } });
        Swal.fire('Deleted!', 'Loan application has been deleted.', 'success');
        refreshCallback();
      } catch (error) {
        console.error('Delete Error:', error);
        Swal.fire('Error!', 'Failed to delete loan application.', 'error');
      }
    }
  };

  const calculateReturnAmount = (loanAmount, interestRate) => {
    return loanAmount + (loanAmount * (interestRate / 100));
  };

  const handleEdit = (loanId, amount, collateral, location, duration) => {
    onEdit(loanId, true, amount, collateral, location, duration);
  };

  if (loading) {
    return <DollarWaveLoader />;
  }

  if (showForm) {
    return null;
  }

  if (loanApplications.length === 0) {
    return <NoLoanRecords onApply={() => onEdit(null, false)} />;
  }

  return (
    <div className="max-w-[1200px] mx-auto !px-4 !py-8 sm:!px-6 lg:!px-8">
      {/* Header */}
      <div className="!flex !flex-col md:!flex-row !justify-between !items-start md:!items-center !mb-8 !pb-4 !border-b !border-gray-200 dark:!border-gray-700">
        <h2 className="!text-2xl !font-semibold !text-blue-900 dark:!text-white !mb-4 md:!mb-0 !flex !items-center">
          <i className="bi bi-file-earmark-text-fill !mr-2 !text-amber-600 dark:!text-amber-500"></i>
          My Loan Applications
        </h2>
        <div className="!bg-gray-100 dark:!bg-gray-800 !px-4 !py-2 !rounded-full !font-medium !text-gray-700 dark:!text-gray-300">
          {loanApplications.length} {loanApplications.length === 1 ? 'Application' : 'Applications'}
        </div>
      </div>

      {/* Grid of Cards */}
      <div className="!grid !grid-cols-1 md:!grid-cols-2 lg:!grid-cols-3 !gap-6">
        {loanApplications.map((application, index) => (
          <div 
            key={application.id} 
            className="!bg-white dark:!bg-gray-800 !rounded-xl !shadow-md hover:!shadow-xl !transition-all !duration-300 !border !border-gray-200 dark:!border-gray-700 hover:!-translate-y-1"
          >
            {/* Card Header */}
            <div className="!bg-gray-50 dark:!bg-gray-900/50 !px-6 !py-4 !border-b !border-gray-200 dark:!border-gray-700 !flex !justify-between !items-center">
              <div className="!font-semibold !text-gray-800 dark:!text-gray-200">
                Application #{index + 1}
              </div>
              <div className="!text-sm !text-gray-600 dark:!text-gray-400 !flex !items-center">
                <i className="bi bi-calendar-check !mr-2"></i>
                {formatDate(application.dateApplied)}
              </div>
            </div>

            {/* Card Body */}
            <div className="!p-6">
              {/* Loan Amount Section */}
              <div className="!mb-6 !pb-6 !border-b !border-dashed !border-gray-300 dark:!border-gray-600">
                <div className="!text-sm !text-gray-600 dark:!text-gray-400 !mb-1">Loan Amount</div>
                <div className="!text-2xl !font-bold !text-gray-900 dark:!text-white">
                  {formatCurrency(application.loanAmount)}
                </div>
              </div>

              {/* Details Grid */}
              <div className="!space-y-5">
                {/* Duration */}
                <div className="!flex !items-start !space-x-4">
                  <div className="!p-2 !rounded-lg !bg-amber-50 dark:!bg-amber-900/20">
                    <i className="bi bi-clock-history !text-lg !text-amber-600 dark:!text-amber-500"></i>
                  </div>
                  <div>
                    <div className="!text-xs !text-gray-500 dark:!text-gray-400 !mb-1">Duration</div>
                    <div className="!text-sm !font-medium !text-gray-900 dark:!text-white">
                      {application.numWeeks} {application.numWeeks > 1 ? 'weeks' : 'week'}
                    </div>
                  </div>
                </div>

                {/* Interest Rate */}
                <div className="!flex !items-start !space-x-4">
                  <div className="!p-2 !rounded-lg !bg-blue-50 dark:!bg-blue-900/20">
                    <i className="bi bi-percent !text-lg !text-blue-600 dark:!text-blue-500"></i>
                  </div>
                  <div>
                    <div className="!text-xs !text-gray-500 dark:!text-gray-400 !mb-1">Interest Rate</div>
                    <div className="!text-sm !font-medium !text-gray-900 dark:!text-white !flex !items-center">
                      {application.interestRate - application.discount}%
                      {application.discount && (
                        <span className="!ml-2 !px-2 !py-1 !bg-green-100 dark:!bg-green-900/30 !text-green-700 dark:!text-green-400 !text-xs !rounded-md">
                          {application.discount}% discount
                        </span>
                      ) || null}
                    </div>
                  </div>
                </div>

                {/* Return Amount */}
                <div className="!flex !items-start !space-x-4">
                  <div className="!p-2 !rounded-lg !bg-green-50 dark:!bg-green-900/20">
                    <i className="bi bi-cash-stack !text-lg !text-green-600 dark:!text-green-500"></i>
                  </div>
                  <div>
                    <div className="!text-xs !text-gray-500 dark:!text-gray-400 !mb-1">Return Amount</div>
                    <div className="!text-sm !font-medium !text-green-700 dark:!text-green-400">
                      {formatCurrency(calculateReturnAmount(
                        application.loanAmount, 
                        application.interestRate - application.discount
                      ))}
                    </div>
                  </div>
                </div>

                {/* Collateral */}
                <div className="!flex !items-start !space-x-4">
                  <div className="!p-2 !rounded-lg !bg-purple-50 dark:!bg-purple-900/20">
                    <i className="bi bi-shield-check !text-lg !text-purple-600 dark:!text-purple-500"></i>
                  </div>
                  <div>
                    <div className="!text-xs !text-gray-500 dark:!text-gray-400 !mb-1">Collateral</div>
                    <div className="!text-sm !font-medium !text-gray-900 dark:!text-white">
                      {application.collateral}
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="!flex !items-start !space-x-4">
                  <div className="!p-2 !rounded-lg !bg-indigo-50 dark:!bg-indigo-900/20">
                    <i className="bi bi-geo-alt !text-lg !text-indigo-600 dark:!text-indigo-500"></i>
                  </div>
                  <div>
                    <div className="!text-xs !text-gray-500 dark:!text-gray-400 !mb-1">Location</div>
                    <div className="!text-sm !font-medium !text-gray-900 dark:!text-white">
                      {application.location}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Footer - Action Buttons */}
            <div className="!px-6 !py-4 !bg-gray-50 dark:!bg-gray-900/50 !border-t !border-gray-200 dark:!border-gray-700 !flex !space-x-3">
              <button
                className="!flex-1 !bg-gradient-to-r !from-amber-600 !to-amber-700 hover:!from-amber-700 hover:!to-amber-800 !text-white !font-medium !py-3 !px-4 !rounded-lg !transition-all !duration-300 !shadow-md hover:!shadow-lg !shadow-amber-600/20 hover:!shadow-amber-600/30 !flex !items-center !justify-center"
                onClick={() => handleEdit(
                  application.id, 
                  application.loanAmount, 
                  application.collateral, 
                  application.location, 
                  application.numWeeks
                )}
              >
                <i className="bi bi-pencil-square !mr-2"></i>
                Edit
              </button>
              <button
                className="!flex-1 !bg-gradient-to-r !from-red-600 !to-red-700 hover:!from-red-700 hover:!to-red-800 !text-white !font-medium !py-3 !px-4 !rounded-lg !transition-all !duration-300 !shadow-md hover:!shadow-lg !shadow-red-600/20 hover:!shadow-red-600/30 !flex !items-center !justify-center"
                onClick={() => handleDelete(application.id)}
              >
                <i className="bi bi-trash !mr-2"></i>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DisplayLoanApplications;