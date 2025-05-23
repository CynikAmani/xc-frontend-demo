// components/TermsAndConditionsForm.js
'use client';
import React, { Component } from 'react';
import InputField from '../../../../util/inputField';
import ContentField from '../../../../util/textField';
import Swal from 'sweetalert2';
import axios from 'axios';

class TermsAndConditionsForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      id: '',
      version: '',
      title: '',
      content: '',
      effectiveDate: ''
    };
  }

  componentDidMount = () => {
    if (this.props.formUpdateMode) {
      const { id, version, title } = this.props.formUpdatePayload;

      this.setState({
        id,
        version: parseInt(version) + 1,
        title
      });
    }
  };

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { id, version, title, content, effectiveDate } = this.state;

    const payload = {
      id,
      version,
      title,
      content,
      effectiveDate
    };

    try {
      await axios.post('/api/saveTermsAndConditions', payload);
      Swal.fire('Success!', 'Terms and Conditions saved successfully.', 'success');
      // Optionally clear the form or redirect
      this.setState({
        version: '',
        title: '',
        content: '',
        effectiveDate: ''
      });
    } catch (error) {
      console.error('Error saving Terms and Conditions:', error);
      Swal.fire('Error!', 'There was an error saving the Terms and Conditions.', 'error');
    }
  };

  render() {
    const { version, title, content, effectiveDate } = this.state;
    return (
      <div className='container'>
        <h4 className='text-center --bg-themed p-3 mb-4'>Terms and Conditions Form</h4>
        <form onSubmit={this.handleSubmit} className='p-4 rounded --bg-themed'>
          <div className='row mb-3'>
            <div className='col-md-6'>
              <InputField
                label={<><i className="bi bi-arrow-clockwise me-2"></i>Version</>}
                type='text'
                name='version'
                val={version}
                changeCallback={this.handleInputChange}
                placeholder='Enter version number'
              />
            </div>
            <div className='col-md-6'>
              <InputField
                label={<><i className="bi bi-card-text me-2"></i>Title</>}
                type='text'
                name='title'
                val={title}
                changeCallback={this.handleInputChange}
                placeholder='Enter title'
              />
            </div>
          </div>
          <ContentField
            label={<><i className="bi bi-file-text me-2"></i>Content</>}
            name='content'
            val={content}
            changeCallback={this.handleInputChange}
            placeholder='Enter the content of the Terms and Conditions'
          />
          <div className='mb-3'>
            <InputField
              label={<><i className="bi bi-calendar-event me-2"></i>Effective Date</>}
              type='datetime-local'
              name='effectiveDate'
              val={effectiveDate}
              changeCallback={this.handleInputChange}
              placeholder='Select effective date'
            />
          </div>
          <div>
            <button type='submit' className='btn btn-primary btn-lg'>
              <i className="bi bi-save me-2"></i>Save
            </button>
          </div>
        </form>
      </div>
    );
  }
}

export default TermsAndConditionsForm;
