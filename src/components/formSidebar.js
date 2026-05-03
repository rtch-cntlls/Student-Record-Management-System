'use client'
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter(); 
  const supabase = createBrowserSupabaseClient (); 

  const handleLogout = async (e) => {
    e.preventDefault();
 
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      localStorage.clear();
      sessionStorage.clear();

      window.location.href = "/Auth";

    } catch (error) {
      console.error("Logout process error:", error.message);
      window.location.href = "/Auth";
    }
  };

  const linkClass = (path) => {
    const isActive = pathname === path;
    return `nav-link d-flex align-items-center px-4 py-2 mb-2 rounded transition-all ${
      isActive 
        ? "bg-secondary-subtle text-dark"
        : "text-secondary hover-bg-light"
    }`;
  };

  return (
    <div className="vh-100 sticky-top d-flex flex-column bg-white border-end" 
          style={{ width: "200px", transition: "all 0.3s" }}>

      <div className="p-4 d-flex align-items-center gap-1">
        <img src="/images/secondary.png" alt="Logo" width={45}/>
        <div>
          <p className="mb-0 fw-bold">
            <span className=" text-uppercase text-dark">Sys</span>
            <span className="text-success text-uppercase">Track</span>
          </p>
          <small className="" style={{ fontSize: '10px' }}>ADMIN PANEL</small>
        </div>
      </div>

      <div className="px-3">
        <hr className="opacity-10 my-2" />
      </div>

      <nav className="flex-grow-1 px-3 mt-3">
        <small className="text-uppercase text-muted fw-bold mb-3 d-block ps-2" style={{ fontSize: '10px', letterSpacing: '1px' }}>
          Menu
        </small>
        
        <ul className="nav flex-column">
          <li className="nav-item">
            <Link href="/Form137/dashboard" className={linkClass("/Form137/dashboard")}>
              <i className="bi bi-grid-1x2-fill me-3"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          
          <li className="nav-item">
            <Link href="/Form137/list" className={linkClass("/Form137/list")}>
            <i className="bi bi-collection me-3"></i>
              <span>Form 137 List</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Form137/release" className={linkClass("/Form137/release")}>
            <i className="bi bi-send me-3"></i>
              <span>Released</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Form137/archive" className={linkClass("/Form137/archive")}>
            <i className="bi bi-archive me-3"></i>
              <span>Archive</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Form137/settings" className={linkClass("/Form137/settings")}>
            <i className="bi bi-sliders me-3"></i>
              <span>Settings</span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="p-3">
        <div className="rounded-4 bg-light p-3 mt-auto">
          <button 
            onClick={handleLogout}
            className="nav-link text-danger d-flex align-items-center px-2 py-1 rounded-2 hover-danger w-100 border-0 bg-transparent">
            <i className="bi bi-box-arrow-left me-2 bi-fs"></i>
            <span className="fw-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}