'use client';
import React, { Component } from 'react';
import InputField from '../../../../util/inputField';
import axios from 'axios';

class PaymentDetailsForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      paymentDetailsId: null,
      paymentModeName: '',
      accountName: '',
      accountNumber: '',
    };
  }

  componentDidMount = () => {
    if (this.props.editMode) {
      this.setState({
        ...this.props.editPayload,
      });
    }
  };

  handleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { paymentModeName, accountName, accountNumber, paymentDetailsId } = this.state;

    try {
      await axios.post('/api/savePaymentDetails', {
        paymentModeName,
        accountName,
        accountNumber,
        paymentDetailsId,
      });
      this.props.onClose(); // Close the form
    } catch (error) {
      console.log('Error saving payment details:', error);
    }
  };

  render() {
    const { paymentModeName, accountName, accountNumber } = this.state;

    return (
      <div className="container bb-thin --bg-themed pb-2 mb-3">
        <div className="text-center h5 --bg-themed p-3 mb-4">
          <i className="bi bi-pencil-square me-2"></i>Fill In the form with payment details
        </div>
        <form onSubmit={this.handleSubmit} className="row">
          <div className="col-md-4 mb-3">
            <InputField
              label={<><i className="bi bi-wallet2 me-2"></i>Payment Mode Name</>}
              val={paymentModeName}
              changeCallback={this.handleChange}
              placeholder="Enter payment mode name"
              name="paymentModeName"
            />
          </div>
          <div className="col-md-4 mb-3">
            <InputField
              label={<><i className="bi bi-person-fill me-2"></i>Account Name</>}
              val={accountName}
              changeCallback={this.handleChange}
              placeholder="Enter account name"
              name="accountName"
            />
          </div>
          <div className="col-md-4 mb-3">
            <InputField
              label={<><i className="bi bi-credit-card me-2"></i>Account Number</>}
              type="number"
              val={accountNumber}
              changeCallback={this.handleChange}
              placeholder="Enter account number"
              name="accountNumber"
            />
          </div>
          <div className="col-12 d-flex justify-content-between mt-4">
            <button type="submit" className="btn btn-primary">
              <i className="bi bi-save me-2"></i>Save Payment Details
            </button>
            <button type="button" className="btn btn-secondary" onClick={this.props.onClose}>
              <i className="bi bi-x-circle me-2"></i>Close
            </button>
          </div>
        </form>
      </div>
    );
  }
}

export default PaymentDetailsForm;
