'use client';
import React, { Component } from 'react';
import InputField from '@/utils/inputField';
import './styles.css';
import axios from 'axios';

class LoginForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      userID: {
        value: '',
        label: 'Enter UserID'
      },
      password: {
        value: '',
        label: 'Password'
      }
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  handleInputChange(field, value) {
    this.setState({
      [field]: {
        ...this.state[field],
        value: value
      }
    });
  }

  handleSubmit = async e => {
    e.preventDefault();
    const { userID, password } = this.state;

    const loginData = {
        userId: userID.value,
        password: password.value,
        userIdOffset: userID.value.includes("/") ? userID.value.split('/')[0] : null
    }

    try {
        const response = await axios.post('/api/auth', loginData);
        console.log(response.data);
    } catch (error) {
        console.log(error);
    }

    // Reset form fields after submission
    this.setState({
      userID: { ...this.state.userID, value: '' },
      password: { ...this.state.password, value: '' }
    });
  }

  render() {
    const { userID, password } = this.state;

    return (
      <div className="container">
        <div className="row justify-content-center mt-5">
          <div className="col-12 col-md-6">
            <form onSubmit={this.handleSubmit} className="form-group p-4 border rounded-3 bg-light">
              <div className="mb-4 h5 text-center bb-thin pb-2">Login</div>
              <InputField
                label={userID.label}
                type="text"
                val={userID.value}
                changeCallback={(e) => this.handleInputChange('userID', e.target.value)}
              />
              <InputField
                label={password.label}
                type="password"
                val={password.value}
                changeCallback={(e) => this.handleInputChange('password', e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-block mt-3">Login</button>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default LoginForm;
