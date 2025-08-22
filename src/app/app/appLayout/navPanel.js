'use client';
// NavPanel.js remains the same
import Links from "./navPanelLinks";

const NavPanel = ({ isNavVisible, isMobile }) => {
  return <Links isNavVisible={isNavVisible} isMobile={isMobile} />;
};

export default NavPanel;