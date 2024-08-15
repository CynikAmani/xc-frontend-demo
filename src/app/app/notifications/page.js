'use client';
import React, { Component } from 'react';
import { BeatLoader } from 'react-spinners';
import { formatDate } from '@/util/formatDate';
import axios from 'axios';
import Swal from 'sweetalert2';

class Notifications extends Component {
  constructor(props) {
    super(props);

    this.state = {
      notifications: [],
      loading: true,
    };
  }

componentDidMount = () => {
  this.getUserNotifications();
}


  getUserNotifications = async () => {
    try {
      const response = await axios.get('/api/getUserNotifications');
      
      this.setState({notifications: response.data, loading: false});
    }catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401 ) {
          handleRedirect('/auth/login');
        } else {
          Swal.fire('Error!', 'Failed to fetch notifications, please refresh the page to try again (ctrl + r).', 'error');
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
      this.setState({ loading: false });
    }
  }

  deleteNotification = async notificationId => {
    try {
      // Ask the user to confirm the deletion
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This action will permanently delete the notification.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
      });
  
      // If the user confirms, proceed with the deletion
      if (result.isConfirmed) {
        await axios.delete('/api/deleteNotification', { data: { notificationId } });
        
        // Show success message
        Swal.fire('Deleted!', 'The notification has been deleted successfully.', 'success');

        this.getUserNotifications();
      }
    } catch (error) {
      console.error(error);
  
      Swal.fire('Error!', 'We encountered a problem while deleting the notification. Please try again later.', 'error');
    }
  };
  
  
  
  renderNotificationIcon(type) {
    const lowerCaseType = type.toLowerCase(); // Convert to lowercase for case-insensitive comparison

    switch (lowerCaseType) {
      case 'reminder':
        return <i className="bi bi-bell-fill text-warning"></i>;
      case 'alert':
        return <i className="bi bi-exclamation-triangle-fill text-danger"></i>;
      case 'info':
        return <i className="bi bi-info-circle-fill text-info"></i>;
      default:
        return <i className="bi bi-chat-dots-fill text-secondary"></i>;
    }
  }

  render() {
    const { notifications, loading } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    return (
      <div className="container mt-4 pb-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 ">
            {notifications.length === 0 ? (
              <div className="alert alert-info text-center" role="alert">
                <i className="bi bi-info-circle-fill me-2"></i>
                You have no notifications at the moment.
              </div>
            ) : (
              <div className="list-group ">
                {notifications.map(notification => (
                  <div
                    key={notification.id}
                    className="p-3 d-flex justify-content-between align-items-start py-3 mb-2  rounded-3 --bg-themed"
                  >
                    <div className="d-flex align-items-center">
                      <div className="me-3">
                        {this.renderNotificationIcon(notification.type)}
                      </div>
                      <div>
                        <div className="fw-bold mb-1">{notification.type}</div>
                        <div>{notification.content}</div>
                        <small className="text-muted">{formatDate(notification.date)}</small>
                      </div>
                    </div>
                    <div className="text-end">
                      <button className="btn btn-outline-secondary --bg-themed btn-sm rounded-circle" onClick={() => this.deleteNotification(notification.id)}>
                        <i className="bi bi-x"></i>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default Notifications;
