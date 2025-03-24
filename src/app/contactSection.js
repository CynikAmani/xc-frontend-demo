import React from 'react';

class ContactSection extends React.Component {
  render() {
    const { about } = this.props;
    

    return (
      <section className="container my-5 mb-0 --bg-themed pt-2 shadow-sm rounded opacity-std">
        <h3 className="text-center mb-4 h4">
          <i className="bi bi-headset me-2"></i>Contact Us
        </h3>
        <p className="text-center mb-5">
          <i className="bi bi-people-fill me-2"></i>We are always here to assist you. Feel free to get in touch through any of these channels
          <i className="bi bi-people-fill ml-2"></i>
        </p>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {/* Email Card */}
          <div className="col">
            <div className="card border-0 shadow-sm h-100 text-center contact-card d-flex flex-column justify-content-between --bg-themed">
              <div className="card-body">
                <i className="bi bi-envelope-fill display-4 text-primary mb-3"></i>
                <h5 className="card-title">Email Us</h5>
                <p className="card-text">Reach us anytime via email for inquiries or support.</p>
              </div>
              <div className="card-footer p-0 pt-2 pb-2 border-0 bg-transparent">
                <a href={`mailto:${about.email}`} className="btn btn-primary btn-sm w-100">
                  <i className="bi bi-envelope-fill me-2"></i>Send Email
                </a>
              </div>
            </div>
          </div>

          {/* Phone Card */}
          <div className="col">
            <div className="card border-0 shadow-sm h-100 text-center contact-card d-flex flex-column justify-content-between --bg-themed">
              <div className="card-body">
                <i className="bi bi-telephone-fill display-4 text-primary mb-3"></i>
                <h5 className="card-title">Call Us</h5>
                <p className="card-text">Speak directly to one of our agents.</p>
              </div>
              <div className="card-footer p-0 pt-2 pb-2 border-0 bg-transparent">
                <a href={`tel:${about.phoneNumber}`} className="btn btn-primary btn-sm w-100">
                  <i className="bi bi-telephone me-2"></i>Call Now
                </a>
              </div>
            </div>
          </div>

          {/* WhatsApp Card */}
          <div className="col">
            <div className="card border-0  shadow-sm h-100 text-center contact-card d-flex flex-column justify-content-between --bg-themed">
              <div className="card-body">
                <i className="bi bi-whatsapp display-4 text-success mb-3"></i>
                <h5 className="card-title">WhatsApp</h5>
                <p className="card-text">Message us instantly on WhatsApp for quick support.</p>
              </div>
              <div className="card-footer p-0 pt-2 pb-2 border-0 bg-transparent">
                <a
                  href={`https://wa.me/${about.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success btn-sm w-100 d-flex align-items-center justify-content-center"
                >
                  <i className="bi bi-whatsapp me-2"></i>Chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
}

export default ContactSection;
