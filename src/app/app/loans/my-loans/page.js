'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import { handleRedirect } from '@/util/redirect';
import { BeatLoader } from 'react-spinners';
import './style.css';
import NoLoans from './noLoans'; // Import the NoLoans component

class MyLoans extends Component {
  state = {
    loans: [],
    groupedLoans: {
      repaid: [],
      pending: [],
      overdue: []
    },
    loading: true,
  };

  componentDidMount() {
    this.fetchLoans();
  }

  fetchLoans = async () => {
    try {
      const response = await axios.get('/api/getCustomerLoans');
      this.groupLoansByStatus(response.data); // Group loans by status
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
          // Pending and not overdue
          const diff = endDate - currentTime;
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const minutes = Math.floor((diff / (1000 * 60)) % 60);
          loan.timeRemaining = { days, hours, minutes };
        }
        groupedLoans.pending.push(loan);
      } else if (loan.status.toLowerCase() === 'overdue') {
        if (endDate < currentTime) {
          // Overdue loans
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
    Swal.fire('Copied', 'Loan ID copied to clipboard', 'success');
  };

  renderLoanCards = (loans) => {
    return loans.map((loan) => (
      <div key={loan.loanId} className="col-lg-4 col-md-6 col-sm-12 my-3">
        <div className="shadow-lg h-100 --bg-themed">
          <div className="d-flex flex-column">
            <div className="p-2 d-flex justify-content-between align-items-center bb-thin text-secondary h6">
              Loan ID: {loan.loanId}
              <button className="btn btn-link p-0" onClick={() => this.copyToClipboard(loan.loanId)} aria-label="Copy Loan ID">
                <i className="bi bi-clipboard mr-2" />
              </button>
            </div>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-cash-stack me-2" /><strong>Loan Amount: </strong> {formatCurrency(loan.loanAmount)}</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-calendar-week me-2" /><strong>Duration: </strong> {loan.numWeeks} {loan.numWeeks > 1 ? 'weeks' : 'week'}</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-percent me-2" /><strong>Interest Rate: </strong> {loan.interestRate}%</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-arrow-return-right me-2" /><strong>Return Amount: </strong> {formatCurrency(loan.returnAmount)}</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-cash me-2" /><strong>Amount Paid: </strong> {formatCurrency(loan.amountPaid)}</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-wallet me-2" /><strong>Balance: </strong> <span className={`${!loan.balance ? 'text-success' : ''}`}>{formatCurrency(loan.balance)}</span></p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-briefcase me-2" /><strong>Collateral: </strong> {loan.collateral}</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-calendar-day me-2" /><strong>Start Date: </strong> {formatDate(loan.startDate)}</p>
            <p className="--card-text mb-2 ml-2"><i className="bi bi-calendar-check me-2" /><strong>End Date: </strong> {formatDate(loan.endDate)}</p>
            
            {loan.timeRemaining && (
              <p className={`--card-text mb-2 ml-2`}>
                <i className="bi bi-hourglass-split me-2" /><strong>Time Remaining: </strong> 
                 <span className={`${loan.timeRemaining.days > 4 ? 'text-success' : 'text-danger'}`}>
                   {loan.timeRemaining.days} {loan.timeRemaining.days > 1 ? 'Days ' : 'Day '} : 
                   {loan.timeRemaining.hours} {loan.timeRemaining.hours > 1 ? " Hrs " : ' Hr '} : 
                   {loan.timeRemaining.minutes} {loan.timeRemaining.minutes > 1 ? ' Mins' : ' Min'}
                 </span>
              </p>
            )}

            {loan.timeElapsed && (
              <p className="--card-text mb-2 ml-2">
                <i className="bi bi-clock-history me-2" /><strong>Time Elapsed Since Due Date: </strong> 
                 <span className={`text-danger`}>
                   {loan.timeElapsed.days} {loan.timeElapsed.days > 1 ? 'Days ' : 'Day '} : 
                   {loan.timeElapsed.hours} {loan.timeElapsed.hours > 1 ? " Hrs " : ' Hr '} : 
                   {loan.timeElapsed.minutes} {loan.timeElapsed.minutes > 1 ? ' Mins' : ' Min'}
                 </span>
              </p>
            )}

            <p className='ml-2 mb-2'>
              <i className={`bi ${loan.status.toLowerCase() === 'pending' ? 'bi-clock' : loan.status.toLowerCase().includes('repaid') ? 'bi-check-circle' : loan.status.toLowerCase().includes('overdue') ? 'bi-exclamation-triangle' : ''} me-2`} /> 
              <strong>Status: </strong>
              <span className={`badge ${loan.status.toLowerCase() === 'pending' ? 'text-bg-warning' : loan.status.toLowerCase() === 'repaid' ? 'text-bg-success' : loan.status.toLowerCase() === 'overdue' ? 'text-bg-danger' : ''}`}>
                {loan.status}
              </span>
            </p>
          </div>
        </div>
      </div>
    ));
  };

  render() {
    const { groupedLoans, loading } = this.state;

    return (
      <div className="container p-0 mb-5 pb-5">
        {loading ? (
          <div className="d-flex justify-content-center mt-5" style={{ height: '100vh' }}>
            <BeatLoader color="#123abc" loading={loading} size={50} />
          </div>
        ) : (
          <>
            <div className="h4 --bg-themed p-3">My Loans <span className='--dot'></span> {`${this.state.loans.length} ${this.state.loans.length === 1 ? 'Record' : 'Records'}`}</div>
            {Object.keys(groupedLoans).map(status => (
              groupedLoans[status].length > 0 && (
                <div key={status} className="row p-0 mb-4">
                  <div className="h5"><i className='bi bi-circle-fill mr-2 text-purple ml-2'></i>{status.charAt(0).toUpperCase() + status.slice(1)} Loans {`[${groupedLoans[status].length}]`}</div>
                  {this.renderLoanCards(groupedLoans[status])}
                </div>
              )
            ))}
            {groupedLoans.repaid.length === 0 && groupedLoans.pending.length === 0 && groupedLoans.overdue.length === 0 && <NoLoans />}
          </>
        )}
      </div>
    );
  }
}

export default MyLoans;
