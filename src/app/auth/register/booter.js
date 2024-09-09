// ServerBootingAnimation.js
import React from 'react';

const ServerBootingAnimation = () => {
  return (
    <div className="server-booting-animation d-flex flex-column align-items-center mt-4">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Booting...</span>
      </div>
      <p className="mt-3 text-center --bg-themed">Initializing application...</p>
    </div>
  );
};

export default ServerBootingAnimation;
