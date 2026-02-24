'use client';
import React, { Component } from 'react';
import axios from 'axios';
import moment from 'moment';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import { generateAgreementPDF } from './printAgreement';

const BASEURL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/uploads`;

class AgreementInfo extends Component {
  constructor(props) {
    super(props);

    this.state = {
      agreementRefs: {},
      adminImgExists: null,
      clientImgExists: null,
      loading: true,
      userDetails: {},
      adminAgreementRefs: {},
      userAgreementRefs: {},
    };
  }

  componentDidMount = async () => {
    await this.fetchUserDetails();
    await this.getAdminAgreementRefs();
    await this.getClientAgreementRefs();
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

  getAdminAgreementRefs = async () => {
    try {
      const response = await axios.post('/api/getAgreementRefs');
      this.setState({ adminAgreementRefs: response.data }, () => {
        this.checkIdImageExists('admin');
      });
    } catch (error) {
      console.error('Error fetching agreement info:', error);
    }
  };

  getClientAgreementRefs = async () => {
    try {
      const response = await axios.post('/api/getAgreementRefs', {userId: this.props.loanDetails.clientUsername});
      this.setState({ userAgreementRefs: response.data }, () => {
        this.checkIdImageExists('user');
      });
    } catch (error) {
      console.error('Error fetching agreement info:', error);
    }
  };

  checkIdImageExists = (user) => {
    const key = `${user}AgreementRefs`;
    const { nationalIdImgName } = this.state[key];
    if (!nationalIdImgName) return;

    const imageUrl = `${BASEURL}/${nationalIdImgName}`;

    const img = new Image();
    img.src = imageUrl;

    img.onload = () => {
      if (user.includes('ad')) this.setState({ adminImgExists: true });
      else this.setState({ clientImgExists: true });
    };

    img.onerror = () => {
      if (user.includes('ad')) this.setState({ adminImgExists: false });
      else this.setState({ clientImgExists: false });
    };
  };

  calculateReturnDate = (weeks) => {
    if (!weeks || isNaN(weeks)) {
      return 'Invalid Date';
    }
    const returnDate = moment().add(weeks, 'weeks');
    return returnDate.format('D MMM, YYYY');
  };

  handlePrint = async () => {
    const { adminAgreementRefs, userAgreementRefs, userDetails } = this.state;
    const { loanDetails } = this.props;
    
    await generateAgreementPDF(loanDetails, userDetails, adminAgreementRefs, userAgreementRefs);
  };

  render() {
    const { adminImgExists, clientImgExists, loading, userDetails, adminAgreementRefs, userAgreementRefs } = this.state;
    const { loanDetails } = this.props;

    const returnDate = loanDetails.duration
      ? this.calculateReturnDate(parseInt(loanDetails.duration, 10))
      : 'Invalid Date';

    if (loading) {
      return (
        <div className="container my-4 p-0 text-center">
          <div className="spinner-border text-amber-500 dark:!text-amber-500" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    return (
      <div className="container my-4 p-0">
        <div className="d-flex justify-content-end gap-2 mb-3">
          <button 
            className="btn btn-sm btn-amber-500 dark:!bg-amber-500 dark:!text-white dark:hover:!bg-amber-600 border-0" 
            onClick={this.handlePrint}
          >
            <i className="bi bi-printer-fill me-1"></i> Print
          </button>
          <button 
            className="btn btn-sm btn-outline-secondary dark:!text-gray-300 dark:!border-gray-600" 
            onClick={this.props.onClose}
          >
            <i className="bi bi-x-circle-fill me-1"></i> Close
          </button>
        </div>

        {/* Agreement Card */}
        <div className="card border-0 shadow-sm dark:!bg-gray-800">
          {/* Header with gold theme */}
          <div className="card-header bg-amber-500 dark:!bg-amber-600 text-white py-3 border-0 ">
            <h3 className="h5 text-center mb-0 fw-bold">XANDER CREDITORS</h3>
            <p className="text-center mb-0 small text-amber-100 dark:!text-amber-200">AGREEMENT LETTER</p>
          </div>

          <div className="card-body p-4 dark:!bg-gray-900 rounded">
            {/* Agreement Text */}
            <div className="mb-4">
              <p className="text-justify mb-3 dark:!text-gray-200 dark:!bg-gray-900 p-3 rounded">
                I/WE, <strong className="text-amber-700 dark:!text-amber-400">{loanDetails.clientName}</strong>, saw the need to borrow money from Xander Creditors
                amounting to <strong className="text-amber-700 dark:!text-amber-400">{formatCurrency(loanDetails.loanAmount)}</strong> on{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{formatDate(loanDetails.loanGrantDate)}</strong>, meant to be paid back on{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{returnDate}</strong> in a total of {' '}
                <strong className="text-amber-700 dark:!text-amber-400">{formatCurrency(loanDetails.returnAmount)}</strong> ( <strong className="text-amber-700 dark:!text-amber-400">{loanDetails.interestRate}%</strong> interest) repayable in a space of{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{loanDetails.duration}</strong> {loanDetails.duration > 1 ? 'weeks' : 'week'}.
              </p>
              <p className="text-justify mb-0 dark:!text-gray-200">
                On behalf of Xander Creditors, I, <strong className="text-amber-700 dark:!text-amber-400">{userDetails.fullname}</strong>, on{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{formatDate(loanDetails.loanGrantDate)}</strong>, approved and authorized the payment of{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{formatCurrency(loanDetails.loanAmount)}</strong> to{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{loanDetails.clientName}</strong>, which is to be paid back in full including interest 
                (of <strong className="text-amber-700 dark:!text-amber-400">{loanDetails.interestRate}%</strong>) no later than{' '}
                <strong className="text-amber-700 dark:!text-amber-400">{formatDate(loanDetails.returnDate)}</strong>.
              </p>
            </div>

            {/* ID Images Section */}
            <div className="mt-4">
              <h5 className="h6 fw-bold text-uppercase mb-3 pb-2 border-bottom border-amber-200 dark:!border-amber-700 dark:!text-gray-400">
                <i className="bi bi-card-image me-2 text-amber-500 dark:!text-amber-400"></i>
                National ID Photos
              </h5>
              
              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <div className="bg-light dark:!bg-gray-800 p-3 rounded">
                    <p className="fw-medium mb-2 dark:!text-gray-200">{userDetails.fullname}</p>
                    {adminImgExists ? (
                      <div className="d-flex justify-content-center bg-white dark:!bg-gray-900 p-3 rounded">
                        <img
                          src={`${BASEURL}/${adminAgreementRefs.nationalIdImgName}`}
                          alt="National ID"
                          className="img-fluid rounded"
                          style={{ maxWidth: '300px', height: 'auto', aspectRatio: '4/3', objectFit: 'contain' }}
                        />
                      </div>
                    ) : (
                      <div className="bg-white dark:!bg-gray-900 rounded d-flex align-items-center justify-content-center p-4 border border-dashed dark:!border-gray-600" style={{ minHeight: '180px' }}>
                        <p className="text-muted dark:!text-gray-400 text-center small mb-0">
                          The National ID photo for {userDetails.fullname} is missing or expired.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="col-12 col-md-6">
                  <div className="bg-light dark:!bg-gray-800 p-3 rounded">
                    <p className="fw-medium mb-2 dark:!text-gray-200">{loanDetails.clientName}</p>
                    {clientImgExists ? (
                      <div className="d-flex justify-content-center bg-white dark:!bg-gray-900 p-3 rounded">
                        <img
                          src={`${BASEURL}/${userAgreementRefs.nationalIdImgName}`}
                          alt="National ID"
                          className="img-fluid rounded"
                          style={{ maxWidth: '300px', height: 'auto', aspectRatio: '4/3', objectFit: 'contain' }}
                        />
                      </div>
                    ) : (
                      <div className="bg-white dark:!bg-gray-900 rounded d-flex align-items-center justify-content-center p-4 border border-dashed dark:!border-gray-600" style={{ minHeight: '180px' }}>
                        <p className="text-muted dark:!text-gray-400 text-center small mb-0">
                          Customer National ID Photo is missing or expired.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Signatures Section */}
            <div className="mt-4">
              <h5 className="h6 fw-bold text-uppercase mb-3 pb-2 border-bottom border-amber-200 dark:!border-amber-700 dark:!text-gray-400">
                <i className="bi bi-pencil-square me-2 text-amber-500 dark:!text-amber-400"></i>
                Digital Signatures
              </h5>
              
              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <div className="bg-light dark:!bg-gray-800 p-3 rounded">
                    <p className="fw-medium mb-2 dark:!text-gray-200">{userDetails.fullname}</p>
                    {adminAgreementRefs.signatureData ? (
                      <div className="bg-gray-300 rounded border dark:!border-gray-600 p-3 d-inline-block">
                        <img
                          src={adminAgreementRefs.signatureData}
                          alt="Signature"
                          className="img-fluid"
                          style={{ width: '200px', height: '80px', objectFit: 'contain' }}
                        />
                      </div>
                    ) : (
                      <div className="bg-white dark:!bg-gray-900 rounded d-flex align-items-center justify-content-center border border-dashed dark:!border-gray-600" style={{ width: '200px', height: '80px' }}>
                        <p className="text-muted dark:!text-gray-400 small mb-0">N/A</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="col-12 col-md-6">
                  <div className="bg-light dark:!bg-gray-800 p-3 rounded">
                    <p className="fw-medium mb-2 dark:!text-gray-200">{loanDetails.clientName}</p>
                    {userAgreementRefs.signatureData ? (
                      <div className="bg-gray-300 rounded border dark:!border-gray-600 p-3 d-inline-block">
                        <img
                          src={userAgreementRefs.signatureData}
                          alt="Signature"
                          className="img-fluid"
                          style={{ width: '200px', height: '80px', objectFit: 'contain' }}
                        />
                      </div>
                    ) : (
                      <div className="bg-white dark:!bg-gray-900 rounded d-flex align-items-center justify-content-center border border-dashed dark:!border-gray-600" style={{ width: '200px', height: '80px' }}>
                        <p className="text-muted dark:!text-gray-400 small mb-0">N/A</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="card-footer bg-white dark:!bg-gray-900 border-top-0 text-muted dark:!text-gray-400 small py-3 text-center">
            <i className="bi bi-dot me-1 text-amber-500 dark:!text-amber-400"></i>
            This is a computer generated document. Valid without signature.
          </div>
        </div>
      </div>
    );
  }
}

export default AgreementInfo;