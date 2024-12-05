import emailjs from 'emailjs-com';

async function sendEmail(emailData) {
    const serviceID = 'service_8ts8z4v';
    const templateID = 'template_yqkmusm';
    const userID = 'LrWWn5RI_4g0kXVck';

    return emailjs.send(serviceID, templateID, emailData, userID)
        .then((response) => {
            console.log('Email sent successfully:', response);
            return response;
        })
        .catch((error) => {
            console.error('Failed to send email:', error);
            throw error;
        });
}

export default sendEmail;