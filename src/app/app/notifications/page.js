'use client';
import React, { Component } from 'react';
import { BeatLoader } from 'react-spinners';
import { formatDate } from '@/util/formatDate';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '@/util/redirect';

class Notifications extends Component {
  constructor(props) {
    super(props);

    this.state = {
      notifications: [],
      markedNotifications: [], // To store IDs of marked notifications
      unviewedNotificationIds: [], // To store IDs of unviewed notifications
      loading: true,
    };
  }

  componentDidMount = () => {
    this.getUserNotifications();
  };

  componentWillUnmount = () => {
    const { unviewedNotificationIds } = this.state;
  
    if (unviewedNotificationIds.length > 0) {
      axios
        .put('/api/markViewedNotifications', { notificationIds: unviewedNotificationIds })
        .catch((error) => {
          console.error('Failed to mark viewed notifications:', error.message);
        });
    }
  };
  

  getUserNotifications = async () => {
    try {
      const response = await axios.get('/api/getUserNotifications');
      const notifications = response.data;
  
      // Extract IDs of unviewed notifications
      const unviewedNotificationIds = notifications
        .filter((notification) => !notification.is_viewed)
        .map((notification) => notification.id);
  
      this.setState({ 
        notifications, 
        unviewedNotificationIds, 
        loading: false 
      });
    } catch (error) {
      const statusCode = error.response.status;
      if (statusCode === 401) {
        handleRedirect('/auth/login');
      }else{
      console.error('Error fetching notifications:', error.message);
      Swal.fire('Error!', 'Failed to fetch notifications. Please try again.', 'error');
      this.setState({ loading: false });
      }
    }
  };
  

  toggleMarkNotification = (notificationId) => {
    this.setState((prevState) => {
      const isMarked = prevState.markedNotifications.includes(notificationId);
      const markedNotifications = isMarked
        ? prevState.markedNotifications.filter((id) => id !== notificationId)
        : [...prevState.markedNotifications, notificationId];

      return { markedNotifications };
    });
  };

  toggleSelectAll = () => {
    this.setState((prevState) => {
      const allSelected =
        prevState.notifications.length === prevState.markedNotifications.length;
      const markedNotifications = allSelected
        ? []
        : prevState.notifications.map((n) => n.id);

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
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        const notificationIds = this.state.markedNotifications;
        await axios.delete('/api/deleteNotifications', {
          data: { notificationIds },
        });
        Swal.fire(
          'Deleted!',
          `${notificationIds.length} notification(s) have been deleted successfully.`,
          'success'
        );

        this.setState({ markedNotifications: [] });

        this.getUserNotifications();
      }
    } catch (error) {
      console.error(error);
      Swal.fire(
        'Error!',
        'We encountered a problem while deleting the notifications. Please try again later.',
        'error'
      );
    }
  };

  deleteNotification = async (notificationId) => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This action will permanently delete the notification.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        await axios.delete('/api/deleteNotification', {
          data: { notificationId },
        });
        Swal.fire(
          'Deleted!',
          'The notification has been deleted successfully.',
          'success'
        );
        this.getUserNotifications();
      }
    } catch (error) {
      console.error(error);
      Swal.fire(
        'Error!',
        'We encountered a problem while deleting the notification. Please try again later.',
        'error'
      );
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

  renderNotificationsSection(title, notifications) {
    const { markedNotifications } = this.state;

    if (notifications.length === 0) {
      return null;
    }

    return (
      <div className="mb-4">
        <h5 className="mb-3 h5"> <i className='bi bi-bell-fill'></i> {title}</h5>
        <div className="list-group">
          {notifications.map((notification) => {
            const isMarked = markedNotifications.includes(notification.id);
            return (
              <div
                key={notification.id}
                className={`p-3 mb-2 rounded-3 --bg-themed ${
                  isMarked ? 'marked' : ''
                }`}
                onClick={() => this.toggleMarkNotification(notification.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  this.toggleMarkNotification(notification.id);
                }}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        this.deleteNotification(notification.id);
                      }}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  )}
                </div>
                <div className="mb-2 notification-content bb-thin">
                  {notification.content}
                </div>
                <small>{formatDate(notification.date)}</small>
              </div>
            );
          })}
        </div>
      </div>
    );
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

    const newNotifications = notifications.filter((n) => !n.is_viewed);
    const viewedNotifications = notifications.filter((n) => n.is_viewed);

    if (!newNotifications.length && !viewedNotifications.length) {
      return (
        <div className="card text-center shadow-sm --bg-themed" style={{ maxWidth: '95%', margin: '20px auto' }}>
          <div className="card-body">
            <i className="bi bi-bell-slash" style={{ fontSize: '2rem', color: 'gray' }}></i>
            <h5 className="card-title mt-3 h6">No Notifications</h5>
            <p className="card-text">You do not have notifications at the moment.</p>
          </div>
        </div>
      );
    }
    

    return (
      <div className="container mt-4 pb-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8">
            {markedNotifications.length > 0 && (
              <div className="sticky-top d-flex justify-content-between mb-2">
                <button
                  className="btn btn-danger"
                  onClick={this.deleteMarkedNotifications}
                >
                  <i className="bi bi-trash"></i> Delete
                </button>
                <button
                  className="btn btn-outline-secondary"
                  onClick={this.toggleSelectAll}
                >
                  <i className="bi bi-check-circle-fill text-outline-success mr-2"></i>
                  {notifications.length === markedNotifications.length
                    ? 'Unselect All'
                    : 'Select All'}
                </button>
              </div>
            )}

            {this.renderNotificationsSection(
              `${newNotifications.length} New ${newNotifications.length === 1 ? 'Notification' : 'Notifications'}`,
              newNotifications
            )}
            {this.renderNotificationsSection(
              'Viewed Notifications',
              viewedNotifications
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default Notifications;
