import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/admin/employees', label: 'Employees', icon: '👥' },
    { to: '/admin/leaves', label: 'Leave Requests', icon: '📋' }
  ];

  const employeeLinks = [
    { to: '/employee/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/employee/apply-leave', label: 'Apply Leave', icon: '📝' },
    { to: '/employee/my-leaves', label: 'My Leaves', icon: '📋' },
    { to: '/employee/profile', label: 'Profile', icon: '👤' }
  ];

  const links = isAdmin ? adminLinks : employeeLinks;

  return (
    <div className="w-64 bg-gradient-to-b from-gray-800 to-gray-900 min-h-screen text-white flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-2xl font-bold">HR System</h1>
        <p className="text-gray-400 text-sm mt-1">Welcome, {user?.name}</p>
        <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-600 rounded">
          {user?.role.toUpperCase()}
        </span>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;