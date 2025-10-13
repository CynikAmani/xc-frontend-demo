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
      loading: true,
      hasMore: true,
      loadingMore: false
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

  fetchActiveLoans = async (loadMore = false, onDataLoaded = () => {}) => {
    const { loans, hasMore } = this.state;
    
    // Don't load more if no more data available or already loading
    if (loadMore && (!hasMore || this.state.loadingMore)) {
      return;
    }

    const payload = {
      limit: 20,
      lastId: loadMore && loans.length ? loans[loans.length - 1].loanId : null
    };

    try {
      // Set appropriate loading states
      if (loadMore) {
        this.setState({ loadingMore: true });
      } else {
        this.setState({ loading: true });
      }

      const response = await axios.get('/api/getUnclearedLoans', { params: payload });
      onDataLoaded(); // Notify that data has been loaded
      
      if (response.data.length === 0) {
        // No more data to load
        this.setState({ 
          hasMore: false, 
          loading: false, 
          loadingMore: false 
        });
        return;
      }
      
      if (loadMore) {
        // Append new loans when loading more
        this.setState({ 
          loans: [...loans, ...response.data], 
          loadingMore: false,
          hasMore: response.data.length === payload.limit // More might be available if we got full limit
        });
      } else {
        // Replace loans for initial load
        this.setState({ 
          loans: response.data, 
          loading: false,
          hasMore: response.data.length === payload.limit
        });
      }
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
      this.setState({ 
        loading: false, 
        loadingMore: false 
      });
    }
  };

  handleshowLoanForm = () => {
    this.setState((prevState) => ({ showLoanForm: !prevState.showLoanForm }));
  };

  onLoadMore = (onDataLoaded) => {
    this.fetchActiveLoans(true, onDataLoaded);
  }

  // Refresh loans (for when forms close and need fresh data)
  refreshLoans = () => {
    this.setState({ loans: [], hasMore: true }, () => {
      this.fetchActiveLoans();
    });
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
      hasMore,
      loadingMore
    } = this.state;

    if (loading) {
      return (
        <DollarWaveLoader />
      );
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
            fetchActiveLoans={this.fetchActiveLoans}
            triggerLoansForm={this.triggerLoanForm}
            triggerRepaymentForm={this.triggerRepaymentForm}
            triggerReminderForm={this.triggerReminderForm} 
            onLoadMore={this.onLoadMore}
            hasMore={hasMore}
            loadingMore={loadingMore}
          />
        )}
      </div>
    );
  }
}

export default ActiveLoans;