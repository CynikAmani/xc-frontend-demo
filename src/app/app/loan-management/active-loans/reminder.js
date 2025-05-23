'use client';
import { isPayloadAllSet } from '../../../../util/checkPayload';
import axios from 'axios';
import React, { Component } from 'react';
import Swal from 'sweetalert2';

class Reminder extends Component {
  constructor(props) {
    super(props);
    this.state = {
      message: '',
      characterCount: 0,
      username: null,
      loading: false,
    };
  }

  componentDidMount = () => {
    this.setState({ username: this.props.reminderPayload.username });
  };

  handleInputChange = (e) => {
    const { value } = e.target;
    if (value.length <= 80) {
      this.setState({
        message: value,
        characterCount: value.length,
      });
    }
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { message, username } = this.state;
    const payload = { message, username };

    if (!isPayloadAllSet(payload)) {
      Swal.fire('Error!', 'Message cannot be empty.', 'error');
      return;
    }

    this.setState({ loading: true }); // Set loading to true

    try {
      await axios.post('/api/sendSMS', payload);
      Swal.fire('Success!', 'Reminder sent successfully.', 'success');
      this.setState({ message: '', characterCount: 0, loading: false }); // Reset state
      this.props.onClose();
    } catch (error) {
      Swal.fire(
        'Error!',
        'Reminder message NOT sent, if this problem persists, it’s most likely that you have run out of SMSs that you purchased',
        'error'
      );
      this.setState({ loading: false }); // Reset loading state on error
    }
  };

  render() {
    const { customerName, username } = this.props.reminderPayload;
    const { message, characterCount, loading } = this.state;

    return (
      <div className='container'>
        <div className='card p-4 border border-secondary --bg-themed rounded'>
          <div className='card-header'>
            <h5 className='mb-0 h5'>
              <i className='bi bi-bell me-2'></i>
              Send Reminder
            </h5>
          </div>
          <div className='card-body'>
            <form onSubmit={this.handleSubmit}>
              <div className='mb-3'>
                <label className='form-label'>
                  <i className='bi bi-person me-2'></i>
                  <strong>Customer Name: </strong> {customerName}
                </label>
              </div>
              <div className='mb-3'>
                <label className='form-label'>
                  <i className='bi bi-person-badge me-2'></i>
                  <strong>Username: </strong> {username}
                </label>
              </div>
              <div className='mb-3'>
                <label className='form-label'>
                  <i className='bi bi-pencil me-2'></i>
                  Message:
                </label>
                <textarea
                  className='form-control'
                  rows='4'
                  value={message}
                  onChange={this.handleInputChange}
                  placeholder='Write your reminder message here (max 80 characters)'
                  disabled={loading} // Disable input when loading
                />
                <small className='form-text text-muted'>
                  {characterCount}/80 characters
                </small>
              </div>
              <div className='d-flex justify-content-between'>
                <button
                  type='submit'
                  className='btn btn-primary'
                  disabled={loading} // Disable button when loading
                >
                  {loading ? (
                    <>
                      <span
                        className='spinner-border spinner-border-sm me-2'
                        role='status'
                        aria-hidden='true'
                      ></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <i className='bi bi-send me-2'></i>Remind
                    </>
                  )}
                </button>
                <button
                  type='button'
                  className='btn btn-danger'
                  onClick={this.props.onClose}
                  disabled={loading} // Disable button when loading
                >
                  <i className='bi bi-x-circle me-2'></i>Close
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default Reminder;
