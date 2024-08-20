'use client'
import React, { Component } from "react";

class AuthLayout extends Component {

    render() {
         // Inline styles for background image
    const containerStyle = {
      backgroundImage: `url('/images/bg-1.jpg')`,
      backgroundSize: 'cover',         // Ensures the image covers the entire component
      backgroundPosition: 'center',    // Centers the image
      backgroundRepeat: 'no-repeat',   // Prevents the image from repeating
      width: '100%',                   // Ensures the container takes the full width
      height: '100vh',                 // Ensures the container takes the full height of the viewport
    };
        return (
            <div style={containerStyle}>{this.props.children}</div>
        )
    }
}
export default AuthLayout;