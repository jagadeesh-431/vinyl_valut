import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-30 border-b border-amber-200 bg-[#fffdf7]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link to={isAuthenticated ? '/dashboard' : '/login'} className="text-xl font-bold tracking-tight text-amber-700">
          Vinyl Vault
        </Link>

        {isAuthenticated ? (
          <div className="flex items-center gap-3 text-sm">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 ${isActive ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-amber-100'}`
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/collection"
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 ${isActive ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-amber-100'}`
              }
            >
              Collection
            </NavLink>
            <NavLink
              to="/records/new"
              className={({ isActive }) =>
                `rounded-full px-3 py-1.5 ${isActive ? 'bg-amber-600 text-white' : 'text-slate-600 hover:bg-amber-100'}`
              }
            >
              Add Record
            </NavLink>
            <span className="hidden text-slate-500 md:inline">Hi, {user?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-amber-300 px-3 py-1.5 text-amber-800 hover:bg-amber-100"
            >
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </nav>
  );
};

export default Navbar;
