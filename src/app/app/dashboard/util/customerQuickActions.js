'use client';
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { FiEdit, FiDollarSign, FiBell, FiGift, FiMail, FiMessageSquare } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './quickActions.module.css';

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
  }

  
  const actions = useMemo(() => [
    {
      icon: <FiEdit size={24} aria-hidden="true" />,
      label: 'Apply Now',
      href: '/app/loans/loan-application',
      color: 'var(--primary)',
      ariaLabel: 'Apply for a loan'
    },
    {
      icon: <FiDollarSign size={24} aria-hidden="true" />,
      label: 'Pay Back',
      href: '/app/payments/payment-details',
      color: 'var(--success)',
      ariaLabel: 'Make a payment'
    },
    {
      icon: (
        <div className={styles.notificationIcon}>
          <FiBell size={24} aria-hidden="true" />
          <AnimatePresence>
            {numNewNotifications > 0 && (
              <motion.span
                className={styles.notificationBadge}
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
      color: 'var(--warning)',
      ariaLabel: `View notifications (${numNewNotifications} new)`
    },
    {
      icon: <FiGift size={24} aria-hidden="true" />,
      label: 'Special Offers',
      href: '/app/loans/special-offers',
      color: 'var(--danger)',
      ariaLabel: 'View special offers'
    },
    {
      icon: <FaWhatsapp size={24} aria-hidden="true" />,
      label: 'WhatsApp',
      href: `https://wa.me/${about.whatsappNumber}`,
      external: true,
      color: '#25D366',
      ariaLabel: 'Contact us via WhatsApp'
    },
    {
      icon: <FiMail size={24} aria-hidden="true" />,
      label: 'Send Email',
      href: `mailto:${about.email}`,
      external: true,
      color: 'var(--text)',
      ariaLabel: 'Send us an email'
    },
    {
  icon: (
    <div className={styles.notificationIcon}>
      <FiMessageSquare size={24} aria-hidden="true" />
      <AnimatePresence>
        {numFeedbackReplies > 0 && (
          <motion.span
            className={styles.notificationBadge}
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
  color: 'var(--primary-light)',
  ariaLabel: 'Provide feedback'
}

  ], [numNewNotifications, about, feedbackHandler]);

  return (
    <section className={styles.container} aria-label="Quick actions">
      <div className={styles.grid}>
        {actions.map((action, index) => (
          <motion.article
            key={`action-${index}`}
            className={styles.card}
            whileHover={{
              y: -8,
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
            {action.href ? (
              action.external ? (
                <a
                  href={action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.content}
                  style={{ '--action-color': action.color }}
                  aria-label={action.ariaLabel || action.label}
                >
                  <div className={styles.icon}>{action.icon}</div>
                  <span className={styles.label}>{action.label}</span>
                </a>
              ) : (
                <Link
                  href={action.href}
                  className={styles.content}
                  style={{ '--action-color': action.color }}
                  aria-label={action.ariaLabel || action.label}
                >
                  <div className={styles.icon}>{action.icon}</div>
                  <span className={styles.label}>{action.label}</span>
                </Link>
              )
            ) : (
              <button
                onClick={action.onClick}
                className={styles.content}
                style={{ '--action-color': action.color }}
                aria-label={action.ariaLabel || action.label}
              >
                <div className={styles.icon}>{action.icon}</div>
                <span className={styles.label}>{action.label}</span>
              </button>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  );
};

export default CustomerQuickActions;