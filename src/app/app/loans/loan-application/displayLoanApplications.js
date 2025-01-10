'use client';
import React, { Component } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import './style.css'; 
import { BeatLoader } from 'react-spinners'; 
import NoLoanRecords from './noLoanRecords';

class DisplayLoanApplications extends Component {

  handleDelete = async (loanApplicationId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this loan application? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'No, keep it'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete('/api/deleteLoanApplication', { data: { loanApplicationId } });
        Swal.fire('Deleted!', 'Loan application has been deleted.', 'success');
        this.props.refreshCallback();
      } catch (error) {
        console.error('Delete Error:', error);
        Swal.fire('Error!', 'Failed to delete loan application.', 'error');
      }
    }
  };

  calculateReturnAmount = (loanAmount, interestRate) => {
    return loanAmount + (loanAmount * (interestRate / 100));
  };

  handleEdit = (loanId, amount, collateral, location, duration) => {
    this.props.onEdit(loanId, true, amount, collateral, location, duration);
  };

  render() {
    const { loanApplications, showForm, loading } = this.props;

    if (loading) {
      return (
        <div className="d-flex justify-content-center mt-5" style={{ height: '100vh' }}>
          <BeatLoader color="#123abc" loading={loading} size={50} />
        </div>
      );
    }

    if (showForm) {
      return null;
    }

    if (loanApplications.length === 0) {
      return <NoLoanRecords onApply={() => this.props.onEdit(null, false)} />;
    }

    return (
      <div className="container mb-5 pb-5">
        <div className="row">
          {loanApplications.map((application, index) => (
            <div key={application.id} className="col-lg-4 col-md-6 col-sm-12 my-3">
              <div className="--card shadow-lg loan-application-card --bg-themed">
                <div className="--card-body">
                  <div className="--card-title h5 bb-thin pt-2 pb-2">
                    <i className="bi bi-file-earmark-text me-2"></i>
                    Loan Application: {index + 1}/{loanApplications.length}
                  </div>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-cash me-2"></i>Amount:</strong> {formatCurrency(application.loanAmount)}
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-calendar me-2"></i>Duration:</strong> {application.numWeeks} {application.numWeeks > 1 ? 'weeks' : 'week'}
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-credit-card me-2"></i>Loan Type:</strong> {application.loanType}
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-percent me-2"></i>Interest Rate:</strong> {application.interestRate - application.discount}%  {application.discount ? '[ ' + application.discount + '% discount from ' + application.interestRate + '% 🎉🥂 ]' :  ''} 
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-cash-stack me-2"></i>Return Amount:</strong> {formatCurrency(this.calculateReturnAmount(application.loanAmount, application.interestRate - application.discount))}
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-house me-2"></i>Collateral:</strong> {application.collateral}
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-calendar-date me-2"></i>Date Applied:</strong> {formatDate(application.dateApplied)}
                  </p>
                  <p className="--card-text mb-2 ml-2">
                    <strong><i className="bi bi-calendar-date me-2"></i>Location:</strong> {application.location}
                  </p>
                  <div className="container mb-2 d-flex justify-content-between">
                    <button
                      className="btn btn-warning btn-sm mb-2"
                      onClick={() => this.handleEdit(application.id, application.loanAmount, application.collateral, application.location, application.numWeeks)}
                    >
                      <i className="bi bi-pencil me-2"></i>Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm mb-2"
                      onClick={() => this.handleDelete(application.id)}
                    >
                      <i className="bi bi-trash me-2"></i>Delete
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

export default DisplayLoanApplications;
