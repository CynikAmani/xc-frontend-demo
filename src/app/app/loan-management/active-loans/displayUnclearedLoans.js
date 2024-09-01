import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';

class DisplayUnclearedLoans extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loans: this.props.loans,
      searchTerm: '',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.loans !== this.props.loans) {
      this.setState({ loans: this.props.loans });
    }
  }

  handleSearch = (event) => {
    const { value } = event.target;
    this.setState({ searchTerm: value });
  };

  handleDeleteLoan = async (loanId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deleteLoan', { data: { loanId } });
        Swal.fire('Deleted!', response.data.message, 'success');
        this.props.fetchActiveLoans();
      } catch (error) {
        console.error('Error deleting loan:', error);
        Swal.fire('Error!', 'Failed to delete the loan. Please try again later', 'error');
      }
    }
  };

  handlerReminder = async (loanId) => {
    try {
      await axios.post('/api/sendSMS', { data: loanId });
    } catch (error) {
      console.log(error);
    }
  }

  render() {
    const { searchTerm, loans } = this.state;
    const filteredLoans = loans.filter((loan) => {
      const customerName = loan.customerName || '';
      const customerId = loan.customerId || '';
      const loanId = loan.loanId.toString();
      return customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loanId.includes(searchTerm);
    });

    return (
      <div className="container mt-4">
        <h2 className="text-center mb-4 --bg-themed p-2">Active Loans</h2>

        <div className="mb-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search by customer name, username, or loan ID..."
            value={searchTerm}
            onChange={this.handleSearch}
          />
        </div>

        <div className="row">
          {filteredLoans.length === 0 ? (
            <div className="col-12 text-center --bg-themed p-2">
              <p>No active loans available.</p>
            </div>
          ) : (
            filteredLoans.map((loan) => (
              <div key={loan.loanId} className="col-md-12 mb-4 p-0">
                <div className="card --bg-themed">
                  <div className="card-body">
                    <div className="card-title text-primary h5 bb-thin pb-2">{loan.customerName}</div>
                    <p className="card-text mb-2"><strong>Username: </strong> {loan.customerId}</p>
                    <p className="card-text mb-2"><strong>Loan Amount: </strong> {formatCurrency(loan.loanAmount)}</p>
                    <p className="card-text mb-2"><strong>Loan Type: </strong> {loan.loanTypeName}</p>
                    <p className="card-text mb-2"><strong>Duration: </strong> {loan.numWeeks} weeks</p>
                    <p className="card-text mb-2"><strong>Interest Rate: </strong> {loan.interestRate}%</p>
                    <p className="card-text mb-2"><strong>Return Amount: </strong> {formatCurrency(loan.returnAmount)}</p>
                    <p className="card-text mb-2"><strong>Amount Paid: </strong> {formatCurrency(loan.amountPaid)}</p>
                    <p className="card-text mb-2"><strong>Balance: </strong> {formatCurrency(loan.balance)}</p>
                    <p className="card-text mb-4"><strong>Collateral: </strong> {loan.collateral}</p>
                    <p className="card-text mb-2"><strong>Start Date: </strong> {formatDate(loan.startDate)}</p>
                    <p className="card-text mb-2"><strong>End Date: </strong> {formatDate(loan.endDate)}</p>
                    <p className="card-text mb-2"><strong>Time Remaining: </strong> 
                      <span className={`${loan.timeRemaining.days > 4 ? 'text-success' : 'text-danger'} `}>
                        {loan.timeRemaining.days} {loan.timeRemaining.days > 1 ? 'Days' : 'Day'} : {loan.timeRemaining.hours} {loan.timeRemaining.hours > 1 ? 'Hrs' : 'Hr'} : {loan.timeRemaining.minutes} {loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}
                      </span>
                    </p>
                    {(!loan.timeRemaining.days && !loan.timeRemaining.hours && !loan.timeRemaining.minutes)&& (
                      <p className="card-text mb-2"><strong>Time Elapsed Since Due Date: </strong>
                        <span className="text-danger">
                          {loan.timeOverdueElapsed.days} {loan.timeOverdueElapsed.days > 1 ? 'Days' : 'Day'} : {loan.timeOverdueElapsed.hours} {loan.timeOverdueElapsed.hours > 1 ? 'Hrs' : 'Hr'} : {loan.timeOverdueElapsed.minutes} {loan.timeOverdueElapsed.minutes > 1 ? 'Mins' : 'Min'}
                        </span>
                      </p>
                    )}
                    <p className="card-text mb-2"><strong>Status: </strong> <span className={`badge ${loan.status === 'pending' ? 'text-bg-success' : 'text-bg-danger'}`}>{loan.status}</span></p>
                    <p className="card-text mb-2"><strong>Issued By: </strong> {loan.handlerName}</p>
                    <p className="card-text mb-2"><strong>Loan_ID: </strong> {loan.loanId}</p>
                    <div className="d-flex flex-column flex-md-row justify-content-end">
                      <button className="btn btn-success mb-2 mb-md-0 me-md-2" onClick={() => this.props.triggerRepaymentForm(loan.loanId)}>
                        <i className="bi bi-cash-stack me-1"></i> Repayment
                      </button>
                      <button className="btn btn-success mb-2 mb-md-0 me-md-2" onClick={() => this.props.triggerReminderForm(loan.customerName, loan.customerId)}>
                        <i className="bi bi-envelope me-1"></i> Remind
                      </button>
                      <button className="btn btn-danger mb-2 mb-md-0 me-md-2" onClick={() => this.handleDeleteLoan(loan.loanId)}>
                        <i className="bi bi-trash me-1"></i> Delete
                      </button>
                      <button className="btn btn-warning mb-2 mb-md-0" onClick={() => this.props.triggerLoansForm(loan.loanId, loan.customerId)}>
                        <i className="bi bi-pencil me-1"></i> Edit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }
}

export default DisplayUnclearedLoans;
