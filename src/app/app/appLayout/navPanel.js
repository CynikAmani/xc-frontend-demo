'use client';
import Links from "./navPanelLinks";

const NavPanel = ({ isNavVisible, isMobile, onNavItemClick }) => {
  return <Links isNavVisible={isNavVisible} isMobile={isMobile} onNavItemClick={onNavItemClick} />;
};

export default NavPanel;