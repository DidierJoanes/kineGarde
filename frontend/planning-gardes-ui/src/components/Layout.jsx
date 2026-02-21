import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function Layout({ children }) {
  return (
    <div>
      <div >
        <Sidebar />
      </div>
      <div style={{ marginLeft: 220 }}>
        <Navbar />
        <div style={{ padding: "20px"}}>{children}</div>
      </div>
    </div>
  );
}

export default Layout;
