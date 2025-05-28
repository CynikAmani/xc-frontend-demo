'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import { handleRedirect } from '../../../../util/redirect';
import './style.css';
import NoLoans from './noLoans';
import DollarWaveLoader from '../../../../util/loaders/loader';

class MyLoans extends Component {
  state = {
    loans: [],
    groupedLoans: {
      repaid: [],
      pending: [],
      overdue: []
    },
    loading: true,
    activeTab: 'all'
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
      } else if (loan.status.toLowerCase() === 'pending') {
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

  copyToClipboard = (loanId) => {
    navigator.clipboard.writeText(loanId);
    Swal.fire({
      title: 'Copied!',
      text: 'Loan ID copied to clipboard',
      icon: 'success',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000,
      background: '#4BB543',
      color: 'white'
    });
  };

  setActiveTab = (tab) => {
    this.setState({ activeTab: tab });
  };

  renderStatusBadge = (status) => {
    const statusLower = status.toLowerCase();
    let badgeClass = '';
    let iconClass = '';

    if (statusLower === 'pending') {
      badgeClass = 'myloans-badge-pending';
      iconClass = 'bi-clock';
    } else if (statusLower === 'repaid') {
      badgeClass = 'myloans-badge-repaid';
      iconClass = 'bi-check-circle';
    } else if (statusLower === 'overdue') {
      badgeClass = 'myloans-badge-overdue';
      iconClass = 'bi-exclamation-triangle';
    }

    return (
      <span className={`myloans-badge ${badgeClass}`}>
        <i className={`bi ${iconClass} mr-1`}></i>
        {status}
      </span>
    );
  };

  renderLoanCard = (loan) => {
    const isOverdue = loan.status.toLowerCase() === 'overdue';
    const isPending = loan.status.toLowerCase() === 'pending';
    const isRepaid = loan.status.toLowerCase() === 'repaid';

    return (
      <div key={loan.loanId} className="myloans-card-container">
        <div className={`myloans-card   ${isOverdue ? 'myloans-card-overdue' : isPending ? 'myloans-card-pending' : 'myloans-card-repaid'}`}>
          <div className="myloans-card-header">
            <div className="myloans-card-header-top">
              <span className="myloans-loan-id">
                {loan.loanId.substring(0, 6)}...{loan.loanId.substring(loan.loanId.length - 4)}
              </span>
              <button 
                className="myloans-copy-btn" 
                onClick={() => this.copyToClipboard(loan.loanId)}
                aria-label="Copy Loan ID"
              >
                <i className="bi bi-clipboard" />
              </button>
            </div>
            <div className="myloans-status-badge">
              {this.renderStatusBadge(loan.status)}
            </div>
          </div>

          <div className="myloans-card-body">
            <div className="myloans-amount-container">
              <div className="myloans-amount-item">
                <span className="myloans-amount-label">Loan Amount</span>
                <span className="myloans-amount-value">{formatCurrency(loan.loanAmount)}</span>
              </div>
              <div className="myloans-amount-item">
                <span className="myloans-amount-label">Total Repayment</span>
                <span className="myloans-amount-value">{formatCurrency(loan.returnAmount)}</span>
              </div>
            </div>

            <div className="myloans-details-grid">
              <div className="myloans-detail-item">
                <i className="bi bi-percent myloans-detail-icon"></i>
                <div>
                  <span className="myloans-detail-label">Interest Rate</span>
                  <span className="myloans-detail-value">{loan.interestRate}%</span>
                </div>
              </div>
              
              <div className="myloans-detail-item">
                <i className="bi bi-calendar-week myloans-detail-icon"></i>
                <div>
                  <span className="myloans-detail-label">Duration</span>
                  <span className="myloans-detail-value">{loan.numWeeks} {loan.numWeeks > 1 ? 'weeks' : 'week'}</span>
                </div>
              </div>
              
              <div className="myloans-detail-item">
                <i className="bi bi-wallet myloans-detail-icon"></i>
                <div>
                  <span className="myloans-detail-label">Amount Paid</span>
                  <span className="myloans-detail-value">{formatCurrency(loan.amountPaid)}</span>
                </div>
              </div>
              
              <div className="myloans-detail-item">
                <i className="bi bi-cash-stack myloans-detail-icon"></i>
                <div>
                  <span className="myloans-detail-label">Balance</span>
                  <span className={`myloans-detail-value ${!loan.balance ? 'myloans-text-success' : 'myloans-text-danger'}`}>
                    {formatCurrency(loan.balance)}
                  </span>
                </div>
              </div>
            </div>

            <div className="myloans-dates-container">
              <div className="myloans-date-item">
                <i className="bi bi-calendar-day myloans-date-icon"></i>
                <span className="myloans-date-label">Start:</span>
                <span className="myloans-date-value">{formatDate(loan.startDate)}</span>
              </div>
              <div className="myloans-date-item">
                <i className="bi bi-calendar-check myloans-date-icon"></i>
                <span className="myloans-date-label">End:</span>
                <span className="myloans-date-value">{formatDate(loan.endDate)}</span>
              </div>
            </div>

            {loan.timeRemaining && (
              <div className={`myloans-time-indicator ${loan.timeRemaining.days > 4 ? 'myloans-time-remaining' : 'myloans-time-urgent'}`}>
                <i className="bi bi-hourglass-split myloans-time-icon"></i>
                <span>Time Remaining: </span>
                <span className="myloans-time-value">
                  {loan.timeRemaining.days}d {loan.timeRemaining.hours}h {loan.timeRemaining.minutes}m
                </span>
              </div>
            )}

            {loan.timeElapsed && (
              <div className="myloans-time-indicator myloans-time-overdue">
                <i className="bi bi-clock-history myloans-time-icon"></i>
                <span>Overdue By: </span>
                <span className="myloans-time-value">
                  {loan.timeElapsed.days}d {loan.timeElapsed.hours}h {loan.timeElapsed.minutes}m
                </span>
              </div>
            )}
          </div>

          <div className="myloans-card-footer">
            <div className="myloans-collateral">
              <i className="bi bi-shield-check myloans-collateral-icon"></i>
              <span className="myloans-collateral-text">{loan.collateral}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  render() {
    const { groupedLoans, loading, activeTab } = this.state;
    const totalLoans = this.state.loans.length;

    if (loading) {
      return <DollarWaveLoader />;
    }

    return (
      <div className="myloans-container pb-5">
        <div className="myloans-header">
          <h1 className="myloans-title">My Loans</h1>
          <div className="myloans-summary-container ">
            <div className="myloans-summary-item myloans-summary-pending">
              <span className="myloans-summary-count">{groupedLoans.pending.length}</span>
              <span className="myloans-summary-label">Pending</span>
            </div>
            <div className="myloans-summary-item myloans-summary-overdue">
              <span className="myloans-summary-count">{groupedLoans.overdue.length}</span>
              <span className="myloans-summary-label">Overdue</span>
            </div>
            <div className="myloans-summary-item myloans-summary-repaid">
              <span className="myloans-summary-count">{groupedLoans.repaid.length}</span>
              <span className="myloans-summary-label">Repaid</span>
            </div>
            <div className="myloans-summary-item myloans-summary-total">
              <span className="myloans-summary-count">{totalLoans}</span>
              <span className="myloans-summary-label">Total</span>
            </div>
          </div>
        </div>

        <div className="myloans-tabs-container">
          <button 
            className={`myloans-tab-btn ${activeTab === 'all' ? 'myloans-tab-active' : ''}`}
            onClick={() => this.setActiveTab('all')}
          >
            All Loans
          </button>
          <button 
            className={`myloans-tab-btn ${activeTab === 'pending' ? 'myloans-tab-active' : ''}`}
            onClick={() => this.setActiveTab('pending')}
          >
            Pending
          </button>
          <button 
            className={`myloans-tab-btn ${activeTab === 'overdue' ? 'myloans-tab-active' : ''}`}
            onClick={() => this.setActiveTab('overdue')}
          >
            Overdue
          </button>
          <button 
            className={`myloans-tab-btn ${activeTab === 'repaid' ? 'myloans-tab-active' : ''}`}
            onClick={() => this.setActiveTab('repaid')}
          >
            Repaid
          </button>
        </div>

        <div className="myloans-content">
          {totalLoans === 0 ? (
            <NoLoans />
          ) : (
            <div className="myloans-grid">
              {activeTab === 'all' ? (
                <>
                  {groupedLoans.pending.length > 0 && (
                    <div className="myloans-section rounded rounded-3">
                      <h3 className="myloans-section-title">
                        <span className="myloans-section-indicator myloans-indicator-pending"></span>
                        Pending Loans
                      </h3>
                      <div className="myloans-cards-grid rounded rounded-4 --bg-themed">
                        {groupedLoans.pending.map(loan => this.renderLoanCard(loan))}
                      </div>
                    </div>
                  )}
                  {groupedLoans.overdue.length > 0 && (
                    <div className="myloans-section rounded rounded-3">
                      <h3 className="myloans-section-title">
                        <span className="myloans-section-indicator myloans-indicator-overdue"></span>
                        Overdue Loans
                      </h3>
                      <div className="myloans-cards-grid rounded rounded-4 --bg-themed">
                        {groupedLoans.overdue.map(loan => this.renderLoanCard(loan))}
                      </div>
                    </div>
                  )}
                  {groupedLoans.repaid.length > 0 && (
                    <div className="myloans-section rounded rounded-3">
                      <h3 className="myloans-section-title">
                        <span className="myloans-section-indicator myloans-indicator-repaid"></span>
                        Repaid Loans
                      </h3>
                      <div className="myloans-cards-grid rounded rounded-4 --bg-themed">
                        {groupedLoans.repaid.map(loan => this.renderLoanCard(loan))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="myloans-cards-grid">
                  {groupedLoans[activeTab].map(loan => this.renderLoanCard(loan))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default MyLoans;