'use client';
// NavPanel.js remains the same
import Links from "./navPanelLinks";

const NavPanel = ({ isNavVisible }) => {
  return <Links isNavVisible={isNavVisible} />;
};

export default NavPanel;