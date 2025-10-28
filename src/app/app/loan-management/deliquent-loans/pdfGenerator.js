import jsPDF from 'jspdf';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import Swal from "sweetalert2";
export const generatePDF = (loans) => {
    if (loans.length === 0) {
     Swal.fire({
       icon: 'info',
       title: 'No Deliquent Loan Records',
       html: `
         <p class="text-gray-700 dark:text-gray-600">
           There are no <span class="text-red-500 p-1">deliquent</span> loan records to generate a report for.
         </p>
         <p class="text-gray-700 dark:text-gray-600 mt-2">
           Please <span class="font-semibold text-indigo-600">search</span> 
           or <span class="font-semibold text-indigo-600">load</span> data and try again.
         </p>
       `,
       background: '#fff',
       color: '#111',
       confirmButtonText: 'OK',
       confirmButtonColor: '#2563eb',
       customClass: {
         popup: 'rounded-xl dark:bg-gray-900 dark:text-gray-200',
         title: 'text-lg font-semibold mb-2',
       },
     });
     return;
   }
    
    const doc = new jsPDF();
    
    // Set document properties
    doc.setProperties({
      title: 'Overdue Loans Report',
      subject: 'Loan Management System Report',
      author: 'Loan Management System',
      keywords: 'loans, report, financial, overdue',
      creator: 'Loan Management System'
    });

    // Add header with logo and title
    doc.setFontSize(20);
    doc.setTextColor(40, 53, 147);
    doc.setFont(undefined, 'bold');
    doc.text('OVERDUE LOANS REPORT', 105, 20, { align: 'center' });
    
    // Add generation info
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${formatDate(new Date().toLocaleString())}`, 14, 30);
    doc.text(`Total Overdue Loans: ${loans.length}`, 180, 30, { align: 'right' });

    // Set initial position
    let yOffset = 40;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const cardWidth = pageWidth - 28;
    const cardHeight = 50;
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
      if (yOffset + cardHeight > pageHeight - 20) {
        doc.addPage();
        yOffset = 20;
        
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text('Overdue Loans Report (continued)', 105, 15, { align: 'center' });
        doc.text(`Page ${doc.internal.getNumberOfPages()}`, 195, 15, { align: 'right' });
        yOffset = 25;
      }

      // Card styling
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.roundedRect(14, yOffset, cardWidth, cardHeight, 3, 3, 'FD');
      
      // Set text styles for headers
      doc.setFontSize(11);
      doc.setTextColor(40, 53, 147);
      doc.setFont(undefined, 'bold');
      
      // Customer name and loan ID
      doc.text(loan.customerName, 20, yOffset + 8);
      doc.text(`ID: ${loan.loanId}`, 180, yOffset + 8, { align: 'right' });
      
      // Main content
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
      
      // Bottom row
      contentY = yOffset + cardHeight - 8;
      doc.text(`Start: ${formatDate(loan.startDate)}`, col1, contentY);
      doc.text(`End: ${formatDate(loan.endDate)}`, col1 + 60, contentY);
      
      // Overdue indicator
      doc.setTextColor(198, 40, 40);
      doc.text(`Overdue: ${loan.timeOverdueElapsed.days}d ${loan.timeOverdueElapsed.hours}h ${loan.timeOverdueElapsed.minutes}m`, 180, contentY, { align: 'right' });
      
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
    doc.save(`Overdue_Loans_Report_${new Date().toISOString().slice(0,10)}.pdf`);
  };