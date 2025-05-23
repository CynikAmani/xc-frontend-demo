'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';

class SpecialOffersReview extends Component {
  constructor(props) {
    super(props);
    this.state = {
      offers: [],
      loading: true,
      error: null,
    };
  }

  componentDidMount() {
    this.fetchOffers();
  }

  fetchOffers = async () => {
    try {
      const response = await axios.get('/api/getSpecialOffers');
      this.setState({ offers: response.data, loading: false });
    } catch (error) {

      if (error.response) {  
        const statusCode = error.response.status;  

        if (statusCode === 401 || statusCode === 403) {  
          handleRedirect('/auth/login');  
        } else {  
          console.error('Error fetching Special offers: ', error.response.data.message);  
          this.setState({ error: 'Failed to fetch special offers.', loading: false });
        }  
      }
    }
  };

  formatOfferDate = (date) => {
    const d = new Date(date);
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return d.toLocaleDateString('en-US', options); // Formats to "Dec 27, 2024"
  };

  renderOffers = () => {
    const { offers } = this.state;

    if (offers.length === 0) {
      return <div class="d-flex justify-content-center align-items-center --bg-themed mt-5">
      <div class="card text-center shadow-sm" style="max-width: 24rem;">
        <div class="card-body">
          <i class="bi bi-folder-x" style="font-size: 4rem; color: #6c757d;"></i>
          <h5 class="card-title mt-3">No Special Offers Yet</h5>
          <p class="card-text  text-secondary">
            Currently, there are no special offers available for review. When special offers are added, they will appear here.
          </p>
        </div>
      </div>
    </div>
    
    }

    return (
      <div className="row">
        {offers.map((offer, index) => (
          <div className="col-md-6 col-lg-4 mb-4" key={index}>
            <div className="card shadow-sm h-100 --bg-themed">
              <div className="card-body d-flex flex-column">
                {/* Top Section: Customer Name */}
                <div className="mb-3">
                  <h5 className="card-title text-primary h5"><i className='bi bi-person-fill d-inline'></i> {offer.customerName}</h5>
                  <hr />
                </div>

                {/* Middle Section: Offer Details */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="badge bg-success px-3 py-2 fs-6">
                    {offer.discount}% Discount
                  </div>
                  <div className="small">
                    <i className='bi bi-calendar-date mr-1'></i>{this.formatOfferDate(offer.offerDate)}
                  </div>
                </div>

                {/* Contact Details */}
                <div className="mb-3">
                  <p className="card-text">
                    <strong>Email:</strong> {offer.customerEmail}
                    <br />
                    <strong>Phone:</strong> {offer.customerPhone}
                  </p>
                </div>

                {/* Bottom Section: Redeemed Status */}
                <div className="mt-auto">
                    {offer.isRedeemed ? <i className='bi bi-check-circle-fill mr-1'></i> : <i className='bi bi-clock-fill mr-1'></i>}
                  <span
        
                    className={`badge ${
                      offer.isRedeemed ? 'bg-sucess' : 'bg-warning text-dark'
                    }`}
                  >
                    {offer.isRedeemed ? 'Redeemed' : 'Not Redeemed'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  render() {
    const { loading, error } = this.state;

    return (
      <div className="container mt-0">
        <h3 className="text-center mb-4 h5 mt-0">Special Offers Review</h3>
        {loading && <p className="text-center h2">Loading offers...</p>}
        {error && <p className="text-center text-danger">{error}</p>}
        {!loading && !error && this.renderOffers()}
      </div>
    );
  }
}

export default SpecialOffersReview;
