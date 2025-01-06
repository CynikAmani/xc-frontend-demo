'use client';
import React, { Component } from 'react';
import axios from 'axios';
import moment from 'moment'; // Import Moment.js
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import jsPDF from 'jspdf';

const BASEURL = 'https://xandercreditors-backend.onrender.com';

class AgreementInfo extends Component {
  constructor(props) {
    super(props);

    this.state = {
      agreementRefs: {},
      adminImgExists: null, // To track if ID image exists
      clientImgExists: null,
      loading: true,       // Loading state for the whole component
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
    if (nationalIdImgName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImgName}`;
      axios.head(imageUrl)
        .then(() => {
          if(user.includes('ad'))
            this.setState({ adminImgExists: true });
          else
            this.setState({ clientImgExists: true });
        })
        .catch(() => {
          if(user.includes('ad'))
            this.setState({ adminImgExists: false });
          else
            this.setState({ clientImgExists: false });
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





  handlePrint = () => {
    const { adminAgreementRefs, userAgreementRefs, userDetails } = this.state;
    const { loanDetails } = this.props;
    const returnDate = loanDetails.duration
      ? this.calculateReturnDate(parseInt(loanDetails.duration, 10))
      : 'Invalid Date';

    const doc = new jsPDF();

    // Header
    doc.setFontSize(18);
    doc.text('XANDER CREDITORS', 105, 20, null, null, 'center');
    doc.setFontSize(16);
    doc.text('AGREEMENT LETTER', 105, 30, null, null, 'center');

    // Agreement Details
    doc.setFontSize(12);
    doc.text(
      `I/WE, ${loanDetails.clientName}, saw the need to borrow money from Xander Creditors amounting to ${formatCurrency(
        loanDetails.loanAmount
      )} on ${formatDate(loanDetails.loanGrantDate)}, which is to be paid back on ${returnDate} in a total of (including interest of ${
        loanDetails.interestRate
      }%) ${formatCurrency(loanDetails.returnAmount)} repayable in a space of ${loanDetails.duration} ${
        loanDetails.duration > 1 ? 'weeks' : 'week'
      }.`,
      10,
      50,
      { maxWidth: 190 }
    );
    doc.text(
      `On behalf of Xander Creditors, I, ${userDetails.fullname}, on ${formatDate(
        loanDetails.loanGrantDate
      )}, approved and authorized the payment of ${formatCurrency(loanDetails.loanAmount)} to ${
        loanDetails.clientName
      }, which is to be paid back in full including interest (of ${loanDetails.interestRate}%) no later than ${returnDate}.`,
      10,
      80,
      { maxWidth: 190 }
    );

    // National ID Photos and Signatures
    const adminIdPath = `${BASEURL}/var/data/uploads/${adminAgreementRefs.nationalIdImgName}`;
    const clientIdPath = `${BASEURL}/var/data/uploads/${userAgreementRefs.nationalIdImgName}`;
    const adminSignature = adminAgreementRefs.signatureData;
    const clientSignature = userAgreementRefs.signatureData;

    const loadImage = async (src, x, y, width, height) => {
      const img = new Image();
      img.src = src;
      return new Promise((resolve) => {
        img.onload = () => {
          doc.addImage(img, 'JPEG', x, y, width, height);
          resolve();
        };
        img.onerror = resolve; // Skip if the image fails
      });
    };

    const generateDocument = async () => {
      // Admin National ID
      doc.text(`${userDetails.fullname}`, 15, 105);
      await loadImage(adminIdPath, 15, 110, 80, 65); // Slightly increased width and height
      

      // Client National ID
      doc.text(`${loanDetails.clientName}`, 105, 105);
      await loadImage(clientIdPath, 105, 110, 80, 65); // Slightly increased width and height

      // Admin Signature
      if (adminSignature) {
        await loadImage(adminSignature, 15, 190, 35, 15); // Further reduced width and height
        doc.text(`${userDetails.fullname}'s Signature`, 15, 215);
      }

      // Client Signature
      if (clientSignature) {
        await loadImage(clientSignature, 105, 190, 35, 15); // Further reduced width and height
        doc.text(`${loanDetails.clientName}'s Signature`, 105, 215);
      }

      doc.save('Agreement_Letter.pdf');
    };

    generateDocument();
};



  render() {
    const { adminImgExists, clientImgExists, loading, userDetails, adminAgreementRefs, userAgreementRefs } = this.state;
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
        <div className='container d-flex justify-content-end mb-2'>
            <span className='btn btn-sm btn-outline-primary mr-5' onClick={this.handlePrint}>
              <i className='bi bi-printer-fill'></i> Print
            </span>
            <span className='btn btn-sm btn-outline-danger' onClick={this.props.onClose}><i className='bi bi-x-circle-fill'></i> Close</span>
        </div>
        <div className="text-center">
          <h3 className='h5'>XANDER CREDITORS</h3>
          <h5>AGREEMENT LETTER</h5>
        </div>
        <div className="mt-4">
          <p className='mb-2 text-justified'>
            I/WE, <strong>{loanDetails.clientName}</strong>, saw the need to money borrow from Xander Creditors
            amounting to <strong>{formatCurrency(loanDetails.loanAmount)}</strong> on{' '}
            <strong>{formatDate(loanDetails.loanGrantDate)}</strong>, which is to be paid back on{' '}
            <strong>{returnDate}</strong> in a total of (including interest of {loanDetails.interestRate}%) <strong>{formatCurrency(loanDetails.returnAmount)}</strong> {' '}
            repayable in a space of <strong>{loanDetails.duration}</strong> {loanDetails.duration > 1 ? ' weeks' : ' week'}.
          </p>
          <p className='mb-2 text-justified'>
            On behalf of Xander Creditors, I, <strong>{userDetails.fullname}</strong>, on <strong>{formatDate(loanDetails.loanGrantDate)}</strong>, 
            approved and authorized the payment of <strong>{formatCurrency(loanDetails.loanAmount)}</strong> to <strong>{loanDetails.clientName}</strong>, 
            which is to be paid back in full including interest (of <strong>{loanDetails.interestRate}%</strong>) no later than <strong>{formatDate(loanDetails.returnDate)}</strong>.
          </p>
        </div>

        {/* ID Image and Signature Section */}
        <div className="mt-4">
          <div className="row justify-content-center">
            <div className="col-12 col-md-6 mb-3 border border-secondary p-2 rounded">
              <h6 className='h6 mb-2'>{userDetails.fullname}'s National ID Photo:</h6>
              {adminImgExists ? (
                <img
                  src={`${BASEURL}/var/data/uploads/${adminAgreementRefs.nationalIdImgName}`}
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
                  <p>The National ID photo for {userDetails.fullname} is missing or expired, as such, another photo should be uploaded</p>
                </div>
              )}
            </div>
            <div className="col-12 col-md-6 mb-3 border border-secondary p-2 rounded">
              <h6 className='h6 mb-2'>{loanDetails.clientName}'s National' ID Photo:</h6>
              {clientImgExists ? (
                <img
                  src={`${BASEURL}/var/data/uploads/${userAgreementRefs.nationalIdImgName}`}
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
                  <p>{loanDetails.clientName}'s National ID Photo is missing or expired</p>
                </div>
              )}
            </div>
            <div className="col-12 col-md-6">
              <h6 className='h6 mb-2'>{userDetails.fullname}'s' Digital Signature:</h6>
              {adminAgreementRefs.signatureData ? (
                <img
                  src={adminAgreementRefs.signatureData}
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
            <div className="col-12 col-md-6">
              <h6 className='h6 mb-2'>{loanDetails.clientName}'s Digital Signature:</h6>
              {userAgreementRefs.signatureData ? (
                <img
                  src={userAgreementRefs.signatureData}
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
      </div>
    );
  }
}

export default AgreementInfo;
