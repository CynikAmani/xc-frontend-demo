import React from 'react';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import { format } from 'path';

const PaymentsTable = ({ payments }) => {
  if (!payments || payments.length === 0) return null;

  return (
    <div className="w-full overflow-x-auto mt-3 rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-200">
        <thead className="bg-gray-100 dark:bg-gray-800 text-xs uppercase tracking-wider">
          <tr>
            <th className="px-4 py-3 whitespace-nowrap">Amount</th>
            <th className="px-4 py-3 whitespace-nowrap">Date Paid</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment, idx) => (
            <tr key={idx} className="border-t border-gray-200 dark:border-gray-700">
              <td className="px-4 py-2 whitespace-nowrap">{formatCurrency(payment.amount_paid) || 0}</td>
              <td className="px-4 py-2 whitespace-nowrap">
                {formatDate(payment.date_paid)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PaymentsTable;