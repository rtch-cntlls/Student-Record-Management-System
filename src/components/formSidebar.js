'use client'
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabaseClient";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter(); 
  const supabase = createClient(); 

  const handleLogout = async (e) => {
    e.preventDefault();
 
    try {

      const ua = navigator.userAgent;
      let device = "Web Client";
      if (/Windows/i.test(ua)) device = "Windows PC";
      else if (/Mac/i.test(ua)) device = "Macintosh";
      else if (/Android/i.test(ua)) device = "Android";
      else if (/iPhone|iPad/.test(ua)) device = "iOS Device";

      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        await supabase.from('activity_logs').insert({
          user_id: user.id,
          email: user.email,
          action: 'Logout',
          device: device,
        });
      }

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

      <div className="p-4 d-flex align-items-center gap-3">
        <div className="bg-light p-2 rounded-3 shadow-sm">
          <img src="/images/137.png" alt="Logo" width={25} height={25} />
        </div>
        <div>
          <p className="mb-0 fw-bold ls-tight">
            <span className="text-dark">Form137</span>
            <span className="text-logo ms-1">Tracker</span>
          </p>
          <small className="text-muted" style={{ fontSize: '12px' }}>ADMIN PANEL</small>
        </div>
      </div>

      <div className="px-3">
        <hr className="opacity-10 my-2" />
      </div>

      <nav className="flex-grow-1 px-3 mt-3">
        <small className="text-uppercase text-muted fw-bold mb-3 d-block ps-2" style={{ fontSize: '11px', letterSpacing: '1px' }}>
          Menu
        </small>
        
        <ul className="nav flex-column">
          <li className="nav-item">
            <Link href="/Form137/dashboard" className={linkClass("/Form137/dashboard")}>
              <i className="bi bi-grid-1x2-fill me-3 bi-fs"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          
          <li className="nav-item">
            <Link href="/Form137/list" className={linkClass("/Form137/list")}>
              <i className="bi bi-file-earmark-text me-3 bi-fs"></i>
              <span>Form 137 List</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Form137/release" className={linkClass("/Form137/release")}>
              <i className="bi bi-box-arrow-up me-3 bi-fs"></i>
              <span>Released</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/Form137/log" className={linkClass("/Form137/log")}>
              <i className="bi bi-shield-lock me-3 bi-fs"></i>
              <span>Access Logs</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/Form137/settings" className={linkClass("/Form137/settings")}>
              <i className="bi bi-gear-fill me-3 bi-fs"></i>
              <span>Settings</span>
            </Link>
          </li>
        </ul>
      </nav>

      <div className="p-3">
        <div className="rounded-4 bg-light p-3 mt-auto">
          <button 
            onClick={handleLogout}
            className="nav-link text-danger d-flex align-items-center px-2 py-1 rounded-2 hover-danger w-100 border-0 bg-transparent"
          >
            <i className="bi bi-box-arrow-left me-3 bi-fs"></i>
            <span className="fw-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}