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
  FiMail, FiCreditCard, FiAlertCircle, FiCheckCircle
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
      expandedLoanId: null,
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

  toggleExpandLoan = (loanId) => {
    this.setState(prevState => ({
      expandedLoanId: prevState.expandedLoanId === loanId ? null : loanId
    }));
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
      background: 'var(--card-bg)',
      color: 'var(--text)'
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deleteLoan', { data: { loanId } });
        Swal.fire({
          title: 'Deleted!',
          text: response.data.message,
          icon: 'success',
          background: 'var(--card-bg)',
          color: 'var(--text)'
        });
        this.props.fetchActiveLoans();
      } catch (error) {
        console.error('Error deleting loan:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to delete the loan. Please try again later',
          icon: 'error',
          background: 'var(--card-bg)',
          color: 'var(--text)'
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
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });

      if (result.isConfirmed) {
        await axios.post('/api/renewLoan', { loanId });
        Swal.fire({
          icon: 'success',
          title: 'Loan Renewed',
          text: 'The loan has been successfully renewed.',
          background: 'var(--card-bg)',
          color: 'var(--text)'
        });
        this.props.fetchActiveLoans();
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Operation Failed',
        text: 'An error occurred while renewing this loan.',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
  };

  generatePDF = () => {
    const { loans } = this.state;
    const doc = new jsPDF();
    
    // Set document properties
    doc.setProperties({
      title: 'Overdue Loans Report',
      subject: 'Loan Management System - Delinquent Loans',
      author: 'Loan Management System',
      keywords: 'overdue, delinquent, loans, report',
      creator: 'Loan Management System'
    });
  
    // Add header with urgent styling
    doc.setFontSize(20);
    doc.setTextColor(183, 28, 28); // Red color for urgency
    doc.setFont(undefined, 'bold');
    doc.text('OVERDUE LOANS REPORT', 105, 20, { align: 'center' });
    
    // Add generation info with warning style
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${formatDate(new Date().toLocaleString())}`, 14, 30);
    
    // Add urgent notice (adjusted to prevent overflow)
    doc.setTextColor(183, 28, 28);
    const urgentText = loans.length === 1 ? '1 Delinquent Loan' : `${loans.length} Delinquent Loans`;
    doc.text(`${urgentText}`, 180, 30, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  
    // Set initial position
    let yOffset = 40;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const cardWidth = pageWidth - 28;
    const cardHeight = 60; // Slightly taller to accommodate collateral
    const cardPadding = 8;
  
    // Add critical summary statistics (simplified to prevent overflow)
    const totalOverdue = loans.reduce((sum, loan) => sum + loan.balance, 0);
    
    doc.setFontSize(11);
    doc.setTextColor(183, 28, 28);
    doc.text('Critical Summary:', 14, yOffset);
    yOffset += 7;
    
    doc.setFontSize(10);
    // Split into two lines if needed
    doc.text(`Total Overdue Amount: ${formatCurrency(totalOverdue)}`, 20, yOffset);
    if (loans.length > 0) {
      const avgDays = loans.reduce((sum, loan) => sum + (loan.timeOverdueElapsed?.days || 0), 0) / loans.length;
      doc.text(`Avg Days Overdue: ${avgDays.toFixed(1)}`, 120, yOffset);
    }
    yOffset += 15;
  
    // Overdue loan cards
    loans.forEach((loan, index) => {
      // Add new page if needed
      if (yOffset + cardHeight > pageHeight - 20) {
        doc.addPage();
        yOffset = 20;
        
        // Add header on new pages
        doc.setFontSize(12);
        doc.setTextColor(183, 28, 28);
        doc.text('Overdue Loans (Continued)', 105, 15, { align: 'center' });
        doc.text(`Page ${doc.internal.getNumberOfPages()}`, 195, 15, { align: 'right' });
        yOffset = 25;
      }
  
      // Card styling - red accent for urgency
      doc.setDrawColor(183, 28, 28);
      doc.setLineWidth(0.3);
      doc.setFillColor(255, 235, 238);
      doc.roundedRect(14, yOffset, cardWidth, cardHeight, 3, 3, 'FD');
      
      // Customer name (top left)
      doc.setFontSize(11);
      doc.setTextColor(183, 28, 28);
      doc.setFont(undefined, 'bold');
      doc.text(loan.customerName, 20, yOffset + 8);
      
      // Overdue indicator (top right - moved loan ID here)
      const overdueDays = loan.timeOverdueElapsed?.days || 0;
      const overdueText = `${overdueDays} DAY${overdueDays !== 1 ? 'S' : ''} OVERDUE`;
      doc.text(`ID: ${loan.loanId}`, 180, yOffset + 8, { align: 'right' });
      doc.text(overdueText, 180, yOffset + 16, { align: 'right' });
      
      // Main content (3 columns with adjusted spacing)
      const col1 = 20;    // Left column
      const col2 = 85;    // Middle column (reduced from 90)
      const col3 = 150;   // Right column (reduced from 150)
      const lineHeight = 6.5; // Slightly reduced line height
      
      let contentY = yOffset + 18;
      
      // Reset text style for content
      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'normal');
      
      // Column 1 - Financial Details
      doc.text(`Amount: ${formatCurrency(loan.loanAmount)}`, col1, contentY);
      doc.text(`Balance: ${formatCurrency(loan.balance)}`, col1, contentY + lineHeight);
      doc.text(`Collateral: ${loan.collateral || 'None'}`, col1, contentY + lineHeight * 2);
      
      // Column 2 - Loan Terms (tightened layout)
      doc.text(`Type: ${loan.loanTypeName}`, col2, contentY);
      doc.text(`Due: ${formatDate(loan.endDate).substring(0, 10)}`, col2, contentY + lineHeight); // Truncated date
      doc.text(`Interest: ${loan.interestRate}%`, col2, contentY + lineHeight * 2);
      
      
      doc.text(`Handler: ${loan.handlerName.split(' ')[0]}`, col3, contentY + lineHeight); // First name only
      
      // Contact info at bottom (with overflow protection)
      contentY = yOffset + cardHeight - 8;
      doc.setFontSize(9);
      doc.setTextColor(183, 28, 28);
      doc.setFont(undefined, 'bold');
      
      doc.text(`This data is confidential`, 20, contentY);
      
      // Reset color for next card
      doc.setTextColor(0, 0, 0);
      
      yOffset += cardHeight + cardPadding;
    });
  
    // Add urgent footer to each page
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(183, 28, 28);
      doc.text('URGENT - IMMEDIATE ACTION REQUIRED', 105, 287, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, 195, 287, { align: 'right' });
    }
  
    // Save with urgent filename
    doc.save(`URGENT_Overdue_Loans_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  renderTimeDetails = (loan) => {
    if (loan.timeRemaining.days || loan.timeRemaining.hours || loan.timeRemaining.minutes) {
      return `${loan.timeRemaining.days} ${loan.timeRemaining.days > 1 ? 'Days' : 'Day'}, ${loan.timeRemaining.hours} ${loan.timeRemaining.hours > 1 ? 'Hrs' : 'Hr'}, ${loan.timeRemaining.minutes} ${loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}`;
    }
  };

  render() {
    const { searchTerm, loans, showAgreementDoc, loanDetails, expandedLoanId, sortConfig } = this.state;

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
      <div className="loan-dashboard">
        {/* Header */}
        <header className="dashboard-header">
          <div className="header-content">
            <h1>
              <FiDollarSign className="header-icon text-white border rounded-1 p-1" />
              Loan Management
            </h1>
            <p className='text-white'>Track and manage all overdue loans</p>
          </div>
          <div className="header-accent"></div>
        </header>

        {/* Control Panel */}
        <div className="control-panel glass-card">
          <div className="search-container">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search loans..."
              value={searchTerm}
              onChange={this.handleSearch}
            />
          </div>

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
            <div className="stat-label">Overdue Loans</div>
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
              <div 
                key={loan.loanId} 
                className={`loan-card ${expandedLoanId === loan.loanId ? 'expanded' : ''}`}
              >
                <div className="card-gradient"></div>
                
                {/* Loan Header */}
                <div 
                  className="loan-header"
                  onClick={() => this.toggleExpandLoan(loan.loanId)}
                >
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

                  <button 
                    className={`expand-btn ${expandedLoanId === loan.loanId ? 'expanded' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      this.toggleExpandLoan(loan.loanId);
                    }}
                  >
                    {expandedLoanId === loan.loanId ? '▲' : '▼'}
                  </button>
                </div>

                {/* Expanded Details */}
                {expandedLoanId === loan.loanId && (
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
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }
}

export default DisplayUnclearedLoans;