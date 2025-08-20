import PaymentsTable from './paymentInstallments';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import Swal from 'sweetalert2';

const copyToClipboard = (loanId) => {
  navigator.clipboard.writeText(loanId);
  Swal.fire({
    title: 'Copied!',
    text: 'Loan ID copied to clipboard',
    icon: 'success',
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2000,
    background: '#4BB543',
    color: 'white'
  });
};

const renderStatusBadge = (status) => {
  const statusLower = status.toLowerCase();
  let bgColor = '';
  let textColor = '';
  let iconClass = '';

  if (statusLower === 'pending') {
    bgColor = 'bg-yellow-100';
    textColor = 'text-yellow-800';
    iconClass = 'bi-clock';
  } else if (statusLower === 'repaid') {
    bgColor = 'bg-green-100';
    textColor = 'text-green-800';
    iconClass = 'bi-check-circle';
  } else if (statusLower === 'overdue') {
    bgColor = 'bg-red-100';
    textColor = 'text-red-800';
    iconClass = 'bi-exclamation-triangle';
  }

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${bgColor} ${textColor}`}>
      <i className={`bi ${iconClass} mr-1`}></i>
      {status}
    </span>
  );
};

export const renderLoanCard = (loan) => {
  const status = loan.status.toLowerCase();
  const borderTopColor =
    status === 'overdue'
      ? 'border-red-500'
      : status === 'pending'
      ? 'border-yellow-500'
      : 'border-green-500';

  return (
    <div key={loan.loanId} className="p-2 w-full max-w-full">
      <div
        className={`flex flex-col h-full rounded-xl border shadow-sm transition-transform duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg
          bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-600
          ${borderTopColor} border-t-4`}
      >
        {/* Header */}
        <div className="px-6 py-1 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800 rounded-t-xl">
          <div className="flex justify-between items-center mb-3">
            <span className="font-mono text-gray-500 dark:text-slate-400 text-xs font-semibold">
              {loan.loanId.substring(0, 6)}...{loan.loanId.slice(-4)}
            </span>
            <button
              className="p-1 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-100 dark:hover:text-indigo-400 dark:hover:bg-indigo-900 transition"
              onClick={() => copyToClipboard(loan.loanId)}
              aria-label="Copy Loan ID"
            >
              <i className="bi bi-clipboard"></i>
            </button>
          </div>
          <div>{renderStatusBadge(loan.status)}</div>
        </div>

        {/* Body */}
        <div className="flex flex-col flex-grow px-6 py-4 text-gray-800 dark:text-gray-200 dark:bg-gray-700">
          {/* Amounts */}
          <div className="mb-6 border-b border-dashed border-gray-200 dark:border-slate-600 pb-6 space-y-4">
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 dark:text-slate-300 mb-1 uppercase tracking-wide font-semibold">
                <i className='bi bi-cash-stack mr-1'></i>
                Loan Amount: <span className="text-sm text-gray-800 dark:text-slate-200 font-bold">{formatCurrency(loan.loanAmount)}</span>
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 dark:text-slate-300 mb-1 uppercase tracking-wide font-semibold">
                <i className='bi bi-cash-stack mr-1'></i>
                Total Repayment: <span className="text-sm text-gray-800 dark:text-slate-200 font-bold">{formatCurrency(loan.returnAmount)}</span>
              </span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
            {[
              { icon: 'bi-percent', label: 'Interest Rate', value: `${loan.interestRate}%` },
              {
                icon: 'bi-calendar-week',
                label: 'Duration',
                value: `${loan.numWeeks} ${loan.numWeeks > 1 ? 'weeks' : 'week'}`,
              },
              {
                icon: 'bi-wallet',
                label: 'Amount Paid',
                value: formatCurrency(loan.amountPaid),
              },
              {
                icon: 'bi-cash-stack',
                label: 'Balance',
                value: formatCurrency(loan.balance),
                valueClass: !loan.balance ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
              },
            ].map(({ icon, label, value, valueClass }) => (
              <div key={label} className="flex items-center gap-3">
                <i className={`bi ${icon} text-gray-400 dark:text-slate-400 text-lg flex-shrink-0`}></i>
                <div>
                  <span className="block text-xs text-gray-500 dark:text-slate-400 font-semibold mb-0.5">{label}</span>
                  <span className={`block font-medium ${valueClass || ''}`}>{value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Dates */}
          <div className="pt-4 border-t border-dashed border-gray-200 dark:border-slate-600 text-sm space-y-2">
            <div className="flex items-center text-gray-500 dark:text-slate-400">
              <i className="bi bi-calendar-day mr-2"></i>
              <span className="font-semibold mr-1">Start:</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">{formatDate(loan.startDate)}</span>
            </div>
            <div className="flex items-center text-gray-500 dark:text-slate-400">
              <i className="bi bi-calendar-check mr-2"></i>
              <span className="font-semibold mr-1">End:</span>
              <span className="font-medium text-gray-800 dark:text-gray-200">{formatDate(loan.endDate)}</span>
            </div>
          </div>

          {/* Time Remaining */}
          {loan.timeRemaining && (
            <div
              className={`mt-6 flex items-center rounded-lg px-4 py-3 text-sm font-semibold
                ${loan.timeRemaining.days > 4
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-400'
                  : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-400'}`}
            >
              <i className="bi bi-hourglass-split mr-2"></i>
              <span>Time Remaining:</span>
              <span className="ml-2">
                {loan.timeRemaining.days}d {loan.timeRemaining.hours}h {loan.timeRemaining.minutes}m
              </span>
            </div>
          )}

          {/* Time Elapsed (Overdue) */}
          {loan.timeElapsed && (
            <div className="mt-4 flex items-center rounded-lg bg-red-100 px-4 py-3 text-sm font-semibold text-red-700 dark:bg-red-900 dark:text-red-400">
              <i className="bi bi-clock-history mr-2"></i>
              <span>Overdue By:</span>
              <span className="ml-2">
                {loan.timeElapsed.days}d {loan.timeElapsed.hours}h {loan.timeElapsed.minutes}m
              </span>
            </div>
          )}

          {/* Payments Table */}
          {loan.payments && loan.payments.length > 0 && (
            <>
              <hr className="mt-6"/>
              <div><i className='bi bi-cash-stack'></i> Repayment Installments</div>
              <div>
               <PaymentsTable payments={loan.payments} />
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};
