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
      markedNotifications: [], // To store IDs of marked notifications
      loading: true,
    };
  }

  componentDidMount = () => {
    this.getUserNotifications();
  }

  getUserNotifications = async () => {
    try {
      const response = await axios.get('/api/getUserNotifications');
      this.setState({ notifications: response.data, loading: false });
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401) {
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

  // Handle marking and unmarking of notifications
  toggleMarkNotification = notificationId => {
    this.setState(prevState => {
      const isMarked = prevState.markedNotifications.includes(notificationId);
      const markedNotifications = isMarked
        ? prevState.markedNotifications.filter(id => id !== notificationId)
        : [...prevState.markedNotifications, notificationId];
      
      return { markedNotifications };
    });
  };

  // Handle select all and unselect all
  toggleSelectAll = () => {
    this.setState(prevState => {
      const allSelected = prevState.notifications.length === prevState.markedNotifications.length;
      const markedNotifications = allSelected ? [] : prevState.notifications.map(n => n.id);
      
      return { markedNotifications };
    });
  };

  deleteMarkedNotifications = async () => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `This will permanently delete ${this.state.markedNotifications.length} notification(s).`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete them!',
        cancelButtonText: 'Cancel'
      });
  
      if (result.isConfirmed) {
        const notificationIds = this.state.markedNotifications;
        await axios.delete('/api/deleteNotifications', { data: { notificationIds } });
        Swal.fire('Deleted!', `${notificationIds.length} notification(s) have been deleted successfully.`, 'success');
        
        // Clear the marked notifications array
        this.setState({ markedNotifications: [] });
  
        // Refresh notifications after deletion
        this.getUserNotifications();
      }
    } catch (error) {
      console.error(error);
      Swal.fire('Error!', 'We encountered a problem while deleting the notifications. Please try again later.', 'error');
    }
  };
  
  

  deleteNotification = async notificationId => {
    try {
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

      if (result.isConfirmed) {
        await axios.delete('/api/deleteNotification', { data: { notificationId } });
        Swal.fire('Deleted!', 'The notification has been deleted successfully.', 'success');
        this.getUserNotifications();
      }
    } catch (error) {
      console.error(error);
      Swal.fire('Error!', 'We encountered a problem while deleting the notification. Please try again later.', 'error');
    }
  };

  renderNotificationIcon(type) {
    const lowerCaseType = type.toLowerCase();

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
    const { notifications, markedNotifications, loading } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    const allSelected = notifications.length === markedNotifications.length;

    return (
      <div className="container mt-4 pb-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8">

            {markedNotifications.length > 0 && (
              <div className="sticky-top d-flex justify-content-between mb-2">
                <button className="btn btn-danger" onClick={this.deleteMarkedNotifications}>
                  <i className="bi bi-trash"></i> Delete
                </button>
                <button className="btn btn-outline-secondary" onClick={this.toggleSelectAll}>
                <i className="bi bi-check-circle-fill text-outline-success mr-2"></i>
                  {allSelected ? 'Unselect All' : 'Select All'}
                </button>
              </div>
            )}

            {notifications.length === 0 ? (
              <div className="alert alert-info text-center" role="alert">
                <i className="bi bi-info-circle-fill me-2"></i>
                You have no notifications at the moment.
              </div>
            ) : (
              <div className="list-group">
                {notifications.map(notification => {
                  const isMarked = markedNotifications.includes(notification.id);
                  return (
                    <div
                      key={notification.id}
                      className={`p-3 py-3 mb-2 rounded-3 --bg-themed ${isMarked ? 'marked' : ''}`}
                      onClick={() => this.toggleMarkNotification(notification.id)}
                      onContextMenu={(e) => { e.preventDefault(); this.toggleMarkNotification(notification.id); }}
                    >
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex align-items-center">
                          <div className="me-2">
                            {this.renderNotificationIcon(notification.type)}
                          </div>
                          <div className="fw-bold">{notification.type}</div>
                        </div>
                        {isMarked ? (
                          <i className="bi bi-check-circle-fill text-success"></i>
                        ) : (
                          <button
                            className="btn btn-outline-secondary --bg-themed btn-sm rounded-circle"
                            onClick={(e) => { e.stopPropagation(); this.deleteNotification(notification.id); }}
                          >
                            <i className="bi bi-x"></i>
                          </button>
                        )}
                      </div>
                      <div className="mb-2 notification-content bb-thin">{notification.content}</div>
                      <small className="">{formatDate(notification.date)}</small>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default Notifications;
