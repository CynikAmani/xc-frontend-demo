'use client';
import React, { useEffect, useState } from 'react';
import './profileDetails.css';
import ProfileImagePreview from './previewProfile';

const AccountDetails = ({ user, onEditProfile, onEditCredentials, toggleUserRefs, refreshCallback }) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [isHovering, setIsHovering] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize dark mode based on system preference
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setIsDarkMode(e.matches);
    mediaQuery.addEventListener('change', handler);
    
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setPreviewImageUrl(imageUrl);
      setImageFile(file);
      setPreviewVisible(true);
    }
  };

  const handleClosePreview = () => {
    setPreviewVisible(false);
    setPreviewImageUrl('');
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    refreshCallback();
  };

  const fileInputRef = React.useRef();

  return (
    <div className="profileContainer mt-5" data-theme={isDarkMode ? "dark" : "light"}>
      {/* Preview Modal */}
      {previewVisible && (
        <ProfileImagePreview 
          imageUrl={previewImageUrl}
          imageFile={imageFile}
          onClose={handleClosePreview}
        />
      )}

      {/* Theme Toggle Button */}
      <button 
        className="themeToggle"
        onClick={() => setIsDarkMode(!isDarkMode)}
        aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      >
        {isDarkMode ? (
          <i className="bi bi-sun-fill"></i>
        ) : (
          <i className="bi bi-moon-fill"></i>
        )}
      </button>

      {/* Main Profile Card */}
      <div className="profileCard">
        {/* Profile Header */}
        <div className="profileHeader">
          <div 
            className="profileAvatarWrapper"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            <img 
              src={user.dp} 
              alt="User Profile" 
              className="profileAvatar"
            />
            <div className={`avatarOverlay ${isHovering ? 'visible' : ''}`}>
              <label htmlFor="profile-image-upload" className="avatarEditButton">
                <i className="bi bi-camera"></i>
              </label>
              <input 
                id="profile-image-upload" 
                type="file" 
                accept="image/*" 
                className="hidden-input" 
                onChange={handleImageUpload} 
                ref={fileInputRef} 
              />
            </div>
          </div>

          <div className="profileMeta">
            <h1 className="profileName">{user.fullname}</h1>
            <div className={`profileBadge ${user.userType.toLowerCase()}`}>
              {user.userType}
            </div>
            <div className={`profileStatus ${user.isBlocked ? 'blocked' : 'active'}`}>
              <span className="statusDot"></span>
              {user.isBlocked ? 'Account Blocked' : 'Account Active'}
            </div>
          </div>
        </div>

        {/* Profile Navigation */}
        <nav className="profileNav">
          <button 
            className={`navItem ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <i className="bi bi-person"></i> Profile
          </button>
          <button 
            className={`navItem ${activeTab === 'security' ? 'active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <i className="bi bi-shield-lock"></i> Security
          </button>
          <button 
            className={`navItem ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            <i className="bi bi-file-earmark-text"></i> Documents
          </button>
        </nav>

        {/* Profile Content */}
        <div className="profileContent">
          {activeTab === 'profile' && (
            <div className="profileDetails">
              <div className="detailGrid">
                <div className="detailCard">
                  <div className="detailIcon">
                    <i className="bi bi-envelope"></i>
                  </div>
                  <div className="detailInfo">
                    <span className="detailLabel">Email Address</span>
                    <span className="detailValue">{user.email}</span>
                  </div>
                </div>

                <div className="detailCard">
                  <div className="detailIcon">
                    <i className="bi bi-telephone"></i>
                  </div>
                  <div className="detailInfo">
                    <span className="detailLabel">Phone Number</span>
                    <span className="detailValue">{user.phone}</span>
                  </div>
                </div>

                <div className="detailCard">
                  <div className="detailIcon">
                    <i className="bi bi-geo-alt"></i>
                  </div>
                  <div className="detailInfo">
                    <span className="detailLabel">Location</span>
                    <span className="detailValue">{user.districtName}</span>
                  </div>
                </div>

                <div className="detailCard">
                  <div className="detailIcon">
                    <i className="bi bi-gender-ambiguous"></i>
                  </div>
                  <div className="detailInfo">
                    <span className="detailLabel">Gender</span>
                    <span className="detailValue">{user.gender || 'Not specified'}</span>
                  </div>
                </div>

                <div className="detailCard">
                  <div className="detailIcon">
                    <i className="bi bi-person-vcard"></i>
                  </div>
                  <div className="detailInfo">
                    <span className="detailLabel">National ID</span>
                    <span className="detailValue">{user.nationalId}</span>
                  </div>
                </div>

                <div className="detailCard">
                  <div className="detailIcon">
                    <i className="bi bi-calendar"></i>
                  </div>
                  <div className="detailInfo">
                    <span className="detailLabel">Member Since</span>
                    <span className="detailValue">Jan 2023</span>
                  </div>
                </div>
              </div>

              <div className="profileActions">
                <button 
                  className="actionButton primary"
                  onClick={() => onEditProfile(user.userId, user.fullname, user.genderId, user.districtId, user.nationalId, user.email, user.phone)}
                  disabled={user.hasActiveLoan}
                >
                  <i className="bi bi-pencil"></i> Edit Profile
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="securityDetails">
              <div className="securityCard">
                <div className="securityIcon">
                  <i className="bi bi-key"></i>
                </div>
                <div className="securityInfo">
                  <h3>Login Credentials</h3>
                  <p>Update your password and security settings</p>
                </div>
                <button 
                  className="actionButton outline"
                  onClick={onEditCredentials}
                >
                  Update Credentials
                </button>
              </div>
            </div>
          )}

          {activeTab === 'documents' && (
            <div className="documentsDetails">
              <div className="documentsCard">
                <div className="documentsIcon">
                  <i className="bi bi-file-earmark-text"></i>
                </div>
                <div className="documentsInfo">
                  <h3>Identity Documents</h3>
                  <p>Manage your ID and signature files</p>
                </div>
                <button
                  className="actionButton outline"
                  onClick={toggleUserRefs}
                >
                  Manage Documents
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountDetails;