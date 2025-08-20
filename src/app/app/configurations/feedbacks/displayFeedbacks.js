'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import DollarWaveLoader from '../../../../util/loaders/loader';
import { renderFeedbackCard } from './renderFeedbackCard';


const FeedbackDisplay = ({ callback }) => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [numNewFeedbackReplies, setNumNewFeedbackReplies] = useState(0);
  const [numNewFeedbacks, setNumNewFeedbacks] = useState(0);


  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const { data } = await axios.get('/api/getCustomerFeedbacks');

        if (Array.isArray(data)) { 
          setFeedbacks(data);
          markFeedbacksAndRepliesAsRead(data);
        }else{
           throw new Error('Invalid API response structure');
        }
      } catch (error) {
        console.error('Error fetching feedbacks:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load feedbacks.',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeedbacks();
    getNumNewFeedbackReplies();
  }, []);

  //gets the number of unseen feedbacks and new replies from customers
  const getNumNewFeedbackReplies =  async () => { 
    try {
      const { data } = await axios.get('/api/getAdminNumNewFeedbackReplies');
      setNumNewFeedbackReplies(data.unseenRepliesFromCustomers);
      setNumNewFeedbacks(data.unseenFeedbacks);
    } catch (error) {
      console.log(error);
    }
  }

  const markFeedbacksAndRepliesAsRead = async (feedbacks = []) => {
    
    const feedbackIds = feedbacks.map((feedback) => feedback.feedback_id && !feedback.is_seen ? feedback.feedback_id : null).filter(Boolean);
    const replyIds = [];
    feedbacks.forEach((feedback) => {
      feedback.replies.forEach((reply) => {
        if (reply.them && reply.is_new_reply) {
          replyIds.push(reply.chat_text_id);
        }
      });
    });

    try {
      await axios.put('/api/markCustomerFeedbacksAndRepliesAsRead', { feedbackIds, replyIds });
    } catch (error) {
      console.log(error);
    }
    
  }

  const handleReplySubmit = async (feedbackId) => {
    if (!replyText.trim()) return;
    setIsLoading(true);

    const replyData = {
        feedbackId: feedbackId,
        replyText: replyText
      };
      

    try {
      const response = await axios.post('/api/setFeedbackReply', replyData);
      setIsLoading(false);

      setFeedbacks(prev => prev.map(fb => fb.feedback_id === response.data.feedback_id ? response.data : fb ));  //update feedbacks with new reply
      
      setReplyText('');
      setActiveReplyId(null);
      Swal.fire({
        icon: 'success',
        title: 'Reply Submitted',
        text: 'Your reply has been successfully submitted.'
      })
    } catch (error) {
      setIsLoading(false);
      console.error('Error submitting reply:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to submit reply. please try again later.',
      });
    }
  };


  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <DollarWaveLoader />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-end mb-4">
        <button 
          onClick={callback}
          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
        >
          <i className="bi bi-gear-fill mr-2"></i> Manage Feedback
        </button>
      </div>

      <div className='flex flex-col items-center mb-2'>
        <h2 className="text-center text-xl font-semibold text-gray-800 dark:text-white mb-2">
          Customer Feedbacks
        </h2>
        <div className='text-gray-600 dark:text-gray-300'>New Feebacks: {numNewFeedbacks} | New Replies: {numNewFeedbackReplies}</div>
      </div>

      {feedbacks.length === 0 ? (
        <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
          <div className="p-8 text-center">
            <i className="bi bi-folder-x text-4xl text-gray-400 dark:text-gray-500"></i>
            <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">
              No Feedbacks Available
            </h3>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Currently, there are no feedback records. Check back later!
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {
          feedbacks.
          map((feedback) => renderFeedbackCard(feedback, replyText, setReplyText,activeReplyId, setActiveReplyId, handleReplySubmit, isLoading, numNewFeedbackReplies, numNewFeedbacks))
          }
        </div>
      )}
    </div>
  );
};

export default FeedbackDisplay;