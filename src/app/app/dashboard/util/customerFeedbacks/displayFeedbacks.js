'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import DollarWaveLoader from '../../../../../util/loaders/loader';
import { renderFeedbackCard } from './renderFeedbackCard';
import NoFeedBacksAvailable from './noFeedbacks';



const FeedbackDisplay = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [activeReplyId, setActiveReplyId] = useState(null);

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await axios.get('/api/getUserFeedbacks');
        if (Array.isArray(response.data)) {
          
          setFeedbacks(response.data);
          markFeedbackRepliesAsRead(response.data); //once feedbacks are fetched, then we assume the user has viewed them, together with the replies
        } else {
          throw new Error('Invalid API response structure'); //for debugging purposes only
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
  }, []);


  const markFeedbackRepliesAsRead = async (feedbacks) => {
    const replyIds = []
    feedbacks.forEach(fb => {
      fb.replies.forEach(reply => {
        if(reply.them && reply.is_new_reply){
          replyIds.push(reply.chat_text_id)
        }
      });
    });

    try {
      if(!replyIds.length) return;

      await axios.put('/api/markFeedbackRepliesAsRead', {replyIds});
      console.log('replies makrked as read ');
      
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
    <div className="container m-0 px-0 py-6">
      {feedbacks.length === 0 ? (
        <NoFeedBacksAvailable />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {feedbacks.map((feedback) => renderFeedbackCard(feedback,replyText, setReplyText,activeReplyId, setActiveReplyId, handleReplySubmit, isLoading))}
        </div>
      )}
    </div>
  );
};

export default FeedbackDisplay;