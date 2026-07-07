import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [attendanceStatus, setAttendanceStatus] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchAttendanceStatus();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, leavesRes] = await Promise.all([
        api.get('/leaves/employee-stats'),
        api.get('/leaves/my-leaves')
      ]);
      
      setStats(statsRes.data || statsRes);
      const leavesData = leavesRes.data || leavesRes;
      setRecentLeaves(Array.isArray(leavesData) ? leavesData.slice(0, 5) : []);
    } catch (error) {
      console.error('Dashboard error:', error);
      toast.error('Failed to load dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceStatus = async () => {
    try {
      const response = await api.get('/attendance/today-status');
      setAttendanceStatus(response.data);
    } catch (error) {
      console.error('Attendance status error:', error);
    }
  };

  const handlePunchIn = async () => {
    setAttendanceLoading(true);
    try {
      await api.post('/attendance/punch-in', {});
      toast.success('Successfully punched in!');
      fetchAttendanceStatus();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.message || 'Failed to punch in');
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handlePunchOut = async () => {
    setAttendanceLoading(true);
    try {
      await api.post('/attendance/punch-out', {});
      toast.success('Successfully punched out!');
      fetchAttendanceStatus();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.message || 'Failed to punch out');
    } finally {
      setAttendanceLoading(false);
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
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Welcome, {user?.name}!</h1>
      <p className="text-gray-500 mb-8">Here's your overview</p>
      
      {/* Punch In/Out Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Today's Attendance</h2>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className={`flex items-center gap-4 ${attendanceStatus?.hasPunchedIn ? 'text-green-600' : 'text-gray-500'}`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl ${attendanceStatus?.hasPunchedIn ? 'bg-green-100' : 'bg-gray-100'}`}>
              🕐
            </div>
            <div>
              <p className="text-sm font-medium">Punch In</p>
              <p className="text-lg font-bold">
                {attendanceStatus?.punchInTime 
                  ? new Date(attendanceStatus.punchInTime).toLocaleTimeString() 
                  : 'Not punched in'}
              </p>
            </div>
          </div>
          
          <div className="h-12 w-px bg-gray-200 hidden md:block"></div>
          
          <div className={`flex items-center gap-4 ${attendanceStatus?.hasPunchedOut ? 'text-red-600' : 'text-gray-500'}`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl ${attendanceStatus?.hasPunchedOut ? 'bg-red-100' : 'bg-gray-100'}`}>
              🏁
            </div>
            <div>
              <p className="text-sm font-medium">Punch Out</p>
              <p className="text-lg font-bold">
                {attendanceStatus?.punchOutTime 
                  ? new Date(attendanceStatus.punchOutTime).toLocaleTimeString() 
                  : 'Not punched out'}
              </p>
            </div>
          </div>

          <div className="ml-auto flex gap-3">
            {!attendanceStatus?.hasPunchedIn ? (
              <button
                onClick={handlePunchIn}
                disabled={attendanceLoading}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {attendanceLoading ? (
                  <div className="spinner w-5 h-5 border-white border-t-transparent"></div>
                ) : (
                  '🔴'
                )}
                Punch In
              </button>
            ) : !attendanceStatus?.hasPunchedOut && (
              <button
                onClick={handlePunchOut}
                disabled={attendanceLoading}
                className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {attendanceLoading ? (
                  <div className="spinner w-5 h-5 border-white border-t-transparent"></div>
                ) : (
                  '🏁'
                )}
                Punch Out
              </button>
            )}
          </div>
        </div>

        {/* Status Badge */}
        <div className="mt-6 flex items-center gap-2">
          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
            attendanceStatus?.hasPunchedIn && !attendanceStatus?.hasPunchedOut
              ? 'bg-green-100 text-green-800'
              : attendanceStatus?.hasPunchedOut
              ? 'bg-blue-100 text-blue-800'
              : 'bg-gray-100 text-gray-800'
          }`}>
            {attendanceStatus?.hasPunchedIn && !attendanceStatus?.hasPunchedOut
              ? '🟢 Currently Working'
              : attendanceStatus?.hasPunchedOut
              ? '🔵 Day Completed'
              : '⚪ Not Started'}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Total Leaves</h3>
          <p className="text-4xl font-bold mt-2">{stats?.total || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Pending</h3>
          <p className="text-4xl font-bold mt-2">{stats?.pending || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Approved</h3>
          <p className="text-4xl font-bold mt-2">{stats?.approved || 0}</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg">
          <h3 className="text-lg font-semibold opacity-90">Rejected</h3>
          <p className="text-4xl font-bold mt-2">{stats?.rejected || 0}</p>
        </div>
      </div>

      {/* Recent Leave History */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Leave History</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Reason</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">From Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">To Date</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Applied On</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLeaves && recentLeaves.length > 0 ? (
                recentLeaves.map((leave) => (
                  <tr key={leave._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{leave.reason}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {leave.fromDate ? new Date(leave.fromDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {leave.toDate ? new Date(leave.toDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {leave.appliedAt ? new Date(leave.appliedAt).toLocaleDateString() : 'N/A'}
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
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No leave history found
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

export default EmployeeDashboard;