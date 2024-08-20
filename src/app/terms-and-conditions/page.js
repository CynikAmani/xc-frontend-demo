// pages/TermsAndConditions.js
'use client';
import React, { Component } from 'react';
import DisplayTermsAndConditions from './displayTermsAndConditions';

class TermsAndConditions extends Component {

  render() {
    const containerStyle = {
      backgroundImage: `url('/images/bg-1.jpg')`,
      backgroundSize: 'cover',         // Ensures the image covers the entire component
      backgroundPosition: 'center',    // Centers the image
      backgroundRepeat: 'no-repeat',   // Prevents the image from repeating
      width: '100%',                   // Ensures the container takes the full width
      height: '100vh',                 // Ensures the container takes the full height of the viewport
    };
       
    return (
      <div className='container' style={containerStyle}>
        <button 
         className='btn btn-sm btn-primary mb-4 mt-2' 
         onClick={() => window.history.back()}>
         <i className="bi bi-arrow-left"></i> Back
       </button>

         {/* Add a fixed height and overflow for scrolling */}
         <div style={{ height: '90vh', overflowY: 'auto', padding: '10px' }}>
           <DisplayTermsAndConditions />
         </div>
      </div>
    );
  }
}

export default TermsAndConditions;
