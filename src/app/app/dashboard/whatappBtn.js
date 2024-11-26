import React from 'react';

class WhatsAppButton extends React.Component {
  render() {
    const { phoneNumber, buttonText } = this.props; // Receive phoneNumber and buttonText as props
    const url = `https://wa.me/${phoneNumber}`;

    return (
      <span style={styles.container}> 
        <a href={url} target="_blank" rel="noopener noreferrer" style={styles.link}>
          <button style={styles.button}>
            <i className="bi bi-whatsapp" style={styles.icon}></i>
            {buttonText}
          </button>
        </a>
      </span>
    );
  }
}

const styles = {
  container: {
    display: 'inline', // Allows the span to stay inline by default
  },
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
