'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import './clientAgreementInfo.css';

const BASEURL = 'https://xandercreditors-backend.onrender.com';

class ClientAgreementInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      agreementInfo: {},
      idImageExists: null,
      loading: true,
      error: null
    };
  }

  componentDidMount = () => {
    this.getAgreementInfo();
  };

  getAgreementInfo = async () => {
    try {
      const response = await axios.post('/api/getApplicantAgreementInfo', this.props.payload);
      this.setState({ 
        agreementInfo: response.data, 
        loading: false 
      }, this.checkIdImageExists);
    } catch (error) {
      console.error("Error fetching agreement info", error);
      this.setState({ 
        loading: false,
        error: 'Failed to load agreement information. Please try again.' 
      });
    }
  };

  checkIdImageExists = () => {
    const { nationalIdImageName } = this.state.agreementInfo;
    if (nationalIdImageName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImageName}`;
      axios.head(imageUrl)
        .then(() => this.setState({ idImageExists: true }))
        .catch(() => this.setState({ idImageExists: false }));
    }
  };

  formatCurrency = (amount) => {
    return `MWK${Number(amount).toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  formatDate = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  calculateReturnDate = (date, weeks) => {
    const appliedDate = new Date(date);
    appliedDate.setDate(appliedDate.getDate() + weeks * 7);
    return this.formatDate(appliedDate);
  };

  render() {
    const { agreementInfo, idImageExists, loading, error } = this.state;
    const returnDate = this.calculateReturnDate(agreementInfo.dateApplied, agreementInfo.numWeeks);
    const totalRepayable = this.formatCurrency(
      Number(agreementInfo.loanAmount) +
      (Number(agreementInfo.loanAmount) * Number(agreementInfo.interestRate)) / 100
    );

    if (loading) {
      return (
        <div className="agreement-loading">
          <BeatLoader color="#6366f1" size={15} />
          <p>Loading agreement details...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="agreement-error">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <p>{error}</p>
          <button 
            className="retry-btn"
            onClick={this.getAgreementInfo}
          >
            <i className="bi bi-arrow-clockwise"></i> Retry
          </button>
        </div>
      );
    }

    return (
      <div className="agreement-container">
        <div className="agreement-header">
          <div className="header-content">
            <div className="company-logo">
              <i className="bi bi-building"></i>
            </div>
            <div className="header-text">
              <h2>XANDER CREDITORS</h2>
              <h3>LOAN AGREEMENT</h3>
            </div>
          </div>
          <button 
            className="close-btn"
            onClick={this.props.onClose}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="agreement-body">
          <div className="agreement-content">
            <div className="agreement-section">
              <p>
                I/WE, <strong>{agreementInfo.applicantFullName}</strong>, have seen the need to borrow from Xander Creditors
                amounting to <strong>{this.formatCurrency(agreementInfo.loanAmount)}</strong> on{' '}
                <strong>{this.formatDate(agreementInfo.dateApplied)}</strong>, which is to be paid back on{' '}
                <strong>{returnDate}</strong> in a total of (including interest of {agreementInfo.interestRate}%) <strong>{totalRepayable}</strong>.
              </p>
            </div>

            <div className="agreement-section">
              <div className="note-box">
                <i className="bi bi-exclamation-circle-fill"></i>
                <p>
                  <strong>Note:</strong> The interest is prone to adjustments upon agreement between Xander Creditors and the
                  prospective borrower, respective of the period to be taken for the amount stated earlier to be paid back. I/We
                  am/are also aware of Xander Creditors principle of collecting an asset as a collateral for the amount to be
                  borrowed.
                </p>
              </div>
            </div>

            <div className="agreement-section">
              <div className="note-box warning">
                <i className="bi bi-exclamation-triangle-fill"></i>
                <p>
                  <strong>Important:</strong> It is a requirement by Xander Creditors that the price of the asset is to either match or
                  surpass the amount borrowed when sold. In the case that the Borrower lacks an asset to be presented as a
                  collateral, proper procedures are to be discussed and followed by both parties concerned.
                </p>
              </div>
            </div>
          </div>

          <div className="document-section">
            <div className="document-card">
              <h4 className="document-title">
                <i className="bi bi-person-badge"></i> National ID Verification
              </h4>
              {idImageExists ? (
                <div className="document-content">
                  <img
                    src={`${BASEURL}/var/data/uploads/${agreementInfo.nationalIdImageName}`}
                    alt="National ID"
                    className="document-image"
                  />
                  <div className="document-meta">
                    <span className="document-label">ID Number:</span>
                    <span className="document-value">{agreementInfo.nationalId || 'Not provided'}</span>
                  </div>
                </div>
              ) : (
                <div className="document-missing">
                  <i className="bi bi-image-alt"></i>
                  <p>Customer National ID photo is unavailable</p>
                </div>
              )}
            </div>

            <div className="document-card">
              <h4 className="document-title">
                <i className="bi bi-pen"></i> Digital Signature
              </h4>
              {agreementInfo.signatureData ? (
                <div className="document-content">
                  <img
                    src={agreementInfo.signatureData}
                    alt="Signature"
                    className="signature-image"
                  />
                </div>
              ) : (
                <div className="document-missing">
                  <i className="bi bi-x-circle"></i>
                  <p>No signature provided</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="agreement-footer">
          <button 
            className="close-full-btn"
            onClick={this.props.onClose}
          >
            <i className="bi bi-arrow-left"></i> Back to Applications
          </button>
        </div>
      </div>
    );
  }
}

export default ClientAgreementInfo;