'use client'
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabaseClient";

export default function InventorySidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async (e) => {
    e.preventDefault();

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
    }

    localStorage.clear();
    sessionStorage.clear();

    window.location.href = "/Auth";
  };

  const linkClass = (path) => {
    const isActive = pathname === path;
    return `nav-link d-flex align-items-center px-3 py-2 mb-2 rounded-3 transition-all ${
      isActive 
        ? "bg-primary text-white shadow-sm fw-semibold" 
        : "text-secondary hover-bg-light"
    }`;
  };

  return (
    <div className="vh-100 sticky-top d-flex flex-column bg-white border-end" 
          style={{ width: "260px", transition: "all 0.3s" }}>

      <div className="p-4 d-flex align-items-center gap-3">
        <div className="bg-primary rounded-3 p-2 d-flex align-items-center justify-content-center shadow-sm">
            <img src="/images/inv.png" alt="Logo" width={32} height={32} />
        </div>
        <div>
          <h6 className="mb-0 fw-bold ls-tight">
            <span className="text-dark">NCES</span>
            <span className="text-primary ms-1">Inventory</span>
          </h6>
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
            <Link href="/Inventory/dashboard" className={linkClass("/Inventory/dashboard")}>
              <i className="bi bi-grid-1x2-fill me-3 fs-5"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          
          <li className="nav-item">
            <Link href="/Inventory/list" className={linkClass("/Inventory/list")}>
              <i className="bi bi-box-seam me-3 fs-5"></i>
              <span>Inventory List</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Inventory/settings" className={linkClass("/Inventory/settings")}>
              <i className="bi bi-gear-fill me-3 fs-5"></i>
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
            <i className="bi bi-box-arrow-left me-3 fs-5"></i>
            <span className="fw-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}