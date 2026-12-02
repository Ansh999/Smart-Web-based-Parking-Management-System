import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { Users, Shield, User } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAllUsers()
      .then((res) => setUsers(res.data?.users || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" className="py-20" />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage Users <span className="text-sm font-normal text-gray-500">({users.length})</span></h1>
      <div className="overflow-x-auto card p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b bg-gray-50">
            <th className="p-4 font-medium text-gray-500">Name</th>
            <th className="p-4 font-medium text-gray-500">Email</th>
            <th className="p-4 font-medium text-gray-500">Phone</th>
            <th className="p-4 font-medium text-gray-500">Role</th>
            <th className="p-4 font-medium text-gray-500">Bookings</th>
            <th className="p-4 font-medium text-gray-500">Joined</th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="p-4 font-medium flex items-center gap-2">
                  <div className="w-8 h-8 bg-navy-100 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-navy-700 text-xs font-bold">{u.name?.charAt(0).toUpperCase()}</span>
                  </div>
                  {u.name}
                </td>
                <td className="p-4 text-gray-600">{u.email}</td>
                <td className="p-4">{u.phone || '—'}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                    {u.role === 'ADMIN' ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />} {u.role}
                  </span>
                </td>
                <td className="p-4">{u.total_bookings}</td>
                <td className="p-4 text-gray-500">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
