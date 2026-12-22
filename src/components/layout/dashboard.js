'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, LogOut, Calendar } from 'lucide-react';
import { NAV_ITEMS } from './nav-items';
import { logout } from '@/features/auth/actions';

export default function DashboardShell({ userEmail, userName, children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const activeNav = NAV_ITEMS.find((item) => isActive(item.href));
  const displayName = userName || userEmail?.split('@')[0] || 'Admin';
  const userInitial = (userName || userEmail || 'A').charAt(0).toUpperCase();

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
    []
  );

  return (
    <div className="d-flex min-vh-100 bg-body-tertiary text-dark">
      {sidebarOpen && (
        <div
          className="sidebar-backdrop position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar position-fixed position-lg-sticky top-0 start-0 vh-100 bg-white border-end d-flex flex-column flex-shrink-0 ${
          sidebarOpen ? 'open' : ''
        }`}
      >
        <div className="brand-bar d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
          <Link
            href="/dashboard"
            className="d-flex align-items-center gap-2 text-decoration-none text-dark"
            onClick={() => setSidebarOpen(false)}
          >
            <img
              src="/images/secondary.png"
              alt="NCES Logo"
              width="45"
              height="45"
              className="object-fit-contain flex-shrink-0"
            />
            <div className="lh-1">
              <span className="fw-bold small d-block">SRMS</span>
              <span className="brand-sub text-secondary">Form 137 Records</span>
            </div>
          </Link>

          <button
            type="button"
            className="btn btn-sm btn-light d-lg-none border-0"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-grow-1 overflow-y-auto px-2 py-4 mt-3" aria-label="Main navigation">
          <div className="nav-label text-uppercase text-secondary fw-semibold px-2 mb-3 ms-2">
            Workspace
          </div>
          <div className="nav nav-pills flex-column gap-2">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setSidebarOpen(false)}
                  className={`nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-4 fw-medium ${
                    active ? 'active fw-semibold' : 'text-secondary'
                  }`}
                >
                  <Icon size={16} strokeWidth={active ? 2.1 : 1.75} className="flex-shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-top">
          <div className="d-flex align-items-center gap-2 p-2 mb-2 rounded-2 bg-body-tertiary border">
            <div
              className="avatar-circle rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-semibold small flex-shrink-0"
              aria-hidden="true"
            >
              {userInitial}
            </div>
            <div className="min-w-0 flex-grow-1">
              <span className="d-block small fw-medium text-truncate" title={userEmail}>
                {userEmail || 'Authorized User'}
              </span>
              <span className="user-role d-block text-secondary">Records Personnel</span>
            </div>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
            >
              <LogOut size={14} strokeWidth={1.85} />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <header className="topbar sticky-top bg-white bg-opacity-75 border-bottom px-3 px-lg-4 d-flex align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2 min-w-0">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-lg-none flex-shrink-0"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <h1 className="m-0 fs-6 fw-semibold text-dark text-truncate">
              {activeNav?.label || 'Student Records'}
            </h1>
          </div>

          <div className="d-flex align-items-center gap-3 flex-shrink-0">
            <div className="d-none d-sm-inline-flex align-items-center gap-2 text-secondary small text-nowrap">
              <Calendar size={14} strokeWidth={1.8} aria-hidden="true" />
              <time dateTime={new Date().toISOString().slice(0, 10)}>
                {formattedDate}
              </time>
            </div>

            <div className="vr d-none d-sm-block my-2" aria-hidden="true" />

            <Link
              href="/settings"
              className="btn btn-sm btn-light border-0 bg-transparent d-flex align-items-center gap-2 px-2 py-1 rounded-pill text-decoration-none"
              aria-label="Profile settings"
            >
              <span
                className="avatar-circle rounded-circle bg-dark text-white d-inline-flex align-items-center justify-content-center fw-semibold small flex-shrink-0"
                aria-hidden="true"
              >
                {userInitial}
              </span>
              <span className="d-none d-md-flex flex-column text-start lh-sm">
                <span className="small fw-semibold text-dark text-nowrap">
                  {displayName}
                </span>
                <span className="user-role text-secondary text-nowrap">
                  Admin
                </span>
              </span>
            </Link>
          </div>
        </header>

        <main className="content-wrap flex-grow-1 p-3 p-lg-4 w-100 mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
