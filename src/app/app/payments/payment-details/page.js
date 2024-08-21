'use client';
import React, { Component } from 'react';
import DisplayPaymentDetails from '../../configurations/payment-details/displayPaymentDetails';
import axios from 'axios';
import { handleRedirect } from '@/util/redirect';
import { BeatLoader } from 'react-spinners';


class PaymentDetails extends Component {

  constructor(props) {
    super(props);

    this.state = {
      paymentDetails: [],
      loading: true
    };
  }

  componentDidMount = () => {
    this.fetchPaymentDetails();
  }


  fetchPaymentDetails = async () => {
    try {
      const response = await axios.get('/api/getPaymentDetails');
      
      this.setState({ paymentDetails: response.data, loading: false });
    } catch (error) {
      if (error.response && error.response.status === 401) {
        handleRedirect('/auth/login');
      } else {
        console.log('Error fetching payment details:', error);
      }
    }
  };


  render() {
    const { paymentDetails, loading } = this.state;

    if (loading) {
      return (
            <div className="loading-spinner mt-5 d-flex justify-content-center">
              <BeatLoader color="darkblue" loading={loading} size={50} />
            </div>
      )
    }

    return (
      <div className='stage pb-5'>
      <DisplayPaymentDetails 
          paymentDetails={paymentDetails}
          userMode={true}
        />
      </div>
    );
  }
}

export default PaymentDetails;

