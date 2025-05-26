import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import jsPDF from 'jspdf';
import AgreementInfo from './agreementDocument';
import { 
  FiDollarSign, FiClock, FiCalendar, FiUser, FiFileText, 
  FiDownload, FiSearch, FiTrash2, FiEdit2, FiRepeat, 
  FiMail, FiCreditCard, FiAlertCircle
} from 'react-icons/fi';
import './displayLoans.css';

class DisplayUnclearedLoans extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loans: this.props.loans,
      searchTerm: '',
      loanDetails: {},
      showAgreementDoc: false,
      sortConfig: { key: 'endDate', direction: 'asc' }
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.loans !== this.props.loans) {
      this.setState({ loans: this.props.loans });
    }
  }

  setLoanDetails = (loanDetails = {}) => {
    this.setState({ loanDetails }, this.toggleAgreementDoc);
  }

  toggleAgreementDoc = () => {
    this.setState({ showAgreementDoc: !this.state.showAgreementDoc });
  }

  handleSearch = (event) => {
    this.setState({ searchTerm: event.target.value });
  };

  handleSort = (key) => {
    this.setState(prevState => {
      let direction = 'asc';
      if (prevState.sortConfig.key === key && prevState.sortConfig.direction === 'asc') {
        direction = 'desc';
      }
      return { sortConfig: { key, direction } };
    });
  };

  handleDeleteLoan = async (loanId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      background: 'var(--display-loans-card-bg)',
      color: 'var(--display-loans-text)'
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deleteLoan', { data: { loanId } });
        Swal.fire({
          title: 'Deleted!',
          text: response.data.message,
          icon: 'success',
          background: 'var(--display-loans-card-bg)',
          color: 'var(--display-loans-text)'
        });
        this.props.fetchActiveLoans();
      } catch (error) {
        console.error('Error deleting loan:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to delete the loan. Please try again later',
          icon: 'error',
          background: 'var(--display-loans-card-bg)',
          color: 'var(--display-loans-text)'
        });
      }
    }
  };

  handleRenew = async (loanId) => {
    try {
      const result = await Swal.fire({
        title: 'Confirm Loan Renewal',
        text: 'This operation will clear the current loan and create a new identical loan.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Renew Loan',
        cancelButtonText: 'Cancel',
        background: 'var(--display-loans-card-bg)',
        color: 'var(--display-loans-text)'
      });

      if (result.isConfirmed) {
        await axios.post('/api/renewLoan', { loanId });
        Swal.fire({
          icon: 'success',
          title: 'Loan Renewed',
          text: 'The loan has been successfully renewed.',
          background: 'var(--display-loans-card-bg)',
          color: 'var(--display-loans-text)'
        });
        this.props.fetchActiveLoans();
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Operation Failed',
        text: 'An error occurred while renewing this loan.',
        background: 'var(--display-loans-card-bg)',
        color: 'var(--display-loans-text)'
      });
    }
  };

   generatePDF = () => {
      const { loans } = this.state;
      const doc = new jsPDF();
      
      // Set document properties
      doc.setProperties({
        title: 'Active Loans Report',
        subject: 'Loan Management System Report',
        author: 'Loan Management System',
        keywords: 'loans, report, financial',
        creator: 'Loan Management System'
      });
    
      // Add header with logo and title
      doc.setFontSize(20);
      doc.setTextColor(40, 53, 147); // Dark blue
      doc.setFont(undefined, 'bold');
      doc.text('ACTIVE LOANS REPORT', 105, 20, { align: 'center' });
      
      // Add generation info
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100); // Gray
      doc.text(`Generated on: ${formatDate(new Date().toLocaleString())}`, 14, 30);
      doc.text(`Total Loans: ${loans.length}`, 180, 30, { align: 'right' });
    
      // Set initial position
      let yOffset = 40;
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const cardWidth = pageWidth - 28;
      const cardHeight = 50; // More compact cards
      const cardPadding = 8;
    
      // Add summary statistics
      const totalAmount = loans.reduce((sum, loan) => sum + loan.loanAmount, 0);
      const totalBalance = loans.reduce((sum, loan) => sum + loan.balance, 0);
      
      doc.setFontSize(11);
      doc.setTextColor(40, 53, 147);
      doc.text('Summary Statistics:', 14, yOffset);
      yOffset += 7;
      
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      doc.text(`Total Loan Amount: ${formatCurrency(totalAmount)}`, 20, yOffset);
      doc.text(`Total Outstanding: ${formatCurrency(totalBalance)}`, 100, yOffset);
      yOffset += 15;
    
      // Loan cards
      loans.forEach((loan, index) => {
        // Add new page if needed
        if (yOffset + cardHeight > pageHeight - 20) {
          doc.addPage();
          yOffset = 20;
          
          // Add header on new pages
          doc.setFontSize(12);
          doc.setTextColor(100, 100, 100);
          doc.text('Active Loans Report (continued)', 105, 15, { align: 'center' });
          doc.text(`Page ${doc.internal.getNumberOfPages()}`, 195, 15, { align: 'right' });
          yOffset = 25;
        }
    
        // Card styling
        doc.setDrawColor(200, 200, 200); // Light gray border
        doc.setFillColor(245, 245, 245); // Light gray background
        doc.roundedRect(14, yOffset, cardWidth, cardHeight, 3, 3, 'FD'); // Filled rounded rectangle
        
        // Set text styles for headers
        doc.setFontSize(11);
        doc.setTextColor(40, 53, 147); // Dark blue
        doc.setFont(undefined, 'bold');
        
        // Customer name and loan ID (top row)
        doc.text(loan.customerName, 20, yOffset + 8);
        doc.text(`ID: ${loan.loanId}`, 180, yOffset + 8, { align: 'right' });
        
        // Main content (2 columns)
        const col1 = 20;
        const col2 = 100;
        const lineHeight = 7;
        let contentY = yOffset + 18;
        
        // Reset text style for content
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.setFont(undefined, 'normal');
        
        // Column 1
        doc.text(`Username: ${loan.customerId}`, col1, contentY);
        doc.text(`Amount: ${formatCurrency(loan.loanAmount)}`, col1, contentY + lineHeight);
        doc.text(`Paid: ${formatCurrency(loan.amountPaid)}`, col1, contentY + lineHeight * 2);
        
        // Column 2
        doc.text(`Type: ${loan.loanTypeName}`, col2, contentY);
        doc.text(`Duration: ${loan.numWeeks} weeks`, col2, contentY + lineHeight);
        doc.text(`Interest: ${loan.interestRate}%`, col2, contentY + lineHeight * 2);
        
        // Bottom row (full width)
        contentY = yOffset + cardHeight - 8;
        doc.text(`Start: ${formatDate(loan.startDate)}`, col1, contentY);
        doc.text(`End: ${formatDate(loan.endDate)}`, col1 + 60, contentY);
        
        // Status indicator
        const statusColor = loan.status.toLowerCase() === 'active' ? [198, 40, 40] : [46, 125, 50];
        doc.setTextColor(...statusColor);
        doc.text(`Status: ${loan.status}`, 180, contentY, { align: 'right' });
        
        // Reset color for next card
        doc.setTextColor(0, 0, 0);
        
        yOffset += cardHeight + cardPadding;
      });
    
      // Add footer to each page
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('Confidential - Xander Creditors', 105, 287, { align: 'center' });
        doc.text(`Page ${i} of ${pageCount}`, 195, 287, { align: 'right' });
      }
    
      // Save the PDF
      doc.save(`Active_Loans_Report_${new Date().toISOString().slice(0,10)}.pdf`);
    };

  render() {
    const { searchTerm, loans, showAgreementDoc, loanDetails, sortConfig } = this.state;

    const filteredLoans = loans
      .filter(loan => {
        const searchLower = searchTerm.toLowerCase();
        return (
          loan.customerName.toLowerCase().includes(searchLower) ||
          loan.customerId.toLowerCase().includes(searchLower) ||
          loan.loanId.toString().includes(searchLower)
        );
      })
      .sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });

    if (showAgreementDoc) {
      return <AgreementInfo loanDetails={loanDetails} onClose={this.toggleAgreementDoc} />;
    }

    return (
      <div className="loan-dashboard-container">
        <div className="loan-dashboard">
          {/* Header */}
          <header className="dashboard-header">
            <div className="header-content">
              <h1>
                <FiDollarSign className="header-icon" />
                Loan Management
              </h1>
              <p>Track and manage all active loans</p>
            </div>
            <div className="header-accent"></div>
          </header>

          {/* Control Panel */}
          <div className="control-panel glass-card">

            <div className="action-buttons">
              <button className="action-btn primary" onClick={this.generatePDF}>
                <FiDownload /> Export PDF
              </button>
            </div>

            <div className="sort-options">
              <span>Sort by:</span>
              <button 
                className={`sort-btn ${sortConfig.key === 'endDate' ? 'active' : ''}`}
                onClick={() => this.handleSort('endDate')}
              >
                Due Date {sortConfig.key === 'endDate' && (
                  sortConfig.direction === 'asc' ? '↑' : '↓'
                )}
              </button>
              <button 
                className={`sort-btn ${sortConfig.key === 'balance' ? 'active' : ''}`}
                onClick={() => this.handleSort('balance')}
              >
                Balance {sortConfig.key === 'balance' && (
                  sortConfig.direction === 'desc' ? '↑' : '↓'
                )}
              </button>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="stats-summary">
            <div className="stat-card">
              <div className="stat-value">{loans.length}</div>
              <div className="stat-label">Active Loans</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{formatCurrency(loans.reduce((sum, loan) => sum + loan.loanAmount, 0))}</div>
              <div className="stat-label">Total Lent</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{formatCurrency(loans.reduce((sum, loan) => sum + loan.balance, 0))}</div>
              <div className="stat-label">Outstanding</div>
            </div>
          </div>

          <div className="search-container mb-4">
                        <FiSearch className="search-icon" />
                        <input
                          type="text"
                          placeholder="Search loans..."
                          value={searchTerm}
                          onChange={this.handleSearch}
                        />
                      </div>

          {/* Loans Grid */}
          <div className="loans-grid">
            {filteredLoans.length === 0 ? (
              <div className="empty-state glass-card">
                <div className="empty-content">
                  <FiDollarSign className="empty-icon" />
                  <h3>No active loans found</h3>
                  <p>Try adjusting your search criteria</p>
                </div>
              </div>
            ) : (
              filteredLoans.map(loan => (
                <div key={loan.loanId} className="loan-card">
                  <div className="card-gradient"></div>
                  
                  {/* Loan Header */}
                  <div className="loan-header">
                    <div className="loan-meta">
                      <h3>{loan.customerName}</h3>
                      <div className="loan-tags">
                        <span className={`loan-tag ${loan.status.toLowerCase()}`}>
                          {loan.status}
                        </span>
                        <span className="loan-id">#{loan.loanId}</span>
                      </div>
                    </div>

                    <div className="loan-amounts">
                      <div className="amount-display">
                        <span className="amount-label">Loan</span>
                        <span className="amount-value">{formatCurrency(loan.loanAmount)}</span>
                      </div>
                      <div className="amount-display">
                        <span className="amount-label">Balance</span>
                        <span className="amount-value">{formatCurrency(loan.balance)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Loan Details - Always visible now */}
                  <div className="loan-details">
                    <div className="detail-grid">
                      {/* Column 1 */}
                      <div className="detail-item">
                        <FiUser className="detail-icon" />
                        <div>
                          <span className="detail-label">Username</span>
                          <p className="detail-value">{loan.customerId}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiFileText className="detail-icon" />
                        <div>
                          <span className="detail-label">Loan Type</span>
                          <p className="detail-value">{loan.loanTypeName}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiClock className="detail-icon" />
                        <div>
                          <span className="detail-label">Duration</span>
                          <p className="detail-value">{loan.numWeeks} weeks</p>
                        </div>
                      </div>

                      {/* Column 2 */}
                      <div className="detail-item">
                        <FiDollarSign className="detail-icon" />
                        <div>
                          <span className="detail-label">Return Amount</span>
                          <p className="detail-value">{formatCurrency(loan.returnAmount)}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiCreditCard className="detail-icon" />
                        <div>
                          <span className="detail-label">Amount Paid</span>
                          <p className="detail-value">{formatCurrency(loan.amountPaid)}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiAlertCircle className="detail-icon" />
                        <div>
                          <span className="detail-label">Collateral</span>
                          <p className="detail-value">{loan.collateral}</p>
                        </div>
                      </div>

                      {/* Column 3 */}
                      <div className="detail-item">
                        <FiCalendar className="detail-icon" />
                        <div>
                          <span className="detail-label">Start Date</span>
                          <p className="detail-value">{formatDate(loan.startDate)}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiCalendar className="detail-icon" />
                        <div>
                          <span className="detail-label">End Date</span>
                          <p className="detail-value">{formatDate(loan.endDate)}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiClock className="detail-icon" />
                        <div>
                          <span className="detail-label">Due By</span>
                          <span className="text-danger">
                            {loan.timeOverdueElapsed.days} {loan.timeOverdueElapsed.days > 1 ? 'Days' : 'Day'} : {loan.timeOverdueElapsed.hours} {loan.timeOverdueElapsed.hours > 1 ? 'Hrs' : 'Hr'} : {loan.timeOverdueElapsed.minutes} {loan.timeOverdueElapsed.minutes > 1 ? 'Mins' : 'Min'}
                          </span>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiUser className="detail-icon" />
                        <div>
                          <span className="detail-label">Loan Handler</span>
                          <p className={`detail-value`}>
                            {loan.handlerName} 
                          </p>
                        </div>
                      </div>
                    </div>

                    

                    {/* Action Buttons */}
                    <div className="action-buttons">
                      <button 
                        className="action-btn primary"
                        onClick={() => this.props.triggerRepaymentForm(loan.loanId)}
                      >
                        <FiDollarSign /> Repayment
                      </button>
                      <button 
                        className="action-btn secondary"
                        onClick={() => this.props.triggerReminderForm(loan.customerName, loan.customerId)}
                      >
                        <FiMail /> Remind
                      </button>
                      <button 
                        className="action-btn success"
                        onClick={() => this.handleRenew(loan.loanId)}
                      >
                        <FiRepeat /> Renew
                      </button>
                      <button 
                        className="action-btn warning"
                        onClick={() => this.props.triggerLoansForm(
                          loan.loanId, 
                          loan.customerId, 
                          loan.collateral, 
                          loan.customerName, 
                          loan.loanAmount, 
                          loan.numWeeks
                        )}
                      >
                        <FiEdit2 /> Edit
                      </button>
                      <button 
                        className="action-btn danger"
                        onClick={() => this.handleDeleteLoan(loan.loanId)}
                      >
                        <FiTrash2 /> Delete
                      </button>
                      <button 
                        className="action-btn info"
                        onClick={() => this.setLoanDetails({
                          clientName: loan.customerName,
                          clientUsername: loan.customerId,
                          loanAmount: loan.loanAmount,
                          returnAmount: loan.returnAmount,
                          interestRate: loan.interestRate,
                          loanGrantDate: loan.startDate,
                          duration: loan.numWeeks,
                          returnDate: loan.endDate
                        })}
                      >
                        <FiFileText /> Agreement
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default DisplayUnclearedLoans;