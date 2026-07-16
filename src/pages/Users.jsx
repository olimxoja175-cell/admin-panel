import React, { useState, useRef } from 'react';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter
} from 'lucide-react';
import Modal from '../components/Modal';

export default function Users() {
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', joinDate: '2024-01-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active', joinDate: '2024-01-20' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'User', status: 'Inactive', joinDate: '2024-01-10' },
    { id: 4, name: 'Sarah Wilson', email: 'sarah@example.com', role: 'Moderator', status: 'Active', joinDate: '2024-01-25' },
    { id: 5, name: 'Tom Brown', email: 'tom@example.com', role: 'User', status: 'Active', joinDate: '2024-02-01' },
  ]);
  const [modal, setModal] = useState({ open: false, type: null, user: null });
  const [notification, setNotification] = useState(null);

  const [dropdownOpenId, setDropdownOpenId] = useState(null);
  const dropdownRefs = useRef({});

  const [filter, setFilter] = useState({ role: '', status: '' });
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filter.role ? user.role === filter.role : true;
    const matchesStatus = filter.status ? user.status === filter.status : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Add/Edit User form state
  const [form, setForm] = useState({ name: '', email: '', role: 'User', status: 'Active' });

  // Open Add Modal
  const openAddModal = () => {
    setForm({ name: '', email: '', role: 'User', status: 'Active' });
    setModal({ open: true, type: 'add', user: null });
  };

  // Open Edit Modal
  const openEditModal = (user) => {
    setForm({ name: user.name, email: user.email, role: user.role, status: user.status });
    setModal({ open: true, type: 'edit', user });
  };

  const openDeleteModal = (user) => {
    setModal({ open: true, type: 'delete', user });
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    setUsers([
      ...users,
      {
        id: Date.now(),
        name: form.name,
        email: form.email,
        role: form.role,
        status: form.status,
        joinDate: new Date().toISOString().slice(0, 10)
      }
    ]);
    setModal({ open: false, type: null, user: null });
    setNotification({ type: 'success', message: 'User added successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleEditUser = (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return;
    setUsers(users.map(u =>
      u.id === modal.user.id
        ? { ...u, name: form.name, email: form.email, role: form.role, status: form.status }
        : u
    ));
    setModal({ open: false, type: null, user: null });
    setNotification({ type: 'success', message: 'User updated successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  // Delete User
  const handleDeleteUser = () => {
    setUsers(users.filter(u => u.id !== modal.user.id));
    setModal({ open: false, type: null, user: null });
    setNotification({ type: 'success', message: 'User deleted successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const [viewUser, setViewUser] = useState(null);

  React.useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownOpenId !== null) {
        const ref = dropdownRefs.current[dropdownOpenId];
        if (ref && !ref.contains(event.target)) {
          setDropdownOpenId(null);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpenId]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages || 1);
  }, [filteredUsers.length, totalPages]);

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Users</h2>
          <p className="text-gray-500">Manage your users and their permissions</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add User
        </button>
      </div>

      {notification && (
        <div className={`fixed top-6 right-6 z-[2000] px-4 py-2 rounded-lg shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      <Modal open={modal.open && modal.type === 'add'} onClose={() => setModal({ open: false, type: null, user: null })} title="Add User">
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="form-label">Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option>User</option>
                <option>Admin</option>
                <option>Moderator</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, user: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </Modal>

      <Modal open={modal.open  && modal.type === 'edit'} onClose={() => setModal({ open: false, type: null, user: null })} title="Edit User">
        <form onSubmit={handleEditUser} className="space-y-4">
          <div>
            <label className="form-label">Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option>User</option>
                <option>Admin</option>
                <option>Moderator</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, user: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* Delete User Modal */}
      <Modal open={modal.open && modal.type === 'delete'} onClose={() => setModal({ open: false, type: null, user: null })} title="Delete User">
        <div className="mb-6">Are you sure you want to delete <b>{modal.user?.name}</b>?</div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, user: null })}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteUser}>Delete</button>
        </div>
      </Modal>

      {/* Filters and Search */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="search-input">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-secondary${filter.role || filter.status ? ' border-blue-500 text-blue-700' : ''}`} onClick={() => setFilterModalOpen(true)}>
              <Filter size={16} />
              Filter
              {(filter.role || filter.status) && <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">Active</span>}
            </button>
            {(filter.role || filter.status) && (
              <button className="btn btn-secondary" onClick={() => setFilter({ role: '', status: '' })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Modal */}
      <Modal open={filterModalOpen} onClose={() => setFilterModalOpen(false)} title="Filter Users">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); setFilterModalOpen(false); }}>
          <div>
            <label className="form-label">Role</label>
            <select className="form-select" value={filter.role} onChange={e => setFilter(f => ({ ...f, role: e.target.value }))}>
              <option value="">All</option>
              <option value="User">User</option>
              <option value="Admin">Admin</option>
              <option value="Moderator">Moderator</option>
            </select>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
              <option value="">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setFilterModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Apply</button>
          </div>
        </form>
      </Modal>

      {/* Users Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Join Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="user-avatar">{user.name.charAt(0)}</div>
                    <span className="font-medium">{user.name}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`badge ${user.role === 'Admin' ? 'badge-danger' :
                      user.role === 'Moderator' ? 'badge-warning' :
                        'badge-primary'
                    }`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`badge ${user.status === 'Active' ? 'badge-success' : 'badge-warning'
                    }`}>
                    {user.status}
                  </span>
                </td>
                <td>{user.joinDate}</td>
                <td>
                  <div className="flex gap-1">
                    <button className="action-btn action-btn-edit" onClick={() => openEditModal(user)}>
                      <Edit size={14} />
                    </button>
                    <button className="action-btn action-btn-delete" onClick={() => openDeleteModal(user)}>
                      <Trash2 size={14} />
                    </button>
                    <button className="action-btn action-btn-view" onClick={() => setViewUser(user)}>
                      <Eye size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <p className="text-gray-500">Showing {(filteredUsers.length === 0) ? 0 : ((currentPage - 1) * pageSize + 1)}-{Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} users</p>
        <div className="flex gap-2">
          <button className="btn btn-secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</button>
          <span className="btn btn-primary cursor-default">{currentPage}</span>
          <button className="btn btn-secondary" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
        </div>
      </div>

      {/* View Details Modal */}
      <Modal open={!!viewUser} onClose={() => setViewUser(null)} title="User Details">
        {viewUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="user-avatar text-2xl w-16 h-16 flex items-center justify-center">{viewUser.name.charAt(0)}</div>
              <div>
                <h3 className="font-semibold text-xl mb-1">{viewUser.name}</h3>
                <div className="text-gray-500">{viewUser.email}</div>
                <div className="flex gap-2 mt-1">
                  <span className={`badge ${viewUser.role === 'Admin' ? 'badge-danger' : viewUser.role === 'Moderator' ? 'badge-warning' : 'badge-primary'}`}>{viewUser.role}</span>
                  <span className={`badge ${viewUser.status === 'Active' ? 'badge-success' : 'badge-warning'}`}>{viewUser.status}</span>
                </div>
                <div className="text-sm text-gray-400 mt-1">Joined: {viewUser.joinDate}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
} 