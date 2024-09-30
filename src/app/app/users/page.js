'use client';
import ActionButton from '@/util/actionButton';
import { handleRedirect } from '@/util/redirect';
import axios from 'axios';
import React, { Component } from 'react';
import DisplayUsers from './displayUsers';
import RegistrationForm from '@/app/auth/register/registrationForm';
import { BeatLoader } from 'react-spinners';
import 'bootstrap-icons/font/bootstrap-icons.css'; // Ensure Bootstrap icons are imported
import checkImageAvailability from '@/util/checkImageAvailability';


class Users extends Component {
  constructor(props) {
    super(props);

    this.state = {
      users: [],
      regFormActive: false,
      regformEditMode: false,
      editPayload: null,
      loading: true
    };
  }

  componentDidMount = () => {
    this.fetchUsers();
  }

  toggleRegForm = (editMode = false, userId = null, fullname, genderId, nationalId, email, phone) => {
    this.setState(prevState => ({
      regFormActive: !prevState.regFormActive,
      regformEditMode: editMode,
      editPayload: {
        username: userId,
        fullname,
        genderId,
        nationalId,
        email,
        phone
      }
    }));
  }

  fetchUsers = async () => {
    try {
      const response = await axios.get('/api/getUsers');
      const usersData = response.data;
  
      // Create an array of promises to check image availability for each user
      const updatedUsers = await Promise.all(usersData.map((user) => {
        return new Promise((resolve) => {
          const dpURL = `https://xandercreditors-backend.onrender.com/var/data/uploads/${user.dp}`;
          
          // Check image availability and return the updated user object
          checkImageAvailability(dpURL, '/icons/default-avatar.png', (availableUrl) => {
            resolve({
              ...user,
              dp: availableUrl // Update dp with the available URL
            });
          });
        });
      }));
  
      this.setState({ users: updatedUsers, loading: false });
  
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          console.log(error);
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
    }
  }
  
  

  render() {
    const { regFormActive, editPayload, regformEditMode, users, loading } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    return (
      <div className='stage pb-5'>
        {
          !regFormActive &&
          <div className='bb-thin d-flex justify-content-between align-items-center sticky-top --bg-themed'>
            <div>
              <strong><i className="bi bi-person-lines-fill"></i> Total Users: {this.state.users.length + 1}</strong>
            </div>
            <ActionButton
              text={<><i className="bi bi-plus-circle"></i> Add New User</>}
              theme="success"
              margins='mt-2 mb-2'
              callback={() => this.toggleRegForm(false)}
            />
          </div>
        }

        {
          !regFormActive &&
          <DisplayUsers
            users={users}
            refreshCallback={this.fetchUsers}
            editCallback={this.toggleRegForm}
          />
        }

        {
          regFormActive &&
          <RegistrationForm
            editMode={regformEditMode}
            editPayload={editPayload}
            triggered={true}
            callback={this.toggleRegForm}
            refreshCallback={this.fetchUsers}
          />
        }
      </div>
    );
  }
}

export default Users;
