'use client';
import React, { Component } from 'react';
import axios from 'axios';
import EmptyOffersMessage from './noOffers';
import LoanApplicationForm from '../loan-application/loanApplicationForm';
import { handleRedirect } from '@/util/redirect';

class CustomerSpecialOffers extends Component {
  constructor(props) {
    super(props);
    this.state = {
      offers: [],
      loading: true,
      error: null,
      selectedOfferId: null, // Track clicked offer for application form
      discount: ''
    };
  }

  componentDidMount() {
    this.fetchSpecialOffers();
  }

  fetchSpecialOffers = async () => {
    try {
      const response = await axios.get('/api/getCustomerSpecialOffers');
      this.setState({ offers: response.data, loading: false });
    } catch (error) {
      this.setState({
        error: 'Failed to fetch offers. Please try again later.',
        loading: false,
      });
      if(error?.response?.status === 401){
        handleRedirect('/auth/login');
      }
    }
  };

  handleRedeemClick = (selectedOfferId, discount) => {
    this.setState({ selectedOfferId, discount });
  };

  closeLoanApplicationForm = () => {
    this.setState({ selectedOfferId: null });
    this.fetchSpecialOffers();
  };

  render() {
    const { offers, loading, error, selectedOfferId, discount } = this.state;

    // Separate offers based on redemption status
    const pendingOffers = offers.filter((offer) => !offer.isRedeemed);
    const redeemedOffers = offers.filter((offer) => offer.isRedeemed);

    return (
      <div className="container py-2">
        {selectedOfferId ? (
          // Only show the loan application form if an offer is selected
          <LoanApplicationForm
            offerId={selectedOfferId}
            discount={discount}
            onClose={this.closeLoanApplicationForm}
          />
        ) : (
          <>
            <h3 className="text-center h4 mb-4  --bg-themed pt-2 pb-2">
              <i className="bi bi-stars"></i> Special Offers For Your Account{' '}
              <i className="bi bi-stars"></i>
            </h3>

            {loading ? (
              <div className="d-flex justify-content-center">
                <div className="spinner-border text-primary" role="status">
                  <span className="sr-only">Loading...</span>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-danger text-center" role="alert">
                {error}
              </div>
            ) : (
              <>
                {/* Pending Offers */}
                {pendingOffers.length > 0 && (
                  <div className="row g-4 mb-4">
                    <h4 className="text-center h5">
                      {pendingOffers.length} Active{' '}
                      {pendingOffers.length === 1 ? 'Offer' : '&apos;Offers&apos;'}
                    </h4>
                    {pendingOffers.map((offer, index) => (
                      <div key={index} className="col-md-4 bb-thin pb-4">
                        <div className="card h-100 shadow-sm border-0 border-secondary --bg-themed">
                          <div className="card-body d-flex flex-column justify-content-between">
                            <h5 className="card-title text-primary display-4 mb-3">
                              <i className="bi bi-tags"></i> {offer.discount}% Discount
                            </h5>

                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <button
                                className="badge bg-primary btn"
                                style={{ fontSize: '1.2rem' }}
                                onClick={() => this.handleRedeemClick(offer.offerId, offer.discount)}
                              >
                                <i className="bi bi-shield-lock"></i> Redeem Now
                              </button>

                              <p className="mb-0">
                                <i className="bi bi-calendar"></i>{' '}
                                {new Date(offer.offerDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </p>
                            </div>

                            <p className="card-text mb-0" style={{ fontSize: '1rem' }}>
                              <i className="bi bi-trophy"></i> Congratulations,{' '}
                              {offer.customerName}! You have been awarded a special loan discount.
                              Click the button to redeem it whenever you're ready.
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Redeemed Offers */}
                {redeemedOffers.length > 0 && (
                  <div className="row g-4">
                    <h4 className="text-center h5">Redeemed Offers</h4>
                    {redeemedOffers.map((offer, index) => (
                      <div key={index} className="col-md-4">
                        <div className="card h-100 shadow-sm border-0 border-secondary --bg-themed">
                          <div className="card-body d-flex flex-column justify-content-between">
                            <h5 className="card-title text-success display-4 mb-3">
                              <i className="bi bi-tags"></i> {offer.discount}% Discount
                            </h5>

                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <span
                                className="badge bg-success"
                                style={{ fontSize: '1.2rem' }}
                              >
                                <i className="bi bi-check-circle-fill"></i> Redeemed
                              </span>

                              <p className="mb-0">
                                <i className="bi bi-calendar"></i>{' '}
                                {new Date(offer.offerDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </p>
                            </div>

                            <p className="card-text mb-0" style={{ fontSize: '1rem' }}>
                              <i className="bi bi-award"></i> This special offer has been
                              redeemed. We hope you enjoyed the experience!
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Message if no offers */}
                {pendingOffers.length === 0 && redeemedOffers.length === 0 && (
                  <EmptyOffersMessage />
                )}
              </>
            )}
          </>
        )}
      </div>
    );
  }
}

export default CustomerSpecialOffers;
