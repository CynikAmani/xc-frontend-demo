'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '@/util/redirect';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import { BeatLoader } from 'react-spinners';
import sendEmail from '@/util/emailService/email';
import ClientAgreementInfo from './clientAgreementInfo';
import AgreementInfo from './userAgreementInfo';
import './style.css';
import EmailForm from './sendEmail';


class LoanApplications extends Component {
  state = {
    loanApplications: [],
    loading: true,
    approving: {}, // Track loading state for approve actions
    declining: {}, // Track loading state for decline actions
    searchTerm: '',
    showClientAgreementInfo: false,
    agreementInfoPayload: {loanApplicationId: null, userId: null},
    loanDetails: null,
    approvePayload: {},
    showAgreementPanel: false,
    showEmailForm: false,
    emailPayload: {}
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
    this.setState({showAgreementPanel:!this.state.showAgreementPanel});
  }


  fetchLoanApplications = async () => {
    try {
      const response = await axios.get('/api/getLoanApplicationsAsAdmin');
      this.setState({ loanApplications: response.data, loading: false });
    } catch (error) {
      console.error('Error fetching loan applications:', error);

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
          text: 'Something went wrong while fetching loan applications!',
        });
      }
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

    const payload = {
      loanApplicationId,
      loanAmount,
      collateral,
      numWeeks,
    };

    try {
      const response = await axios.post('/api/approveLoan', payload);
      
      Swal.fire('Approved!', 'The loan application has been approved.', 'success');
      this.fetchLoanApplications();

      // Prepare data for customer email
      const customerEmailData = {
        to_name: response.data.customer.fullname,
        subject: `Loan Approval Alert`,
        to_email: response.data.customer.email,
        from_name: `Xander Creditors`,
        reply_to: 'support@xandercreditors.com',
        message: `
            Congraturations🎉 Your Loan has been approved!,  Loan details:

            Loan Amount: ${formatCurrency(payload.loanAmount)}

            Collateral: ${payload.collateral}

            Duration: ${numWeeks.value === 1 ? '1 Week' : `${numWeeks} Weeks`}
        `
    };

    await sendEmail(customerEmailData);

    } catch (error) {
      console.error('Error approving loan application:', error);

      if (error.response) {
        if (error.response.status === 401 || error.response.status === 403) {
          handleRedirect('/auth/login');
        } else {
          Swal.fire('Error', 'An error occurred while approving the loan application.', 'error');
        }
      } else {
         Swal.fire('Email Fail', 'Loan approval confirmation emails could not be sent. If this problem persists, its very likely that Email package for this month has been finished.', 'warning');
      }
    } finally {
      this.setState(prevState => ({
        approving: { ...prevState.approving, [loanApplicationId]: false }
      }));
    }
  };

  handleDecline = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'This application record will be deleted for good',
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
        Swal.fire('Declined!', 'The loan application has been declined and hence deleted.', 'success');
        this.fetchLoanApplications(); // Refresh the list of loan applications
      } catch (error) {
        console.error('Error declining loan application:', error);

        if (error.response) {
          if (error.response.status === 401 || error.response.status === 403) {
            handleRedirect('/auth/login');
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Oops...',
              text: 'Something went wrong while declining the loan application!',
            });
          }
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Something went wrong while declining the loan application',
          });
        }
      } finally {
        this.setState(prevState => ({
          declining: { ...prevState.declining, [id]: false }
        }));
      }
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
  }
  

  render() {
    const { loanApplications, loading, approving, declining, searchTerm, showClientAgreementInfo, showAgreementPanel, loanDetails, showEmailForm } = this.state;

    const filteredLoanApplications = loanApplications.filter(loan =>
      loan.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      loan.applicantUsername?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    if(showClientAgreementInfo){
      return (
        <ClientAgreementInfo payload={this.state.agreementInfoPayload} onClose={this.toggleClientAgreementInfo}/>
      )
    }

    if(showAgreementPanel){
      return <AgreementInfo loanDetails={loanDetails} ok={this.handleApprove} onClose={this.toggleAdminAgreementInfo}/>
    }

    if(showEmailForm) {
      return <div className={`'container bg-secondary p-1 pt-5 pb-5 float-wrapper ${!showEmailForm && 'd-none'}`}>
      <EmailForm emailPayload={this.state.emailPayload} onClose={this.toggleEmailForm}/>
    </div>
    }

    return (
      <div className="container mt-4 pb-5 pos-par">
        <div className="row mb-3">
          <div className="col">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name or username..."
              value={searchTerm}
              onChange={this.handleSearchChange}
            />
          </div>
        </div>
        {filteredLoanApplications.length ? (
          <div className="row">
            {filteredLoanApplications.map((loan) => (
              <div key={loan.id} className="col-lg-4 col-md-6 col-sm-12 mb-4">
                <div className="card shadow-sm border-0 rounded-lg --bg-themed">
                  <div className="card-body">
                    <div className="card-title h5 border-bottom pb-2 d-flex justify-content-between">
                      <span>
                      <i className="bi bi-person-fill me-2"></i>
                      <strong>Applicant:</strong> {loan.applicantName} {loan.discount ? <i className='bi bi-stars'></i> : null}
                      </span>
                      <span className="justify-self-end">
                         {loan.userSignedAgreementForm ? (
                           <span className="badge badge-success" style={{ backgroundColor: "#28a745", color: "#fff" }}>
                             <i className="bi bi-check-circle-fill" style={{ color: "#fff" }}></i> Signed
                           </span>
                         ) : (                       
                             <span className="badge badge-danger" style={{ backgroundColor: "#dc3545", color: "#fff" }}>
                            <i className="bi bi-x-circle-fill" style={{ color: "#fff" }}></i> Not Signed
                             </span>
                         )}
                       </span>

                    </div>
                    <p className="card-text mb-2">
                      <i className="bi bi-briefcase-fill me-2"></i>
                      <strong>Loan Type: </strong> {loan.loanType}
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-cash-stack me-2"></i>
                      <strong>Loan Amount: </strong> {formatCurrency(loan.loanAmount)}
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-calendar-week me-2"></i>
                      <strong>Durations: </strong> {loan.numWeeks} {loan.numWeeks > 1 ? 'weeks' : 'week'}
                    </p>
                    <p className="card-text mb-2">
                      <strong><i className="bi bi-percent me-2"></i>Interest Rate: </strong> {loan.interestRate - loan.discount}%  {loan.discount ? '[ ' + loan.discount + '% discount from ' + loan.interestRate + '% 🎁 ]' :  ''}
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-arrow-up-right-square me-2"></i>
                      <strong>Return Amount: </strong> <span className="h6 text-success">{formatCurrency(this.calculateReturnAmount(loan.loanAmount, loan.interestRate - loan.discount))}</span>
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-shield-fill me-2"></i>
                      <strong>Collateral: </strong> {loan.collateral}
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-calendar3 me-2"></i>
                      <strong>Date Applied: </strong> {formatDate(loan.dateApplied)} - <span className='text-sm'>{`${loan.timeElapsed}`}</span>
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-arrow-repeat me-2"></i>
                      <strong>Past Loans: </strong> {loan.pastLoans > 0 ? loan.pastLoans : 'None'}
                    </p>

                    <div className='btn btn-primary' onClick={() => this.toggleClientAgreementInfo(loan.id, loan.userId)}> <i className='bi bi-file-earmark-check'></i> Agreement Document</div>

                    <div className="bb-thin pb-2 h5 mt-4" >
                      <i className="bi bi-info-circle me-2"></i>
                      Additional applicant details:
                    </div>
                    <p className="card-text mb-2">
                      <i className="bi bi-geo-alt-fill me-2"></i>
                      <strong>Location: </strong> {loan.location}
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-telephone-fill me-2"></i>
                      <strong>Phone Number: </strong> {loan.applicantPhone}{' '}
                      <a
                        href={`https://wa.me/${loan.applicantPhone}`}
                        className="btn btn-outline-success btn-sm ms-2"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                         <i className='bi bi-whatsapp mr-2'></i>
                        WhatsApp
                      </a>
                    </p>
                    <p className="card-text mb-2">
                      <i className="bi bi-envelope-fill me-2"></i>
                      <strong>Email Address: </strong> {loan.applicantEmail}{' '}
                      <a
                        className="btn btn-outline-primary btn-sm ms-2"
                        onClick={() =>  this.setEmailPayload({to: loan.applicantEmail, name: loan.applicantName})}
                      > 
                        <i className='bi bi-envelope-fill mr-2'></i>
                        Send Email
                      </a>
                    </p>
                  </div>
                  <div className="card-footer border-0 d-flex justify-content-between">
                    <button
                      className="btn btn-primary"
                      onClick={() => {
                        this.setApprovePayload(loan.id, loan.loanAmount, loan.collateral, loan.numWeeks);
                        this.setLoanDetails({loanAmount: loan.loanAmount, clientName: loan.applicantName, interestRate: loan.interestRate - loan.discount, duration: loan.numWeeks});
                      }
                     }
                      disabled={approving[loan.id]}
                    ><i className='bi bi-check-circle-fill mr-2'></i>
                      {approving[loan.id] ? 'Approving...' : 'Approve'}
                    </button>
                    <button
                      className={`btn btn-danger `}
                      onClick={() => this.handleDecline(loan.id)}
                      disabled={declining[loan.id] || loan.discount}
                    > <i className='bi bi-x-circle-fill mr-2'></i>
                      {declining[loan.id] ? 'Declining...' : 'Decline'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="alert alert-primary mt-4" role="alert">
            No loan applications found.
          </div>
        )}

      </div>
    );
  }
}

export default LoanApplications;
