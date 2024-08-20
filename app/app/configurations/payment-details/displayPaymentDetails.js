'use client';
import axios from 'axios';
import React from 'react';
import Swal from 'sweetalert2';

class DisplayPaymentDetails extends React.Component {
  constructor(props) {
    super(props);
    this.deletePaymentDetail = this.deletePaymentDetail.bind(this);
  }

  async deletePaymentDetail(id) {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You won\'t be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete'
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deletePaymentDetails', { data: { id } });

        if (response.status === 200) {
          Swal.fire('Deleted!', 'Your payment detail has been deleted.', 'success');
          this.props.refreshCallback();
        } else {
          Swal.fire('Failed!', 'There was an error deleting the payment detail.', 'error');
        }
      } catch (error) {
        Swal.fire('Failed!', 'There was an error deleting the payment detail.', 'error');
      }
    }
  }

  handleCopy = (data = {}) => {
    const textToCopy = `Payment Mode: ${data.mode}\nAccount Name: ${data.accName}\nAccount Number: ${data.accNum}`;
    
    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        Swal.fire('Copied!', 'Payment details have been copied to clipboard.', 'success');
      })
      .catch(() => {
        Swal.fire('Failed!', 'There was an error copying the details to clipboard.', 'error');
      });
  }

  render() {
    const { paymentDetails } = this.props;

    return (
      <div className="container">
        <h3 className="text-center h5 --bg-themed p-3 mb-4">
          <i className="bi bi-credit-card me-2"></i>Available Payment Details ({paymentDetails.length})
        </h3>
        <div className="row">
          {paymentDetails.map((detail) => (
            <div key={detail.id} className="col-md-4 mb-4">
              <div className="card border-secondary rounded-3 shadow-sm --bg-themed">
                <div className="card-body">
                  <div className="card-title h4 bb-thin pb-2">
                    <i className="bi bi-wallet2 me-2"></i>{detail.paymentModeName}
                  </div>
                  <p className="card-text">
                    <i className="bi bi-person me-2"></i><strong>Account Name:</strong> {detail.accountName} <br />
                    <i className="bi bi-credit-card me-2"></i><strong>Account Number:</strong> {detail.accountNumber}
                  </p>
                  <div className="d-flex justify-content-between">
                    <button 
                      className={`btn btn-primary btn-sm mt-3 ${this.props.userMode && 'd-none'}`}
                      onClick={() => {
                        this.props.onEdit(detail.id, detail.paymentModeName, detail.accountName, detail.accountNumber)
                      }}
                    >
                      <i className="bi bi-pencil me-2"></i>Edit
                    </button>
                    <button
                      className={`btn btn-sm mt-3 ${this.props.userMode ? 'text-bg-primary' : 'text-bg-danger'}`}
                      onClick={() => this.props.userMode ? this.handleCopy({accName: detail.accountName, accNum: detail.accountNumber, mode: detail.paymentModeName}) : this.deletePaymentDetail(detail.id)}
                    >
                      {this.props.userMode ? <><i className="bi bi-clipboard me-2"></i>Copy</> : <><i className="bi bi-trash me-2"></i>Delete</>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default DisplayPaymentDetails;
