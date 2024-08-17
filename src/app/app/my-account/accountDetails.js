'use client';
import React from 'react';
import './style.css'; 
import ProfileImagePreview from './previewProfile';
import Image from 'next/image';

class AccountDetails extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      previewVisible: false,
      previewImageUrl: '',
      imageFile: null,
    };
    this.fileInputRef = React.createRef(); // Create a ref for the file input
  }

  handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file); 
      this.setState({
        previewVisible: true,
        previewImageUrl: imageUrl,
        imageFile: file,
      });
    }
  };

  handleClosePreview = () => {
    this.setState({
      previewVisible: false,
      previewImageUrl: '',
      imageFile: null,
    }, () => {
      // Nullify the file input value so the same image can be selected again
      if (this.fileInputRef.current) {
        this.fileInputRef.current.value = '';
      }

      this.props.refreshCallback();
    });
  };

  render() {
    const { user } = this.props;
    console.log(user);
    
    const { previewVisible, previewImageUrl } = this.state;
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || ''; // Default to empty string if not set
    const dpURL = user.dp ? `${apiBaseUrl}/uploads/${user.dp}` : '/icons/default-avatar.png'; 

    return (
      <div className={`container my-5`}>
        <div className={`row justify-content-center ${this.state.previewVisible && 'd-none'}`}>
          <div className="col-12 col-md-8 col-lg-6 ">
            <div className="card --bg-themed shadow-lg rounded-4 ">
              <div className="card-header text-center rounded-4 bg-secondary text-white">
                <div className="mb-0 h5">User Profile</div>
              </div>
              <div className="card-body ">
                <div className="text-center mb-4 position-relative dp-wrapper --bg-themed">
                  <Image 
                    src={dpURL} 
                    alt="User Profile" 
                    className="profile-img rounded-circle"
                    width={50} height={50}
                  />
                  <label htmlFor="profile-image-upload" className="profile-edit-icon">
                    <i className="bi bi-pencil-square text-primary fs-4"></i>
                  </label>
                  <input 
                    id="profile-image-upload" 
                    type="file" 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                    onChange={this.handleImageUpload} 
                    ref={this.fileInputRef} 
                  />
                </div>
                <div className="card-title text-center h5">
                  <i className="bi bi-person-circle me-2"></i>{user.fullname}
                </div>
                <p className="text-center text-success mb-2">
                  <i className="bi bi-person-badge me-2 "></i>{user.userType}
                </p>
                <ul className="list-group list-group-flush ">
                  <li className="list-group-item">
                    <i className="bi bi-envelope me-2"></i><strong>Email: </strong> {user.email}
                  </li>
                  <li className="list-group-item">
                    <i className="bi bi-telephone me-2"></i><strong>Phone: </strong> {user.phone}
                  </li>
                  <li className="list-group-item">
                    <i className="bi bi-gender-ambiguous me-2"></i><strong>Gender: </strong> {user.gender || 'Not Specified'}
                  </li>
                  <li className="list-group-item">
                    <i className="bi bi-person-vcard me-2"></i><strong>National ID: </strong> {user.nationalId}
                  </li>
                  <li className="list-group-item">
                    <i className={`bi ${user.isBlocked ? 'bi-x-circle-fill text-danger' : 'bi-check-circle-fill text-success'} me-2`}></i>
                    <strong>Account Status: </strong> <span className={user.isBlocked ? 'badge text-bg-danger' : 'badge text-bg-success'}>
                      {user.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </li>
                </ul>
              </div>
              <div className="card-footer text-center d-flex flex-column flex-md-row justify-content-between">
                <button className="btn btn-primary mb-2 mb-md-0" 
                onClick={()  => this.props.onEditProfile(user.userId, user.fullname, user.genderId, user.nationalId, user.email, user.phone)}
                disabled={user.hasActiveLoan}
                >
                  <i className="bi bi-pencil-square me-2"></i>Edit Profile
                </button>

                <button className="btn btn-primary" 
                onClick={this.props.onEditCredentials}
                >
                  <i className="bi bi-key me-2"></i>Update Login Credentials
                </button>
              </div>
            </div>
          </div>
        </div>

        {previewVisible && (
          <ProfileImagePreview 
            imageUrl={previewImageUrl}
            imageFile={this.state.imageFile}
            onClose={this.handleClosePreview}
          />
        )}
      </div>
    );
  }
}

export default AccountDetails;
