import jsPDF from 'jspdf';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import moment from 'moment';

const BASEURL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/uploads`;

// Calculate return date
const calculateReturnDate = (weeks) => {
  if (!weeks || isNaN(weeks)) {
    return 'Invalid Date';
  }
  const returnDate = moment().add(parseInt(weeks, 10), 'weeks');
  return returnDate.format('D MMM, YYYY');
};

// ✅ Helper to properly load remote images
const loadImageAsBase64 = async (url) => {
  const response = await fetch(url, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch image');
  }

  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateAgreementPDF = async (
  loanDetails,
  userDetails,
  adminAgreementRefs,
  userAgreementRefs
) => {
  const returnDate = loanDetails.duration
    ? calculateReturnDate(loanDetails.duration)
    : 'Invalid Date';

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Header with gold/amber theme
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 0, pageWidth, 15, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('XANDER CREDITORS', pageWidth / 2, 10, { align: 'center' });

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'normal');
  doc.text('AGREEMENT LETTER', pageWidth / 2, 25, { align: 'center' });

  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.5);
  doc.line(20, 30, pageWidth - 20, 30);

  // Agreement Details
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  const paragraph1 = `I/WE, ${loanDetails.clientName}, saw the need to borrow money from Xander Creditors amounting to ${formatCurrency(
    loanDetails.loanAmount
  )} on ${formatDate(
    loanDetails.loanGrantDate
  )}, meant to be paid back on ${returnDate} in a total of ${formatCurrency(
    loanDetails.returnAmount
  )} (${loanDetails.interestRate}% interest) repayable in a space of ${
    loanDetails.duration
  } ${loanDetails.duration > 1 ? 'weeks' : 'week'}.`;

  doc.text(paragraph1, 20, 40, { maxWidth: 170 });

  const paragraph2 = `On behalf of Xander Creditors, I, ${
    userDetails.fullname
  }, on ${formatDate(
    loanDetails.loanGrantDate
  )}, approved and authorized the payment of ${formatCurrency(
    loanDetails.loanAmount
  )} to ${
    loanDetails.clientName
  }, which is to be paid back in full including interest (of ${
    loanDetails.interestRate
  }%) no later than ${returnDate}.`;

  doc.text(paragraph2, 20, 70, { maxWidth: 170 });

  let yPosition = 100;

  // National ID Photos Section
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('NATIONAL ID PHOTOS', pageWidth / 2, yPosition - 5, {
    align: 'center',
  });

  // Admin National ID
  if (adminAgreementRefs?.nationalIdImgName) {
    const adminIdUrl = `${BASEURL}/${adminAgreementRefs.nationalIdImgName}`;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(userDetails.fullname || 'Admin', 25, yPosition + 3);

    try {
      const adminBase64 = await loadImageAsBase64(adminIdUrl);
      const format = adminBase64.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(adminBase64, format, 20, yPosition + 7, 75, 60);
    } catch (error) {
      console.warn('Admin ID image failed to load in PDF');
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.roundedRect(20, yPosition + 7, 75, 60, 3, 3, 'FD');
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('ID Photo', 57.5, yPosition + 37, { align: 'center' });
      doc.text('Not Available', 57.5, yPosition + 45, { align: 'center' });
    }
  }

  // Client National ID
  if (userAgreementRefs?.nationalIdImgName) {
    const clientIdUrl = `${BASEURL}/${userAgreementRefs.nationalIdImgName}`;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text(loanDetails.clientName || 'Client', 115, yPosition + 3);

    try {
      const clientBase64 = await loadImageAsBase64(clientIdUrl);
      const format = clientBase64.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(clientBase64, format, 110, yPosition + 7, 75, 60);
    } catch (error) {
      console.warn('Client ID image failed to load in PDF');
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.roundedRect(110, yPosition + 7, 75, 60, 3, 3, 'FD');
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('ID Photo', 147.5, yPosition + 37, { align: 'center' });
      doc.text('Not Available', 147.5, yPosition + 45, { align: 'center' });
    }
  }

  yPosition += 75;

  // Signatures Section
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('SIGNATURES', pageWidth / 2, yPosition, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`${userDetails.fullname}'s Signature`, 25, yPosition + 10);

  if (adminAgreementRefs?.signatureData) {
    try {
      doc.addImage(adminAgreementRefs.signatureData, 'PNG', 20, yPosition + 15, 45, 12);
      doc.setDrawColor(180, 180, 180);
      doc.setLineWidth(0.3);
      doc.line(20, yPosition + 28, 65, yPosition + 28);
    } catch (error) {
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.roundedRect(20, yPosition + 15, 45, 12, 1, 1, 'FD');
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text('No Signature', 42.5, yPosition + 23, { align: 'center' });
    }
  } else {
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(20, yPosition + 15, 45, 12, 1, 1, 'FD');
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text('No Signature', 42.5, yPosition + 23, { align: 'center' });
  }

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`${loanDetails.clientName}'s Signature`, 115, yPosition + 10);

  if (userAgreementRefs?.signatureData) {
    try {
      doc.addImage(userAgreementRefs.signatureData, 'PNG', 110, yPosition + 15, 45, 12);
      doc.setDrawColor(180, 180, 180);
      doc.setLineWidth(0.3);
      doc.line(110, yPosition + 28, 155, yPosition + 28);
    } catch (error) {
      doc.setDrawColor(200, 200, 200);
      doc.setFillColor(245, 245, 245);
      doc.roundedRect(110, yPosition + 15, 45, 12, 1, 1, 'FD');
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.text('No Signature', 132.5, yPosition + 23, { align: 'center' });
    }
  } else {
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(110, yPosition + 15, 45, 12, 1, 1, 'FD');
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text('No Signature', 132.5, yPosition + 23, { align: 'center' });
  }

  yPosition += 40;

  // Footer
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.5);
  doc.line(20, pageHeight - 30, pageWidth - 20, pageHeight - 30);

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('This is a legally binding document.', pageWidth / 2, pageHeight - 20, {
    align: 'center',
  });
  doc.text(
    `Generated on ${moment().format('MMMM Do YYYY, h:mm:ss a')}`,
    pageWidth / 2,
    pageHeight - 15,
    { align: 'center' }
  );

  doc.save(
    `Agreement_${loanDetails.clientName}_${moment().format(
      'YYYYMMDD_HHmmss'
    )}.pdf`
  );
};