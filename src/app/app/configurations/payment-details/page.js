'use client';
import React, { Component } from 'react';
import PaymentDetailsForm from './paymentDetailsForm';
import DisplayPaymentDetails from './displayPaymentDetails';
import axios from 'axios';
import { handleRedirect } from '@/util/redirect';
import { BeatLoader } from 'react-spinners';

class PaymentDetails extends Component {
  constructor(props) {
    super(props);

    this.state = {
      showForm: false,
      paymentDetails: [],
      editPayload: null,
      formEditMode: false,
      loading: true
    };
  }

  async componentDidMount() {
    this.fetchPaymentDetails();
  }

  handleEditDetails = (paymentDetailsId, paymentModeName, accountName, accountNumber) => {
    this.setState({
        editPayload: {paymentDetailsId, paymentModeName, accountName, accountNumber},
        showForm: true,
        formEditMode: true
    });
  }

  fetchPaymentDetails = async () => {
    try {
      const response = await axios.get('/api/getPaymentDetails');
      this.setState({ paymentDetails: response.data, loading: false });
    } catch (error) {
      if (error.response && error.response.status === 401 || error.response.status === 403) {
        handleRedirect('/auth/login');
      } else {
        console.log('Error fetching payment details:', error);
      }
    }
  };
  

  toggleForm = () => {
    
    this.setState((prevState) => ({ showForm: !prevState.showForm }),
  () => {
    const state = {};

    if (this.state.formEditMode) {
        state.formEditMode = false;
        state.editMode = false;
    }

    this.setState({...state});
  }
);
  };

  handleFormClose = () => {
    this.toggleForm();
    this.fetchPaymentDetails(); // Refresh payment details after form is closed
  };

  render() {
    const { showForm, paymentDetails, loading } = this.state;


    if (loading) {
      return (
            <div className="loading-spinner mt-5 d-flex justify-content-center">
              <BeatLoader color="darkblue" loading={loading} size={50} />
            </div>
      )
    }

    return (
      <div className='container m-0 mt-2 p-0 pb-5'>
        <div className="container d-flex justify-content-end mb-4">
          <button className="btn btn-primary" 
           onClick={this.toggleForm} 
           disabled={showForm}
           >
            <i className='bi bi-plus-circle mr-2'></i>
            Add Payment Details
          </button>
        </div>
        {showForm && 
        < PaymentDetailsForm onClose={this.handleFormClose}
          editMode={this.state.formEditMode}
          editPayload={this.state.editPayload}
        />
        }
        <DisplayPaymentDetails 
          paymentDetails={paymentDetails}
          refreshCallback={ this.fetchPaymentDetails}
          onEdit={this.handleEditDetails}
        />
      </div>
    );
  }
}

export default PaymentDetails;
