import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { toast } from 'react-toastify';

const AdminLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await api.get('/leaves');
      console.log('Leaves Response:', response); // Debug log
      
      // Handle different response structures
      const leavesData = response.data?.data || response.data || response;
      setLeaves(Array.isArray(leavesData) ? leavesData : []);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch leave requests: ' + error.message);
      setLeaves([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/leaves/${id}`, { status });
      toast.success(`Leave ${status} successfully`);
      fetchLeaves();
    } catch (error) {
      toast.error('Failed to update leave status');
    }
  };

  const filteredLeaves = filter === 'all' 
    ? leaves 
    : leaves.filter(leave => leave.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner w-10 h-10"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Leave Management</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Employee</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Reason</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Dates</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Applied</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves && leaves.length > 0 ? (
                filteredLeaves.map((leave) => (
                  <tr key={leave._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-800">{leave.employee?.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">{leave.employee?.email || ''}</p>
                        <p className="text-sm text-gray-500">{leave.employee?.department || ''}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{leave.reason}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div className="text-sm">
                        <p>From: {leave.fromDate ? new Date(leave.fromDate).toLocaleDateString() : 'N/A'}</p>
                        <p>To: {leave.toDate ? new Date(leave.toDate).toLocaleDateString() : 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {leave.appliedAt ? new Date(leave.appliedAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {leave.status?.charAt(0).toUpperCase() + leave.status?.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {leave.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleStatusUpdate(leave._id, 'approved')}
                            className="px-3 py-1 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(leave._id, 'rejected')}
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
                  <td colSpan="6" className="text-center py-12 text-gray-500">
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

export default AdminLeaves;