'use client';
import React, { Component } from 'react';
import ContentField from '../../../../util/textField'; // Ensure this file is correctly imported
import axios from 'axios';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '../../../../util/checkPayload';
import { handleRedirect } from '../../../../util/redirect';

class MessageForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      messageBody: '',
      messageId: props.payload.messageId,
      messageType: props.payload.messageType || '',
      targetUser: props.payload.targetUser || ''
    };
  }

  handleInputChange = (event) => {
    const { name, value } = event.target;

    // Limit the input to 90 characters
    if (value.length <= 90) {
      this.setState({ [name]: value });
    }
  }

  handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
        messageId: this.state.messageId,
        messageBody: this.state.messageBody
    }

    if (!isPayloadAllSet(payload)) {
        return;
    }

    try {
      await axios.put('/api/updateMessage', payload);

      // Show success alert
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Message updated successfully!',
        confirmButtonText: 'OK'
      }).then(() => {
        this.props.onCancel(); // Close the form
      });

    } catch (error) {
      console.error('Error updating message:', error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        // Redirect to login
        handleRedirect('/auth/login');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'An unexpected error occurred. Please try again later.',
          confirmButtonText: 'OK'
        });
      }
    }
  }

  render() {
    return (
      <div className='card border-primary mb-4 --bg-themed'>
        <div className='card-header bg-primary text-white'>
          <div className='mb-0 h5'>
            <i className="bi bi-pencil-square me-2"></i>Update Message
          </div>
        </div>
        <div className='card-body'>
          <div className='mb-3 '>
            <i className="bi bi-file-earmark-text me-2"></i><strong>Message Type:</strong> {this.state.messageType.split('_').join(' ')}
          </div>
          <div className='mb-3'>
            <i className="bi bi-person me-2"></i><strong>Target User:</strong> {this.state.targetUser}
          </div>
          <form onSubmit={this.handleSubmit}>
            <ContentField
              name="messageBody"
              content="Message Body:"
              value={this.state.messageBody}
              changeCallback={this.handleInputChange}
              placeholder="Enter updated message body"
            />
            {/* Character counter */}
            <div className='text-start text-muted'>
              <i className="bi bi-fonts me-2"></i>{this.state.messageBody.length}/90 Letters
            </div>
            <div className='d-flex justify-content-between mt-3'>
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-save me-2"></i>Update
              </button>
              <button type="button" className="btn btn-secondary" onClick={this.props.onCancel}>
                <i className="bi bi-x-circle me-2"></i>Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
}

export default MessageForm;
