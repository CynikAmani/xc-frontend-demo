'use client';
import React, { Component } from 'react';
import { handleRedirect } from '@/util/redirect';

class Configurations extends Component {
  render() {
    return (
      <div className='stage'>
       {
        handleRedirect('/app/configurations/loans-and-interests')
       }
      </div>
    );
  }
}

export default Configurations;

