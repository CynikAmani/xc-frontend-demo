'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '../../../../util/redirect';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import sendEmail from '../../../../util/emailService/email';
import ClientAgreementInfo from './clientAgreementInfo';
import AgreementInfo from './userAgreementInfo';
import EmailForm from './sendEmail';
import DollarWaveLoader from '../../../../util/loaders/loader';
import './loanAplications.css';

class LoanApplications extends Component {
  state = {
    loanApplications: [],
    loading: true,
    approving: {},
    declining: {},
    searchTerm: '',
    showClientAgreementInfo: false,
    agreementInfoPayload: {loanApplicationId: null, userId: null},
    loanDetails: null,
    approvePayload: {},
    showAgreementPanel: false,
    showEmailForm: false,
    emailPayload: {},
    activeFilter: 'all'
  };

  componentDidMount() {
    this.fetchLoanApplications();
  }

  toggleEmailForm = () => {
    this.setState({showEmailForm: !this.state.showEmailForm});
  }

  toggleClientAgreementInfo = (loanApplicationId=null, userId=null) => {
    this.setState({
      showClientAgreementInfo: !this.state.showClientAgreementInfo,
      agreementInfoPayload: {...this.state.agreementInfoPayload, loanApplicationId, userId}
    });
  }

  toggleAdminAgreementInfo = () => {
    this.setState({showAgreementPanel: !this.state.showAgreementPanel});
  }

  setFilter = (filter) => {
    this.setState({activeFilter: filter});
  }

  fetchLoanApplications = async () => {
    try {
      const response = await axios.get('/api/getLoanApplicationsAsAdmin');
      this.setState({ loanApplications: response.data, loading: false });
    } catch (error) {
      console.error('Error fetching loan applications:', error);
      this.handleFetchError(error);
    }
  };

  handleFetchError = (error) => {
    if (error.response) {
      if (error.response.status === 401 || error.response.status === 403) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Something went wrong while fetching loan applications!',
        });
      }
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Network error occurred. Please try again.',
      });
    }
  };

  setApprovePayload = (loanApplicationId, loanAmount, collateral, numWeeks) => {
    this.setState({approvePayload: {loanApplicationId, loanAmount, collateral, numWeeks}});
  }

  setLoanDetails = (payload=null) => {
    this.setState({loanDetails: payload});
    this.toggleAdminAgreementInfo();
  }

  handleApprove = async () => {
    const {loanApplicationId, loanAmount, collateral, numWeeks} = this.state.approvePayload;

    this.setState(prevState => ({
      approving: { ...prevState.approving, [loanApplicationId]: true }
    }));

    try {
      const response = await axios.post('/api/approveLoan', {
        loanApplicationId,
        loanAmount,
        collateral,
        numWeeks,
      });
      
      await this.sendApprovalEmail(response.data, loanAmount, collateral, numWeeks);
      Swal.fire('Approved!', 'The loan application has been approved.', 'success');
      this.fetchLoanApplications();
    } catch (error) {
      this.handleApproveError(error);
    } finally {
      this.setState(prevState => ({
        approving: { ...prevState.approving, [loanApplicationId]: false }
      }));
    }
  };

  sendApprovalEmail = async (data, loanAmount, collateral, numWeeks) => {
    const customerEmailData = {
      to_name: data.customer.fullname,
      subject: `Loan Approval Alert`,
      to_email: data.customer.email,
      from_name: `Xander Creditors`,
      reply_to: 'support@xandercreditors.com',
      message: `
          Congratulations🎉 Your Loan has been approved! Loan details:

          Loan Amount: ${formatCurrency(loanAmount)}
          Collateral: ${collateral}
          Duration: ${numWeeks === 1 ? '1 Week' : `${numWeeks} Weeks`}
      `
    };
    await sendEmail(customerEmailData);
  };

  handleApproveError = (error) => {
    console.error('Error approving loan application:', error);
    if (error.response) {
      if (error.response.status === 401 || error.response.status === 403) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire('Error', 'An error occurred while approving the loan application.', 'error');
      }
    } else {
      Swal.fire('Email Fail', 'Loan approval confirmation emails could not be sent.', 'warning');
    }
  };

  handleDecline = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This application record will be permanently deleted',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, decline',
    });

    if (result.isConfirmed) {
      this.setState(prevState => ({
        declining: { ...prevState.declining, [id]: true }
      }));

      try {
        await axios.delete(`/api/declineLoanApplication/${id}`);
        Swal.fire('Declined!', 'The loan application has been declined.', 'success');
        this.fetchLoanApplications();
      } catch (error) {
        this.handleDeclineError(error);
      } finally {
        this.setState(prevState => ({
          declining: { ...prevState.declining, [id]: false }
        }));
      }
    }
  };

  handleDeclineError = (error) => {
    console.error('Error declining loan application:', error);
    if (error.response) {
      if (error.response.status === 401 || error.response.status === 403) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire('Error', 'Failed to decline the loan application.', 'error');
      }
    } else {
      Swal.fire('Error', 'Network error occurred. Please try again.', 'error');
    }
  };

  calculateReturnAmount = (loanAmount, interestRate) => {
    return loanAmount + loanAmount * (interestRate / 100);
  };

  handleSearchChange = (event) => {
    this.setState({ searchTerm: event.target.value });
  };

  setEmailPayload = emailPayload => {
    this.setState({emailPayload}, this.toggleEmailForm);
  };

  render() {
    const { 
      loanApplications, 
      loading, 
      approving, 
      declining, 
      searchTerm, 
      showClientAgreementInfo, 
      showAgreementPanel, 
      loanDetails, 
      showEmailForm,
      activeFilter
    } = this.state;

    let filteredLoanApplications = loanApplications.filter(loan =>
      loan.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (loan.applicantUsername && loan.applicantUsername.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Apply status filter
    if (activeFilter === 'signed') {
      filteredLoanApplications = filteredLoanApplications.filter(loan => loan.userSignedAgreementForm);
    } else if (activeFilter === 'unsigned') {
      filteredLoanApplications = filteredLoanApplications.filter(loan => !loan.userSignedAgreementForm);
    }

    if (loading) {
      return (
        <div className="loading-container">
          <DollarWaveLoader />
        </div>
      );
    }

    if (showClientAgreementInfo) {
      return (
        <ClientAgreementInfo 
          payload={this.state.agreementInfoPayload} 
          onClose={this.toggleClientAgreementInfo}
        />
      );
    }

    if (showAgreementPanel) {
      return (
        <AgreementInfo 
          loanDetails={loanDetails} 
          ok={this.handleApprove} 
          onClose={this.toggleAdminAgreementInfo}
        />
      );
    }

    if (showEmailForm) {
      return (
        <div className="email-form-container">
          <EmailForm 
            emailPayload={this.state.emailPayload} 
            onClose={this.toggleEmailForm}
          />
        </div>
      );
    }

    return (
      <div className="loan-applications-container pb-5">
        <div className="applications-header">
          <h2 className="applications-title">Loan Applications</h2>
          <div className="controls-container">
            <div className="search-container">
              <i className="bi bi-search search-icon"></i>
              <input
                type="text"
                className="search-input"
                placeholder="Search applicants..."
                value={searchTerm}
                onChange={this.handleSearchChange}
              />
            </div>
            
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => this.setFilter('all')}
              >
                All
              </button>
              <button 
                className={`filter-btn ${activeFilter === 'signed' ? 'active' : ''}`}
                onClick={() => this.setFilter('signed')}
              >
                Signed
              </button>
              <button 
                className={`filter-btn ${activeFilter === 'unsigned' ? 'active' : ''}`}
                onClick={() => this.setFilter('unsigned')}
              >
                Unsigned
              </button>
            </div>
          </div>
        </div>

        {filteredLoanApplications.length ? (
          <div className="applications-grid">
            {filteredLoanApplications.map((loan, index) => (
              <LoanApplicationCard 
                key={`${loan.id}-${index}`}
                loan={loan}
                approving={approving[loan.id]}
                declining={declining[loan.id]}
                onViewAgreement={() => this.toggleClientAgreementInfo(loan.id, loan.userId)}
                onApprove={() => {
                  this.setApprovePayload(loan.id, loan.loanAmount, loan.collateral, loan.numWeeks);
                  this.setLoanDetails({ 
                    loanAmount: loan.loanAmount, 
                    collateral: loan.collateral, 
                    numWeeks: loan.numWeeks, 
                    loanApplicationId: loan.id 
                  });
                }}
                onDecline={() => this.handleDecline(loan.id)}
                onEmail={() => this.setEmailPayload({ to: loan.applicantEmail, name: loan.applicantName })}
                calculateReturnAmount={this.calculateReturnAmount}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <i className="bi bi-folder-x empty-icon"></i>
            <h3>No loan applications found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    );
  }
}

const LoanApplicationCard = ({ 
  loan, 
  approving, 
  declining, 
  onViewAgreement, 
  onApprove, 
  onDecline, 
  onEmail,
  calculateReturnAmount 
}) => {
  return (
    <div className="application-card">
      <div className="card-header --bg-themed">
        <div className="applicant-info d-flex justify-content-between w-100">
          <div className="applicant-name">
            <i className="bi bi-person-fill text-dark"></i>
            <span>{loan.applicantName}</span>
            {loan.discount ? <i className="bi bi-stars discount-icon"></i> : <></>}
          </div>
          <div className={`agreement-status ${loan.userSignedAgreementForm ? 'signed' : 'unsigned'}`}>
            {loan.userSignedAgreementForm ? (
              <>
                <i className="bi bi-check-circle-fill"></i> Signed
              </>
            ) : (
              <>
                <i className="bi bi-x-circle-fill"></i> Not Signed
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card-body">
        <div className="loan-details">
          <DetailItem icon="bi-briefcase-fill" label="Loan Type" value={loan.loanType} />
          <DetailItem icon="bi-cash-stack" label="Loan Amount" value={formatCurrency(loan.loanAmount)} />
          <DetailItem icon="bi-calendar-week" label="Duration" value={`${loan.numWeeks} ${loan.numWeeks > 1 ? 'weeks' : 'week'}`} />
          <DetailItem 
            icon="bi-percent" 
            label="Interest Rate" 
            value={
              <>
                {loan.interestRate - loan.discount}% 
                {loan.discount ? <span className="discount-badge"> {loan.discount}% discount</span> : <></>}
              </>
            } 
          />
          <DetailItem 
            icon="bi-arrow-up-right-square" 
            label="Return Amount" 
            value={
              <span className="return-amount">
                {formatCurrency(calculateReturnAmount(loan.loanAmount, loan.interestRate - loan.discount))}
              </span>
            } 
          />
          <DetailItem icon="bi-shield-fill" label="Collateral" value={loan.collateral} />
          <DetailItem 
            icon="bi-calendar3" 
            label="Date Applied" 
            value={
              <>
                {formatDate(loan.dateApplied)} 
                <span className="time-elapsed"> ({loan.timeElapsed.slice(1, 11)})</span>
              </>
            } 
          />
          <DetailItem icon="bi-arrow-repeat" label="Past Loans" value={loan.pastLoans > 0 ? loan.pastLoans : 'None'} />
        </div>

        <button className="view-agreement-btn" onClick={onViewAgreement}>
          <i className="bi bi-file-earmark-check"></i> View Agreement
        </button>

        <div className="applicant-details-section">
          <h4 className="section-title">
            <i className="bi bi-info-circle"></i> Applicant Details
          </h4>
          <DetailItem icon="bi-geo-alt-fill" label="Location" value={loan.location} />
          {loan.applicantDistrict && (
            <DetailItem icon="bi-house" label="Based in" value={loan.applicantDistrict} />
          )}
          <DetailItem 
            icon="bi-telephone-fill" 
            label="Phone" 
            value={
              <div className="contact-value">
                {loan.applicantPhone}
                <a
                  href={`https://wa.me/${loan.applicantPhone}`}
                  className="whatsapp-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="bi bi-whatsapp"></i>
                </a>
              </div>
            } 
          />
          <DetailItem 
            icon="bi-envelope-fill" 
            label="Email" 
            value={
              <div className="contact-value">
                {loan.applicantEmail}
                <button className="email-btn" onClick={onEmail}>
                  <i className="bi bi-envelope-plus"></i>
                </button>
              </div>
            } 
          />
        </div>
      </div>

      <div className="card-footer">

      <button
          className="decline-btn"
          onClick={onDecline}
          disabled={declining}
        >
          {declining ? (
            <>
              <i className="bi bi-hourglass-split"></i> Declining...
            </>
          ) : (
            <>
              <i className="bi bi-x-circle"></i> Decline
            </>
          )}
        </button>
        
        <button
          className="approve-btn"
          onClick={onApprove}
          disabled={approving}
        >
          {approving ? (
            <>
              <i className="bi bi-hourglass-split"></i> Approving...
            </>
          ) : (
            <>
              <i className="bi bi-check-circle"></i> Approve
            </>
          )}
        </button>

      </div>
    </div>
  );
};

const DetailItem = ({ icon, label, value }) => {
  return (
    <div className="detail-item">
      <i className={`bi ${icon}`}></i>
      <span className="detail-label">{label}:</span>
      <span className="detail-value">{value}</span>
    </div>
  );
};

export default LoanApplications;