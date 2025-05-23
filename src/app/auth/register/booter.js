import React, { Component } from 'react';
import './ServerBootingAnimation.css';

class ServerBootingAnimation extends Component {
  render() {
    return (
      <div className="server-booting-animation d-flex flex-column align-items-center sys-name">
        <div className="dollar-wave-loader">
          {'$$$$$$'.split('').map((char, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
              {char}
            </span>
          ))}
        </div>
      </div>
    );
  }
}

export default ServerBootingAnimation;
