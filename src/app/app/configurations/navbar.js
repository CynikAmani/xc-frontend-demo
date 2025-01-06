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
      <div className='container --container container-fluid bb-thin --bg-themed --top-nav'>
        <ul className='d-flex'>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/loans-and-interests' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/interest-rates.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/loans-and-interests' ? 'active' : ''}`} href="/app/configurations/loans-and-interests">
              Loans & Interests
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/promotions' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/promotion.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/promotions' ? 'active' : ''}`} href="/app/configurations/promotions">
              Promotions
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/special-offers' ? 'active' : ''}`}>
            <div className='icon ml-1 mr-1'><Image alt='icon' src='/icons/payment-details.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/special-offers' ? 'active' : ''}`} href="/app/configurations/special-offers">
              Special Offers
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/payment-details' ? 'active' : ''}`}>
            <div className='icon ml-1 mr-1'><Image alt='icon' src='/icons/payment-details.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/payment-details' ? 'active' : ''}`} href="/app/configurations/payment-details">
              Payment Details
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/feedbacks' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/system-config.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/feedbacks' ? 'active' : ''}`} href="/app/configurations/feedbacks">
              Feedbacks 
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/system' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/system-config.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/system' ? 'active' : ''}`} href="/app/configurations/system">
              System 
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/about' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/info.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/about' ? 'active' : ''}`} href="/app/configurations/about">
              About 
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/adverts' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/advert.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/adverts' ? 'active' : ''}`} href="/app/configurations/adverts">
              Adverts 
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/message-management' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/sms.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/message-management' ? 'active' : ''}`} href="/app/configurations/message-management">
              Manage Messages
            </Link>
          </li>
          <li className={`nav-option p-sides-4 border mb-2 mt-2 mr-3 ${pathname === '/app/configurations/terms-and-conditions' ? 'active' : ''}`}>
            <div className='icon ml-1'><Image alt='icon' src='/icons/terms-and-conditions.png' width={500} height={300}/></div>
            <Link className={`link ${pathname === '/app/configurations/terms-and-conditions' ? 'active' : ''}`} href="/app/configurations/terms-and-conditions">
              Terms & Conditions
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

