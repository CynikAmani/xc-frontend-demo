'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import AgreementRefs from '../loans/loan-application/agreementRefs';

const BASEURL = 'https://xandercreditors-backend.onrender.com/uploads';

class UpdateUserRefs extends Component {
  constructor(props) {
    super(props);
    this.state = {
      nationalIdImgName: null,
      signatureData: null,
      idImageExists: true,
      loading: true,
      error: null,
      viewMode: 'view'
    };
  }

  componentDidMount = () => {
    this.getAgreementRefs();
  };

  getAgreementRefs = async () => {
    try {
      const { data } = await axios.post('/api/getAgreementRefs');
      const { nationalIdImgName, signatureData } = data;

      this.setState({ nationalIdImgName, signatureData, loading: false, error: null });
    } catch (error) {
      console.error('Error fetching agreement references', error);
      this.setState({ 
        loading: false,
        error: 'Failed to load agreement references. Please try again.'
      });
    }
  };

  toggleViewMode = (mode) => {
    this.setState({ viewMode: mode });
  };

  render() {
    const { nationalIdImgName, signatureData, idImageExists, loading, error, viewMode } = this.state;

    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-12">
          <BeatLoader color="#6366f1" size={15} />
          <p className="mt-4 text-gray-600 dark:text-gray-300 text-center text-base">
            Loading your agreement references...
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center text-center p-8 dark:bg-gray-900 rounded-lg shadow-md">
          <i className="bi bi-exclamation-triangle-fill text-red-500 dark:text-red-400 text-4xl"></i>
          <p className="mt-4 text-gray-700 dark:text-gray-200">{error}</p>
          <button 
            className="mt-6 flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-md hover:bg-indigo-700 dark:hover:bg-indigo-500"
            onClick={this.getAgreementRefs}
          >
            <i className="bi bi-arrow-clockwise"></i> Try Again
          </button>
        </div>
      );
    }

    return (
      <div className="bg-gray-50 dark:bg-gray-900 rounded-xl shadow-lg p-6 sm:p-8 w-full max-w-6xl mx-auto transition-colors">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <i className="bi bi-file-earmark-text text-indigo-600 dark:text-indigo-400 text-xl"></i>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-gray-100">
              Your Agreement References
            </h2>
          </div>
          <button 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            onClick={this.props.onClose}
          >
            <i className="bi bi-x-lg text-lg"></i>
          </button>
        </div>

        {/* Toggle Buttons */}
        <div className="flex flex-row gap-3 mb-8">
          <button
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md border transition
              ${viewMode === 'view' 
                ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500' 
                : 'dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            onClick={() => this.toggleViewMode('view')}
          >
            <i className="bi bi-eye-fill"></i> View References
          </button>
          <button
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md border transition
              ${viewMode === 'update' 
                ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500' 
                : 'dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            onClick={() => this.toggleViewMode('update')}
          >
            <i className="bi bi-pencil-fill"></i> Update References
          </button>
        </div>


        {/* View Section */}
        {viewMode === 'view' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* National ID Card */}
            <div className="dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 shadow-sm">
              <h3 className="text-lg font-medium flex items-center gap-2 text-gray-900 dark:text-gray-100">
                <i className="bi bi-person-badge text-indigo-500 dark:text-gray-100"></i> National ID
              </h3>
              {nationalIdImgName ? (
                <div className="mt-4 dark:bg-gray-500 rounded-md">
                  <img
                    src={`${BASEURL}/${nationalIdImgName}`}
                    alt="National ID"
                    className="w-full max-h-80 object-contain rounded-md border border-gray-200 dark:border-gray-700"
                    onLoad={() => this.setState({ idImageExists: true })}
                    onError={() => this.setState({ idImageExists: false })}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 mt-4 py-10 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-900">
                  <i className="bi bi-image-alt text-3xl"></i>
                  <p className="mt-3 text-sm">No National ID uploaded</p>
                </div>
              )}

              {!idImageExists && nationalIdImgName && (
                <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 mt-4 py-10 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-900">
                  <i className="bi bi-exclamation-triangle text-3xl"></i>
                  <p className="mt-3 text-sm">Failed to load National ID image</p>
                </div>
              )}
            </div>

            {/* Signature Card */}
            <div className="dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-5 shadow-sm">
              <h3 className="text-lg font-medium flex items-center gap-2 text-gray-900 dark:text-gray-100">
                <i className="bi bi-pen text-indigo-500 dark:text-gray-100"></i> Digital Signature
              </h3>
              {signatureData ? (
                <div className="mt-4 bg-gray-100 rounded-md">
                  <img
                    src={signatureData}
                    alt="Signature"
                    className="w-full max-h-56 object-contain rounded-md border border-gray-200 dark:border-gray-700"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 mt-4 py-10 border border-gray-200 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-900">
                  <i className="bi bi-x-circle text-3xl"></i>
                  <p className="mt-3 text-sm">No signature provided</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Update Section */
          <div className="space-y-6">
            <div className="flex items-start gap-3 bg-yellow-100 dark:bg-yellow-900/70 text-yellow-900 dark:text-yellow-200 p-4 rounded-md text-sm">
              <i className="bi bi-exclamation-circle-fill text-lg"></i>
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
