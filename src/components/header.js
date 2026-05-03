'use client'
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 

export default function Header() {
  const pathname = usePathname();
  const supabase = createBrowserSupabaseClient (); 

  const [currentTime, setCurrentTime] = useState(new Date());
  const [userData, setUserData] = useState({ name: "Loading...", role: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
  
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles') 
          .select('full_name, role')
          .eq('id', session.user.id)
          .single();
  
        if (profile) {
          setUserData({
            name: profile.full_name || "Staff Member",
            role: profile.role 
          });
        }
      } else {
        setUserData({ name: "Guest User", role: "" });
      }
    };
  
    fetchProfile();

    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getDisplayTitle = () => {

    const currentKey = pathname.split("/").pop().toLowerCase();
    
    const titles = {
      "INV Administrator": {
        "dashboard": "Inventory Dashboard Overview",
        "list": "Inventory Item List",
      },
      "Administrator": {
        "dashboard": "System Administration Dashboard",
        "list": "Student Permanent Records (Form 137)",
        "release": "Document Release Tracking",
        "settings": "System Configuration",
        "archive": "Archive Documents",
        "log": "System Logs",
      }
    };


    const roleTitles = titles[userData.role] || titles["Administrator"]; 
    
    return roleTitles[currentKey] || "";
  };

  const getInitials = (name) => {
    if (!name || name === "Loading..." || name === "Guest User") return "??";
    const parts = name.trim().split(" ");
    return parts.length > 1 
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0][0].toUpperCase();
  };

  return (
    <header className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top px-4" style={{ height: "45px", zIndex: 1020 }}>
      <div className="container-fluid p-0">
        <div className="d-none d-md-block">
          <div className="d-flex align-items-center">
             <h6 className="mb-0 fw-bold text-dark">{getDisplayTitle()}</h6>
          </div>
        </div>

        <div className="d-flex align-items-center ms-auto gap-3">
          <div className="d-none d-xl-block text-end me-3 border-end pe-3 text-secondary">
            <div className="fw-bold" style={{ fontSize: '11px' }}>
              {currentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div style={{ fontSize: '11px' }}>
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          <div className="d-flex align-items-center gap-3 ps-3 border-start">
            <div className="text-end d-none d-sm-block">
              <p className="mb-0 fw-bold text-dark" style={{ fontSize: '11px', lineHeight: '1.2' }}>
                {userData.name}
              </p>
              <p className="mb-0 text-muted" style={{ fontSize: '11px' }}>
                {userData.role || "Unauthorized"}
              </p>
            </div>
            <div className={`rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm text-white ${userData.role === 'INV Administrator' ? 'bg-dark' : ''}`} 
                 style={{ 
                    width: "30px", 
                    height: "30px", 
                    fontSize: '10px',
                    backgroundColor: userData.role !== 'INV Administrator' ? '#6f42c1' : '' 
                 }}>
              {getInitials(userData.name)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}