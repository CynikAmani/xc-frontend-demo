import "../../globals.css";
import Navbar from "./navbar";

export default function RootLayout({ children }) {
  return (
    <div className="conatiner">
          <div className="container container-fluid">
            <Navbar />
            <div className="stage">
              {children}
            </div>
          </div>
    </div>
  );
}

