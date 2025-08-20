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

  setActiveTab = (tab) => {
    this.setState({ activeTab: tab });
  };

  render() {
    const { groupedLoans, loading, activeTab } = this.state;
    const totalLoans = this.state.loans.length;

    if (loading) {
      return <DollarWaveLoader />;
    }

    return (
      <div className="container pb-5">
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
                        {groupedLoans.pending.map(loan => renderLoanCard(loan))}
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
                        {groupedLoans.overdue.map(loan => renderLoanCard(loan))}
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
                        {groupedLoans.repaid.map(loan => renderLoanCard(loan))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="myloans-cards-grid">
                  {groupedLoans[activeTab].map(loan => renderLoanCard(loan))}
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