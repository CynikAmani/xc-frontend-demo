'use client';
import React, { Component } from 'react';

class DisplayMessages extends Component {
  render() {
    return (
      <div className='mt-4'>
        <div className='mb-4 --bg-themed p-3 h5'>Messages</div>
        <div className='row pb-5'>
          {this.props.messages.map((message, index) => (
            <div key={index} className='col-md-6 mb-5'>
              <div className='card border-secondary --bg-themed'>
                <div className='card-header bg-secondary text-white'>
                  <h5 className='mb-0 h-5'>{message.message_type.split('_').join(' ')}</h5>
                </div>
                <div className='card-body'>
                  <div className='card-subtitle mb-2 h5 mb-4'>
                    Target User: <span className=''>{message.target_user}</span>
                  </div>
                  <p className='card-text'>
                    {message.message}
                  </p>
                </div>
                <div className='card-footer mb-2'>
                  <button className='btn btn-success' onClick={() => this.props.onUpdate(message.message_id, message.message_type, message.target_user)}>
                    <i className='bi bi-pencil'></i> Update
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default DisplayMessages;
