'use client';
import React, { Component } from 'react';
import FeedbackCategoryManager from './feedbackCategories';
import FeedbackDisplay from './displayFeedbacks';



class Feedbacks extends Component {
  constructor(props){
    super(props);

    this.state = {
      categoryManagementActive: false
    }
  }

  toggleCategoryManagementActive = () => {
    this.setState({categoryManagementActive: !this.state.categoryManagementActive});
  }

  render() {

    const{ categoryManagementActive } = this.state;

    if (categoryManagementActive){
      return  <div className='stage'>
        <FeedbackCategoryManager onClose={this.toggleCategoryManagementActive}/>
      </div>
    }

    return (
      <div className='stage'>
        <FeedbackDisplay callback={this.toggleCategoryManagementActive}/>
      </div>
    );
  }
}

export default Feedbacks;
