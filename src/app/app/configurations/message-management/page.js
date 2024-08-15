'use client';
import React, { Component } from 'react';
import MessageForm from './messageForm'; // Ensure this file is correctly imported
import DisplayMessages from './displayMessages';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';

class MessageManagement extends Component {
  constructor(props) {
    super(props);
    this.state = {
      messages: [],
      showForm: false,
      updateFormPayload: {
        messageId: '',
        messageType: '',
        targetUser: ''
      },
      loading: true
    };
  }

  componentDidMount = () => {
    this.fetchMessages();
  }

  fetchMessages = async () => {
    try {
      const response = await axios.get('/api/getMessages');
      this.setState({ messages: response.data, loading: false });
    } catch (error) {
      console.error('Error updating message:', error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        // Redirect to login
        handleRedirect('/auth/login');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'An unexpected error occurred. Could not load this page.',
          confirmButtonText: 'OK'
        });
      }
    }
  }

  triggerUpdateForm = (messageId, messageType, targetUser) => {
    this.setState({
      showForm: true,
      updateFormPayload: {
        messageId,
        messageType,
        targetUser
      }
    });
  }

  clearForm = () => {
    this.setState({showForm: false});
    this.fetchMessages(); //refresh
  }

  render() {
    const {loading} = this.state;


    if (loading) {
      return (
            <div className="loading-spinner mt-5 d-flex justify-content-center">
              <BeatLoader color="darkblue" loading={loading} size={50} />
            </div>
      )
    }
    
    
    return (
      <div className='stage pb-5'>
        {this.state.showForm ? (
          <MessageForm
          payload={this.state.updateFormPayload}
            onCancel={this.clearForm}
          />
        ) : (
          <>
            <DisplayMessages
              messages={this.state.messages}
              onUpdate={this.triggerUpdateForm}
            />
          </>
        )}
      </div>
    );
  }
}

export default MessageManagement;
