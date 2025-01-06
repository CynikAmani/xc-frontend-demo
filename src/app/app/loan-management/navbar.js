'use client'

import { Component } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './navbar.css';

class Links extends Component {

  render() {
    const { pathname } = this.props

    return (
      <div className='container --container container-fluid bb-thin --top-nav --bg-themed mt-0'>
        <ul className='d-flex'>
          <li className={`nav-option p-1 p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loan-management/loan-applications' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/application.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loan-management/loan-applications' ? 'active' : ''}`} href="/app/loan-management/loan-applications">
              Loan Applicantions
            </Link>
          </li>
          <li className={`nav-option p-1 p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loan-management/active-loans' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/active-loans.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loan-management/active-loans' ? 'active' : ''}`} href="/app/loan-management/active-loans">
              Active Loans
            </Link>
          </li>
          <li className={`nav-option p-1 p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loan-management/deliquent-loans' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/overdue.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loan-management/deliquent-loans' ? 'active' : ''}`} href="/app/loan-management/deliquent-loans">
              Deliquent Loans
            </Link>
          </li>
          <li className={`nav-option p-1 p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loan-management/repaid-loans' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/repaid.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loan-management/repaid-loans' ? 'active' : ''}`} href="/app/loan-management/repaid-loans">
              Repaid Loans
            </Link>
          </li>
          <li className={`nav-option p-1 p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loan-management/new-loan' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/new-loan.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loan-management/new-loan' ? 'active' : ''}`} href="/app/loan-management/new-loan">
              New loan
            </Link>
          </li>
        </ul>
      </div>
    )
  }
}

export default function Navbar() {
  const pathname = usePathname()
  return <Links pathname={pathname} />
}

