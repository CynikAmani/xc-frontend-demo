'use client';
import SearchableDropdownMenu from '@/util/searchableDropDown';
import axios from 'axios';
import React, { Component } from 'react';
import Swal from 'sweetalert2';
import SpecialOffersReview from './displaySpecialOffers';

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
      isSettingOffer: true, // Track whether to display 'Set Offer' form or 'Review Offers'
      submitting: false,    // Track if form is being submitted
    };
  }

  componentDidMount = () => {
    this.getCustomerIds();
  };

  handleSelectChange = (value, name) => {
    this.setState({ [name]: { ...this.state[name], value } });
  };

  handleCustomerSelect = (value) => {
    this.setState({ customerId: value });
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
      }
    } else {
      console.error('Network Error:', error.message);
      Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
    }
  };

  handleChange = (event) => {
    const { value } = event.target;
    if (value < 0) return;
    this.setState({ discount: value });
  };

  handleSubmit = async () => {
    const { discount, customerId } = this.state;
    const payload = { discount, customerId };

    // Set submitting to true to show loading state
    this.setState({ submitting: true });

    try {
      await axios.post('/api/setSpecialOffer', payload);
      this.setState({ submitting: false }); // Reset submitting state after submission

      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: `Special Offer successfully set for ${customerId}`,
      });
    } catch (error) {
      this.setState({ submitting: false }); // Reset submitting state after error

      console.log(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `There was an error when placing the offer for ${customerId}, please try again later`,
      });
    }
  };

  toggleView = (view) => {
    this.setState({ isSettingOffer: view === 'set' });
  };

  render() {
    const { customerId, customerIds, isSettingOffer, submitting } = this.state;

    return (
      <div className="container py-5">
        {/* Toggle Buttons */}
        <div className="d-flex justify-content-center mb-4">
          <button
            className={`btn btn-${isSettingOffer ? 'primary' : 'secondary'} mx-2`}
            onClick={() => this.toggleView('set')}
          >
            <i className="bi bi-tag-fill"></i> Set Special Offer
          </button>
          <button
            className={`btn btn-${!isSettingOffer ? 'primary' : 'secondary'} mx-2`}
            onClick={() => this.toggleView('review')}
          >
            <i className="bi bi-stars"></i> Review Special Offers
          </button>
        </div>

        {/* Conditional Rendering */}
        {isSettingOffer ? (
          <div className="row justify-content-center">
            <div className="col-md-6">
              <h3 className="text-center mb-4 h5">Set Special Offers</h3>
              <div className="card shadow-sm p-4 --bg-themed">
                <div className="mb-3">
                  <label htmlFor="customerSelect" className="form-label">
                    <i className='bi bi-person-fill mr-1'></i> Select Customer:
                  </label>
                  <SearchableDropdownMenu
                    options={customerIds.options}
                    value={customerId}
                    onSelect={this.handleCustomerSelect}
                    placeholder="Select a customer"
                    id="customerSelect"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="discountInput" className="form-label">
                    <i className='bi bi-percent mr-1'></i> Enter Discount Value:
                  </label>
                  <input
                    type="number"
                    id="discountInput"
                    className="form-control"
                    value={this.state.discount}
                    onChange={this.handleChange}
                    placeholder="Enter discount value"
                    required
                  />
                </div>
                <div className="text-center mt-4">
                  <button
                    type="submit"
                    className="btn btn-success btn-lg"
                    onClick={this.handleSubmit}
                    disabled={submitting} // Disable the button when submitting
                  >
                    {submitting ? (
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    ) : (
                      <i className="bi bi-save mr-1"></i>
                    )}
                    {submitting ? 'Submitting...' : 'Apply Discount'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <SpecialOffersReview />
        )}
      </div>
    );
  }
}

export default SpecialOffers;
