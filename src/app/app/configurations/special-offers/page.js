'use client';
import SearchableDropdownMenu from '../../../../util/searchableDropDown';
import axios from 'axios';
import React, { Component } from 'react';
import Swal from 'sweetalert2';
import SpecialOffersReview from './displaySpecialOffers';
import DollarWaveLoader from '../../../../util/loaders/loader';
import { handleRedirect } from '../../../../util/redirect';

class SpecialOffers extends Component {
  constructor(props) {
    super(props);
    this.state = {
      customerId: '',
      customerIds: {
        value: '',
        options: []
      },
      discount: '',
      loading: true,
      isSettingOffer: true,
      submitting: false,
    };
  }

  componentDidMount() {
    this.getCustomerIds();
  }

  handleSelectChange = (value, name) => {
    this.setState(prevState => ({
      [name]: { ...prevState[name], value }
    }));
  };

  handleCustomerSelect = (value) => {
    this.setState({ customerId: value });
  };

  getCustomerIds = async () => {
    this.setState({ loading: true });

    try {
      const response = await axios.get('/api/getCustomerIds');
      this.setState({
        customerIds: { ...this.state.customerIds, options: response.data },
        loading: false
      });
    } catch (error) {
      this.setState({ loading: false });
      this.handleError(error);
    }
  };

  handleError = (error) => {
    if (error.response) {
      const statusCode = error.response.status;
      if (statusCode === 401 || statusCode === 403) {
        handleRedirect('/auth/login');
      } else {
        console.error('API Error:', error);
      }
    } else {
      console.error('Network Error:', error.message);
      Swal.fire(
      'Error',
      `Network error occurred. Please try again.`,
      'error'
    );
    }
  };

  // handleChange = (event) => {
  //   const { value } = event.target;
  //   if (value < 0) return;
  //   this.setState({ discount: value });
  // };

//   handleSubmit = async () => {
//   const { discount, customerId } = this.state;
//   const payload = { discount, customerId };

//   this.setState({ submitting: true });

//   try {
//     await axios.post('/api/setSpecialOffer', payload);
//     Swal.fire(
//       'Success',
//       `Special offer successfully set for ${customerId}`,
//       'success'
//     );
//   } catch (error) {
//     console.error('Submission Error:', error);
//     Swal.fire(
//       'Error',
//       `There was an error when placing the offer for ${customerId}. Please try again later.`,
//       'error'
//     );
//   } finally {
//     this.setState({ submitting: false });
//   }
// };

  toggleView = (view) => {
    this.setState({ isSettingOffer: view === 'set' });
  };

  render() {
    const { customerId, customerIds, isSettingOffer, submitting, discount, loading } = this.state;

    if (loading) {
      return <DollarWaveLoader />;
    }


  }
}

export default SpecialOffers;