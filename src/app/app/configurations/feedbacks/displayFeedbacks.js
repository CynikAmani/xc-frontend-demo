'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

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

    return (
      <div className="col" key={feedback.id}>
        <div className="card h-100 feedback-card border-0 --bg-themed shadow-sm">
          <div className="card-header text-bg-secondary d-flex align-items-center justify-content-between">
            <h5 className="mb-0" title={category_name}>{category_name}</h5>
            <small>{new Date(created_at).toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>
          </div>

          <div className="card-body d-flex flex-column bb-thin">
            <div className="flex-grow-1 overflow-auto">
              <p className="feedback-text mb-0">{feedback_text}</p>
            </div>
          </div>

          <div className="card-footer d-flex align-items-center justify-content-between">
            <span className="badge bg-success">From {customer_name}</span>
            <span className="badge bg-secondary">{feedback_text.split(' ').length} words</span>
          </div>
        </div>
      </div>
    );
  }

  render() {
    const { feedbacks, isLoading } = this.state;

    return (
      <div className="container mt-4">
        <div className='container d-flex justify-content-end mb-2'>
            <span className='btn btn-sm btn-outline-primary' onClick={this.props.callback}><i className='bi bi-gear-fill'></i> manage Feedback</span>
        </div>
        <div className="mb-4 text-center --bg-themed pb-2 pt-2 h5">Customer Feedbacks</div>

        {isLoading ? (
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : feedbacks.length === 0 ? (
            <div className="card text-center --bg-themed shadow-sm border-0">
            <div className="card-body">
              <i class="bi bi-folder-x fs-1 text-secondary"></i>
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
