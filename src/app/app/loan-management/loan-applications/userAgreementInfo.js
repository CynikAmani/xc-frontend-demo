'use client';
import React, { Component } from 'react';
import AgreementRefs from '../../loans/loan-application/agreementRefs';
import axios from 'axios';
import moment from 'moment'; // Import Moment.js
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';

const BASEURL = 'https://xandercreditors-backend.onrender.com';

class AgreementInfo extends Component {
  constructor(props) {
    super(props);

    this.state = {
      agreementRefs: {},
      idImageExists: null, // To track if ID image exists
      loading: true,       // Loading state for the whole component
      userDetails: {}
    };
  }

  componentDidMount = async () => {
    await this.fetchUserDetails();
    await this.getAgreementRefs();
    this.setState({loading: false})
  };

  fetchUserDetails = async () => {
    try {
      const response = await axios.get('/api/getUserDetails');
      this.setState({ userDetails: response.data });
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  };

  getAgreementRefs = async () => {
    try {
      const response = await axios.post('/api/getAgreementRefs');
      this.setState({ agreementRefs: response.data }, () => {
        this.checkIdImageExists();
      });
    } catch (error) {
      console.error('Error fetching agreement info:', error);
    }
  };

  checkIdImageExists = () => {
    const { nationalIdImgName } = this.state.agreementRefs;
    if (nationalIdImgName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImgName}`;
      axios.head(imageUrl)
        .then(() => {
          this.setState({ idImageExists: true });
        })
        .catch(() => {
          this.setState({ idImageExists: false });
        });
    }
  };

  calculateReturnDate = (weeks) => {
    if (!weeks || isNaN(weeks)) {
      return 'Invalid Date'; // Handle invalid inputs gracefully
    }
    const returnDate = moment().add(weeks, 'weeks'); // Add weeks using Moment.js
    return returnDate.format('D MMM, YYYY'); // Format the date as desired
  };

  render() {
    const { agreementRefs, idImageExists, loading, userDetails } = this.state;
    const { loanDetails } = this.props;

    // Calculate return date based on loan details
    const returnDate = loanDetails.duration
      ? this.calculateReturnDate(parseInt(loanDetails.duration, 10))
      : 'Invalid Date';

    // Show loading spinner until all data is loaded
    if (loading) {
      return (
        <div className="container my-4 p-0 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    return (
      <div className="container my-4 p-0">
        <div className='container d-flex justify-content-end'>
            <span className='btn btn-sm btn-outline-danger' onClick={this.props.onClose}><i className='bi bi-x-circle-fill'></i> Close</span>
        </div>
        <div className="text-center">
          <h3 className='h5'>XANDER CREDITORS</h3>
          <h5>AGREEMENT LETTER</h5>
        </div>
        <div className="mt-4">
          <p className='mb-2 text-justified'>
            On behalf of Xander Creditors, I, <strong>{userDetails.fullname}</strong>, on <strong>{formatDate(new Date())}</strong>, 
            hereby approve and authorize the payment of <strong>{formatCurrency(loanDetails.loanAmount)}</strong> to <strong>{loanDetails.clientName}</strong>, 
            which is to be paid back in full including interest (of <strong>{loanDetails.interestRate}%</strong>) no later than <strong>{returnDate}</strong>.
          </p>
        </div>

        {/* ID Image and Signature Section */}
        <div className="mt-4">
          <div className="row justify-content-center">
            <div className="col-12 col-md-6 mb-3 border border-secondary p-2 rounded">
              <h6 className='h6 mb-2'>Your National ID Photo:</h6>
              {idImageExists ? (
                <img
                  src={`${BASEURL}/var/data/uploads/${agreementRefs.nationalIdImgName}`}
                  alt="National ID"
                  className="img-fluid rounded"
                  style={{
                    width: '100%',
                    maxWidth: '400px',
                    height: 'auto',
                  }}
                />
              ) : (
                <div style={{ width: '100%', height: '150px', border: '1px dashed #ccc', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <p>Customer's National ID should be uploaded</p>
                </div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <h6 className='h6 mb-2'>Your Digital Signature:</h6>
              {agreementRefs.signatureData ? (
                <img
                  src={agreementRefs.signatureData}
                  alt="Signature"
                  className="img-fluid bg-light"
                  style={{
                    width: '250px',
                    height: '100px',
                    border: '1px solid #ccc',
                    padding: '5px',
                  }}
                />
              ) : (
                <p>N/A</p>
              )}
            </div>
          </div>
        </div>

        {idImageExists && (
          <div className='container mt-4'>
            <button className="btn btn-primary w-100" onClick={() => { this.props.ok(); this.props.onClose(); }}>
              <i className="bi bi-check-circle"></i> Confirm
            </button>
          </div>
        )}

        {!idImageExists && !loading && (
          <>
            <div className="mt-5">
              Kindly upload a clear photo of your National ID and provide your signature below.
            </div>
            <p className="text-sm text-secondary">
              <strong>Note:</strong> As part of the policy, you may be requested to provide this information again periodically.
            </p>
            <AgreementRefs onReload={this.getAgreementRefs} />
          </>
        )}
      </div>
    );
  }
}

export default AgreementInfo;
