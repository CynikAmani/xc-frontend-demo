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
      Swal.fire({
        title: 'Error!',
        text: 'Network error occurred. Please try again.',
        icon: 'error'
      });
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

    this.setState({ submitting: true });

    try {
      await axios.post('/api/setSpecialOffer', payload);
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: `Special offer successfully set for ${customerId}`,
      });
    } catch (error) {
      console.error('Submission Error:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `There was an error when placing the offer for ${customerId}. Please try again later.`.replace("'", "&apos;"),

      });
    } finally {
      this.setState({ submitting: false });
    }
  };

  toggleView = (view) => {
    this.setState({ isSettingOffer: view === 'set' });
  };

  render() {
    const { customerId, customerIds, isSettingOffer, submitting, discount, loading } = this.state;

    if (loading) {
      return <DollarWaveLoader />;
    }

    return <div>THIS PAGE HAS BEEN TEMPORARILY SUSPENED BECAUSE IT HAS A TECHNICAL ISSUE</div>

    // return (
    //   <div className="container py-5">
    //     {/* Toggle Buttons */}
    //     <div className="d-flex justify-content-center mb-4">
    //       <button
    //         className={`btn btn-${isSettingOffer ? 'primary' : 'secondary'} mx-2`}
    //         onClick={() => this.toggleView('set')}
    //       >
    //         <i className="bi bi-tag-fill me-1"></i> Set Special Offer
    //       </button>
    //       <button
    //         className={`btn btn-${!isSettingOffer ? 'primary' : 'secondary'} mx-2`}
    //         onClick={() => this.toggleView('review')}
    //       >
    //         <i className="bi bi-stars me-1"></i> Review Special Offers
    //       </button>
    //     </div>

    //     {/* Conditional Rendering */}
    //     {isSettingOffer ? (
    //       <div className="row justify-content-center">
    //         <div className="col-md-6">
    //           <h3 className="text-center mb-4 h5">Set Special Offers</h3>
    //           <div className="card shadow-sm p-4 --bg-themed">
    //             <div className="mb-3">
    //               <label htmlFor="customerSelect" className="form-label">
    //                 <i className="bi bi-person-fill me-1"></i> Select Customer:
    //               </label>
    //               <SearchableDropdownMenu
    //                 options={customerIds.options}
    //                 value={customerId}
    //                 onSelect={this.handleCustomerSelect}
    //                 placeholder="Select a customer"
    //                 id="customerSelect"
    //               />
    //             </div>
    //             <div className="mb-3">
    //               <label htmlFor="discountInput" className="form-label">
    //                 <i className="bi bi-percent me-1"></i> Enter Discount Value:
    //               </label>
    //               <input
    //                 type="number"
    //                 id="discountInput"
    //                 className="form-control"
    //                 value={discount}
    //                 onChange={this.handleChange}
    //                 placeholder="Enter discount value"
    //                 min="0"
    //                 required
    //               />
    //             </div>
    //             <div className="text-center mt-4">
    //               <button
    //                 type="button"
    //                 className="btn btn-success btn-lg"
    //                 onClick={this.handleSubmit}
    //                 disabled={submitting || !customerId || !discount}
    //               >
    //                 {submitting ? (
    //                   <>
    //                     <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
    //                     Submitting...
    //                   </>
    //                 ) : (
    //                   <>
    //                     <i className="bi bi-save me-1"></i>
    //                     Apply Discount
    //                   </>
    //                 )}
    //               </button>
    //             </div>
    //           </div>
    //         </div>
    //       </div>
    //     ) : (
    //       <SpecialOffersReview />
    //     )}
    //   </div>
    // );
  }
}

export default SpecialOffers;