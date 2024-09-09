import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import jsPDF from 'jspdf';


class DisplayUnclearedLoans extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loans: this.props.loans,
      searchTerm: '',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.loans !== this.props.loans) {
      this.setState({ loans: this.props.loans });
    }
  }

  handleSearch = (event) => {
    const { value } = event.target;
    this.setState({ searchTerm: value });
  };

  handleDeleteLoan = async (loanId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deleteLoan', { data: { loanId } });
        Swal.fire('Deleted!', response.data.message, 'success');
        this.props.fetchActiveLoans();
      } catch (error) {
        console.error('Error deleting loan:', error);
        Swal.fire('Error!', 'Failed to delete the loan. Please try again later', 'error');
      }
    }
  };

  handlerReminder = async (loanId) => {
    try {
      await axios.post('/api/sendSMS', { data: loanId });
    } catch (error) {
      console.log(error);
    }
  }


  renderTimeDetails = (loan) => {
    if (loan.timeRemaining.days || loan.timeRemaining.hours || loan.timeRemaining.minutes) {
      return `Time Remaining: ${loan.timeRemaining.days} ${loan.timeRemaining.days > 1 ? 'Days' : 'Day'}, ${loan.timeRemaining.hours} ${loan.timeRemaining.hours > 1 ? 'Hrs' : 'Hr'}, ${loan.timeRemaining.minutes} ${loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}`;
    } else {
      return `Time Elapsed Since Due Date: ${loan.timeOverdueElapsed.days} ${loan.timeOverdueElapsed.days > 1 ? 'Days' : 'Day'}, ${loan.timeOverdueElapsed.hours} ${loan.timeOverdueElapsed.hours > 1 ? 'Hrs' : 'Hr'}, ${loan.timeOverdueElapsed.minutes} ${loan.timeOverdueElapsed.minutes > 1 ? 'Mins' : 'Min'}`;
    }
  };


  generatePDF = () => {
    const { loans } = this.state;
    const doc = new jsPDF();
  
    // Set title
    doc.setFontSize(18);
    doc.text('Active Loans Report', 14, 22);
  
    // Add generation date
    doc.setFontSize(12);
    doc.text(`Generated on: ${formatDate(new Date().toLocaleString())}`, 14, 30);
  
    // Define initial position
    let yOffset = 40;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
  
    // Define card dimensions and padding
    const cardWidth = pageWidth - 28;
    const cardHeight = pageHeight - 60; // Adjust this value for card height
    const cardPadding = 10; // Padding at the bottom of each card
    const padding = 10; // Padding inside the card
  
    loans.forEach((loan, index) => {
      if (yOffset + cardHeight > pageHeight) { // Check if the card fits on the current page
        doc.addPage();
        yOffset = 20;
      }
  
      // Draw card container
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.5);
      doc.roundedRect(14, yOffset, cardWidth, cardHeight, 5, 5);
  
      // Add customer details with padding
      doc.setFontSize(14);
      doc.text(`Customer: ${loan.customerName}`, 20, yOffset + padding + 10);
      doc.text(`Loan ID: ${loan.loanId}`, 20, yOffset + padding + 20); // Adjusted position to avoid overlap
  
      // Add other loan details
      doc.setFontSize(10);
      doc.text(`Username: ${loan.customerId}`, 20, yOffset + padding + 40);
      doc.text(`Loan Amount: ${formatCurrency(loan.loanAmount)}`, 20, yOffset + padding + 50);
      doc.text(`Loan Type: ${loan.loanTypeName}`, 20, yOffset + padding + 60);
      doc.text(`Duration: ${loan.numWeeks} weeks`, 20, yOffset + padding + 70);
      doc.text(`Interest Rate: ${loan.interestRate}%`, 20, yOffset + padding + 80);
      doc.text(`Return Amount: ${formatCurrency(loan.returnAmount)}`, 20, yOffset + padding + 90);
      doc.text(`Amount Paid: ${formatCurrency(loan.amountPaid)}`, 20, yOffset + padding + 100);
      doc.text(`Balance: ${formatCurrency(loan.balance)}`, 20, yOffset + padding + 110);
      doc.text(`Collateral: ${loan.collateral}`, 20, yOffset + padding + 120);
      doc.text(`Start Date: ${formatDate(loan.startDate)}`, 20, yOffset + padding + 130);
      doc.text(`End Date: ${formatDate(loan.endDate)}`, 20, yOffset + padding + 140);
      doc.text(this.renderTimeDetails(loan), 20, yOffset + 160);
      doc.text(`Issued By: ${loan.handlerName}`, 20, yOffset + padding + 160);
  
      // Adjust yOffset for the next card
      yOffset += cardHeight + cardPadding;
    });
  
    // Save the PDF
    doc.save('Active_Loans_Report.pdf');
  };

  

  render() {
    const { searchTerm, loans } = this.state;
    const filteredLoans = loans.filter((loan) => {
      const customerName = loan.customerName || '';
      const customerId = loan.customerId || '';
      const loanId = loan.loanId.toString();
      return customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loanId.includes(searchTerm);
    });

    return (
      <div className="container mt-4">
        <h2 className="text-center mb-4 --bg-themed p-2">Active Loans</h2>
        <div className="d-flex justify-content-end mb-3">
          <button className="btn btn-primary" onClick={this.generatePDF}>
            <i className="bi bi-file-earmark-pdf me-1"></i> Download PDF
           </button>
        </div>


        <div className="mb-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search by customer name, username, or loan ID..."
            value={searchTerm}
            onChange={this.handleSearch}
          />
        </div>

        <div className="row">
          {filteredLoans.length === 0 ? (
            <div className="col-12 text-center --bg-themed p-2">
              <p>No active loans available.</p>
            </div>
          ) : (
            filteredLoans.map((loan) => (
              <div key={loan.loanId} className="col-md-12 mb-4 p-0">
                <div className="card --bg-themed">
                  <div className="card-body">
                    <div className="card-title text-primary h5 bb-thin pb-2">{loan.customerName}</div>
                    <p className="card-text mb-2"><strong>Username: </strong> {loan.customerId}</p>
                    <p className="card-text mb-2"><strong>Loan Amount: </strong> {formatCurrency(loan.loanAmount)}</p>
                    <p className="card-text mb-2"><strong>Loan Type: </strong> {loan.loanTypeName}</p>
                    <p className="card-text mb-2"><strong>Duration: </strong> {loan.numWeeks} weeks</p>
                    <p className="card-text mb-2"><strong>Interest Rate: </strong> {loan.interestRate}%</p>
                    <p className="card-text mb-2"><strong>Return Amount: </strong> {formatCurrency(loan.returnAmount)}</p>
                    <p className="card-text mb-2"><strong>Amount Paid: </strong> {formatCurrency(loan.amountPaid)}</p>
                    <p className="card-text mb-2"><strong>Balance: </strong> {formatCurrency(loan.balance)}</p>
                    <p className="card-text mb-4"><strong>Collateral: </strong> {loan.collateral}</p>
                    <p className="card-text mb-2"><strong>Start Date: </strong> {formatDate(loan.startDate)}</p>
                    <p className="card-text mb-2"><strong>End Date: </strong> {formatDate(loan.endDate)}</p>
                    <p className="card-text mb-2"><strong>Time Remaining: </strong> 
                      <span className={`${loan.timeRemaining.days > 4 ? 'text-success' : 'text-danger'} `}>
                        {loan.timeRemaining.days} {loan.timeRemaining.days > 1 ? 'Days' : 'Day'} : {loan.timeRemaining.hours} {loan.timeRemaining.hours > 1 ? 'Hrs' : 'Hr'} : {loan.timeRemaining.minutes} {loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}
                      </span>
                    </p>
                    {(!loan.timeRemaining.days && !loan.timeRemaining.hours && !loan.timeRemaining.minutes)&& (
                      <p className="card-text mb-2"><strong>Time Elapsed Since Due Date: </strong>
                        <span className="text-danger">
                          {loan.timeOverdueElapsed.days} {loan.timeOverdueElapsed.days > 1 ? 'Days' : 'Day'} : {loan.timeOverdueElapsed.hours} {loan.timeOverdueElapsed.hours > 1 ? 'Hrs' : 'Hr'} : {loan.timeOverdueElapsed.minutes} {loan.timeOverdueElapsed.minutes > 1 ? 'Mins' : 'Min'}
                        </span>
                      </p>
                    )}
                    <p className="card-text mb-2"><strong>Status: </strong> <span className={`badge ${loan.status === 'pending' ? 'text-bg-success' : 'text-bg-danger'}`}>{loan.status}</span></p>
                    <p className="card-text mb-2"><strong>Issued By: </strong> {loan.handlerName}</p>
                    <p className="card-text mb-2"><strong>Loan_ID: </strong> {loan.loanId}</p>
                    <div className="d-flex flex-column flex-md-row justify-content-end">
                      <button className="btn btn-success mb-2 mb-md-0 me-md-2" onClick={() => this.props.triggerRepaymentForm(loan.loanId)}>
                        <i className="bi bi-cash-stack me-1"></i> Repayment
                      </button>
                      <button className="btn btn-success mb-2 mb-md-0 me-md-2" onClick={() => this.props.triggerReminderForm(loan.customerName, loan.customerId)}>
                        <i className="bi bi-envelope me-1"></i> Remind
                      </button>
                      <button className="btn btn-danger mb-2 mb-md-0 me-md-2" onClick={() => this.handleDeleteLoan(loan.loanId)}>
                        <i className="bi bi-trash me-1"></i> Delete
                      </button>
                      <button className="btn btn-warning mb-2 mb-md-0" onClick={() => this.props.triggerLoansForm(loan.loanId, loan.customerId)}>
                        <i className="bi bi-pencil me-1"></i> Edit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }
}

export default DisplayUnclearedLoans;
