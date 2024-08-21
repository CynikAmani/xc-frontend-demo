import "../../globals.css";
import Navbar from "./navbar";

export default function RootLayout({ children }) {
  return (
    <div className="conatiner">
          <div className="container container-fluid">
            <Navbar />
            <div className="stage p-0 m-0">
              {children}
            </div>
          </div>
    </div>
  );
}

