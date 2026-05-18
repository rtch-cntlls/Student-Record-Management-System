'use client'
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function InventorySidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createBrowserSupabaseClient ();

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
    return `nav-link d-flex align-items-center px-4 py-2 mb-2 rounded transition-all ${
      isActive 
        ? "bg-secondary-subtle text-dark"
        : "text-secondary hover-bg-light"
    }`;
  };

  return (
    <div className="vh-100 sticky-top d-flex flex-column bg-white border-end flex-shrink-0" 
          style={{ width: "200px", transition: "all 0.3s" }}>

      <div className="p-4 d-flex align-items-center gap-1">
        <img src="/images/secondary.png" alt="Logo" width={45}/>
        <div>
          <p className="mb-0 fw-bold">
            <span className=" text-uppercase text-dark">Sys</span>
            <span className="text-success text-uppercase">Track</span>
          </p>
          <small className="" style={{ fontSize: '10px' }}>INVENTORY PANEL</small>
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
              <i className="bi bi-grid-1x2-fill me-3"></i>
              <span>Dashboard</span>
            </Link>
          </li>
          
          <li className="nav-item">
            <Link href="/Inventory/list" className={linkClass("/Inventory/list")}>
              <i className="bi bi-box-seam me-3"></i>
              <span>Inventory</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Inventory/issuance" className={linkClass("/Inventory/issuance")}>
              <i className="bi bi-person-check me-3"></i>
              <span>Issuance</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Inventory/maintenance" className={linkClass("/Inventory/maintenance")}>
              <i className="bi bi-tools me-3"></i>
              <span>Maintenance</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Inventory/suppliers" className={linkClass("/Inventory/suppliers")}>
              <i className="bi bi-truck me-3"></i>
              <span>Suppliers</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Inventory/disposal" className={linkClass("/Inventory/disposal")}>
              <i className="bi bi-trash3 me-3"></i>
              <span>Disposal Log</span>
            </Link>
          </li>

          <li className="nav-item">
            <Link href="/Inventory/settings" className={linkClass("/Inventory/settings")}>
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
            className="nav-link text-danger d-flex align-items-center px-2 py-1 rounded-2 hover-danger w-100 border-0 bg-transparent"
          >
            <i className="bi bi-box-arrow-left me-3"></i>
            <span className="fw-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}