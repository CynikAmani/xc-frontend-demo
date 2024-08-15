'use client'

import React from 'react';

const ContentField = ({ name, value, changeCallback, placeholder, content }) => (
  <div className='mb-3'>
    <label htmlFor={name} className='form-label'>{content || 'Content'}</label>
    <textarea
      id={name}
      name={name}
      className='form-control'
      rows='6'
      value={value}
      onChange={changeCallback}
      placeholder={placeholder}
    />
  </div>
);

export default ContentField;
