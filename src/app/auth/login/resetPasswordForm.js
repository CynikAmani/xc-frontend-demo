'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

class ResetPassword extends Component {
  constructor(props) {
    super(props);

    this.state = {
      username: '',
      alert: {
        visible: false,
        message: ''
      },
      loading: false
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleInputChange(e) {
    this.setState({ username: e.target.value, alert: {...this.state.alert, message: '', visible: false} });
  }

  handleSubmit = async (e) => {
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
        console.log(username);
        
      const response = await axios.post('/api/auth/resetPassword', { username });
      
      
      if (response.status === 200) {
        // Success message
        Swal.fire({
          title: 'Success!',
          text: 'A new password has been sent to your phone.',
          icon: 'success',
          confirmButtonText: 'OK'
        });
        this.props.onClose(); // Close the reset password form
      } else {
        // Handle unexpected status codes
        Swal.fire({
          title: 'Unexpected Response',
          text: 'An unexpected response was received. Please try again later.',
          icon: 'warning',
          confirmButtonText: 'OK'
        });
      }
    } catch (error) {
      if (error.response && error.response.status === 500) {
        // Server error
        Swal.fire({
          title: 'Server Error',
          text: 'Unable to reset password at the moment due to technical issues. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      } else if (error.response && error.response.status === 404) {
        // User not found
        Swal.fire({
          title: 'User Not Found',
          text: 'The username you entered does not exist. Please check and try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      } else {
        // General error
        Swal.fire({
          title: 'Error',
          text: 'Failed to reset password. Please try again later.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    } finally {
      this.setState({ loading: false });
    }
  };

  render() {
    const { username, alert, loading } = this.state;

    return (
      <div className="container">
        <div className="row justify-content-center mt-5 ">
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
              <form onSubmit={this.handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">
                    <i className="bi bi-person me-2"></i>
                    Enter Username
                  </label>
                  <input
                    type="text"
                    className="form-control b-round-thin"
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
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    ) : (
                      <i className="bi bi-arrow-repeat me-2"></i>
                    )}
                    {loading ? 'Processing...' : 'Reset Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ResetPassword;
