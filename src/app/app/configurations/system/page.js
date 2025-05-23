'use client';
import React, { Component } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import DollarWaveLoader from '../../../../util/loaders/loader';

class SystemConfig extends Component {
  constructor(props) {
    super(props);
    this.state = {
      systemName: '',
      slogan: '',
      logo: null,
      initialLoading: true, // true by default to show loader
      submitting: false,    // form submission state
    };
  }

  async componentDidMount() {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      const data = response.data;
      this.setState({
        systemName: data.systemName || '',
        slogan: data.slogan || '',
      });
    } catch (error) {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      }
      console.error("Error fetching system attributes:", error);
    } finally {
      this.setState({ initialLoading: false });
    }
  }

  handleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleFileChange = (e) => {
    this.setState({ logo: e.target.files[0] });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    this.setState({ submitting: true });

    const formData = new FormData();
    formData.append('systemName', this.state.systemName);
    formData.append('slogan', this.state.slogan);
    if (this.state.logo) {
      formData.append('logo', this.state.logo);
    }

    try {
      await axios.post('/api/setSystemAttributes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'System attributes updated successfully!',
      });

      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Something went wrong! Please try again.',
      });
    } finally {
      this.setState({ submitting: false });
    }
  };

  render() {
    const { initialLoading, submitting, systemName, slogan } = this.state;

    if (initialLoading) {
      return (
        <div className="d-flex justify-content-center align-items-center vh-100">
          <DollarWaveLoader />
        </div>
      );
    }

    return (
      <div className="container mt-5 pb-5">
        <div className="card shadow-lg --bg-themed">
          <div className="card-header bg-secondary text-white text-center">
            <div className="mb-0 h6">
              <i className="bi bi-gear"></i> Configure System Attributes
            </div>
          </div>
          <div className="card-body">
            <form onSubmit={this.handleSubmit}>
              <div className="mb-3">
                <label htmlFor="systemName" className="form-label">
                  <i className="bi bi-house-door"></i> System Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="systemName"
                  name="systemName"
                  value={systemName}
                  onChange={this.handleChange}
                  placeholder="Enter system name"
                  required
                  disabled={submitting}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="slogan" className="form-label">
                  <i className="bi bi-quote"></i> Slogan
                </label>
                <textarea
                  className="form-control"
                  id="slogan"
                  name="slogan"
                  value={slogan}
                  onChange={this.handleChange}
                  placeholder="Enter system slogan"
                  rows="3"
                  required
                  disabled={submitting}
                ></textarea>
              </div>
              <div className="mb-3">
                <label htmlFor="logo" className="form-label">
                  <i className="bi bi-image"></i> System Logo
                </label>
                <input
                  className="form-control"
                  type="file"
                  id="logo"
                  name="logo"
                  onChange={this.handleFileChange}
                  disabled={submitting}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-success w-50" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-save me-2"></i> Save
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default SystemConfig;
