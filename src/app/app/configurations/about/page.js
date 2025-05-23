'use client';
import React, { Component } from 'react';
import InputField from '../../../../util/inputField';
import { isPayloadAllSet } from '../../../../util/checkPayload';
import Swal from 'sweetalert2';
import axios from 'axios';
import validator from 'validator';
import DollarWaveLoader from '../../../../util/loaders/loader';

class About extends Component {
  constructor(props) {
    super(props);

    this.state = {
      mission: '',
      vision: '',
      phoneNumber: '265',
      email: '',
      whatsappNumber: '265',
      coreValues: '',
      loading: false, // New loading state
      mounting: true, // New state to handle initial loading
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.validatePhoneNumber = this.validatePhoneNumber.bind(this);
  }

  componentDidMount = () => {
    this.getAboutInfo();
  }

  handleInputChange(field, value) {
    this.setState({ [field]: value });
  }

  getAboutInfo = async () => {
    try {
      const response = await axios.get('/api/getAboutInfo');
      this.setState({ ...response.data, mounting: false }); // Turn off mounting after data is set
    } catch (error) {
      console.log(error);
      this.setState({ mounting: false }); // Ensure it turns off even on error
    }
  }

  validatePhoneNumber(number) {
    if (typeof number !== 'string') {
      number = String(number); // Ensure it's a string
    }
    
    const trimmedNumber = number.trim(); // Remove any extra spaces
    const phonePattern = /^265[89]\d{8}$/; // Starts with 265, followed by 8/9, then 7 digits
    return phonePattern.test(trimmedNumber);
  }
  
  async handleSubmit(e) {
    e.preventDefault();
    const { mission, vision, phoneNumber, email, whatsappNumber, coreValues } = this.state;

    // Validate email
    if (!validator.isEmail(email)) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Email',
        text: 'Please provide a valid email address',
      });
      return;
    }

    // Validate phone number
    if (!this.validatePhoneNumber(phoneNumber.trim())) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Phone Number',
        text: 'Contact phone number must start with 265 and be 12 digits long',
      });
      return;
    }

    // Validate WhatsApp number
    if (!this.validatePhoneNumber(whatsappNumber.trim())) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid WhatsApp Number',
        text: 'WhatsApp number must start with 265 and be 12 digits long',
      });
      return;
    }

    // Check if all fields are filled
    const payload = { mission, vision, phoneNumber, email, whatsappNumber, coreValues };
    if (!isPayloadAllSet(payload)) {
      Swal.fire({
        icon: 'error',
        title: 'Empty Fields',
        text: 'Make sure each field is filled',
      });
      return;
    }

    // Set loading state to true
    this.setState({ loading: true });

    try {
      await axios.post('/api/setAbout', { mission, vision, phoneNumber, email, whatsappNumber, coreValues });
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'About details set successfully',
      });
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was a problem saving the details',
      });
    } finally {
      // Reset loading state
      this.setState({ loading: false });
    }
  }

  render() {
    const { mission, vision, phoneNumber, email, whatsappNumber, coreValues, loading, mounting } = this.state;

    // Show loader while data is being fetched
    if (mounting) {
      return (
        <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
          <DollarWaveLoader />
        </div>
      );
    }

    return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-12">
            <div className="card shadow-lg border-0 rounded-3 --bg-themed">
              <div className="card-header text-center bg-secondary text-white h5 py-4">
                <h3 className="mb-0"> About Xander Creditors</h3>
              </div>
              <div className="card-body p-5">
                <form onSubmit={this.handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-4">
                      <div className="form-group">
                        <label className="mt-2 w-100">
                          <i className="bi bi-bullseye me-2"></i>Brand Mission
                          <textarea
                            className="form-control b-round-thin mt-2 bg-light w-100"
                            rows="4"
                            placeholder="Your mission statement"
                            value={mission}
                            onChange={(e) => this.handleInputChange('mission', e.target.value)}
                          ></textarea>
                        </label>
                      </div>
                    </div>
                    <div className="col-md-6 mb-4">
                      <div className="form-group">
                        <label className="mt-2 w-100">
                          <i className="bi bi-eye me-2"></i>Brand Vision
                          <textarea
                            className="form-control b-round-thin mt-2 bg-light w-100"
                            rows="4"
                            placeholder="Your vision statement"
                            value={vision}
                            onChange={(e) => this.handleInputChange('vision', e.target.value)}
                          ></textarea>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-4">
                      <InputField
                        label={
                          <>
                            <i className="bi bi-telephone-fill me-2"></i>Contact Phone Number
                          </>
                        }
                        type="tel"
                        val={phoneNumber}
                        placeholder="Phone number"
                        changeCallback={(e) => this.handleInputChange('phoneNumber', e.target.value)}
                      />
                    </div>
                    <div className="col-md-6 mb-4">
                      <InputField
                        label={
                          <>
                            <i className="bi bi-envelope-fill me-2"></i>Contact Email Address
                          </>
                        }
                        type="email"
                        val={email}
                        placeholder="Email address"
                        changeCallback={(e) => this.handleInputChange('email', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="col-md-6 mb-4">
                      <InputField
                        label={
                          <>
                            <i className="bi bi-whatsapp me-2"></i>WhatsApp Phone Number
                          </>
                        }
                        type="tel"
                        val={whatsappNumber}
                        placeholder="WhatsApp number"
                        changeCallback={(e) => this.handleInputChange('whatsappNumber', e.target.value)}
                      />
                    </div>
                    <div className="col-md-6 mb-4">
                      <div className="form-group">
                        <label className="mt-1 w-100">
                          <i className="bi bi-list-ul me-2"></i>Core Values
                          <textarea
                            className="form-control b-round-thin mt-2 bg-light w-100"
                            rows="1"
                            placeholder="Values (e.g., Integrity, Quality)"
                            value={coreValues}
                            onChange={(e) => this.handleInputChange('coreValues', e.target.value)}
                          ></textarea>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="d-grid gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Loading...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send me-2"></i>Submit
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default About;
