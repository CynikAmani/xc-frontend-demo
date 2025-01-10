'use client'
import React, { Component } from 'react';
import NewLoans from '../new-loan/page';
import DisplayUnclearedLoans from './displayUnclearedLoans';
import RepaymentForm from './repaymentForm';
import Reminder from './reminder';  // Import Reminder component
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '@/util/redirect';
import { BeatLoader } from 'react-spinners';

class ActiveLoans extends Component {
  constructor(props) {
    super(props);

    this.state = {
      showLoanForm: false,
      loanFormPayload: null,
      showRepaymentForm: false,
      repaymentFormPayload: null,
      showReminderForm: false,  // Add state for reminder form
      reminderPayload: null,
      loans: [],
      loading: true,
    };
  }

  componentDidMount() {
    this.fetchActiveLoans();
  }

  triggerLoanForm = (loanId, username, collateral, customerName, loanAmount, loanDuration) => {
    this.setState({ showLoanForm: true, loanFormPayload: { loanId, username, collateral, customerName, loanAmount, loanDuration} });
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

  fetchActiveLoans = async () => {
    try {
      const response = await axios.get('/api/getUnclearedLoans');
      this.setState({ loans: response.data, loading: false });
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

  handleshowLoanForm = () => {
    this.setState((prevState) => ({ showLoanForm: !prevState.showLoanForm }));
  };

  render() {
    const {
      showLoanForm,
      showRepaymentForm,
      showReminderForm, 
      loanFormPayload,
      repaymentFormPayload,
      reminderPayload,
      loans,
      loading
    } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    return (
      <div className="container pb-5 mt-4">
        {showLoanForm && (
          <NewLoans
            payload={loanFormPayload}
            editMode={showLoanForm}
            onClose={this.closeForm}
            refreshCallback={this.fetchActiveLoans}
          />
        )}

        {showRepaymentForm && (
          <RepaymentForm
            loanId={repaymentFormPayload}
            onClose={this.closeForm}
            fetchActiveLoans={this.fetchActiveLoans}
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
            fetchActiveLoans={this.fetchActiveLoans}
            triggerLoansForm={this.triggerLoanForm}
            triggerRepaymentForm={this.triggerRepaymentForm}
            triggerReminderForm={this.triggerReminderForm} 
          />
        )}
      </div>
    );
  }
}

export default ActiveLoans;
