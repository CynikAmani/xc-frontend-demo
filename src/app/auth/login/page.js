'use client';
import React, { Component } from 'react';
import LoginForm from './loginForm';
import { handleRedirect } from '../../../util/redirect';

class LandingPage extends Component {

  gotoRegForm = () => handleRedirect('/auth/register');
  
  render() {
    return (
      <div className='root'>
          <LoginForm callback={this.gotoRegForm}/>
      </div>
    );
  }
}

export default LandingPage;
