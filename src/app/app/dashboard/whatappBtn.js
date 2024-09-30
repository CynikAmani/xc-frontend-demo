import React from 'react';

class WhatsAppButton extends React.Component {
  render() {
    const phoneNumber = '265881070173';
    const url = `https://wa.me/${phoneNumber}`;

    return (
      <a href={url} target="_blank" rel="noopener noreferrer" style={styles.link}>
        <button style={styles.button}>
          <i className="bi bi-whatsapp" style={styles.icon}></i>
          Chat on WhatsApp
        </button>
      </a>
    );
  }
}

const styles = {
  link: {
    textDecoration: 'none',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#25D366', // WhatsApp green
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'background-color 0.3s ease',
  },
  icon: {
    marginRight: '8px', // Space between icon and text
    fontSize: '20px', // Adjust icon size if needed
  },
};

export default WhatsAppButton;
