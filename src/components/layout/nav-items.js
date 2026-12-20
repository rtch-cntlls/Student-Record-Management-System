import {
  LayoutDashboard,
  FileText,
  Archive,
  Send,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { label: 'Overview Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Student Records', href: '/list', icon: FileText },
  { label: 'Archived Records', href: '/archive', icon: Archive },
  { label: 'Release Logs', href: '/release', icon: Send },
  { label: 'System Settings', href: '/settings', icon: Settings },
];
