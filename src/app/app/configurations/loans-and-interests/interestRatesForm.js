'use client';
import React, { Component } from 'react';
import axios from 'axios';
import DropdownMenu from '@/util/dropdown';
import InputField from '@/util/inputField';
import Swal from 'sweetalert2';
import { handleRedirect } from '@/util/redirect';
import { isPayloadAllSet } from '@/util/checkPayload';

class InterestRatesForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loanTypes: {
        value: '',
        options: []
      },
      numWeeks: '',
      normalInterestRate: '',
      overdueInterestRate: '',
      interestRateId: ''
    };
  }

  componentDidMount() {
    this.updateLoanTypes(this.props.loanTypes);
  }

  componentDidUpdate(prevProps) {
    // Check if loanTypes prop has changed
    if (prevProps.loanTypes !== this.props.loanTypes) {
      this.updateLoanTypes(this.props.loanTypes);
    }

    // Check if editPayload prop has changed
    if (prevProps.editPayload !== this.props.editPayload && this.props.editPayload.loadId) {
      this.prefillForm(this.props.editPayload);
    }
  }

  updateLoanTypes = (loanTypes) => {
    const formattedOptions = loanTypes.map(option => ({
      id: option.id,
      label: option.loanType
    }));

    this.setState({
      loanTypes: { ...this.state.loanTypes, options: formattedOptions }
    });
  };

  handleDropdownChange = (value) => {
    this.setState({ loanTypes: { ...this.state.loanTypes, value } });
  };

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { loanTypes, normalInterestRate, overdueInterestRate, numWeeks, interestRateId } = this.state;

    const payload = {
      loanTypeId: loanTypes.value,
      normalInterestRate,
      overdueInterestRate,
      numWeeks, 
    };

    if (!isPayloadAllSet(payload)) {
      Swal.fire('Error!', 'Make sure you fill in all the fields of this form.', 'error');
      return;
    }

    payload.interestRateId = interestRateId; //can only have value during updating

    try {
      await axios.post('/api/saveInterestRates', payload);
      Swal.fire('Success!', 'Interest rates saved successfully.', 'success');
      this.clearForm(); 
      this.props.refreshCallback();
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;

        if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          console.error('Error saving interest rates:', error.response.data.message);
          Swal.fire('Error!', 'There was an error saving the interest rates.', 'error');
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
    }
  };

  prefillForm = (editPayload) => {
    const selectedLoanType = this.state.loanTypes.options.find(
        loanType => `${loanType.label}` === `${editPayload.loanType}`
    );

    this.setState({
        loanTypes: { ...this.state.loanTypes, value: selectedLoanType ? selectedLoanType.id : null },
        numWeeks: editPayload.numWeeks,
        normalInterestRate: editPayload.normalRate,
        overdueInterestRate: editPayload.overdueRate,
        interestRateId: editPayload.loadId // Store the id for updating
    });
};


  clearForm = () => {
    this.setState({
      loanTypes: { ...this.state.loanTypes, value: '' },
      numWeeks: '',
      normalInterestRate: '',
      overdueInterestRate: '',
      interestRateId: '' // Clear the id to ensure the form is in "add" mode
    });
  };

  render() {
    const { loanTypes, normalInterestRate, overdueInterestRate, numWeeks } = this.state;

    return (
      <div className='container mb-4'>
        <h4 className='text-center mb-4'>Set Interest Rates</h4>
        <form onSubmit={this.handleSubmit} className='p-4 border rounded --bg-themed'>
          <div className='row'>
            <div className='col-md-6'>
              <div className='mt-2'>Choose Loan Type</div>
              <DropdownMenu
                options={loanTypes.options}
                onSelect={this.handleDropdownChange}
                selected={loanTypes.value} // Ensure dropdown reflects the selected value
              />
            </div>
            <div className='col-md-6'>
              <InputField
                label='Number Of Weeks'
                type='number'
                val={numWeeks}
                name='numWeeks'
                changeCallback={this.handleInputChange}
                placeholder='# weeks'
              />
            </div>
            <div className='col-md-6'>
              <InputField
                label='Normal Interest Rate(%)'
                type='number'
                val={normalInterestRate}
                name='normalInterestRate'
                changeCallback={this.handleInputChange}
                placeholder='Normal interest rate'
              />
            </div>
            <div className='col-md-6'>
              <InputField
                label='Overdue Interest Rate(%)'
                type='number'
                val={overdueInterestRate}
                name='overdueInterestRate'
                changeCallback={this.handleInputChange}
                placeholder='Overdue interest rate'
              />
            </div>
          </div>
          <div className='mt-4 d-flex justify-content-between'>
          <button type='submit' className='btn btn-primary btn-lg'>Submit</button>
            <button type='button' className='btn btn-secondary btn-sm' onClick={this.clearForm}>Clear Form</button>
          </div>
        </form>
      </div>
    );
  }
}

export default InterestRatesForm;
