'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DropdownMenu from '../../../../../util/dropdown';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '../../../../../util/checkPayload';
import FeatureSuspendedNotice from './noFeedbackService';
import { BeatLoader } from 'react-spinners';

const FeedbackForm = (props) => {
  // Define character limit as a constant
  const CHAR_LIMIT = 512;

  const [state, setState] = useState({
    categories: [],
    selectedCategoryId: '',
    selectedCategoryDescription: '',
    feedbackText: '',
    isFeedbackEnabled: false,
    characterCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/getFeedbackCategories');

        setState(prev => ({
          ...prev,
          categories: response.data.map(item => ({
            id: item.id,
            label: item.name,
            description: item.description
          }))
        }));

        setLoading(false);

      } catch (error) {
        console.error('Error fetching feedback categories:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load feedback categories.',
        });
      }
    };

    fetchCategories();
  }, []);

  const handleCategorySelect = (categoryId) => {
    const selectedCategory = state.categories.find((category) => category.id.toString() === categoryId);
    if (selectedCategory) {
      setState(prev => ({
        ...prev,
        selectedCategoryId: categoryId,
        selectedCategoryDescription: selectedCategory.description,
        isFeedbackEnabled: true,
      }));
    } else {
      setState(prev => ({
        ...prev,
        selectedCategoryId: '',
        selectedCategoryDescription: '',
        isFeedbackEnabled: false,
      }));
    }
  };

  const handleFeedbackChange = (e) => {
    const feedbackText = e.target.value;
    const characterCount = feedbackText.length;
    
    if (characterCount <= CHAR_LIMIT) {
      setState(prev => ({ 
        ...prev,
        feedbackText: feedbackText, 
        characterCount: characterCount 
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { selectedCategoryId, feedbackText } = state;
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
      setState(prev => ({
        ...prev,
        feedbackText: '',
        isFeedbackEnabled: false,
        selectedCategoryId: '',
        characterCount: 0
      }));
    } catch (error) {
      console.error('Error submitting feedback:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was an issue submitting your feedback. Please try again.',
      });
    }
  };

  const { categories, selectedCategoryDescription, isFeedbackEnabled, feedbackText, characterCount } = state;

  if(loading) {
    return (
      <div className="flex items-center justify-center w-full h-full">
        <BeatLoader color="#36d7b7" />
      </div>
    );
  }

  return (
    <div className="w-full mt-5 px-2 sm:px-4">
      <div className="card w-100 shadow-sm mb-4 --bg-themed mt-4">
        <div className="card-header bg-gray-400">
          <h5 className="mb-0 h-std d-flex align-items-center justify-content-center">
          <div className="text-center h5">Help Us Improve – Share Your Thoughts</div>
          </h5>
        </div>
        <div className="card-body">
          {/* Check if categories exist */}
          {categories.length === 0 ? (
            <FeatureSuspendedNotice />
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Category Selection */}
              <div className="mb-3">
                <label className="form-label h5">Select Feedback Topic</label>
                <DropdownMenu
                  options={categories}
                  onSelect={handleCategorySelect}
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
                    onChange={handleFeedbackChange}
                    placeholder="Enter your feedback here..."
                  ></textarea>
                  {/* Character count */}
                  <div 
                    className="mt-2"
                    style={{
                      fontSize: '14px',
                      color: characterCount === CHAR_LIMIT ? '#dc3545' : '#198754'
                    }}
                  >
                    {characterCount}/{CHAR_LIMIT} ({CHAR_LIMIT - characterCount} remaining)
                  </div>
                </div>
              )}

              {/* Submit Button */}
              {isFeedbackEnabled && (
                <div className="container">
                  <div className="d-flex flex-column-reverse flex-md-row justify-content-between gap-2">
                    <button
                      type="submit"
                      className="btn btn-danger w-100 w-md-auto"
                      onClick={props.onClose}
                    >
                      <i className="bi bi-x-circle"></i> Cancel
                    </button>
                
                    <button
                      type="submit"
                      className="btn btn-primary w-100 w-md-auto"
                      disabled={feedbackText.length < 15}
                    >
                      <i className="bi bi-send"></i> Submit Feedback
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;