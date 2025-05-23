'use client';
import React, { Component } from 'react';
import InputField from '../../../../util/inputField';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import Swal from 'sweetalert2';

class LoanTypesForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loanTypeName: '',
      loanTypeId: ''
    };
  }

  componentDidUpdate(prevProps) {
    // Check if editPayload has changed
    if (prevProps.editPayload !== this.props.editPayload) {
      const { id, type } = this.props.editPayload;
      // Prefill the form with the values from editPayload
      this.setState({
        loanTypeId: id || '',
        loanTypeName: type || ''
      });
    }
  }

  handleChange = (e) => {
    this.setState({ loanTypeName: e.target.value });
  };

  resetForm = () => {
    // Reset the form fields
    this.setState({
      loanTypeName: '',
      loanTypeId: ''
    });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { loanTypeName, loanTypeId } = this.state;

    const payload = { loanType: loanTypeName, loanTypeId };

    try {
      await axios.post('/api/saveLoanType', payload);

      // Show success alert that disappears after 1.5 seconds
      Swal.fire({
        title: 'Success!',
        text: 'Loan type saved successfully.',
        icon: 'success',
        timer: 1500,
        timerProgressBar: true,
        showConfirmButton: false
      });

      // Clear the form or handle any post-submission logic here
      this.resetForm(); // Reset the form after submission
      this.props.refreshCallback();

    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        const errorMessage = error.response.data.message;

        if (statusCode === 401 || statusCode === 403) {
          // Redirect to login page on unauthorized or forbidden access
          handleRedirect('/auth/login');
        } else {
          // Show persistent error alert for other errors
          Swal.fire({
            title: 'Error!',
            text: errorMessage || 'An unexpected error occurred. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
      } else {
        // Show network error alert
        Swal.fire({
          title: 'Network Error!',
          text: 'Unable to connect to the server. Please check your connection.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    }
  };

  render() {
    const { loanTypeName, loanTypeId } = this.state;

    return (
      <div className='container mt-5'>
        <form onSubmit={this.handleSubmit} className='p-4 border rounded --bg-themed'>
          <h4 className='text-center mb-4'>
            {loanTypeId ? 'Edit Loan Type' : 'Add Loan Type'}
          </h4>
          <InputField
            label='Loan Type Name'
            val={loanTypeName}
            changeCallback={this.handleChange}
            placeholder='Enter loan type name'
          />
          <div className='mt-4 d-flex justify-content-between'>
            <button type='submit' className='btn btn-primary btn-lg'>
              {loanTypeId ? 'Update' : 'Submit'}
            </button>
            {loanTypeId && (
              <button
                type='button'
                className='btn btn-secondary btn-lg'
                onClick={this.resetForm}
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>
    );
  }
}

export default LoanTypesForm;
