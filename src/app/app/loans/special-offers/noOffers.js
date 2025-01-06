'use client';
import React from 'react';

const EmptyOffersMessage = () => (
  <div className="text-center p-4">
    <i className="bi bi-emoji-frown display-1 text-warning"></i>
    <h5 className="mt-3 text-secondary h4">No Special Offers Yet</h5>
    <p className="">
     <i className='bi bi-gift'></i> Only our top 5 customers receive exclusive special offers such as <b>specialized loan discounts</b> and <b>higher loan limits</b> <i className='bi bi-gift'></i>
    </p>
    <p className="">
      <i className='bi bi-tags'></i> Aim to be one of the top customers to unlock these amazing benefits!
    </p>
    <p>Best Regards, Xander Creditors</p>
  </div>
);

export default EmptyOffersMessage;
