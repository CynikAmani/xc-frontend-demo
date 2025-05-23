'use client';
import React, { Component } from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import './style.css'; 
import NoLoanRecords from './noLoanRecords';
import DollarWaveLoader from '../../../../util/loaders/loader';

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
      return <DollarWaveLoader />;
    }

    if (showForm) {
      return null;
    }

    if (loanApplications.length === 0) {
      return <NoLoanRecords onApply={() => this.props.onEdit(null, false)} />;
    }

    return (
      <div className="loan-applications-container">
        <div className="loan-applications-header d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center">
  <h2 className="loan-applications-title d-flex align-items-center mb-2 mb-md-0">
    <i className="bi bi-file-earmark-text-fill me-2"></i>
    My Loan Applications
  </h2>
  <div className="loan-applications-count">
    {loanApplications.length} {loanApplications.length === 1 ? 'Application' : 'Applications'}
  </div>
</div>


        <div className="loan-applications-grid">
          {loanApplications.map((application, index) => (
            <div key={application.id} className="loan-application-card">
              <div className="loan-application-header">
                <div className="loan-application-number">
                  Application #{index + 1}
                </div>
                <div className="loan-application-date">
                  <i className="bi bi-calendar-check me-1"></i>
                  {formatDate(application.dateApplied)}
                </div>
              </div>

              <div className="loan-application-body">
                <div className="loan-application-amount">
                  <div className="loan-amount-label">Loan Amount</div>
                  <div className="loan-amount-value">
                    {formatCurrency(application.loanAmount)}
                  </div>
                </div>

                <div className="loan-application-details">
                  <div className="loan-detail-item">
                    <i className="bi bi-clock-history loan-detail-icon"></i>
                    <div>
                      <div className="loan-detail-label">Duration</div>
                      <div className="loan-detail-value">
                        {application.numWeeks} {application.numWeeks > 1 ? 'weeks' : 'week'}
                      </div>
                    </div>
                  </div>

                  <div className="loan-detail-item">
                    <i className="bi bi-percent loan-detail-icon"></i>
                    <div>
                      <div className="loan-detail-label">Interest Rate</div>
                      <div className="loan-detail-value">
                        {application.interestRate - application.discount}%
                        {application.discount && (
                          <span className="loan-discount-badge">
                            {application.discount}% discount
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="loan-detail-item">
                    <i className="bi bi-cash-stack loan-detail-icon"></i>
                    <div>
                      <div className="loan-detail-label">Return Amount</div>
                      <div className="loan-detail-value">
                        {formatCurrency(this.calculateReturnAmount(
                          application.loanAmount, 
                          application.interestRate - application.discount
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="loan-detail-item">
                    <i className="bi bi-shield-check loan-detail-icon"></i>
                    <div>
                      <div className="loan-detail-label">Collateral</div>
                      <div className="loan-detail-value">
                        {application.collateral}
                      </div>
                    </div>
                  </div>

                  <div className="loan-detail-item">
                    <i className="bi bi-geo-alt loan-detail-icon"></i>
                    <div>
                      <div className="loan-detail-label">Location</div>
                      <div className="loan-detail-value">
                        {application.location}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="loan-application-footer">
                <button
                  className="loan-application-btn loan-application-edit"
                  onClick={() => this.handleEdit(
                    application.id, 
                    application.loanAmount, 
                    application.collateral, 
                    application.location, 
                    application.numWeeks
                  )}
                >
                  <i className="bi bi-pencil-square me-2"></i>
                  Edit
                </button>
                <button
                  className="loan-application-btn loan-application-delete"
                  onClick={() => this.handleDelete(application.id)}
                >
                  <i className="bi bi-trash me-2"></i>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default DisplayLoanApplications;
