'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { handleRedirect } from '@/util/redirect';
import AccountDetails from './accountDetails';
import RegistrationForm from '@/app/auth/register/registrationForm';
import { BeatLoader } from 'react-spinners';
import LoginCredentialsForm from './loginCredentials';
import checkImageAvailability from '@/util/checkImageAvailability';
import UpdateUserRefs from './agreementRefs';

class MyAccount extends Component {
  state = {
    user: null,
    loading: true,
    error: null,
    showForm: false,
    formPayload: null,
    showLoginCredentialsForm: false,
    showUserRefs: false
  };

   componentDidMount() {
    this.fetchUserDetails();
    }

    triggerRegForm = (username, fullname, genderId, nationalId, email, phone) => {
      this.setState({showForm: true, formPayload: {username, formPayload: username, fullname, genderId, nationalId, email, phone}});
    }

    triggerCredentialsForm = () => {
      this.setState({showLoginCredentialsForm: true});
    }

    closeForm = () => {
      this.setState({showForm: false, showLoginCredentialsForm: false});
    }

    toggleUserRefs = () => {
      this.setState({showUserRefs: !this.state.showUserRefs});
    }

    
    
    fetchUserDetails = async () => {
      try {
        const response = await axios.get('/api/getUserDetails');
        
        this.setState({
          user: response.data,
          loading: false
        },
        () => {
          const dpURL =  `https://xandercreditors-backend.onrender.com/var/data/uploads/${this.state.user.dp}`;
    
          checkImageAvailability(dpURL, '/icons/default-avatar.png', (availableUrl) => {
            this.setState({ user: {...this.state.user, dp: availableUrl} });
          });
        });
      } catch (error) {
        if (error.response && (error.response.status === 401)) {
          handleRedirect('/auth/login');
        } else {
          this.setState({ error: error.message, loading: false });
        }
    }
  }

  render() {
    const { user, loading, error, showForm, showLoginCredentialsForm, showUserRefs} = this.state;

    if (loading) {
      return <div className="loading-spinner mt-2 d-flex justify-content-center">
               <BeatLoader color="#123abc" loading={loading} size={50} />
             </div>
    }

    if (error) {
      return <div className="text-center text-danger">Error: {error}</div>;
    }

    return (
      <div className='stage  pb-5'>
        {(!showForm && !showLoginCredentialsForm && !showUserRefs) && <AccountDetails user={user} onEditProfile={this.triggerRegForm} refreshCallback={this.fetchUserDetails} onEditCredentials={this.triggerCredentialsForm} toggleUserRefs={this.toggleUserRefs} />}

        {showForm && 
        <RegistrationForm 
        editMode={true} 
        editPayload={this.state.formPayload}
        triggered={true} 
        callback={this.closeForm}
        refreshCallback={this.fetchUserDetails}
        />}

       {showLoginCredentialsForm && 
        <LoginCredentialsForm  
        editPayload={this.state.formPayload}
        onClose={this.closeForm}
        userName={user.userId}
        refreshCallback={this.fetchUserDetails}
        />}

        {showUserRefs &&
         <UpdateUserRefs onClose={this.toggleUserRefs}/>
        }
        
      </div>
    );
  }
}

export default MyAccount;
