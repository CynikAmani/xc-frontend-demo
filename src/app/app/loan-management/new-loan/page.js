'use client';
import React, { Component } from 'react';
import DropdownMenu from '@/util/dropdown';
import InputField from '@/util/inputField';
import axios from 'axios';
import { handleRedirect } from '@/util/redirect';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '@/util/checkPayload';
import SearchableDropdownMenu from '@/util/searchableDropDown';

class NewLoans extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loanId: '',
      customerId: '',
      loanAmount: '',
      collateral: '',
      numWeeks: {
        value: '',
        options: []
      },
      customerIds: {
        value: '',
        options: []
      },
      loading: false, 
      activeNumWeeks: null
    };
  }

  componentDidMount = async() => {
    await this.getCustomerIds();
    await this.fetchNumWeeks();
    
    if (this.props.editMode) {
      const { loanId, username, collateral, customerName, loanAmount, loanDuration } = this.props.payload;
      this.setState({ loanId, customerId: username, collateral, customerName, loanAmount },
        () => {
          const duration = this.state.numWeeks.options.find(opt => opt.id == loanDuration);
          
          this.setState({activeNumWeeks: duration.label, numWeeks: {...this.state.numWeeks, value: loanDuration}});
        }
      );
    }
  };

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value });
  };

  handleSelectChange = (value, name) => {
    this.setState({ [name]: { ...this.state[name], value }, activeNumWeeks: null });
  };

  fetchNumWeeks = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      this.setState({ numWeeks: { ...this.state.numWeeks, options: response.data } });
    } catch (error) {
      this.handleError(error);
    }
  };

  getCustomerIds = async () => {
    try {
      const response = await axios.get('/api/getCustomerIds');
      this.setState({ customerIds: { ...this.state.customerIds, options: response.data } });
    } catch (error) {
      this.handleError(error);
    }
  };
  


  handleError = (error) => {
    if (error.response) {
      const statusCode = error.response.status;
      if (statusCode === 401 || statusCode === 403) {
        handleRedirect('/auth/login');
      } else {
        console.log(error);
        if(error.response.status === 404){
          Swal.fire({
            icon: 'error',
            title: 'Blocked Client',
            text: 'This user is blocked and cannot be granted a loan. If necessary go to *Manage Users* and unblock the user'
          });
        }
      }
    } else {
      console.error('Network Error:', error.message);
      Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
    }
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { loanId, customerId, loanAmount, collateral, numWeeks } = this.state;

    // Validation for loan amount
    if (parseFloat(loanAmount) < 20000) {
      Swal.fire('Validation Error', 'Loan amount must be at least MWK 20,000.00', 'error');
      return;
    }

    const payload = {
      customerId,
      loanAmount,
      collateral,
      numWeeks: numWeeks.value
    };

    if (!isPayloadAllSet(payload)) {
      Swal.fire('Error!', 'All fields are required.', 'error');
      return;
    }

    payload.loanId = loanId;

    this.setState({ loading: true }); // Set loading state to true

    try {
      await axios.post('/api/saveNewLoan', payload);
      Swal.fire('Success!', 'Loan details saved successfully!', 'success');
      this.setState({ customerId: '', loanAmount: '', collateral: '', loading: false }); // Reset state and loading
      if (this.props.editMode) {
        this.props.refreshCallback();
        this.props.onClose();
      }
    } catch (error) {
      this.handleError(error);
      this.setState({ loading: false });
    }
  };

  handleCustomerSelect = (value) => {
    this.setState({ customerId: value });
  };

  render() {
    const { customerId, loanAmount, collateral, numWeeks, customerIds, customerName, activeNumWeeks, loading } = this.state;

    return (
      <div className='container'>
        <h2 className='text-center my-4 --bg-themed p-3'>
          <i className="bi bi-file-earmark-text me-2"></i>
          New Loan
        </h2>
        <form onSubmit={this.handleSubmit} className='p-4 border rounded --bg-themed'>
          
          {/* SearchableDropdownMenu component for selecting a customer */}
          {
            !this.props.editMode ?
            <div>
              <div className='mb-3'>
            <i className="bi bi-person-circle me-2"></i>
            Select Customer
          </div>
          <SearchableDropdownMenu
            options={customerIds.options}
            value={customerId}
            onSelect={this.handleCustomerSelect}
            placeholder='Select a customer'
          />
            </div> : 

            <div className='text-center mb-4 alert alert-primary'><strong>Edit Loan For {customerName}</strong></div>
          }

          <div className='mb-3'>
            {
              activeNumWeeks ? <span className='d-block h6 mb-4'><i className='bi-check-square-fill mr-2'></i>{activeNumWeeks}</span> : null
            }
            <span>
            <i className="bi bi-calendar-week me-2"></i>
            Choose Number of Weeks
            </span>
          </div>
          <DropdownMenu
            options={numWeeks.options}
            onSelect={(value) => this.handleSelectChange(value, 'numWeeks')}
          />
          
          <InputField
            label='Loan Amount'
            name='loanAmount'
            type="number"
            val={loanAmount}
            changeCallback={this.handleInputChange}
            placeholder='Enter loan amount'
          />
          
          <InputField
            label='Collateral'
            name='collateral'
            val={collateral}
            changeCallback={this.handleInputChange}
            placeholder='Enter collateral details'
          />
          
          <div className='d-flex justify-content-between mt-4'>
            <button type='submit' className='btn btn-primary btn-lg' disabled={loading}>
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              ) : (
                <i className="bi bi-save me-2"></i>
              )}
              Submit
            </button>
            <button
              type='button'
              className={`btn btn-danger btn-sm ${this.props.editMode ? '' : 'd-none'}`}
              onClick={this.props.onClose}
            >
              <i className="bi bi-x-circle me-2"></i>Close
            </button>
          </div>
        </form>
      </div>
    );
  }
}

export default NewLoans;
