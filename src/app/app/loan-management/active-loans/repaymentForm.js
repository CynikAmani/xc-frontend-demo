'use client';
import React, { Component } from 'react';
import InputField from '../../../../util/inputField';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '../../../../util/redirect';

class RepaymentForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loanId: '',
      amount: '',
      balance: null
    };
  }

  componentDidMount = () => {
    this.setState({ loanId: this.props.loanId }, this.fetchLoanBalance);
  };

  fetchLoanBalance = async () => {
    const { loanId } = this.state;

    try {
      const response = await axios.get('/api/getLoanBalance', { params: { loanId } });
      this.setState({ balance: response.data.balance });
      if(response.data.balance === 0){
        this.props.onClose();
        console.log(response.data.balance);
        
      }
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 400) {
          Swal.fire('Error!', error.response.data.message, 'error');
        } else if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          console.log(error);
          Swal.fire('Error!', 'An error occurred while fetching balance.', 'error');
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
    }
  };

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { loanId, amount } = this.state;
    const payload = { loanId, amount };

    try {
      const response = await axios.post('/api/loanRepayments', payload);

      if (response.status === 201) {
        // Update state with new balance
        this.setState({ balance: response.data.newBalance, amount: '' });
        Swal.fire('Success!', 'Repayment recorded successfully.', 'success');
        this.props.fetchActiveLoans();
      } else {
        Swal.fire('Error!', response.data.message, 'error');
      }
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 400) {
          Swal.fire('Error!', error.response.data.message, 'error');
        } else if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          console.log(error);
          Swal.fire('Error!', 'An error occurred. Please try again.', 'error');
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
    }
  };

  formatCurrency = (value) => {
    // Format the number with commas and two decimal places
    return new Intl.NumberFormat('en-MW', { style: 'currency', currency: 'MWK', minimumFractionDigits: 2 }).format(value);
  };

  render() {
    const { amount, balance } = this.state;

    return (
      <div className="container mt-4">
        <div className="card p-4 --bg-themed">
          <div className="card-header d-flex align-items-center">
            <i className="bi bi-cash h4 me-2"></i>
            <span className="h5">Loan Repayment</span>
          </div>
          <div className="card-body">
            {balance !== null && (
              <div className="mb-3 text-center text-md-start">
                <i className="bi bi-wallet2 me-2"></i>
                <span className="d-block d-md-inline">Remaining Balance:</span>
                <p className="text-success d-inline-block ms-2">{this.formatCurrency(balance)}</p>
              </div>
            )}
            <form onSubmit={this.handleSubmit}>
              <div className="mb-3">
                <InputField
                  label='Repayment Amount:'
                  name='amount'
                  val={amount}
                  changeCallback={this.handleInputChange}
                  placeholder='Enter repaid amount'
                  clickable={this.props.editMode}
                  type='number'
                />
              </div>

              <div className="d-flex flex-column flex-md-row justify-content-center justify-content-md-start">
                <button type="submit" className="btn btn-primary me-md-3 mb-2 mb-md-0">
                  <i className="bi bi-check-circle me-2"></i>Submit
                </button>
                <button type="button" className="btn btn-danger" onClick={this.props.onClose}>
                  <i className="bi bi-x-circle me-2"></i>Close
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default RepaymentForm;
