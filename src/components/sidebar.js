'use client'

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

const supabase = createBrowserSupabaseClient();

const NAV_ITEMS = [
  { href: "/Inventory/dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { href: "/Inventory/list", label: "Inventory", icon: "bi-box-seam" },
  { href: "/Inventory/issuance", label: "Issuance", icon: "bi-person-check" },
  { href: "/Inventory/maintenance", label: "Maintenance", icon: "bi-tools" },
  { href: "/Inventory/suppliers", label: "Suppliers", icon: "bi-truck" },
  { href: "/Inventory/disposal", label: "Disposal Log", icon: "bi-trash3" },
  { href: "/Inventory/settings", label: "Settings", icon: "bi-sliders" },
];

export default function InventorySidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      localStorage.clear();
      sessionStorage.clear();
      router.push("/Auth");
    } catch (error) {
      console.error("Logout error:", error.message);
    }
  };

  const isLinkActive = (path) => pathname === path || pathname.startsWith(`${path}/`);

  return (
    <>
      <div 
        className="vh-100 sticky-top d-flex flex-column text-white border-end bg-white" 
        style={{ width: "230px", fontFamily: "system-ui, -apple-system, sans-serif" }} >

        <div className="p-4 d-flex align-items-center gap-3">
          <div className="p-1 rounded-3 border border-primary d-flex align-items-center justify-content-center">
            <img src="/images/NewLogo.png" alt="Logo" width={32} height={32} className="object-fit-contain" />
          </div>
          <div>
            <p className="mb-0 fw-bold tracking-wide text-uppercase" style={{ fontSize: '14px', letterSpacing: '0.5px' }}>
              <span style={{ color: '#000' }}>Asset</span>
              <span style={{ color: '#38bdf8' }}>Flow</span>
            </p>
            <small className="text-secondary text-uppercase fw-semibold" style={{ fontSize: '9px', letterSpacing: '1px', opacity: 0.7 }}>
              Inventory Panel
            </small>
          </div>
        </div>

        <div className="px-4">
          <hr className="my-2 border-secondary opacity-10" />
        </div>

        <nav className="flex-grow-1 px-3 mt-4 overflow-y-auto">
          <small className="text-uppercase text-secondary fw-bold mb-3 d-block ps-3" style={{ fontSize: '10px', letterSpacing: '1.5px', opacity: 0.6 }}>
            Workspace
          </small>
          
          <ul className="nav flex-column gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isLinkActive(item.href);
              return (
                <li className="nav-item" key={item.href} >
                  <Link 
                    href={item.href} 
                    className={`nav-link sidebar-link d-flex align-items-center px-3 py-2-5 rounded-3 ${active ? 'active' : ''}`}
                    style={{ padding: '10px 14px' }} >
                    <i 
                      className={`bi ${item.icon} me-3 d-flex align-items-center`} 
                      style={{ color: active ? '#38bdf8' : 'inherit', fontSize:'15px' }}
                    ></i>
                    <span style={{ fontSize: '13px' }}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3 mt-auto">
          <button 
            onClick={handleLogout}
            className="nav-link logout-btn d-flex align-items-center justify-content-center py-2-5 px-3 rounded-3 w-100 border-0"
            style={{ padding: '12px', fontSize: '14px', fontWeight: '500' }} >
            <i className="bi bi-box-arrow-left me-2 fs-5"></i>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
}