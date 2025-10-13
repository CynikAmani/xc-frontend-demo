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
import { 
  FiSearch, FiFilter, FiCheckCircle, FiXCircle, FiUser, 
  FiBriefcase, FiDollarSign, FiCalendar, FiPercent, 
  FiArrowUpRight, FiShield, FiRepeat, FiInfo, 
  FiMapPin, FiHome, FiPhone, FiMail, FiMessageCircle,
  FiFileText, FiClock, FiCheck, FiX
} from 'react-icons/fi';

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
    activeFilter: 'all',
    isSortOpen: false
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
          background: '#f8fafc',
          color: '#1e293b',
          customClass: { popup: 'rounded-xl' }
        });
      }
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Oops...',
        text: 'Network error occurred. Please try again.',
        background: '#f8fafc',
        color: '#1e293b',
        customClass: { popup: 'rounded-xl' }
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
      Swal.fire({
        title: 'Approved!', 
        text: 'The loan application has been approved.', 
        icon: 'success',
        background: '#f8fafc',
        color: '#1e293b',
        customClass: { popup: 'rounded-xl' }
      });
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
        Swal.fire({
          title: 'Error', 
          text: 'An error occurred while approving the loan application.', 
          icon: 'error',
          background: '#f8fafc',
          color: '#1e293b',
          customClass: { popup: 'rounded-xl' }
        });
      }
    } else {
      Swal.fire({
        title: 'Email Fail', 
        text: 'Loan approval confirmation emails could not be sent.', 
        icon: 'warning',
        background: '#f8fafc',
        color: '#1e293b',
        customClass: { popup: 'rounded-xl' }
      });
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
      background: '#f8fafc',
      color: '#1e293b',
      customClass: { popup: 'rounded-xl' }
    });

    if (result.isConfirmed) {
      this.setState(prevState => ({
        declining: { ...prevState.declining, [id]: true }
      }));

      try {
        await axios.delete(`/api/declineLoanApplication/${id}`);
        Swal.fire({
          title: 'Declined!', 
          text: 'The loan application has been declined.', 
          icon: 'success',
          background: '#f8fafc',
          color: '#1e293b',
          customClass: { popup: 'rounded-xl' }
        });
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
        Swal.fire({
          title: 'Error', 
          text: 'Failed to decline the loan application.', 
          icon: 'error',
          background: '#f8fafc',
          color: '#1e293b',
          customClass: { popup: 'rounded-xl' }
        });
      }
    } else {
      Swal.fire({
        title: 'Error', 
        text: 'Network error occurred. Please try again.', 
        icon: 'error',
        background: '#f8fafc',
        color: '#1e293b',
        customClass: { popup: 'rounded-xl' }
      });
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

  toggleSortMenu = () => {
    this.setState(prevState => ({ isSortOpen: !prevState.isSortOpen }));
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
      activeFilter,
      isSortOpen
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
        <div className="flex justify-center items-center h-80">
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
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 m-6 max-w-4xl mx-auto shadow-lg border border-gray-200 dark:border-gray-700">
          <EmailForm 
            emailPayload={this.state.emailPayload} 
            onClose={this.toggleEmailForm}
          />
        </div>
      );
    }

    return (
      <div className="container min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300 p-4 md:p-6">
        {/* Header */}
        <div className="relative mb-2 md:mb-12 py-2 md:py-2 overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2 md:gap-3 mb-2">
              <FiBriefcase className="text-indigo-600 dark:text-indigo-400 text-2xl md:text-3xl" />
              Loan Applications
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
              Review and manage all loan applications
            </p>
          </div>
          <div className="absolute top-[-80px] right-[-80px] md:top-[-100px] md:right-[-100px] w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-radial from-indigo-300 to-transparent opacity-20 dark:opacity-10 z-0"></div>
        </div>

        {/* Control Panel */}
        <div className="bg-gray-200/80 dark:bg-gray-800/80 backdrop-blur-md rounded-md p-4 md:p-6 mb-6 border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[300px] relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 dark:text-gray-300" />
            <input
              type="text"
              placeholder="Search applicants..."
              value={searchTerm}
              onChange={this.handleSearchChange}
              className="w-full pl-10 pr-4 py-2.5 dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-300"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-gray-600 dark:text-gray-400 text-sm">Filter by:</span>
            
            <div className="flex gap-1">
              <button 
                className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 transition-colors ${
                  activeFilter === 'all' 
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => this.setFilter('all')}
              >
                All
              </button>
              <button 
                className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 transition-colors ${
                  activeFilter === 'signed' 
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => this.setFilter('signed')}
              >
                Signed
              </button>
              <button 
                className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 transition-colors ${
                  activeFilter === 'unsigned' 
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => this.setFilter('unsigned')}
              >
                Unsigned
              </button>
            </div>
          </div>
        </div>

        {filteredLoanApplications.length ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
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
          <div className="col-span-full dark:bg-gray-800/80 backdrop-blur-md rounded-xl shadow-lg p-8 text-center">
            <FiBriefcase className="text-5xl text-indigo-400 opacity-50 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No loan applications found</h3>
            <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filter criteria</p>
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
    <div className="dark:bg-gray-800 mb-8 rounded-xl shadow hover:shadow-lg transition-all duration-300">
      {/* Card Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <FiUser className="text-indigo-500 dark:text-indigo-400" />
            <span className="font-semibold text-gray-800 dark:text-gray-200">{loan.applicantName}</span>
            {loan.discount ? <FiClock className="text-amber-500" /> : null}
          </div>
          <div className={`px-2 py-1 rounded-md text-xs flex items-center gap-1 ${
            loan.userSignedAgreementForm 
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
              : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
          }`}>
            {loan.userSignedAgreementForm ? (
              <>
                <FiCheckCircle className="text-xs" /> Signed
              </>
            ) : (
              <>
                <FiXCircle className="text-xs" /> Not Signed
              </>
            )}
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <DetailItem icon={FiBriefcase} label="Loan Type" value={loan.loanType} />
          <DetailItem icon={FiDollarSign} label="Loan Amount" value={formatCurrency(loan.loanAmount)} />
          <DetailItem icon={FiCalendar} label="Duration" value={`${loan.numWeeks} ${loan.numWeeks > 1 ? 'weeks' : 'week'}`} />
          <DetailItem 
            icon={FiPercent} 
            label="Interest Rate" 
            value={
              <>
                {loan.interestRate - loan.discount}% 
                {loan.discount ? (
                  <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 rounded text-xs ml-1">
                    {loan.discount}% discount
                  </span>
                ) : null }
              </>
            } 
          />
          <DetailItem 
            icon={FiArrowUpRight} 
            label="Return Amount" 
            value={
              <span className="text-green-600 dark:text-green-400 font-medium">
                {formatCurrency(calculateReturnAmount(loan.loanAmount, loan.interestRate - loan.discount))}
              </span>
            } 
          />
          <DetailItem icon={FiShield} label="Collateral" value={loan.collateral} />
          <DetailItem 
            icon={FiCalendar} 
            label="Date Applied" 
            value={
              <>
                {formatDate(loan.dateApplied)} 
                <span className="text-gray-500 dark:text-gray-400 text-xs ml-1">({loan.timeElapsed.slice(1, 11)})</span>
              </>
            } 
          />
          <DetailItem icon={FiRepeat} label="Past Loans" value={loan.pastLoans > 0 ? loan.pastLoans : 'None'} />
        </div>

        <button 
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-100 dark:bg-indigo-900/30 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-md text-sm transition-colors mb-4"
          onClick={onViewAgreement}
        >
          <FiFileText className="text-sm" /> View Agreement
        </button>

        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <h4 className="flex items-center gap-2 text-sm font-semibold mb-3 text-gray-800 dark:text-gray-200">
            <FiInfo className="text-blue-500" /> Applicant Details
          </h4>
          
          <div className="grid grid-cols-1 gap-3 text-sm">
            <DetailItem icon={FiMapPin} label="Location OF APPLICATION" value={loan.location} />
            {loan.applicantDistrict && (
              <DetailItem icon={FiHome} label="APPLICANT DISTRICT" value={loan.applicantDistrict} />
            )}
            <div className="col-span-2 flex items-start gap-2 p-2 rounded-lg bg-gray-200/80 dark:bg-gray-700/50">
              <FiPhone className="text-indigo-500 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block">Phone</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-medium text-xs">{loan.applicantPhone}</span>
                  <button
                    type="button"
                    className="flex items-center gap-1 px-2 py-1 rounded-md bg-green-300 dark:bg-green-900/80 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-900 dark:text-green-400 text-xs transition-colors"
                    onClick={() => window.open(`https://wa.me/${loan.applicantPhone}`, '_blank')}
                  >
                    <FiMessageCircle className="text-xs" />
                    <span className="sm:block">Chat</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="col-span-2 flex items-start gap-2 p-2 rounded-lg bg-gray-200/80 dark:bg-gray-700/50">
              <FiMail className="text-indigo-500 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block">Email</span>
                <div className="flex flex-col items-start gap-2 mt-1">
                  <span className="font-medium text-xs">{loan.applicantEmail}</span>
                  <button 
                    className="flex items-center gap-1 px-1 py-0.5 rounded-full bg-blue-200 dark:bg-blue-900/80 text-blue-600 dark:text-blue-400 hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors"
                    onClick={onEmail}
                  >
                    <FiMail className="text-xs" />
                    <span className="text-xs">Send Email</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-4 bg-gray-100 dark:bg-gray-700/30 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <button
          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-md text-xs transition-colors"
          onClick={onDecline}
          disabled={declining}
        >
          {declining ? (
            <>
              <FiClock className="text-xs" /> Declining...
            </>
          ) : (
            <>
              <FiX className="text-xs" /> Decline
            </>
          )}
        </button>
        
        <button
          className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-700 dark:text-green-300 rounded-md text-xs transition-colors"
          onClick={onApprove}
          disabled={approving}
        >
          {approving ? (
            <>
              <FiClock className="text-xs" /> Approving...
            </>
          ) : (
            <>
              <FiCheck className="text-xs" /> Approve
            </>
          )}
        </button>
      </div>
    </div>
  );
};

const DetailItem = ({ icon: Icon, label, value }) => {
  return (
    <div className="flex items-start gap-2 p-2 rounded-lg bg-gray-200/80 dark:bg-gray-700/50">
      <Icon className="text-indigo-500 dark:text-indigo-400 mt-0.5 flex-shrink-0 text-sm" />
      <div className="flex-1 min-w-0">
        <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block">{label}</span>
        <span className="font-medium text-xs block mt-0.5">{value}</span>
      </div>
    </div>
  );
};

export default LoanApplications;