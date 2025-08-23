'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';

const BASEURL = 'https://xandercreditors-backend.onrender.com/uploads';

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
    if (!nationalIdImageName) return;

    const imageUrl = `${BASEURL}/${nationalIdImageName}`;
    const img = new Image();
    img.src = imageUrl;

    img.onload = () => this.setState({ idImageExists: true });
    img.onerror = () => this.setState({ idImageExists: false });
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
            onClick={this.getAgreementInfo}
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
              🏢
            </div>
            <div>
              <h2 className="text-xl font-bold">XANDER CREDITORS</h2>
              <h3 className="text-sm opacity-90">LOAN AGREEMENT</h3>
            </div>
          </div>
          <button 
            className="px-2 rounded-md hover:bg-gray-800 bg-gray-900"
            onClick={this.props.onClose}
          >
            <i className="bi bi-arrow-left mr-2 text-white"></i> Back
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="space-y-6">
            <div>
              <p className="leading-relaxed">
                I/WE, <strong>{agreementInfo.applicantFullName}</strong>, have seen the need to borrow from Xander Creditors
                amounting to <strong>{this.formatCurrency(agreementInfo.loanAmount)}</strong> on{' '}
                <strong>{this.formatDate(agreementInfo.dateApplied)}</strong>, which is to be paid back on{' '}
                <strong>{returnDate}</strong> in a total of (including interest of {agreementInfo.interestRate}%) <strong>{totalRepayable}</strong>.
              </p>
            </div>

            <div className="dark:bg-gray-600 bg-blue-50 p-4 rounded-lg flex gap-3">
              <div className="text-blue-500 text-xl">ℹ️</div>
              <p className="text-sm">
                <strong>Note:</strong> The interest is prone to adjustments upon agreement between Xander Creditors and the
                prospective borrower, respective of the period to be taken for the amount stated earlier to be paid back. I/We
                am/are also aware of Xander Creditors principle of collecting an asset as a collateral for the amount to be
                borrowed.
              </p>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg flex gap-3">
              <div className="text-amber-500 text-xl">⚠️</div>
              <p className="text-sm text-gray-600">
                <strong>Important:</strong> It is a requirement by Xander Creditors that the price of the asset is to either match or
                surpass the amount borrowed when sold. In the case that the Borrower lacks an asset to be presented as a
                collateral, proper procedures are to be discussed and followed by both parties concerned.
              </p>
            </div>
          </div>

          {/* Document Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            {/* National ID Verification */}
            <div className="dark:bg-gray-900 rounded-lg p-4 ">
              <h4 className="font-semibold flex items-center gap-2 mb-4">
                🪪 National ID Verification
              </h4>
              {idImageExists ? (
                <div className="space-y-3">
                  <img
                    src={`${BASEURL}/${agreementInfo.nationalIdImageName}`}
                    alt="National ID"
                    className="w-full max-h-48 object-contain rounded-md border border-gray-300 bg-white p-2"
                  />
                  <div className="flex gap-2 text-sm">
                    <span className="font-medium">ID Number:</span>
                    <span className="text-gray-600">{agreementInfo.nationalId || 'Not provided'}</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-gray-500 border-2 border-dashed border-gray-300 rounded-md">
                  <div className="text-3xl mb-2 opacity-50">🖼️</div>
                  <p className="text-center text-sm">Customer National ID photo is unavailable</p>
                </div>
              )}
            </div>

            {/* Digital Signature */}
            <div className="dark:bg-gray-900 rounded-lg p-4 ">
              <h4 className="font-semibold flex items-center gap-2 mb-4">
                ✍️ Digital Signature
              </h4>
              {agreementInfo.signatureData ? (
                <div>
                  <img
                    src={agreementInfo.signatureData}
                    alt="Signature"
                    className="w-full h-24 object-contain rounded-md border border-gray-300 bg-white p-2"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-gray-500 border-2 border-dashed border-gray-300 rounded-md">
                  <div className="text-3xl mb-2 opacity-50">❌</div>
                  <p className="text-center text-sm">No signature provided</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-center">
          <button 
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            onClick={this.props.onClose}
          >
            ← Back to Applications
          </button>
        </div>
      </div>
    );
  }
}

export default ClientAgreementInfo;