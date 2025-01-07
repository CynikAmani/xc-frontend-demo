'use client';
import React, { Component } from 'react';
import axios from 'axios';
import AgreementRefs from '../loans/loan-application/agreementRefs';

const BASEURL = 'https://xandercreditors-backend.onrender.com';

class UpdateUserRefs extends Component {
  constructor(props) {
    super(props);

    this.state = {
      nationalIdImgName: null, // Holds the National ID image filename
      signatureData: null,    // Holds the signature data
      idImageExists: false,   // Tracks if the ID image exists
      loading: true,          // Loading state for user feedback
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
        },
        () => {
          // After fetching the data, check if the National ID image exists
          this.checkIdImageExists();
        }
      );
    } catch (error) {
      console.error('Error fetching agreement references', error);
      this.setState({ loading: false });
    }
  };

  checkIdImageExists = () => {
    const { nationalIdImgName } = this.state;
    if (nationalIdImgName) {
      const imageUrl = `${BASEURL}/var/data/uploads/${nationalIdImgName}`;
      axios
        .head(imageUrl)
        .then(() => {
          this.setState({ idImageExists: true });
        })
        .catch(() => {
          this.setState({ idImageExists: false });
        });
    }
  };

  render() {
    const { nationalIdImgName, signatureData, idImageExists, loading } = this.state;

    if (loading) {
      // Display a loading spinner while data is being fetched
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
          <h3 className="h5">XANDER CREDITORS</h3>
          <h5>UPDATE YOUR AGREEMENT REFERENCES</h5>
          <span className='container d-flex justify-content-end'><span onClick={this.props.onClose} className='btn btn-outline-danger'><i className='bi bi-x-circle-fill mr-2'></i>Close</span></span>
        </div>

        {/* Display National ID and Signature */}
        <div className="mt-4">
          {/* National ID Section */}
          <div className="mb-4 border border-secondary p-3 rounded">
            <h6>Your National ID Photo:</h6>
            {idImageExists ? (
              <img
                src={`${BASEURL}/var/data/uploads/${nationalIdImgName}`}
                alt="National ID"
                className="img-fluid rounded"
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  height: 'auto',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '150px',
                  border: '1px dashed #ccc',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <p>Your National ID should be uploaded so that your loan applications can be processed</p>
              </div>
            )}
          </div>

          {/* Signature Section */}
          <div className="border border-secondary p-3 rounded">
            <h6>Your Digital Signature:</h6>
            {signatureData ? (
              <img
                src={signatureData}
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

        {/* AgreementRefs Component */}
        <div className="mt-4">
            <div className='container h6'>
                Use the section below to update your Loan agreement references data
            </div>
          <AgreementRefs onReload={this.getAgreementRefs} />
        </div>
      </div>
    );
  }
}

export default UpdateUserRefs;
