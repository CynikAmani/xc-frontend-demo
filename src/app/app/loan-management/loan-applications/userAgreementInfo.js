'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import AgreementRefs from '../../loans/loan-application/agreementRefs';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';

const BASEURL = 'https://xandercreditors-backend.onrender.com/uploads';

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
    if (!nationalIdImgName) return;

    const imageUrl = `${BASEURL}/${nationalIdImgName}`;
    const img = new Image();
    img.src = imageUrl;

    img.onload = () => this.setState({ idImageExists: true });
    img.onerror = () => this.setState({ idImageExists: false });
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
        <div className="flex flex-col items-center justify-center p-12">
          <BeatLoader color="#6366f1" size={15} />
          <p className="mt-4">Loading agreement details...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <div className="text-red-600 mb-4 text-3xl">⚠️</div>
          <p className="mb-4">{error}</p>
          <button 
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
            onClick={this.componentDidMount}
          >
            Retry
          </button>
        </div>
      );
    }

    return (
      <div className="max-w-6xl mx-auto mt-4 mb-5 dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-indigo-600 text-white p-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-xl">
              📄
            </div>
            <div>
              <h2 className="text-xl font-bold">XANDER CREDITORS</h2>
              <h3 className="text-sm opacity-90">LOAN APPROVAL AGREEMENT</h3>
            </div>
          </div>
          <button 
            className="px-2 rounded-md hover:bg-gray-800 bg-gray-900"
            onClick={onClose}
          >
            <i className="bi bi-arrow-left mr-2 text-white"></i> Back
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="space-y-6">
            <div>
              <p className="leading-relaxed">
                On behalf of Xander Creditors, I, <strong>{userDetails.fullname}</strong>, on <strong>{formatDate(new Date())}</strong>, 
                hereby approve and authorize the payment of <strong>{formatCurrency(loanDetails.loanAmount)}</strong> to <strong>{loanDetails.clientName}</strong>, 
                which is to be paid back in full including interest (of <strong>{loanDetails.interestRate}%</strong>) no later than <strong>{returnDate}</strong>.
              </p>
            </div>

            {/* Document Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {/* National ID Verification */}
              <div className="dark:bg-gray-900 rounded-lg p-4">
                <h4 className="font-semibold flex items-center gap-2 mb-4">
                  🪪 Your National ID
                </h4>
                {idImageExists ? (
                  <div className="space-y-3">
                    <img
                      src={`${BASEURL}/${agreementRefs.nationalIdImgName}`}
                      alt="National ID"
                      className="w-full max-h-48 object-contain rounded-md border border-gray-300 bg-white p-2"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-gray-500 border-2 border-dashed border-gray-300 rounded-md">
                    <div className="text-3xl mb-2 opacity-50">🖼️</div>
                    <p className="text-center text-sm">National ID photo is required</p>
                  </div>
                )}
              </div>

              {/* Digital Signature */}
              <div className="dark:bg-gray-900 rounded-lg p-4">
                <h4 className="font-semibold flex items-center gap-2 mb-4">
                  ✍️ Your Digital Signature
                </h4>
                {agreementRefs.signatureData ? (
                  <div>
                    <img
                      src={agreementRefs.signatureData}
                      alt="Signature"
                      className="w-full h-24 object-contain rounded-md border border-gray-300 bg-white p-2"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-gray-500 border-2 border-dashed border-gray-300 rounded-md">
                    <div className="text-3xl mb-2 opacity-50">❌</div>
                    <p className="text-center text-sm">Signature is required</p>
                  </div>
                )}
              </div>
            </div>

            {idImageExists && agreementRefs.signatureData ? (
              <div className="flex justify-center mt-6">
                <button 
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  onClick={this.handleConfirm}
                >
                  ✅ Confirm Approval
                </button>
              </div>
            ) : (
              <div className="space-y-4 mt-6">
                <div className="dark:bg-gray-700 p-4 rounded-lg flex items-center gap-3">
                  <div className="text-blue-500 text-xl">ℹ️</div>
                  <p className="text-sm">
                    <strong className='font-4xl'>Action Required:</strong> Please upload a clear photo of your National ID and provide your digital signature below to proceed with the loan approval.
                  </p>
                </div>
                <AgreementRefs onReload={this.getAgreementRefs} />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-center">
          <button 
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            onClick={onClose}
          >
            ← Cancel Approval
          </button>
        </div>
      </div>
    );
  }
}

export default AgreementInfo;