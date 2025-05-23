import React, { Component } from 'react';
import './DollarWaveLoader.css';

class DollarWaveLoader extends Component {
  render() {
    return (
      <div className="dollar-wave-container --bg-themed">
        <div className="dollar-wave">
          {'$$$$$'.split('').map((char, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.1}s` }}>
              {char}
            </span>
          ))}
        </div>
      </div>
    );
  }
}

export default DollarWaveLoader;
