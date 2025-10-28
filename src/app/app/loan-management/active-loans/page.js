'use client'
import React, { Component } from 'react';
import NewLoans from '../new-loan/page';
import DisplayUnclearedLoans from './displayUnclearedLoans';
import RepaymentForm from './repaymentForm';
import Reminder from './reminder';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '../../../../util/redirect';
import DollarWaveLoader from '../../../../util/loaders/loader';

class ActiveLoans extends Component {
  constructor(props) {
    super(props);

    this.state = {
      showLoanForm: false,
      loanFormPayload: null,
      showRepaymentForm: false,
      repaymentFormPayload: null,
      showReminderForm: false,  
      reminderPayload: null,
      loans: [],
      loading: false,
      searchTerm: '',
      fetchDataReqIssued: false
    };
  }

  triggerLoanForm = (loanId, username, collateral, customerName, loanAmount, loanDuration) => {
    this.setState({ showLoanForm: true, loanFormPayload: { loanId, username, collateral, customerName, loanAmount, loanDuration } });
  }

  triggerRepaymentForm = loanID => {
    this.setState({ showRepaymentForm: true, repaymentFormPayload: loanID });
  }

  triggerReminderForm = (customerName, username) => {  
    this.setState({ showReminderForm: true, reminderPayload: { customerName, username } });
  }

  closeForm = () => {
    this.setState({
      showLoanForm: false,
      showRepaymentForm: false,
      showReminderForm: false  
    });
  }

  // Fetch loans from server
  fetchActiveLoans = async (searchTerm = '') => {
    try {
      this.setState({ loading: true });

      const response = await axios.get('/api/getUnclearedLoans', {
        params: { customerName: searchTerm }
      });

      this.setState({ 
        loans: response.data,
        loading: false,
        fetchDataReqIssued: true,
      });

    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          Swal.fire('Error!', 'Failed to fetch data, please reload the page to try again (ctrl + r).', 'error');
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
      this.setState({ loading: false });
    }
  };

  // Search handler
  handleSearch = (searchTerm) => {
    this.fetchActiveLoans(searchTerm);
  };

  // Load all loans
  handleLoadAll = () => {
    this.fetchActiveLoans();
  };

  // Refresh after form updates
  refreshLoans = () => {
    this.fetchActiveLoans();
  }

  onLoanRenewed = (loanId) => {
    const rest = this.state.loans.filter(loan => loan.loanId !== loanId);
    this.setState({ loans: rest });
  }

  render() {
    const {
      showLoanForm,
      showRepaymentForm,
      showReminderForm, 
      loanFormPayload,
      repaymentFormPayload,
      reminderPayload,
      loans,
      loading,
      searchTerm,
      
    } = this.state;

    if (loading) {
      return <DollarWaveLoader />;
    }

    return (
      <div className="container pb-5 mt-4">
        {showLoanForm && (
          <NewLoans
            payload={loanFormPayload}
            editMode={showLoanForm}
            onClose={this.closeForm}
            refreshCallback={this.refreshLoans}
          />
        )}

        {showRepaymentForm && (
          <RepaymentForm
            loanId={repaymentFormPayload}
            onClose={this.closeForm}
            fetchActiveLoans={this.refreshLoans}
          />
        )}

        {showReminderForm && (
          <Reminder
            reminderPayload={reminderPayload}
            onClose={this.closeForm} 
          />
        )}

        {(!showLoanForm && !showRepaymentForm && !showReminderForm) && (
          <DisplayUnclearedLoans
            loans={loans}
            triggerLoansForm={this.triggerLoanForm}
            triggerRepaymentForm={this.triggerRepaymentForm}
            triggerReminderForm={this.triggerReminderForm}
            onSearch={this.handleSearch}
            onLoadAll={this.handleLoadAll}
            onLoanRenewed={this.onLoanRenewed}
            fetchDataReqIssued={this.state.fetchDataReqIssued}
          />
        )}
      </div>
    );
  }
}

export default ActiveLoans;
