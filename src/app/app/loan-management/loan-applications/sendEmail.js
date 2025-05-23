import React, { Component } from 'react';
import Swal from 'sweetalert2';
import sendEmail from '../../../../util/emailService/email';

class EmailForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      emailData: {
        to_name: props.emailPayload.name || '',
        subject: 'Loan Application Review',
        to_email: props.emailPayload.to || '',
        from_name: `Xander Creditors`,
        reply_to: 'support@xandercreditors.com',
        message: '',
      },
      isSending: false,
    };
  }

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState((prevState) => ({
      emailData: {
        ...prevState.emailData,
        [name]: value,
      },
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    this.setState({ isSending: true });

    try {
      await sendEmail(this.state.emailData);
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: `Email to ${this.props.emailPayload.to} has been sent successfully`,
      });
    } catch (error) {
      console.error('Failed to send email:', error);
      Swal.fire({
        icon: 'warning',
        title: 'Email not sent',
        text: `Email to ${this.props.emailPayload.to} could not be sent. This is most likely due to the end of the email subscription package.`,
      });
    } finally {
      this.setState({ isSending: false });
    }
  };

  render() {
    const { emailData, isSending } = this.state;
    const { to, name, onClose } = this.props.emailPayload;

    return (
      <div className="container py-4 --bg-themed rounded-3 position-relative">
        {/* Close Button */}
        <button
          type="button"
          className="btn-close position-absolute top-0 end-0 mt-2 me-2"
          aria-label="Close"
          onClick={onClose}
        ></button>

        <h2 className="text-center mb-4 h5">Send Email - {name}</h2>
        <form onSubmit={this.handleSubmit} className="needs-validation">
          {/* Recipient's Email */}
          <div className="mb-3">
            <strong>Email To:</strong> {to}
          </div>

          {/* Subject */}
          <div className="mb-3">
            <label htmlFor="subject" className="form-label">
              <i className="bi bi-envelope-fill me-2"></i>Subject
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              className="form-control"
              placeholder="Enter email subject"
              value={emailData.subject}
              onChange={this.handleChange}
              required
            />
          </div>

          {/* Email Body */}
          <div className="mb-3">
            <label htmlFor="message" className="form-label">
              <i className="bi bi-chat-left-text-fill me-2"></i>Email Body
            </label>
            <textarea
              id="message"
              name="message"
              className="form-control"
              rows="6"
              placeholder="Write your message here..."
              value={emailData.message}
              onChange={this.handleChange}
              required
            ></textarea>
          </div>

          {/* Submit Button */}
          <div className="container p-0">
            <div className="d-flex justify-content-between">
              <button
                type="submit"
                className={`btn btn-primary px-4 d-flex align-items-center`}
                disabled={isSending}
              >
                {isSending && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  ></span>
                )}
                <i className="bi bi-send mr-2"></i>
                {isSending ? 'Sending...' : 'Send Email'}
              </button>
              <div className="btn btn-danger" onClick={this.props.onClose}>
                <i className="bi bi-x-circle-fill"></i> Close
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }
}

export default EmailForm;
