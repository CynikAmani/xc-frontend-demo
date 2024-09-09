'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { handleRedirect } from '@/util/redirect';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import { BeatLoader } from 'react-spinners';
import './style.css';

class RepaidLoans extends Component {
  state = {
    clearedLoans: [],
    filteredLoans: [],
    loading: true,
    error: null,
    searchQuery: '',
  };

  componentDidMount() {
    this.fetchClearedLoans();
  }

  fetchClearedLoans = async () => {
    try {
      const response = await axios.get('/api/getClearedLoans'); 
      this.setState({
        clearedLoans: response.data, 
        filteredLoans: response.data,
        loading: false
      });
    } catch (error) {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      } else {
        this.setState({ error: error.message, loading: false });
      }
    }
  }

  handleSearch = (event) => {
    const query = event.target.value.toLowerCase();
    const filteredLoans = this.state.clearedLoans.filter(loan => {
      const loanDetails = loan.loanDetails || {};
      const customerName = (loanDetails.owner_name || '').toLowerCase();
      const customerId = (loanDetails.customer_id || '').toLowerCase();
  
      // Check if the query matches either the customer name or the customer ID
      return customerName.includes(query) || customerId.includes(query);
    });
    this.setState({ searchQuery: query, filteredLoans });
  }

  render() {
    const { filteredLoans, loading, error, searchQuery } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      )
    }

    if (error) {
      return <div className="text-center my-5 text-danger">Error: {error}</div>;
    }

    return (
      <div className="container mt-5 pb-5">
        <div className="mb-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search by customer name or username"
            value={searchQuery}
            onChange={this.handleSearch}
          />
        </div>

        {filteredLoans.map((loan, index) => (
          <div key={index} className="card mb-4 shadow-sm --bg-themed">
            <div className="card-body">
              <div className="card-title h5 mb-2 border-bottom pb-2">
                <i className="bi bi-person-circle me-2"></i>{loan.loanDetails.owner_name}
              </div>
              <p className="card-text mb-2">
                <i className="bi bi-person-badge-fill me-2"></i><strong>Username:</strong> {loan.loanDetails.customer_id}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-currency-exchange me-2"></i><strong>Loan Amount:</strong> {formatCurrency(loan.loanDetails.loan_amount)}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-currency-exchange me-2"></i><strong>Returned Amount:</strong> {formatCurrency(loan.loanDetails.return_amount)}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-percent me-2"></i><strong>Interest Rate:</strong> {loan.loanDetails.interest_rate}%
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-calendar3 me-2"></i><strong>Number of Weeks:</strong> {loan.loanDetails.num_weeks}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-calendar-range me-2"></i><strong>Start Date:</strong> {formatDate(loan.loanDetails.start_date)}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-calendar-range me-2"></i><strong>End Date:</strong> {formatDate(loan.loanDetails.end_date)}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-info-circle-fill me-2"></i><strong>Status:</strong> {loan.loanDetails.status}
              </p>
              <p className="card-text mb-2">
                <i className="bi bi-shield-lock-fill me-2"></i><strong>Collateral:</strong> {loan.loanDetails.collateral}
              </p>
              
              <div className="mt-4 h5 --bg-themed">
                <i className="bi bi-list-check me-2"></i>Installments:
              </div>
              {loan.payments.length > 0 ? (
                <div className="custom-table-responsive">
                  <table className="table table-bordered table-hover">
                    <thead>
                      <tr>
                        <th className="custom-col-header">
                          #
                        </th>
                        <th className="custom-col-header">
                          <i className="bi bi-currency-exchange me-2"></i>
                          Amount Paid
                        </th>
                        <th className="custom-col-header">
                          <i className="bi bi-calendar-check me-2"></i>
                          Date Paid
                        </th>
                        <th className="custom-col-header">
                          <i className="bi bi-person-check-fill me-2"></i>
                          Processed By
                        </th>
                        <th className="custom-col-header">
                          <i className="bi bi-credit-card-fill me-2"></i>
                          Payment ID
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {loan.payments.map((payment, idx) => (
                        <tr key={payment.payment_id}>
                          <td className="custom-col">{idx + 1}</td>
                          <td className="custom-col">{formatCurrency(payment.amount_paid)}</td>
                          <td className="custom-col">{formatDate(payment.date_paid)}</td>
                          <td className="custom-col">{payment.handler_name}</td>
                          <td className="custom-col">{payment.payment_id}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="--bg-themed p-3">No installments found for this loan.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }
}

export default RepaidLoans;
