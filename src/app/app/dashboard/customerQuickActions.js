'use client';
import React, { Component } from 'react';
import Link from 'next/link';

class CustomerQuickActions extends Component {
    render = () => 
        <>
          <div className="col-md-12 mb-4">
            <div className="card --bg-themed">
             <div className="card-body">
               <div className="row row-cols-2 row-cols-md-6 g-3">
               {/* Apply Now */}
               <div className="col text-center">
                 <Link className="btn btn-outline-primary w-100" href={'/app/loans/loan-application'}>
                   <i className="bi bi-pencil-square fs-3 d-block"></i>
                   <div>Apply Now</div>
                 </Link>
               </div>
       
               {/* Pay Back */}
               <div className="col text-center">
                 <Link className="btn btn-outline-success w-100" href={'/app/payments/payment-details'}>
                   <i className="bi bi-cash-coin fs-3 d-block"></i>
                   <div>Pay Back</div>
                 </Link>
               </div>
       
              
       
             {/* Notifications */}
               <div className="col text-center">
                 <Link className="btn btn-outline-info w-100" href={'/app/notifications'}>
                 <div className='d-flex justify-content-center align-items-center'>
                 <i className="bi bi-bell-fill fs-3 d-inline mr-0"></i>
                 <span className="--badge text-bg-info border border-primary">{this.props.numNewNotifications}</span>
                 </div>
                   <div>Notifications</div>
                 </Link>
               </div>
              

               <div className="col text-center">
                 <Link className="btn btn-outline-primary w-100" href={'/app/loans/special-offers'}>
                   <i className="bi bi-gift fs-3 d-block"></i>
                   <div>Special Offers</div>
                 </Link>
               </div>

       
               {/* Profile */}
               <div className="col text-center">
                 <Link className="btn btn-outline-success w-100" href={'/app/my-profile'}>
                   <i className="bi bi-person-circle fs-3 d-block"></i>
                   <div>My Profile</div>
                 </Link>
               </div>
                {/* WhatsApp */}
                <div className="col text-center">
                 <a 
                   className="btn btn-outline-success wap-green w-100" 
                   href={`https://wa.me/${this.props.about.whatsappNumber}`} 
                   target="_blank" 
                   rel="noopener noreferrer"
                 >
                   <i className="bi bi-whatsapp fs-3 d-block"></i>
                   <div>WhatsApp</div>
                 </a>
               </div>
       
               {/* Send Email */}
               <div className="col text-center">
                 <a 
                   className="btn btn-outline-primary w-100" 
                   href={`mailto:${this.props.about.email}`}
                 >
                   <i className="bi bi-envelope fs-3 d-block"></i>
                   <div>Send Email</div>
                 </a>
               </div>

               <div className="col text-center" onClick={this.props.feedbackHandler}>
                 <a 
                   className="btn btn-outline-info w-100" 
                 >
                   <i className="bi bi-chat-left-text fs-3 d-block"></i>
                   <div>Give Feedback</div>
                 </a>
               </div>

              </div>
            </div>
           </div>
           </div>
        </>
}


export default CustomerQuickActions;