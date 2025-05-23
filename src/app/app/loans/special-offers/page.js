'use client';
import React, { Component } from 'react';
import axios from 'axios';
import EmptyOffersMessage from './noOffers';
import LoanApplicationForm from '../loan-application/loanApplicationForm';
import { handleRedirect } from '../../../../util/redirect';
import DollarWaveLoader from '../../../../util/loaders/loader';
import './specialOffers.css'; // New CSS file for custom styles

class CustomerSpecialOffers extends Component {
  constructor(props) {
    super(props);
    this.state = {
      offers: [],
      loading: true,
      error: null,
      selectedOfferId: null,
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
  
    if (loading) {
      return (
        <div className="special-offers-container">
          <DollarWaveLoader />
        </div>
      );
    }
  
    const pendingOffers = offers.filter((offer) => !offer.isRedeemed);
    const redeemedOffers = offers.filter((offer) => offer.isRedeemed);
  
    return (
      <div className="special-offers-container">
        {selectedOfferId ? (
          <LoanApplicationForm
            offerId={selectedOfferId}
            discount={discount}
            onClose={this.closeLoanApplicationForm}
          />
        ) : (
          <>
            <div className="special-offers-header">
              <h2 className="special-offers-title">
                <i className="bi bi-stars-fill"></i> Special Offers
                <i className="bi bi-stars-fill"></i>
              </h2>
              <div className="special-offers-subtitle">
                Exclusive discounts for your account
              </div>
            </div>
  
            {error ? (
              <div className="special-offers-error">
                <i className="bi bi-exclamation-triangle-fill"></i> {error}
              </div>
            ) : (
              <>
                {/* Pending Offers */}
                {pendingOffers.length > 0 && (
                  <div className="offers-section">
                    <h3 className="offers-section-title">
                      Active Offers <span className="offers-count-badge">{pendingOffers.length}</span>
                    </h3>
                    <div className="offers-grid">
                      {pendingOffers.map((offer, index) => (
                        <div key={index} className="offer-card offer-card-pending">
                          <div className="offer-card-header">
                            <div className="offer-discount-badge">
                              <i className="bi bi-percent"></i> {offer.discount}% OFF
                            </div>
                            <div className="offer-date">
                              <i className="bi bi-calendar"></i> {new Date(offer.offerDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </div>
                          </div>
                          <div className="offer-card-body">
                            <p className="offer-message">
                              <i className="bi bi-gift-fill"></i> Congratulations, {offer.customerName}! 
                              You've earned a special discount on your next loan.
                            </p>
                          </div>
                          <div className="offer-card-footer">
                            <button
                              className="offer-redeem-btn"
                              onClick={() => this.handleRedeemClick(offer.offerId, offer.discount)}
                            >
                              <i className="bi bi-lightning-charge-fill"></i> Redeem Now
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
  
                {/* Redeemed Offers */}
                {redeemedOffers.length > 0 && (
                  <div className="offers-section">
                    <h3 className="offers-section-title">
                      Redeemed Offers <span className="offers-count-badge">{redeemedOffers.length}</span>
                    </h3>
                    <div className="offers-grid">
                      {redeemedOffers.map((offer, index) => (
                        <div key={index} className="offer-card offer-card-redeemed">
                          <div className="offer-card-header">
                            <div className="offer-discount-badge">
                              <i className="bi bi-percent"></i> {offer.discount}% OFF
                            </div>
                            <div className="offer-date">
                              <i className="bi bi-calendar"></i> {new Date(offer.offerDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </div>
                          </div>
                          <div className="offer-card-body">
                            <p className="offer-message">
                              <i className="bi bi-check-circle-fill"></i> You've successfully redeemed this offer. 
                              Thank you for choosing us!
                            </p>
                          </div>
                          <div className="offer-card-footer">
                            <div className="offer-redeemed-tag">
                              <i className="bi bi-check-circle-fill"></i> Redeemed
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
  
                {/* Empty State */}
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