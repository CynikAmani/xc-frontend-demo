'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import DollarWaveLoader from '../../../../util/loaders/loader';

class FeedbackDisplay extends Component {
  constructor(props) {
    super(props);
    this.state = {
      feedbacks: [],
      isLoading: true,
    };
  }

  componentDidMount = async () => {
    try {
      const response = await axios.get('/api/getCustomerFeedbacks');
      if (Array.isArray(response.data)) {
        this.setState({ feedbacks: response.data, isLoading: false });
      } else {
        throw new Error('Invalid API response structure');
      }
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load feedbacks.',
      });
      this.setState({ isLoading: false });
    }
  };

  renderFeedbackCard(feedback) {
    const { customer_name, feedback_text, created_at, category_name } = feedback;
  
    const initials = customer_name
      .split(' ')
      .map(name => name.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
  
    return (
      <div className="col" key={feedback.id}>
        <div className="card h-100 feedback-card border-0 --bg-themed shadow-sm rounded-4 animate__animated animate__fadeInUp">
          {/* Header */}
          <div className="card-header text-white d-flex justify-content-between align-items-center" style={{ background: 'linear-gradient(to right, #6a11cb, #2575fc)', borderTopLeftRadius: '1rem', borderTopRightRadius: '1rem' }}>
            <h6 className="mb-0 text-truncate" title={category_name}>
              <i className="bi bi-chat-left-text me-2"></i>{category_name}
            </h6>
            <small className="text-light">
              {new Date(created_at).toLocaleString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </small>
          </div>
  
          {/* Body */}
          <div className="card-body d-flex flex-column bb-thin position-relative">
            <div className="flex-grow-1 overflow-auto position-relative px-1">
              <blockquote className="blockquote text-secondary">
                <p className="mb-0 feedback-text">
                  <i className="bi bi-quote me-1 text-primary" style={{ fontSize: '1.2rem' }}></i>{feedback_text}
                </p>
              </blockquote>
            </div>
          </div>
  
          {/* Footer */}
          <div className="card-footer d-flex align-items-center justify-content-between alert alert-primary rounded-bottom-4">
            <div className="d-flex align-items-center">
              <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2" style={{ width: '35px', height: '35px', fontWeight: 'bold' }}>
                {initials}
              </div>
              <small className="text-dark">From <strong>{customer_name}</strong></small>
            </div>
            <span className="badge bg-secondary">{feedback_text.split(' ').length} words</span>
          </div>
        </div>
      </div>
    );
  }
  

  render() {
    const { feedbacks, isLoading } = this.state;
  
    //Render loader before anything else
    if (isLoading) {
      return (
        <div className="d-flex justify-content-center align-items-center vh-100">
          <DollarWaveLoader />
        </div>
      );
    }
  
    return (
      <div className="container mt-4">
        <div className='container d-flex justify-content-end mb-2'>
          <span className='btn btn-sm btn-outline-primary' onClick={this.props.callback}>
            <i className='bi bi-gear-fill'></i> manage Feedback
          </span>
        </div>
  
        <div className="mb-4 text-center --bg-themed pb-2 pt-2 h5">Customer Feedbacks</div>
  
        {feedbacks.length === 0 ? (
          <div className="card text-center --bg-themed shadow-sm border-0">
            <div className="card-body">
              <i className="bi bi-folder-x fs-1 text-secondary"></i>
              <h5 className="card-title mt-3 h6 text-secondary">No Feedbacks Available</h5>
              <p className="card-text text-secondary">Currently, there are no feedback records. Check back later!</p>
            </div>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {feedbacks.map((feedback) => this.renderFeedbackCard(feedback))}
          </div>
        )}
      </div>
    );
  }
  
}

export default FeedbackDisplay;
