'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { handleRedirect } from '@/util/redirect';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import { BeatLoader } from 'react-spinners';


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
      <div className="container mt-5">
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
              <div className="card-title h5 text-muted mb-2 border-bottom pb-2">{loan.loanDetails.owner_name}</div>
              <p className="card-text mb-2"><strong>Username:</strong> {loan.loanDetails.customer_id}</p>
              <p className="card-text mb-2"><strong>Loan Amount:</strong> {formatCurrency(loan.loanDetails.loan_amount)}</p>
              <p className="card-text mb-2"><strong>Returned Amount:</strong> {formatCurrency(loan.loanDetails.return_amount)}</p>
              <p className="card-text mb-2"><strong>Interest Rate:</strong> {loan.loanDetails.interest_rate}%</p>
              <p className="card-text mb-2"><strong>Number of Weeks:</strong> {loan.loanDetails.num_weeks}</p>
              <p className="card-text mb-2"><strong>Start Date:</strong> {formatDate(loan.loanDetails.start_date)}</p>
              <p className="card-text mb-2"><strong>End Date:</strong> {formatDate(loan.loanDetails.end_date)}</p>
              <p className="card-text mb-2"><strong>Status:</strong> {loan.loanDetails.status}</p>
              <p className="card-text mb-2"><strong>Collateral:</strong> {loan.loanDetails.collateral}</p>
              
              <div className="mt-4 h5 --bg-themed">Installments:</div>
              {loan.payments.length > 0 ? (
                <div className="table-responsive ">
                  <table className="table table-bordered table-hover">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Payment ID</th>
                        <th>Amount Paid</th>
                        <th>Date Paid</th>
                        <th>Processed By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loan.payments.map((payment, idx) => (
                        <tr key={payment.payment_id}>
                          <td>{idx + 1}</td>
                          <td>{payment.payment_id}</td>
                          <td>{formatCurrency(payment.amount_paid)}</td>
                          <td>{formatDate(payment.date_paid)}</td>
                          <td>{payment.handler_name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className='--bg-themed p-3'>No installments found for this loan.</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }
}

export default RepaidLoans;
