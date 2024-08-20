'use client';
import { handleRedirect } from '@/util/redirect';
import React, { Component } from 'react';

class LandingPage extends Component {
  componentDidMount = () => {
    handleRedirect('/auth/login');
  }
  render() {
    return (
      <div></div>
    );
  }
}

export default LandingPage;
