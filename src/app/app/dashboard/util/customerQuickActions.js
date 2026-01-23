'use client';
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { FiEdit, FiBell, FiGift, FiMail, FiMessageSquare } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { GiWallet } from 'react-icons/gi';
import { MdPayment } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';

const CustomerQuickActions = ({ numNewNotifications, about, feedbackHandler }) => {
  const [numFeedbackReplies, setnewFeedbackReplies] = useState(0);

  useEffect(() => {
    getNumNewFeedbackReplies();
  }, []);

  const getNumNewFeedbackReplies = async () => {
    try {
      const response = await axios.get('/api/getNumNewFeedbackReplies');
      setnewFeedbackReplies(response.data.numNewReplies);
    } catch (error) {
      console.log(error);
    }
  };

  const actions = useMemo(() => [
    {
      icon: <FiEdit size={20} aria-hidden="true" />,
      label: 'Loan Application',
      href: '/app/loans/loan-application',
      color: 'from-amber-500 to-amber-600',
      ariaLabel: 'Apply for a loan'
    },
    {
      // Localized Savings icon
      icon: <GiWallet size={20} aria-hidden="true" />,
      label: 'Savings Application',
      href: '/app/savings-customer',
      color: 'from-amber-500 to-amber-600',
      ariaLabel: 'View your savings'
    },
    {
      // Localized Pay Back icon
      icon: <MdPayment size={20} aria-hidden="true" />,
      label: 'Pay Back',
      href: '/app/payments/payment-details',
      color: 'from-emerald-500 to-emerald-600',
      ariaLabel: 'Make a payment'
    },
    {
      icon: (
        <div className="relative flex items-center justify-center">
          <FiBell size={20} aria-hidden="true" />
          <AnimatePresence>
            {numNewNotifications > 0 && (
              <motion.span
                className="absolute -top-2 -right-2 bg-amber-100 text-black min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-xs font-bold shadow dark:bg-amber-200 z-10"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              >
                {numNewNotifications > 9 ? '9+' : numNewNotifications}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      ),
      label: 'Notifications',
      href: '/app/notifications',
      color: 'from-orange-500 to-orange-600',
      ariaLabel: `View notifications (${numNewNotifications} new)`
    },
    {
      icon: <FiGift size={20} aria-hidden="true" />,
      label: 'Special Offers',
      href: '/app/loans/special-offers',
      color: 'from-rose-500 to-rose-600',
      ariaLabel: 'View special offers'
    },
    {
      icon: <FaWhatsapp size={20} aria-hidden="true" />,
      label: 'WhatsApp',
      href: `https://wa.me/${about.whatsappNumber}`,
      external: true,
      color: 'from-green-500 to-green-600',
      ariaLabel: 'Contact us via WhatsApp'
    },
    {
      icon: <FiMail size={20} aria-hidden="true" />,
      label: 'Send Email',
      href: `mailto:${about.email}`,
      external: true,
      color: 'from-slate-600 to-slate-700 dark:from-slate-500 dark:to-slate-600',
      ariaLabel: 'Send us an email'
    },
    {
      icon: (
        <div className="relative flex items-center justify-center">
          <FiMessageSquare size={20} aria-hidden="true" />
          <AnimatePresence>
            {numFeedbackReplies > 0 && (
              <motion.span
                className="absolute -top-2 -right-2 bg-amber-100 text-black min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-xs font-bold shadow dark:bg-amber-200 z-10"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              >
                {numFeedbackReplies > 9 ? '9+' : numFeedbackReplies}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      ),
      label: 'Feedback',
      onClick: feedbackHandler,
      color: 'from-amber-400 to-amber-500',
      ariaLabel: 'Provide feedback'
    }
  ], [numNewNotifications, about, feedbackHandler, numFeedbackReplies]);

  return (
    <section className="mb-8 relative z-10" aria-label="Quick actions">
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-8 gap-3 md:gap-4">
        {actions.map((action, index) => (
          <motion.article
            key={`action-${index}`}
            className="group relative cursor-pointer rounded-xl overflow-hidden"
            whileHover={{
              y: -6,
              transition: { type: 'spring', stiffness: 400, damping: 10 }
            }}
            whileTap={{
              scale: 0.95,
              transition: { type: 'spring', stiffness: 400, damping: 20 }
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: index * 0.05,
              type: 'spring',
              stiffness: 300,
              damping: 20
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-300/20 via-slate-200/10 to-transparent dark:from-slate-400/25 dark:via-slate-300/10 dark:to-transparent rounded-xl" />
            <div className="absolute inset-[1px] bg-gradient-to-br from-slate-100/40 via-slate-150/20 to-slate-200/10 dark:from-slate-800/50 dark:via-slate-900/40 dark:to-slate-950/30 rounded-[11px] backdrop-blur-[2px]" />
            <div className="absolute inset-[2px] bg-gradient-to-br from-white/10 via-transparent to-black/10 dark:from-black/40 dark:via-transparent dark:to-black/50 rounded-[10px]" />
            <div className={`absolute inset-0 ${action.color.replace('from-', 'from-').replace('to-', 'to-')} opacity-0 group-hover:opacity-15 transition-opacity duration-500 rounded-xl`} />

            {action.label === 'Savings Application' && (
              <motion.div
                className="absolute top-2 right-2 z-30"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.1 }}
              >
                <span className="inline-block bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md animate-pulse">
                  new
                </span>
              </motion.div>
            )}

            {action.href ? (
              action.external ? (
                <a
                  href={action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative flex flex-col items-center justify-center p-3 sm:p-4 text-current no-underline w-full h-full transition-all duration-300 bg-transparent cursor-pointer z-10"
                  aria-label={action.ariaLabel || action.label}
                >
                  <div className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-2 sm:mb-3 bg-gradient-to-br ${action.color} shadow-sm group-hover:scale-105 group-hover:shadow transition-all duration-300 text-white z-20`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {action.icon}
                  </div>
                  <span className="relative text-xs sm:text-sm font-medium text-center text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 after:content-[''] after:block after:w-0 after:h-0.5 after:bg-gradient-to-r after:from-amber-500 after:to-amber-600 after:transition-all after:duration-300 after:mt-1 group-hover:after:w-12 sm:group-hover:after:w-14 z-20">
                    {action.label}
                  </span>
                </a>
              ) : (
                <Link
                  href={action.href}
                  className="relative flex flex-col items-center justify-center p-3 sm:p-4 text-current no-underline w-full h-full transition-all duration-300 bg-transparent cursor-pointer z-10"
                  aria-label={action.ariaLabel || action.label}
                >
                  <div className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-2 sm:mb-3 bg-gradient-to-br ${action.color} shadow-sm group-hover:scale-105 group-hover:shadow transition-all duration-300 text-white z-20`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {action.icon}
                  </div>
                  <span className="relative text-xs sm:text-sm font-medium text-center text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 after:content-[''] after:block after:w-0 after:h-0.5 after:bg-gradient-to-r after:from-amber-500 after:to-amber-600 after:transition-all after:duration-300 after:mt-1 group-hover:after:w-12 sm:group-hover:after:w-14 z-20">
                    {action.label}
                  </span>
                </Link>
              )
            ) : (
              <button
                onClick={action.onClick}
                className="relative flex flex-col items-center justify-center p-3 sm:p-4 text-current no-underline w-full h-full transition-all duration-300 bg-transparent cursor-pointer z-10"
                aria-label={action.ariaLabel || action.label}
              >
                <div className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center mb-2 sm:mb-3 bg-gradient-to-br ${action.color} shadow-sm group-hover:scale-105 group-hover:shadow transition-all duration-300 text-white z-20`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {action.icon}
                </div>
                <span className="relative text-xs sm:text-sm font-medium text-center text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 after:content-[''] after:block after:w-0 after:h-0.5 after:bg-gradient-to-r after:from-amber-500 after:to-amber-600 after:transition-all after:duration-300 after:mt-1 group-hover:after:w-12 sm:group-hover:after:w-14 z-20">
                  {action.label}
                </span>
              </button>
            )}
            
            <div className="absolute inset-0 shadow-md shadow-black/10 dark:shadow-black/25 rounded-xl pointer-events-none" />
          </motion.article>
        ))}
      </div>
    </section>
  );
};

export default CustomerQuickActions;