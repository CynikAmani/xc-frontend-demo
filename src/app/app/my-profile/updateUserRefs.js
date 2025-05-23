'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import AgreementRefs from '../loans/loan-application/agreementRefs';
import './updateUserRefs.css';

const BASEURL = 'https://xandercreditors-backend.onrender.com';

class UpdateUserRefs extends Component {
  constructor(props) {
    super(props);
    this.state = {
      nationalIdImgName: null,
      signatureData: null,
      idImageExists: false,
      loading: true,
      error: null,
      viewMode: 'view' // 'view' or 'update'
    };
  }

  componentDidMount = () => {
    this.getAgreementRefs();
  };

  getAgreementRefs = async () => {
    try {
      const response = await axios.post('/api/getAgreementRefs');
      const { nationalIdImgName, signatureData } = response.data;

      this.setState(
        {
          nationalIdImgName,
          signatureData,
          loading: false,
          error: null
        },
        this.checkIdImageExists
      );
    } catch (error) {
      console.error('Error fetching agreement references', error);
      this.setState({ 
        loading: false,
        error: 'Failed to load agreement references. Please try again.'
      });
    }
  };

  checkIdImageExists = () => {
    const { nationalIdImgName } = this.state;
    if (nationalIdImgName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImgName}`;
      axios.head(imageUrl)
        .then(() => this.setState({ idImageExists: true }))
        .catch(() => this.setState({ idImageExists: false }));
    }
  };

  toggleViewMode = (mode) => {
    this.setState({ viewMode: mode });
  };

  render() {
    const { 
      nationalIdImgName, 
      signatureData, 
      idImageExists, 
      loading, 
      error,
      viewMode 
    } = this.state;

    if (loading) {
      return (
        <div className="loading-container">
          <BeatLoader color="#6366f1" size={15} />
          <p>Loading your agreement references...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-container">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <p>{error}</p>
          <button 
            className="retry-btn"
            onClick={this.getAgreementRefs}
          >
            <i className="bi bi-arrow-clockwise"></i> Try Again
          </button>
        </div>
      );
    }

    return (
      <div className="update-refs-container mt-3">
        <div className="header-section">
          <div className="header-content">
            <i className="bi bi-file-earmark-text"></i>
            <h2>Your Agreement References</h2>
          </div>
          <button 
            className="close-btn"
            onClick={this.props.onClose}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'view' ? 'active' : ''}`}
            onClick={() => this.toggleViewMode('view')}
          >
            <i className="bi bi-eye-fill"></i> View References
          </button>
          <button
            className={`toggle-btn ${viewMode === 'update' ? 'active' : ''}`}
            onClick={() => this.toggleViewMode('update')}
          >
            <i className="bi bi-pencil-fill"></i> Update References
          </button>
        </div>

        {viewMode === 'view' ? (
          <div className="view-section">
            <div className="document-card">
              <h3 className="document-title">
                <i className="bi bi-person-badge"></i> National ID
              </h3>
              {idImageExists ? (
                <div className="document-preview">
                  <img
                    src={`${BASEURL}/var/data/uploads/${nationalIdImgName}`}
                    alt="National ID"
                    className="document-image"
                  />
                </div>
              ) : (
                <div className="document-missing">
                  <i className="bi bi-image-alt"></i>
                  <p>No National ID uploaded</p>
                </div>
              )}
            </div>

            <div className="document-card">
              <h3 className="document-title">
                <i className="bi bi-pen"></i> Digital Signature
              </h3>
              {signatureData ? (
                <div className="signature-preview">
                  <img
                    src={signatureData}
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

            <div className="info-note">
              <i className="bi bi-info-circle-fill"></i>
              <p>Switch to <strong><em>Update References</em></strong> to modify your National ID or Signature</p>
            </div>
          </div>
        ) : (
          <div className="update-section">
            <div className="update-instructions">
              <i className="bi bi-exclamation-circle-fill"></i>
              <p>
                <strong>Important:</strong> Please upload a clear photo of your National ID and provide your digital signature.
                These references are required for all loan applications.
              </p>
            </div>
            <AgreementRefs onReload={this.getAgreementRefs} />
          </div>
        )}
      </div>
    );
  }
}

export default UpdateUserRefs;