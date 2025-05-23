'use client';
import React, { Component } from 'react';
import InputField from '../../../util/inputField';
import './styles.css';
import axios from 'axios';
import { handleRedirect } from '../../../util/redirect';
import ResetPassword from './resetPasswordForm';
import Image from 'next/image';
import ServerBootingAnimation from './booter';

class LoginForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      userID: {
        value: '',
        label: 'Username',
        placeHolder: 'Username'
      },
      password: {
        value: '',
        label: 'Password',
        placeHolder: 'Password'
      },
      alert: {
        visible: false,
        message: ''
      },
      showResetPassword: false,
      systemAttributes: {
        systemName: "",
        logoImgName: ""
      },
      isLoading: false, // New state for loading
      fetchLoading: true,
      showPassword: false // New state to toggle password visibility
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleResetPasswordToggle = this.handleResetPasswordToggle.bind(this);
    this.handleCloseResetPassword = this.handleCloseResetPassword.bind(this);
    this.togglePasswordVisibility = this.togglePasswordVisibility.bind(this);
  }

  componentDidMount = async () => {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      this.setState({ systemAttributes: response.data, fetchLoading: false });
    } catch (error) {
      console.log('Error fetching system attributes:', error);
    }
  };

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
    this.setState({ isLoading: true }); // Set loading state to true when form is submitted
    
    const { userID, password } = this.state;
  
    const loginData = {
      userId: userID.value,
      password: password.value,
    };
  
    try {
      const response = await axios.post('/api/auth/login', loginData);
  
      if (response.status === 200) {
        handleRedirect('/app/dashboard');
      }
    } catch (error) {
      let errorMessage = 'Login Failed: ';
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage += 'Missing required fields';
            break;
          case 401:
            errorMessage += 'Incorrect username or password';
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
        isLoading: false // Reset loading state if there's an error
      });
    }
  
    // Reset form fields after submission
    this.setState({
      userID: { ...this.state.userID, value: '' },
      password: { ...this.state.password, value: '' },
      isLoading: false // Reset loading state when done
    });
  };

  handleResetPasswordToggle() {
    this.setState(prevState => ({
      showResetPassword: !prevState.showResetPassword
    }));
  }

  handleCloseResetPassword() {
    this.setState({ showResetPassword: false });
  }

  togglePasswordVisibility() {
    this.setState(prevState => ({
      showPassword: !prevState.showPassword
    }));
  }

  render() {
    const { userID, password, alert, showResetPassword, systemAttributes, isLoading, fetchLoading, showPassword } = this.state;
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || ''; // Default to empty string if not set
    const logoUrl = systemAttributes.logoImgName ? `https://xandercreditors-backend.onrender.com/var/data/uploads/${systemAttributes.logoImgName}` : '/icons/logo.png';

    return (
      <div className="container pt-5">
        <div className="row justify-content-center opacity-std">
          <div className="col-12 col-md-6">
            {showResetPassword ? (
              <ResetPassword onClose={this.handleCloseResetPassword} />
            ) : (
              <form onSubmit={this.handleSubmit} className="form-group p-4 rounded-3 --bg-themed">
                <div className="p-0 mb-4 bb-thin pb-2 d-flex align-items-center">
                  <Image src={'/icons/logo.png'} width={100} height={100} alt='logo' className='--bg-themed logo' />
                  <div className="flex-grow-1">
                    <span className=' h6 sys-name'>{systemAttributes.systemName ||  <ServerBootingAnimation />}</span>
                  </div>
                </div>

                <div className='mb-5 h5'>Sign in to your account</div>

                <div className="input-group mb-3 w-100">  
                  <InputField
                    label={userID.value ? userID.label : ''}
                    type="text"
                    val={userID.value}
                    placeholder={userID.placeHolder}
                    changeCallback={(e) => this.handleInputChange('userID', e.target.value)}
                  />
                </div>
                <div className="input-group mb-3 w-100">
                  <InputField
                    label={password.value ? password.label : ''}
                    type={showPassword ? "text" : "password"} // Toggle the input type based on the showPassword state
                    val={password.value}
                    placeholder={password.placeHolder}
                    changeCallback={(e) => this.handleInputChange('password', e.target.value)}
                  />
                  {
                    password.value &&
                    <div className='container d-flex justify-content-end cursor-pointer' onClick={this.togglePasswordVisibility}>
                      <span className='btn btn-outline-primary'> {<i className={`bi bi-eye${showPassword ? '-slash' : ''} mr-2`} ></i>} {showPassword ? 'Hide' : 'Show'} </span> 
                    </div>
                  }
                  
                </div>
                
                <div className="mb-3">
                  <button type="button" className="btn btn-link" onClick={this.handleResetPasswordToggle}>
                    <i className="bi bi-lock me-2"></i>Forgot Password?
                  </button>
                </div>
                {alert.visible && (
                  <div className="alert alert-danger" role="alert">
                    {alert.message}
                  </div>
                )}
                <div className="d-flex align-items-center justify-content-between cursor flex-column">
                  <button
                    type="submit"
                    className="btn btn-primary w-100 mt-3 mb-5"
                    disabled={isLoading || fetchLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Signing in...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-key-fill me-2"></i>Sign in
                      </>
                    )}
                  </button>
                  <div
                    className="btn btn-lg btn-outline-secondary --bg-themed  toggle-form w-100 mt-2 mb-2"
                    onClick={this.props.callback}
                  >
                    <i className="bi bi-person-plus-fill me-2"></i>Create Account
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default LoginForm;
