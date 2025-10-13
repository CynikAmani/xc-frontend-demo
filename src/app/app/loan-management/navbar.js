'use client'

import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/app/loan-management/loan-applications', label: 'Loan Applications', icon: 'bi-pencil-square', color: 'blue' },
    { href: '/app/loan-management/active-loans', label: 'Active Loans', icon: 'bi bi-graph-up', color: 'green' },
    { href: '/app/loan-management/deliquent-loans', label: 'Delinquent Loans', icon: 'bi bi-exclamation-triangle', color: 'red' },
    { href: '/app/loan-management/repaid-loans', label: 'Repaid Loans', icon: 'bi bi-check-circle', color: 'emerald' },
    { href: '/app/loan-management/new-loan', label: 'New Loan', icon: 'bi bi-plus-circle', color: 'purple' }
  ];

  // Unified active tab style
  const activeStyle = 'border-b-4 border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 font-semibold';

  return (
    <div className="w-full dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50 p-0">
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex min-w-max px-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 py-3 transition-colors duration-200 whitespace-nowrap ${
                  isActive
                    ? activeStyle
                    : 'border-b-4 border-transparent text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <i className={`${item.icon} mr-2 ${isActive ? 'text-blue-600 dark:text-blue-300' : 'text-gray-400 dark:text-gray-400'}`} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
