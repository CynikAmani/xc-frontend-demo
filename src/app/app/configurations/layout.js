import "../../globals.css";
import Navbar from "./navbar";
import './layout.css';

export default function RootLayout({ children }) {
  return (
    <div className="d-flex flex-column parent">
      <div className="top-nav-fixed">
        <Navbar />
      </div>
      <div className="flex-grow-1 overflow-auto"> {/* Scrollable content area */}
        {children}
      </div>
    </div>
  );
}
