'use client';
import React, { Component } from 'react';
import AgreementRefs from './agreementRefs';
import axios from 'axios';

const BASEURL = 'https://xandercreditors-backend.onrender.com';

class AgreementInfo extends Component {
  constructor(props) {
    super(props);

    this.state = {
      agreementInfo: {},
      idImageExists: null,  // To track if ID image exists
      loading: true,        // Loading state for user feedback
    };

    this.agreementRefsSection = React.createRef(); // Reference to AgreementRefs section
  }

  componentDidMount = () => {
    this.getAgreementInfo();
  };

  getAgreementInfo = async () => {
    try {
      const response = await axios.post('/api/getAgreementInfo', { loanApplicationId: this.props?.loanApplicationId });
      this.setState({ agreementInfo: response.data, loading: false }, () => {
        // After agreement info is fetched, check if ID image exists
        this.checkIdImageExists();
      });
    } catch (error) {
      console.error("Error fetching agreement info", error);
      this.setState({ loading: false });
    }
  };

  checkIdImageExists = () => {
    const { nationalIdImageName } = this.state.agreementInfo;
    if (nationalIdImageName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImageName}`;
      axios.head(imageUrl)
        .then(() => {
          this.setState({ idImageExists: true });
        })
        .catch(() => {
          this.setState({ idImageExists: false }, this.scrollToRefsSection); // Scroll if ID is missing
        });
    } else {
      this.setState({ idImageExists: false }, this.scrollToRefsSection); // Scroll if ID is missing
    }
  };

  scrollToRefsSection = () => {
    if (this.agreementRefsSection.current) {
      this.agreementRefsSection.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  formatCurrency = (amount) => {
    return `MWK${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  formatDate = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  calculateReturnDate = (date, weeks) => {
    const appliedDate = new Date(date);
    appliedDate.setDate(appliedDate.getDate() + weeks * 7);
    return appliedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  render() {
    const { agreementInfo, idImageExists, loading } = this.state;
    const returnDate = this.calculateReturnDate(agreementInfo.dateApplied, agreementInfo.numWeeks);
    const totalRepayable = this.formatCurrency(
      Number(agreementInfo.loanAmount) +
      (Number(agreementInfo.loanAmount) * Number(agreementInfo.interestRate)) / 100
    );

    if (loading) {
      // Full component loading state
      return (
        <div className="container my-4 p-0 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    return (
      <div className="container my-4 p-0 pb-5">
        <div className="text-center">
          <h3 className='h5'>XANDER CREDITORS</h3>
          <h5>AGREEMENT LETTER</h5>
        </div>
        <div className="mt-4">
          <p className='mb-2 text-justified'>
            I/WE, <strong>{agreementInfo.applicantFullName}</strong>, have seen the need to borrow money from Xander Creditors
            amounting to <strong>{this.formatCurrency(agreementInfo.loanAmount)}</strong> on{' '}
            <strong>{this.formatDate(agreementInfo.dateApplied)}</strong>, which is to be paid back on{' '}
            <strong>{returnDate}</strong> in a total of (including interest of {agreementInfo.interestRate}%) <strong>{totalRepayable}</strong>.
          </p>
          <p className='mb-2 text-justified'>
            <strong>NB:</strong> The interest is prone to adjustments upon agreement between Xander Creditors and the
            prospective borrower, respective of the period to be taken for the amount stated earlier to be paid back. I/We
            am/are also aware of Xander Creditors principle of collecting an asset as a collateral for the amount to be
            borrowed.
          </p>
          <p className='text-justified'>
            <strong>NB:</strong> It is a requirement by Xander Creditors that the price of the asset is to either match or
            surpass the amount borrowed when sold. In the case that the Borrower lacks an asset to be presented as a
            collateral, proper procedures are to be discussed and followed by both parties concerned.
          </p>
        </div>

        {/* ID Image and Signature Section */}
        <div className="mt-4">
          <div className="row justify-content-center">
            <div className="col-12 col-md-6 mb-3 border border-secondary p-2 rounded">
              <h6 className='h6 mb-2'>Your National ID Photo:</h6>
              {idImageExists ? (
                <img
                  src={`${BASEURL}/var/data/uploads/${agreementInfo.nationalIdImageName}`}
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
                  <p className='alert alert-danger'>Your National ID should be uploaded for your loan to be processed</p>
                </div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <h6 className='h6 mb-2'>Your Digital Signature:</h6>
              {agreementInfo.signatureData ? (
                <img
                  src={agreementInfo.signatureData}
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
                <p className='text-sm alert alert-danger'>Please provide your signature for your loan to be processed</p>
              )}
            </div>
          </div>
        </div>

        {
          idImageExists && 
          <div className='container mt-4'>
            <button className="btn btn-primary w-100" onClick={this.props.toggleAgreementInfo}>
              <i className="bi bi-check-circle"></i> Confirm
            </button>
          </div>
        }

        {
          !idImageExists ? (
           <>
            <div className="mt-5">
              Kindly upload a clear photo of your National ID and provide your signature below.
            </div>
            <p className="text-sm text-secondary">
            <strong>Note:</strong> As part of our policy, you may be requested to provide this information again periodically for verification purposes.
            </p>
            {/* Scrollable AgreementRefs Section */}
            <div ref={this.agreementRefsSection}>
              <AgreementRefs onReload={this.getAgreementInfo} /> 
            </div>
          </>
         ) : null
        }
      </div>
    );
  }
}

export default AgreementInfo;
