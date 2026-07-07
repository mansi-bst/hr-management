import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, leavesRes] = await Promise.all([
        api.get('/users/stats'),
        api.get('/leaves')
      ]);
      
      setStats(statsRes.data || statsRes);
      
      const leavesData = leavesRes.data?.data || leavesRes.data || leavesRes;
      setRecentLeaves(Array.isArray(leavesData) ? leavesData.slice(0, 5) : []);
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveAction = async (id, status) => {
    try {
      await api.put(`/leaves/${id}`, { status });
      toast.success(`Leave ${status} successfully`);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to update leave status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-10 h-10"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Total Employees</h3>
          <p className="text-4xl font-bold mt-2">{stats?.totalEmployees || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Active Now</h3>
          <p className="text-4xl font-bold mt-2">{stats?.activeEmployees || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Pending Leaves</h3>
          <p className="text-4xl font-bold mt-2">{stats?.pendingLeaves || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Approved Leaves</h3>
          <p className="text-4xl font-bold mt-2">{stats?.approvedLeaves || 0}</p>
        </div>
      </div>

      {/* Recent Leave Requests */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Leave Requests</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Employee</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Reason</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Dates</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentLeaves && recentLeaves.length > 0 ? (
                recentLeaves.map((leave) => (
                  <tr key={leave._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-800">{leave.employee?.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">{leave.employee?.email || ''}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{leave.reason}</td>
                    <td className="px-4 py-3 text-gray-600">
                      <div className="text-sm">
                        <p>From: {leave.fromDate ? new Date(leave.fromDate).toLocaleDateString() : 'N/A'}</p>
                        <p>To: {leave.toDate ? new Date(leave.toDate).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {leave.status?.charAt(0).toUpperCase() + leave.status?.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {leave.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleLeaveAction(leave._id, 'approved')}
                            className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleLeaveAction(leave._id, 'rejected')}
                            className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No leave requests found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;