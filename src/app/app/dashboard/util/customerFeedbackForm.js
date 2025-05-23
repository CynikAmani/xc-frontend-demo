'use client';
import React, { Component } from 'react';
import axios from 'axios';
import DropdownMenu from '../../../../util/dropdown';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '../../../../util/checkPayload';

class FeedbackForm extends Component {
  constructor(props) {
    super(props);

    // Define character limit as a constant
    this.CHAR_LIMIT = 512;

    this.state = {
      categories: [],
      selectedCategoryId: '',
      selectedCategoryDescription: '',
      feedbackText: '',
      isFeedbackEnabled: false, // Controls if feedback textarea is enabled
      characterCount: 0, // Track the character count
    };
  }

  componentDidMount = async () => {
    try {
      const response = await axios.get('/api/getFeedbackCategories');

      this.setState({
        categories: response.data.map(item => ({
          id: item.id,
          label: item.name,
          description: item.description
        }))
      });
      
    } catch (error) {
      console.error('Error fetching feedback categories:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to load feedback categories.',
      });
    }
  };

  handleCategorySelect = (categoryId) => {
    const selectedCategory = this.state.categories.find((category) => category.id.toString() === categoryId);
    if (selectedCategory) {
      this.setState({
        selectedCategoryId: categoryId,
        selectedCategoryDescription: selectedCategory.description,
        isFeedbackEnabled: true, // Enable feedback when category is selected
      });
    } else {
      this.setState({
        selectedCategoryId: '',
        selectedCategoryDescription: '',
        isFeedbackEnabled: false,
      });
    }
  };

  handleFeedbackChange = (e) => {
    const feedbackText = e.target.value;
    const characterCount = feedbackText.length;
    
    // Limit the feedback text to the defined CHAR_LIMIT
    if (characterCount <= this.CHAR_LIMIT) {
      this.setState({ 
        feedbackText: feedbackText, 
        characterCount: characterCount 
      });
    }
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { selectedCategoryId, feedbackText } = this.state;
    const payload = { categoryId: selectedCategoryId, feedbackText };

    if (!isPayloadAllSet(payload)) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please select a category and provide feedback before submitting.',
      });
      return;
    }

    try {
      await axios.post('/api/saveCustomerFeedback', payload);
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Your feedback has been submitted successfully.',
      });
      this.setState({ feedbackText: '', isFeedbackEnabled: false, selectedCategoryId: '', characterCount: 0 });
    } catch (error) {
      console.error('Error submitting feedback:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was an issue submitting your feedback. Please try again.',
      });
    }
  };

  render() {
    const { categories, selectedCategoryDescription, isFeedbackEnabled, feedbackText, characterCount } = this.state;

    return (
      <div className="container mt-5">
        <div className='container d-flex justify-content-end'>
          <span className='btn btn-sm btn-outline-danger' onClick={this.props.onClose}> <i className='bi bi-x-circle'></i> Close</span>
        </div>
        
        

        <div className="card shadow-sm mb-4 --bg-themed mt-4">
          <div className="card-header bg-secondary">
            <h5 className="mb-0 h-std d-flex align-items-center justify-content-center">
            <h2 className="text-center h5">Help Us Improve – Share Your Thoughts</h2>
            </h5>
          </div>
          <div className="card-body">
            {/* Check if categories exist */}
            {categories.length === 0 ? (
              <div className="--bg-themed">
              <div className="d-flex align-items-center">
                <div>
                  <h5 className="alert-heading text-center h5 mb-2"><i className="bi bi-exclamation-triangle-fill me-2 text-warning" ></i>Feature Temporarily Suspended</h5>
                  <p className='text-center mb-4'>This feature has been temporarily suspended for use by our general audience. Only selected users are able to use it at the moment. Please check again later. Thank you for your interest in giving us your views.</p>
                  <p className='text-center'>Regards, XanderCreditors</p>
                </div>
              </div>
            </div>
            
            ) : (
              <form onSubmit={this.handleSubmit}>
                {/* Category Selection */}
                <div className="mb-3">
                  <label className="form-label h5">Select Feedback Topic</label>
                  <DropdownMenu
                    options={categories}
                    onSelect={this.handleCategorySelect}
                  />
                </div>

                {/* Category Description */}
                {selectedCategoryDescription && (
                  <div className="mb-3">
                    <p>{selectedCategoryDescription}</p>
                  </div>
                )}

                {/* Feedback Input */}
                {isFeedbackEnabled && (
                  <div className="mb-3">
                    <label className="form-label h6"> <i className="bi bi-chat-right-text mr-2"></i> Type Your Feedback</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      value={feedbackText}
                      onChange={this.handleFeedbackChange}
                      placeholder="Enter your feedback here..."
                    ></textarea>
                    {/* Character count */}
                    <div 
                      className="mt-2"
                      style={{
                        fontSize: '14px',
                        color: characterCount === this.CHAR_LIMIT ? '#dc3545' : '#198754'
                      }}
                    >
                      {characterCount}/{this.CHAR_LIMIT} ({this.CHAR_LIMIT - characterCount} remaining)
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                {isFeedbackEnabled && (
                  <div className='container d-flex justify-content-between'>
                      <button type="submit" className="btn btn-danger" onClick={this.props.onClose}>
                        <i className="bi bi-x-circle"></i>  Close
                      </button>
                      
                      <button type="submit" className="btn btn-primary" disabled={this.state.feedbackText.length < 15}>
                        <i className="bi bi-send"></i>  Submit Feedback
                      </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default FeedbackForm;
