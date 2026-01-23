'use client';
import React, { Component } from 'react';
import LoanApplicationForm from './loanApplicationForm';
import DisplayLoanApplications from './displayLoanApplications';
import { handleRedirect } from '../../../../util/redirect';
import axios from 'axios';
import Swal from 'sweetalert2';


class LoanApplication extends Component {
  constructor(props){
    super(props);

    this.state = {
      showForm: true,
      formEditMode: false,
      editFormPayload: null,
      loanApplications: [],
      loading: true,
      loanApplicationId: null
    }
  }

  componentDidMount() {
    this.fetchLoanApplications();
  }


  setLoanApplicationid = loanApplicationId => {
    this.setState({loanApplicationId});
  }
  
  fetchLoanApplications = async () => {
    try {
      const response = await axios.get('/api/getLoanApplications');
      this.setState({ loanApplications: response.data, loading: false });
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401) {
          handleRedirect('/auth/login');
        } else {
          Swal.fire('Error!', error.response.data.message, 'error');
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
    }
  };

  triggerForm = (loanId = null, editMode = false, amountPaid = '', collateral = '', location='', duration=null) => {
    this.setState({ showForm: true, formEditMode: editMode, editFormPayload: {loanId, amountPaid, collateral, location, duration} });
  }


  closeForm = () => {
    this.setState({ showForm: false, editFormPayload: null, formEditMode: false });
    this.fetchLoanApplications();
  }



  refreshApplications = () => {
    this.setState({ showForm: false });
    this.fetchLoanApplications();
  }

  render() {
    const { showForm, formEditMode, editFormPayload, loanApplications, loading } = this.state;

    return (
      <div className='conatainer'>
        <div className='d-flex justify-content-end'>
          <button 
            className={`bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-medium py-2.5 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl shadow-amber-600/20 hover:shadow-amber-600/30 flex items-center justify-center mt-2 ${showForm && 'd-none'} mr-4`} 
            onClick={() => this.triggerForm(null, false, '', '')}
            data-bs-toggle="tooltip" 
            data-bs-placement="top" 
            title="Apply for a new loan"
          >
            <i className="bi bi-file-earmark-plus me-2"></i>
            Apply for Loan
          </button>
        </div>
        {
          showForm &&
          <LoanApplicationForm 
            onClose={this.closeForm} 
            editMode={formEditMode} 
            payload={editFormPayload} 
            refreshCallback={this.refreshApplications} 
            setLoanApplicationid={this.setLoanApplicationid}
          />
        }
        <DisplayLoanApplications 
          showForm={showForm} 
          loanApplications={loanApplications} 
          loading={loading} 
          onEdit={this.triggerForm}
          refreshCallback={this.fetchLoanApplications}
        />
      </div>
    );
  }
}

export default LoanApplication;