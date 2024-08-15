'use client';
import React, { Component } from 'react';
import LoginForm from './loginForm';

class HomePage extends Component {
  render() {
    return (
      <div className='stage'>
        <LoginForm />
      </div>
    );
  }
}

export default HomePage;

