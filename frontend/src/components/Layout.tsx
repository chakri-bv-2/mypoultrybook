import { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import {
  DashboardIcon, FlockIcon, EggIcon, MoneyIcon, CartIcon, ReportIcon, LogoutIcon,
} from './icons';

const NAV = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/flocks', label: 'Flocks', icon: FlockIcon },
  { to: '/production', label: 'Production', icon: EggIcon },
  { to: '/expenses', label: 'Expenses', icon: MoneyIcon },
  { to: '/sales', label: 'Sales', icon: CartIcon },
  { to: '/reports', label: 'Reports', icon: ReportIcon },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white lg:flex lg:flex-col">
        <Link to="/" className="flex items-center gap-2 px-6 py-5 text-lg font-extrabold text-gray-900">
          <span className="text-2xl">🐔</span> MyPoultry<span className="text-brand-600">Book</span>
        </Link>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-50'
                }`
              }
            >
              <item.icon /> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-gray-100 p-4">
          <p className="px-1 text-sm font-semibold text-gray-800">{user?.name}</p>
          <p className="px-1 text-xs text-gray-400">{user?.farmName}</p>
          <button onClick={handleLogout} className="mt-3 flex w-full items-center gap-2 rounded-lg px-1 py-2 text-sm text-gray-600 hover:text-brand-700">
            <LogoutIcon width={18} height={18} /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1">
        {/* Top bar (mobile nav + farm name) */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <Link to="/" className="flex items-center gap-2 font-extrabold lg:hidden">
            🐔 MyPoultry<span className="text-brand-600">Book</span>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-gray-500 sm:inline">{user?.farmName}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Mobile nav */}
        <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 bg-white px-2 py-2 lg:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
