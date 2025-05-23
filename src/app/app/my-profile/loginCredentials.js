'use client';
import React, { Component } from 'react';
import InputField from '../../../util/inputField';
import axios from 'axios';
import Swal from 'sweetalert2';

class LoginCredentialsForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      userID: {
        value: '',
        label: 'Username:' 
      },
      currentPassword: {
        value: '',
        label: 'Enter current Password:'
      },
      newPassword: {
        value: '',
        label: 'Enter your new Password:'
      },
      alert: {
        visible: false,
        message: ''
      }
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  componentDidMount = () => {
    this.setState({userID: {...this.state.userID, value: this.props.userName}});
  }

  handleInputChange(field, value) {
    this.setState({
      [field]: {
        ...this.state[field],
        value: value
      },
      alert: {
        visible: false,
        message: ''
      }
    });
  }

  handleSubmit = async (e) => {
    e.preventDefault();
    const { userID, currentPassword, newPassword } = this.state;
  
    const loginCredentialsData = {
      userId: userID.value,
      currentPassword: currentPassword.value,
      newPassword: newPassword.value
    };
  
    try {
      await axios.post('/api/auth/updateLoginCredentials', loginCredentialsData);
  
      Swal.fire('Success!', 'Your Login Credentials have been updated successfully', 'success');
      this.props.refreshCallback();
      this.props.onClose();
    } catch (error) {
      let errorMessage = 'Update Failed: ';
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage += 'Missing required fields';
            break;
          case 401:
            errorMessage += 'Incorrect current password';
            break;
          case 500:
            errorMessage += 'Internal server error';
            break;
          default:
            errorMessage += 'An unknown error occurred';
        }
      } else {
        errorMessage += 'Unable to connect to the server';
      }
  
      this.setState({
        alert: {
          visible: true,
          message: errorMessage,
        },
      });
    }
  };

  render() {
    const { userID, currentPassword, newPassword, alert } = this.state;

    return (
      <div className="container">
        <div className="row justify-content-center mt-5 ">
          <div className="col-12 col-md-8 col-lg-6 "> 
            <form onSubmit={this.handleSubmit} className="form-group p-4 rounded-3 --bg-themed opacity-std w-100"> {/* Full width on mobile */}
              <div className="mb-4 h5 text-center bb-thin pb-2">
                <i className="bi bi-box-arrow-in-right me-2"></i>Update Login credentials
              </div>
              <div className="input-group mb-3">
                <InputField
                  label={userID.label}
                  type="text"
                  clickable={true}
                  val={userID.value}
                  changeCallback={(e) => this.handleInputChange('userID', e.target.value)}
                />
              </div>
              <div className="input-group mb-3">
                <InputField
                  label={currentPassword.label}
                  type="password"
                  val={currentPassword.value}
                  changeCallback={(e) => this.handleInputChange('currentPassword', e.target.value)}
                />
              </div>
              <div className="input-group mb-3">
                <InputField
                  label={newPassword.label}
                  type="password"
                  val={newPassword.value}
                  changeCallback={(e) => this.handleInputChange('newPassword', e.target.value)}
                />
              </div>
              {alert.visible && (
                <div className="alert alert-danger" role="alert">
                  {alert.message}
                </div>
              )}
              <div className="row">
                <div className="col-12 col-md-6 mb-3 mb-md-0">
                  <button type="submit" className="btn btn-primary w-100">
                    <i className="bi bi-key-fill me-2"></i>Update
                  </button>
                </div>
                <div className="col-12 col-md-6">
                  <button type="button" className="btn btn-danger w-100" onClick={this.props.onClose}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default LoginCredentialsForm;
