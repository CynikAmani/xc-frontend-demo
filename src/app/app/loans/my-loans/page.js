'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import { handleRedirect } from '../../../../util/redirect';
import NoLoans from './noLoans';
import DollarWaveLoader from '../../../../util/loaders/loader';
import {renderLoanCard} from './renderLoanCards';

class MyLoans extends Component {
  state = {
    loans: [],
    groupedLoans: {
      repaid: [],
      pending: [],
      overdue: []
    },
    loading: true,
    activeTab: 'all',
    showMobileFilters: false
  };

  componentDidMount() {
    this.fetchLoans();
  }

  fetchLoans = async () => {
    try {
      const response = await axios.get('/api/getCustomerLoans');
      this.groupLoansByStatus(response.data);
      this.setState({ loading: false, loans: response.data });
    } catch (error) {
      console.error('Error fetching loans:', error);
      if (error.response && error.response.status === 401) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'This page could not be loaded. Please try again later',
          confirmButtonText: 'OK',
        });
      }
      this.setState({ loading: false });
    }
  };

  groupLoansByStatus = (loans) => {
    const groupedLoans = {
      repaid: [],
      pending: [],
      overdue: []
    };

    loans.forEach(loan => {
      const currentTime = new Date();
      const endDate = new Date(loan.endDate);

      if (loan.status.toLowerCase() === 'repaid') {
        groupedLoans.repaid.push(loan);
      } else if (loan.status.toLowerCase() === 'active') {
        if (endDate > currentTime) {
          const diff = endDate - currentTime;
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const minutes = Math.floor((diff / (1000 * 60)) % 60);
          loan.timeRemaining = { days, hours, minutes };
        }
        groupedLoans.pending.push(loan);
      } else if (loan.status.toLowerCase() === 'overdue') {
        if (endDate < currentTime) {
          const diff = currentTime - endDate;
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const minutes = Math.floor((diff / (1000 * 60)) % 60);
          loan.timeElapsed = { days, hours, minutes };
        }
        groupedLoans.overdue.push(loan);
      }
    });

    this.setState({ groupedLoans });
  };

  setActiveTab = (tab) => {
    this.setState({ activeTab: tab, showMobileFilters: false });
  };

  toggleMobileFilters = () => {
    this.setState(prev => ({ showMobileFilters: !prev.showMobileFilters }));
  };

  render() {
    const { groupedLoans, loading, activeTab, showMobileFilters } = this.state;
    const totalLoans = this.state.loans.length;

    if (loading) {
      return <DollarWaveLoader />;
    }

    const tabOptions = [
     { value: 'all', label: 'All Loans', icon: 'bi-collection' },
     { value: 'pending', label: 'Pending', icon: 'bi-hourglass-split' },
     { value: 'overdue', label: 'Overdue', icon: 'bi-exclamation-triangle' },
     { value: 'repaid', label: 'Repaid', icon: 'bi-check-circle' }
   ];


    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                My Loans
              </h1>
              <div className="text-sm text-gray-700 dark:text-gray-200 dark:bg-gray-800 px-3 py-1 rounded-full border dark:border-gray-700">
                Total: {totalLoans}
              </div>
            </div>

            {/* Stats Grid - Compact Design */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900 dark:to-yellow-800/20 border border-yellow-200 dark:border-yellow-300 rounded-2xl p-3 text-center shadow-sm">
                <div className="text-lg sm:text-xl font-bold text-yellow-700 dark:text-yellow-400">
                  {groupedLoans.pending.length}
                </div>
                <div className="text-xs text-yellow-600 dark:text-yellow-500 font-medium mt-1">
                  Active Loan{groupedLoans.pending.length === 1 ? '' : 's'}
                </div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-800 dark:to-red-800/20 border border-red-200 dark:border-red-700 rounded-2xl p-3 text-center shadow-sm">
                <div className="text-lg sm:text-xl font-bold text-red-600 dark:text-red-600">
                  {groupedLoans.overdue.length}
                </div>
                <div className="text-xs text-red-600 dark:text-red-400 font-medium mt-1">
                  Overdue
                </div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800 border border-green-200 dark:border-green-700 rounded-2xl p-3 text-center shadow-sm">
                <div className="text-lg sm:text-xl font-bold text-green-700 dark:text-green-400">
                  {groupedLoans.repaid.length}
                </div>
                <div className="text-xs text-green-600 dark:text-green-500 font-medium mt-1">
                  Repaid
                </div>
              </div>
            </div>

            {/* Mobile Filter Dropdown */}
            <div className="lg:hidden mb-6 relative">
              <span className='text-gray-500 dark:text-gray-300'>Apply Filter:</span>
              <button
                onClick={this.toggleMobileFilters}
                className="w-full border dark:border-gray-600 dark:bg-gray-800 dark:text-gray-600 rounded-md px-4 py-1 flex items-center justify-between shadow-sm"
              >
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  {tabOptions.find(tab => tab.value === activeTab)?.label}
                </span>
                <svg 
                  className={`w-5 h-5 text-gray-500 dark:text-gray-400 transition-transform ${showMobileFilters ? 'rotate-180' : ''}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showMobileFilters && (
                <div className="absolute z-10 w-[98%] mx-auto mt-2 dark:bg-gray-800 bg-gray-50 border border-gray-300 dark:border-gray-600 rounded-2xl shadow-lg">
                  {tabOptions.map((tab) => (
                    <button
                      key={tab.value}
                      onClick={() => this.setActiveTab(tab.value)}
                      className={`w-full px-4 py-3 flex items-center gap-2 text-left first:rounded-t-2xl last:rounded-b-2xl transition-colors ${
                        activeTab === tab.value
                          ? 'bg-indigo-100 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-300'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <i className={`bi ${tab.icon}`}></i>
                      {tab.label}
                    </button>
                  ))}
                </div>

              )}
            </div>

            {/* Desktop Tabs */}
            <div className="hidden lg:flex gap-1 p-1 dark:bg-gray-800 rounded-2xl border border-gray-300 dark:border-gray-600 shadow-sm">
              {tabOptions.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => this.setActiveTab(tab.value)}
                  className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                    activeTab === tab.value
                      ? 'bg-blue-600/30 dark:bg-cyan-800 text-blue-900 dark:text-cyan-300 shadow-md'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div>
            {totalLoans === 0 ? (
              <NoLoans />
            ) : (
              <div className="space-y-8">
                {activeTab === 'all' ? (
                  <>
                    {groupedLoans.pending.length > 0 && (
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Pending Loans
                          </h2>
                          <span className="bg-yellow-100 dark:bg-yellow-700 text-yellow-800 dark:text-yellow-300 text-sm px-3 py-1 rounded-full">
                            {groupedLoans.pending.length}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {groupedLoans.pending.map(loan => renderLoanCard(loan))}
                        </div>
                      </div>
                    )}
                    {groupedLoans.overdue.length > 0 && (
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Overdue Loans
                          </h2>
                          <span className="bg-red-100 dark:bg-red-400 text-red-800 dark:text-red-800 text-sm px-3 py-1 rounded-full">
                            {groupedLoans.overdue.length}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {groupedLoans.overdue.map(loan => renderLoanCard(loan))}
                        </div>
                      </div>
                    )}
                    {groupedLoans.repaid.length > 0 && (
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Repaid Loans
                          </h2>
                          <span className="bg-green-100 dark:bg-green-300 text-green-800 dark:text-green-800 text-sm px-3 py-1 rounded-full">
                            {groupedLoans.repaid.length}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                          {groupedLoans.repaid.map(loan => renderLoanCard(loan))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {groupedLoans[activeTab].map(loan => renderLoanCard(loan))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default MyLoans;