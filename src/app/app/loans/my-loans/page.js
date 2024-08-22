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
    loading: true,
  };

  componentDidMount() {
    this.fetchLoans();
  }

  fetchLoans = async () => {
    try {
      const response = await axios.get('/api/getCustomerLoans');
      this.setState({ loans: response.data, loading: false });
    } catch (error) {
      console.error('Error fetching loans:', error);
      if (error.response && (error.response.status === 401 )) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'This page could not be loaded. Please try again later',
          confirmButtonText: 'OK'
        });
      }
      this.setState({ loading: false });
    }
  };

  copyToClipboard = (loanId) => {
    navigator.clipboard.writeText(loanId);
    Swal.fire('Copied', 'Loan ID copied to clipboard', 'success');
  };

  renderLoanCards = () => {
    const { loans } = this.state;

    return loans.map((loan) => (
      <div key={loan.loanId} className="col-lg-4 col-md-6 col-sm-12 my-3">
        <div className="--card shadow-lg loan-application-card h-100 --bg-themed">
          <div className="--card-body d-flex flex-column">
            <div className="--card-title p-2 d-flex justify-content-between align-items-center bb-thin">
              Loan ID: {loan.loanId}
              <button className="btn btn-link p-0" onClick={() => this.copyToClipboard(loan.loanId)} aria-label="Copy Loan ID">
                <i className="bi bi-clipboard mr-2" />
              </button>
            </div>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-cash-stack me-2" /> {/* Icon for Loan Amount */}
              <strong>Loan Amount: </strong> {formatCurrency(loan.loanAmount)}
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-calendar-week me-2" /> {/* Icon for Duration */}
              <strong>Duration: </strong> {loan.numWeeks} {loan.numWeeks > 1 ? 'weeks' : 'week'}
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-percent me-2" /> {/* Icon for Interest Rate */}
              <strong>Interest Rate: </strong> {loan.interestRate}%
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-arrow-return-right me-2" /> {/* Icon for Return Amount */}
              <strong>Return Amount: </strong> {formatCurrency(loan.returnAmount)}
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-cash me-2" /> {/* Icon for Amount Paid */}
              <strong>Amount Paid: </strong> {formatCurrency(loan.amountPaid)}
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-wallet me-2" /> {/* Icon for Balance */}
              <strong>Balance: </strong> <span className={`${!loan.balance ? 'text-success' : ''}`}>{formatCurrency(loan.balance)}</span>
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-briefcase me-2" /> {/* Icon for Collateral */}
              <strong>Collateral: </strong> {loan.collateral}
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-calendar-day me-2" /> {/* Icon for Start Date */}
              <strong>Start Date: </strong> {formatDate(loan.startDate)}
            </p>
            <p className="--card-text mb-2 ml-2">
              <i className="bi bi-calendar-check me-2" /> {/* Icon for End Date */}
              <strong>End Date: </strong> {formatDate(loan.endDate)}
            </p>
            {
              loan.balance > 0 &&
              <p className="--card-text mb-2 ml-2">
                <i className="bi bi-hourglass-split me-2" /> {/* Icon for Time Remaining */}
                <strong>Time Remaining:</strong>
                {loan.timeRemaining.days} {loan.timeRemaining.days > 1 ? 'Days' : 'Day'} : {loan.timeRemaining.hours} {loan.timeRemaining.hours > 1 ? "Hrs" : 'Hr'} : {loan.timeRemaining.minutes} {loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}
              </p>
            }
            <p className='ml-2 mb-2'>
              <i className={`bi ${`${loan.status}`.toLowerCase() === 'pending' ? 'bi-clock' : `${loan.status}`.toLowerCase().includes('repaid') ? 'bi-check-circle' : `${loan.status}`.toLowerCase().includes('overdue') ? 'bi-exclamation-triangle' : ''} me-2`} /> {/* Icon for Status */}
              <strong>Status: </strong> 
              <span className={`badge ${`${loan.status}`.toLowerCase() === 'pending' ? 'text-bg-warning' : `${loan.status}`.toLowerCase() === 'repaid' ? 'text-bg-success' : `${loan.status}`.toLowerCase() === 'overdue' ? 'text-bg-danger' : ''}`}>
                {loan.status}
              </span>
            </p>
          </div>
        </div>
      </div>
    ));
  };

  render() {
    const { loans, loading } = this.state;

    return (
      <div className="container p-0 mb-5 pb-5">
        {loading ? (
          <div className="d-flex justify-content-center mt-5" style={{ height: '100vh' }}>
            <BeatLoader color="#123abc" loading={loading} size={50} />
          </div>
        ) : (
          <>
            <div className="h4 --bg-themed p-3">My Loans ({loans.length})</div>
            <div className="container p-0">
              {loans.length > 0 ? this.renderLoanCards() : <NoLoans />}
            </div>
          </>
        )}
      </div>
    );
  }
}

export default MyLoans;
