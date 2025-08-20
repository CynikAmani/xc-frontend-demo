'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import AgreementRefs from '../../loans/loan-application/agreementRefs';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import './agreementInfo.css';

const BASEURL = 'https://xandercreditors-backend.onrender.com'; //this is production backend server BASEURL

class AgreementInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      agreementRefs: {},
      idImageExists: null,
      loading: true,
      userDetails: {},
      error: null
    };
  }

  componentDidMount = async () => {
    try {
      await this.fetchUserDetails();
      await this.getAgreementRefs();
      this.setState({ loading: false });
    } catch (error) {
      this.setState({ 
        loading: false,
        error: 'Failed to load agreement information. Please try again.'
      });
    }
  };

  fetchUserDetails = async () => {
    try {
      const response = await axios.get('/api/getUserDetails');
      this.setState({ userDetails: response.data });
    } catch (error) {
      console.error('Error fetching user details:', error);
      throw error;
    }
  };

  getAgreementRefs = async () => {
    try {
      const response = await axios.post('/api/getAgreementRefs');
      this.setState({ agreementRefs: response.data }, this.checkIdImageExists);
    } catch (error) {
      console.error('Error fetching agreement info:', error);
    }
  };

  checkIdImageExists = () => {
    const { nationalIdImgName } = this.state.agreementRefs;
    if (nationalIdImgName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImgName}`;
      axios.head(imageUrl)
        .then(() => this.setState({ idImageExists: true }))
        .catch(() => this.setState({ idImageExists: false }));
    }
  };

  calculateReturnDate = (weeks) => {
    if (!weeks || isNaN(weeks)) return 'Invalid Date';
    const date = new Date();
    date.setDate(date.getDate() + weeks * 7);
    return formatDate(date);
  };

  handleConfirm = () => {
    this.props.ok();
    this.props.onClose();
  };

  render() {
    const { agreementRefs, idImageExists, loading, userDetails, error } = this.state;

    const { loanDetails, onClose } = this.props;
    const returnDate = this.calculateReturnDate(loanDetails?.numWeeks);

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
            onClick={this.componentDidMount}
          >
            <i className="bi bi-arrow-clockwise"></i> Retry
          </button>
        </div>
      );
    }

    return (
      <div className="agreement-container mt-2">
        <div className="agreement-header">
          <div className="header-content">
            <div className="company-logo">
              <i className="bi bi-file-earmark-text"></i>
            </div>
            <div className="header-text">
              <h2>XANDER CREDITORS</h2>
              <h3>LOAN APPROVAL AGREEMENT</h3>
            </div>
          </div>
          <button 
            className="close-btn"
            onClick={onClose}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="agreement-body">
          <div className="agreement-content">
            <div className="agreement-section">
              <p>
                On behalf of Xander Creditors, I, <strong>{userDetails.fullname}</strong>, on <strong>{formatDate(new Date())}</strong>, 
                hereby approve and authorize the payment of <strong>{formatCurrency(loanDetails.loanAmount)}</strong> to <strong>{loanDetails.clientName}</strong>, 
                which is to be paid back in full including interest (of <strong>{loanDetails.interestRate}%</strong>) no later than <strong>{returnDate}</strong>.
              </p>
            </div>

            <div className="document-section">
              <div className="document-card">
                <h4 className="document-title">
                  <i className="bi bi-person-badge"></i> Your National ID
                </h4>
                {idImageExists ? (
                  <div className="document-content">
                    <img
                      src={`${BASEURL}/var/data/uploads/${agreementRefs.nationalIdImgName}`}
                      alt="National ID"
                      className="document-image"
                    />
                  </div>
                ) : (
                  <div className="document-missing">
                    <i className="bi bi-image-alt"></i>
                    <p>National ID photo is required</p>
                  </div>
                )}
              </div>

              <div className="document-card">
                <h4 className="document-title">
                  <i className="bi bi-pen"></i> Your Digital Signature
                </h4>
                {agreementRefs.signatureData ? (
                  <div className="document-content">
                    <img
                      src={agreementRefs.signatureData}
                      alt="Signature"
                      className="signature-image"
                    />
                  </div>
                ) : (
                  <div className="document-missing">
                    <i className="bi bi-x-circle"></i>
                    <p>Signature is required</p>
                  </div>
                )}
              </div>
            </div>

            {idImageExists && agreementRefs.signatureData ? (
              <div className="action-buttons">
                <button 
                  className="confirm-btn"
                  onClick={this.handleConfirm}
                >
                  <i className="bi bi-check-circle"></i> Confirm Approval
                </button>
              </div>
            ) : (
              <div className="upload-section">
                <div className="note-box">
                  <i className="bi bi-exclamation-circle-fill"></i>
                  <p>
                    <strong>Action Required:</strong> Please upload a clear photo of your National ID and provide your digital signature below to proceed with the loan approval.
                  </p>
                </div>
                <AgreementRefs onReload={this.getAgreementRefs} />
              </div>
            )}
          </div>
        </div>

        <div className="agreement-footer">
          <button 
            className="close-btn-secondary"
            onClick={onClose}
          >
            <i className="bi bi-arrow-left"></i> Cancel Approval
          </button>
        </div>
      </div>
    );
  }
}

export default AgreementInfo;