'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import sendEmail from '../../../util/emailService/email';

class ResetPassword extends Component {
  constructor(props) {
    super(props);

    this.state = {
      username: '',
      code: '',
      generatedCode: '',
      email: '',
      fullname: '',
      step: 1, // 1: Enter Username, 2: Enter Code, 3: Display New Password
      newPassword: '', // Store the new password
      alert: {
        visible: false,
        message: ''
      },
      loading: false
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleCodeSubmit = this.handleCodeSubmit.bind(this);
    this.copyToClipboard = this.copyToClipboard.bind(this);
  }

  handleInputChange(e) {
    this.setState({ [e.target.name]: e.target.value, alert: { visible: false, message: '' } });
  }

  async handleSubmit(e) {
    e.preventDefault();
    const { username } = this.state;

    if (!username) {
        this.setState({
            alert: {
                visible: true,
                message: 'Username is required'
            }
        });
        return;
    }

    this.setState({ loading: true });

    try {
        // Step 1: Verify username
        const response = await axios.post('/api/auth/checkUsername', { username });

        if (response.status === 200) {
            const { email, fullname } = response.data.user;
            const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();

            const codeEmail = {
                to_name: fullname,
                subject: `Verification Code`,
                to_email: email,
                from_name: `Xander Creditors`,
                reply_to: 'support@xandercreditors.com',
                message: `
                    We received a request to reset your password. Please use the following verification code:
            
                    Verification Code: ${generatedCode}
            
                    This code is valid for the next 10 minutes.
            
                    If you did not request a password reset, please ignore this email.
                `
            };

            // Step 2: Attempt to send the email
            try {
                await sendEmail(codeEmail);

                // Email sent successfully
                this.setState({
                    email,
                    fullname,
                    generatedCode,
                    step: 2,
                    loading: false
                });

                Swal.fire({
                    title: 'Enter Verification Code 📬',
                    text: `A verification code has been sent to ${email}. Please check your email.`,
                    icon: 'info',
                    confirmButtonText: 'OK'
                });
            } catch (emailError) {
                // Email failed to send
                console.error('Email Sending Error:', emailError.message);
                Swal.fire({
                    title: 'Service Unavailable😞',
                    text: 'We are currently unable to send verification emails. Our team is working to resolve this issue. Please try again later.',
                    icon: 'error',
                    confirmButtonText: 'OK'
                });
                this.setState({ loading: false });
            }
        }
    } catch (error) {
        // Handle username not found or server error
        if (error.response && error.response.status === 404) {
            Swal.fire({
                title: 'Error',
                text: 'The username you entered does not exist. Please check and try again.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } else {
            console.error('Server Error:', error.message);
            Swal.fire({
                title: 'Error',
                text: 'An unexpected error occurred. Please try again later.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
        this.setState({ loading: false });
    }
}



  async handleCodeSubmit(e) {
    e.preventDefault();
    const { code, generatedCode, username } = this.state;

    if (code !== generatedCode) {
      this.setState({
        alert: {
          visible: true,
          message: 'The verification code you entered is incorrect.'
        }
      });
      return;
    }

    this.setState({ loading: true });

    try {
      const response = await axios.post('/api/auth/resetPassword', { username });

      if (response.status === 200) {
        this.setState({
          step: 3,
          newPassword: response.data.newPassword, // Save the new password
          loading: false
        });
      }
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'Unable to reset password. Please try again later.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      this.setState({ loading: false });
    }
  }

  copyToClipboard() {
    navigator.clipboard.writeText(this.state.newPassword);
    Swal.fire({
      title: 'Copied!',
      text: 'The password has been copied to your clipboard.',
      icon: 'success',
      timer: 2000,
      showConfirmButton: false
    });
  }

  render() {
    const { username, code, step, alert, loading, newPassword } = this.state;

    return (
      <div className="container">
        <div className="row justify-content-center mt-5">
          <div className="col-12 col-md-6">
            <div className="form-group p-4 border rounded-3 --bg-themed">
              <div className="d-flex justify-content-between mb-4">
                <div className="h5 text-center bb-thin pb-2">
                  <i className="bi bi-lock-fill me-2"></i>Reset Password
                </div>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={this.props.onClose}
                >
                  <i className="bi bi-x-circle"></i>
                </button>
              </div>
              {step === 1 ? (
                <form onSubmit={this.handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="bi bi-person me-2"></i>
                      Enter Username
                    </label>
                    <input
                      type="text"
                      className="form-control b-round-thin"
                      name="username"
                      value={username}
                      onChange={this.handleInputChange}
                      placeholder=""
                    />
                  </div>
                  {alert.visible && (
                    <div className="alert alert-danger" role="alert">
                      {alert.message}
                    </div>
                  )}
                  <div className="d-flex justify-content-end">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? (
                        <span
                          className="spinner-border spinner-border-sm"
                          role="status"
                          aria-hidden="true"
                        ></span>
                      ) : (
                        <i className="bi bi-arrow-repeat me-2"></i>
                      )}
                      {loading ? 'Processing...' : 'Submit'}
                    </button>
                  </div>
                </form>
              ) : step === 2 ? (
                <form onSubmit={this.handleCodeSubmit}>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="bi bi-shield-lock me-2"></i>
                      Enter Verification Code
                    </label>
                    <input
                      type="text"
                      className="form-control b-round-thin"
                      name="code"
                      value={code}
                      onChange={this.handleInputChange}
                      placeholder="Enter the 6-digit code"
                    />
                  </div>
                  {alert.visible && (
                    <div className="alert alert-danger" role="alert">
                      {alert.message}
                    </div>
                  )}
                  <div className="d-flex justify-content-end">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? (
                        <span
                          className="spinner-border spinner-border-sm"
                          role="status"
                          aria-hidden="true"
                        ></span>
                      ) : (
                        <i className="bi bi-arrow-repeat me-2"></i>
                      )}
                      {loading ? 'Processing...' : 'Verify Code'}
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div className="mb-3">
                    <label className="form-label">
                      <i className="bi bi-key me-2"></i>
                      Your New Password
                    </label>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-control b-round-thin"
                        value={newPassword}
                        readOnly
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={this.copyToClipboard}
                      >
                        <i className="bi bi-clipboard"></i>
                      </button>
                    </div>
                  </div>
                  <div className="d-flex justify-content-end">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={this.props.onClose}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ResetPassword;
