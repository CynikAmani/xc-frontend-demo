'use client';
import React, { Component } from 'react';
import { handleRedirect } from '@/util/redirect';

class LoanManagement extends Component {
  render() {
    return (
      <div className='stage'>
       {
        handleRedirect('/app/loan-management/new-loan')
       }
      </div>
    );
  }
}

export default LoanManagement;

