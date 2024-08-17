'use client'

import { Component } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './style.css';

class Links extends Component {

  render() {
    const { pathname } = this.props

    return (
      <div className='container container-fluid bb-thin sticky-top --bg-themed'>
        <ul className='d-flex'>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loans/my-loans' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/my-loans.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loans/my-loans' ? 'active' : ''}`} href="/app/loans/my-loans">
              My loans
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/loans/loan-application' ? 'active' : ''}`}>
            <div className='icon'><Image alt='icon' src='/icons/loan-application.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/loans/loan-application' ? 'active' : ''}`} href="/app/loans/loan-application">
              Loan Application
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

