'use client';
import React, { Component } from 'react';
import RegistrationForm from './registrationForm';
import { handleRedirect } from '../../../util/redirect';

class RegistrationtLandingPage extends Component {

  gotoLogin = () => handleRedirect('/auth/login');
  
  render() {
    return (
      <div className='root'>
          <RegistrationForm callback={this.gotoLogin}/>
      </div>
    );
  }
}

export default RegistrationtLandingPage;
