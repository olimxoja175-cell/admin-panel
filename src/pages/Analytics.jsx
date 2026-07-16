import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  DollarSign,
  ShoppingCart,
  Activity,
  Calendar,
  Download,
  Plus,
  Edit,
  Trash2,
  Filter,
  Search
} from 'lucide-react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import Modal from '../components/Modal';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function Analytics() {
  const [searchTerm, setSearchTerm] = useState('');
  const [analytics, setAnalytics] = useState([
    { id: 1, name: 'Revenue Analytics', type: 'Revenue', period: 'Monthly', lastUpdated: '2024-02-15', status: 'Active' },
    { id: 2, name: 'User Behavior', type: 'Users', period: 'Weekly', lastUpdated: '2024-02-14', status: 'Active' },
    { id: 3, name: 'Product Performance', type: 'Products', period: 'Daily', lastUpdated: '2024-02-15', status: 'Inactive' },
    { id: 4, name: 'Traffic Sources', type: 'Traffic', period: 'Weekly', lastUpdated: '2024-02-10', status: 'Active' },
    { id: 5, name: 'Conversion Rates', type: 'Conversion', period: 'Monthly', lastUpdated: '2024-02-13', status: 'Active' }
  ]);
  const [modal, setModal] = useState({ open: false, type: null, analytic: null });
  const [notification, setNotification] = useState(null);

  // Filter state
  const [filter, setFilter] = useState({ type: '', status: '', period: '' });
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  // Add/Edit Analytics form state
  const [form, setForm] = useState({ name: '', type: 'Revenue', period: 'Monthly', description: '' });

  const filteredAnalytics = analytics.filter(analytic => {
    const matchesSearch = analytic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analytic.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filter.type ? analytic.type === filter.type : true;
    const matchesStatus = filter.status ? analytic.status === filter.status : true;
    const matchesPeriod = filter.period ? analytic.period === filter.period : true;
    return matchesSearch && matchesType && matchesStatus && matchesPeriod;
  });

  const openAddModal = () => {
    setForm({ name: '', type: 'Revenue', period: 'Monthly', description: '' });
    setModal({ open: true, type: 'add', analytic: null });
  };

  const openEditModal = (analytic) => {
    setForm({ 
      name: analytic.name, 
      type: analytic.type, 
      period: analytic.period, 
      description: analytic.description || '' 
    });
    setModal({ open: true, type: 'edit', analytic });
  };

  const openDeleteModal = (analytic) => {
    setModal({ open: true, type: 'delete', analytic });
  };

  const handleAddAnalytic = (e) => {
    e.preventDefault();
    if (!form.name || !form.type) return;
    setAnalytics([
      ...analytics,
      {
        id: Date.now(),
        name: form.name,
        type: form.type,
        period: form.period,
        lastUpdated: new Date().toISOString().slice(0, 10),
        status: 'Active',
        description: form.description
      }
    ]);
    setModal({ open: false, type: null, analytic: null });
    setNotification({ type: 'success', message: 'Analytics added successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleEditAnalytic = (e) => {
    e.preventDefault();
    if (!form.name || !form.type) return;
    setAnalytics(analytics.map(a =>
      a.id === modal.analytic.id
        ? { 
            ...a, 
            name: form.name, 
            type: form.type, 
            period: form.period,
            description: form.description
          }
        : a
    ));
    setModal({ open: false, type: null, analytic: null });
    setNotification({ type: 'success', message: 'Analytics updated successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleDeleteAnalytic = () => {
    setAnalytics(analytics.filter(a => a.id !== modal.analytic.id));
    setModal({ open: false, type: null, analytic: null });
    setNotification({ type: 'success', message: 'Analytics deleted successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleDownloadAnalytic = (analytic) => {
    const data = JSON.stringify(analytic, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${analytic.name.replace(/\s+/g, '_').toLowerCase()}_analytics.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportAllAnalytics = () => {
    const data = JSON.stringify(analytics, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all_analytics.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Schedule modal state
  const [scheduleModal, setScheduleModal] = useState({ open: false, analytic: null, period: '', nextRun: '' });
  const openScheduleModal = (analytic) => {
    setScheduleModal({ open: true, analytic, period: analytic.period, nextRun: analytic.lastUpdated });
  };
  const closeScheduleModal = () => setScheduleModal({ open: false, analytic: null, period: '', nextRun: '' });
  const handleScheduleChange = (e) => {
    const { name, value } = e.target;
    setScheduleModal((prev) => ({ ...prev, [name]: value }));
  };
  const handleSaveSchedule = (e) => {
    e.preventDefault();
    setAnalytics((prev) => prev.map(a => a.id === scheduleModal.analytic.id ? { ...a, period: scheduleModal.period, lastUpdated: scheduleModal.nextRun } : a));
    closeScheduleModal();
  };

  // View Details modal state
  const [viewModal, setViewModal] = useState({ open: false, analytic: null });
  const openViewModal = (analytic) => setViewModal({ open: true, analytic });
  const closeViewModal = () => setViewModal({ open: false, analytic: null });

  // Demo data for revenue (bar chart)
  const revenueData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Revenue ($)',
        data: [12000, 15000, 11000, 18000],
        backgroundColor: 'rgba(102, 126, 234, 0.7)',
        borderRadius: 8,
        maxBarThickness: 32,
      },
    ],
  };
  const revenueOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 5000 } },
    },
  };

  // Demo data for traffic sources (pie chart)
  const trafficData = {
    labels: ['Direct', 'Referral', 'Social', 'Email', 'Other'],
    datasets: [
      {
        label: 'Traffic Sources',
        data: [40, 25, 20, 10, 5],
        backgroundColor: [
          'rgba(102, 126, 234, 0.7)',
          'rgba(67, 233, 123, 0.7)',
          'rgba(245, 87, 108, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(153, 102, 255, 0.7)'
        ],
        borderWidth: 1,
      },
    ],
  };
  const trafficOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
      title: { display: false },
    },
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Analytics</h2>
          <p className="text-gray-500">View detailed analytics and insights</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Analytics
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[2000] px-4 py-2 rounded-lg shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      {/* Add Analytics Modal */}
      <Modal open={modal.open && modal.type === 'add'} onClose={() => setModal({ open: false, type: null, analytic: null })} title="Add Analytics">
        <form onSubmit={handleAddAnalytic} className="space-y-4">
          <div>
            <label className="form-label">Analytics Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Type</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="Revenue">Revenue</option>
              <option value="Users">Users</option>
              <option value="Products">Products</option>
              <option value="Traffic">Traffic</option>
              <option value="Conversion">Conversion</option>
            </select>
          </div>
          <div>
            <label className="form-label">Period</label>
            <select className="form-select" value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))}>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
            </select>
          </div>
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the analytics..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, analytic: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </Modal>

      {/* Edit Analytics Modal */}
      <Modal open={modal.open && modal.type === 'edit'} onClose={() => setModal({ open: false, type: null, analytic: null })} title="Edit Analytics">
        <form onSubmit={handleEditAnalytic} className="space-y-4">
          <div>
            <label className="form-label">Analytics Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Type</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="Revenue">Revenue</option>
              <option value="Users">Users</option>
              <option value="Products">Products</option>
              <option value="Traffic">Traffic</option>
              <option value="Conversion">Conversion</option>
            </select>
          </div>
          <div>
            <label className="form-label">Period</label>
            <select className="form-select" value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))}>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
            </select>
          </div>
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the analytics..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, analytic: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* Delete Analytics Modal */}
      <Modal open={modal.open && modal.type === 'delete'} onClose={() => setModal({ open: false, type: null, analytic: null })} title="Delete Analytics">
        <div className="mb-6">Are you sure you want to delete <b>{modal.analytic?.name}</b>?</div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, analytic: null })}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteAnalytic}>Delete</button>
        </div>
      </Modal>

      {/* Filter Modal */}
      <Modal open={filterModalOpen} onClose={() => setFilterModalOpen(false)} title="Filter Analytics">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); setFilterModalOpen(false); }}>
          <div>
            <label className="form-label">Type</label>
            <select className="form-select" value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}>
              <option value="">All Types</option>
              <option value="Revenue">Revenue</option>
              <option value="Users">Users</option>
              <option value="Products">Products</option>
              <option value="Traffic">Traffic</option>
              <option value="Conversion">Conversion</option>
            </select>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="form-label">Period</label>
            <select className="form-select" value={filter.period} onChange={e => setFilter(f => ({ ...f, period: e.target.value }))}>
              <option value="">All Periods</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setFilterModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Apply</button>
          </div>
        </form>
      </Modal>

      {/* Search and Filter */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="search-input">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search analytics..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-secondary${filter.type || filter.status || filter.period ? ' border-blue-500 text-blue-700' : ''}`} onClick={() => setFilterModalOpen(true)}>
              <Filter size={16} />
              Filter
              {(filter.type || filter.status || filter.period) && <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">Active</span>}
            </button>
            {(filter.type || filter.status || filter.period) && (
              <button className="btn btn-secondary" onClick={() => setFilter({ type: '', status: '', period: '' })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-4 mb-6">
        <div className="stats-card">
          <div className="flex justify-between items-start">
            <div>
              <div className="stats-value">12,847</div>
              <div className="stats-label">Total Visitors</div>
              <div className="stats-change positive">
                <TrendingUp size={16} />
                <span>+15.3%</span>
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ background: 'rgba(102, 126, 234, 0.1)' }}>
              <Users size={24} style={{ color: '#667eea' }} />
            </div>
          </div>
        </div>

        <div className="stats-card success">
          <div className="flex justify-between items-start">
            <div>
              <div className="stats-value">$89,432</div>
              <div className="stats-label">Total Revenue</div>
              <div className="stats-change positive">
                <TrendingUp size={16} />
                <span>+8.7%</span>
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ background: 'rgba(79, 172, 254, 0.1)' }}>
              <DollarSign size={24} style={{ color: '#4facfe' }} />
            </div>
          </div>
        </div>

        <div className="stats-card warning">
          <div className="flex justify-between items-start">
            <div>
              <div className="stats-value">2,847</div>
              <div className="stats-label">Total Orders</div>
              <div className="stats-change positive">
                <TrendingUp size={16} />
                <span>+12.1%</span>
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ background: 'rgba(255, 206, 86, 0.1)' }}>
              <ShoppingCart size={24} style={{ color: '#ffce56' }} />
            </div>
          </div>
        </div>

        <div className="stats-card danger">
          <div className="flex justify-between items-start">
            <div>
              <div className="stats-value">4.2%</div>
              <div className="stats-label">Conversion Rate</div>
              <div className="stats-change negative">
                <TrendingUp size={16} />
                <span>-2.1%</span>
              </div>
            </div>
            <div className="p-3 rounded-lg" style={{ background: 'rgba(245, 87, 108, 0.1)' }}>
              <Activity size={24} style={{ color: '#f5576c' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics List */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3>Analytics Dashboard</h3>
          <button className="btn btn-secondary" onClick={handleExportAllAnalytics}>
            <Download size={16} />
            Export Report
          </button>
        </div>
        
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Period</th>
                <th>Last Updated</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAnalytics.map((analytic) => (
                <tr key={analytic.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <BarChart3 size={20} className="text-blue-500" />
                      <span className="font-medium">{analytic.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-primary">{analytic.type}</span>
                  </td>
                  <td>{analytic.period}</td>
                  <td>{analytic.lastUpdated}</td>
                  <td>
                    <span className={`badge ${
                      analytic.status === 'Active' ? 'badge-success' : 'badge-danger'
                    }`}>
                      {analytic.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="action-btn action-btn-edit" onClick={() => openEditModal(analytic)}>
                        <Edit size={14} />
                      </button>
                      <button className="action-btn action-btn-delete" onClick={() => openDeleteModal(analytic)}>
                        <Trash2 size={14} />
                      </button>
                      <button className="action-btn action-btn-edit" onClick={() => handleDownloadAnalytic(analytic)}>
                        <Download size={14} />
                      </button>
                      <button className="action-btn action-btn-edit" onClick={() => openScheduleModal(analytic)}>
                        <Calendar size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredAnalytics.length === 0 && (
          <div className="text-center py-12">
            <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No analytics found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
            <button className="btn btn-primary" onClick={() => { setSearchTerm(''); setFilter({ type: '', status: '', period: '' }); }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-2 gap-6">
        {/* Revenue Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3>Revenue Analytics</h3>
            <button className="btn btn-secondary" onClick={() => openViewModal(filteredAnalytics.find(a => a.name === 'Revenue Analytics'))}>
              <Activity size={16} />
              View Details
            </button>
          </div>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <Bar data={revenueData} options={revenueOptions} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>

        {/* Traffic Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3>Traffic Sources</h3>
            <button className="btn btn-secondary" onClick={() => openViewModal(filteredAnalytics.find(a => a.name === 'Traffic Sources'))}>
              <Activity size={16} />
              View Details
            </button>
          </div>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <Pie data={trafficData} options={trafficOptions} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-3 gap-6">
        {/* Top Products */}
        <div className="card">
          <h3 className="mb-4">Top Products</h3>
          <div className="space-y-3">
            {[
              { name: 'Wireless Headphones', sales: 234, revenue: 23400 },
              { name: 'Smart Watch', sales: 189, revenue: 37800 },
              { name: 'Running Shoes', sales: 156, revenue: 12480 },
              { name: 'Coffee Maker', sales: 98, revenue: 14700 },
              { name: 'Laptop Stand', sales: 87, revenue: 2610 }
            ].map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">{product.sales} sales</p>
                </div>
                <span className="font-semibold text-green-600">${product.revenue.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h3 className="mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {[
              { action: 'New user registered', time: '2 minutes ago', type: 'user' },
              { action: 'Order completed', time: '5 minutes ago', type: 'order' },
              { action: 'Product added', time: '10 minutes ago', type: 'product' },
              { action: 'Report generated', time: '15 minutes ago', type: 'report' },
              { action: 'Analytics updated', time: '20 minutes ago', type: 'analytics' }
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'user' ? 'bg-blue-500' :
                  activity.type === 'order' ? 'bg-green-500' :
                  activity.type === 'product' ? 'bg-yellow-500' :
                  activity.type === 'report' ? 'bg-purple-500' : 'bg-gray-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="card">
          <h3 className="mb-4">Performance Metrics</h3>
          <div className="space-y-4">
            {[
              { metric: 'Page Load Time', value: '1.2s', status: 'good' },
              { metric: 'Server Response', value: '0.8s', status: 'good' },
              { metric: 'Database Queries', value: '45ms', status: 'warning' },
              { metric: 'Cache Hit Rate', value: '92%', status: 'good' },
              { metric: 'Error Rate', value: '0.1%', status: 'good' }
            ].map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <span className="text-sm font-medium">{metric.metric}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-semibold ${
                    metric.status === 'good' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {metric.value}
                  </span>
                  <div className={`w-2 h-2 rounded-full ${
                    metric.status === 'good' ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Schedule Edit Modal */}
      <Modal open={scheduleModal.open} onClose={closeScheduleModal} title="Edit Schedule">
        <form className="space-y-4" onSubmit={handleSaveSchedule}>
          <div>
            <label className="form-label">Analytics Name</label>
            <input className="form-input" value={scheduleModal.analytic?.name || ''} disabled />
          </div>
          <div>
            <label className="form-label">Period</label>
            <select className="form-select" name="period" value={scheduleModal.period} onChange={handleScheduleChange} required>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
            </select>
          </div>
          <div>
            <label className="form-label">Next Run</label>
            <input className="form-input" name="nextRun" type="date" value={scheduleModal.nextRun} onChange={handleScheduleChange} required />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={closeScheduleModal}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* View Details Modal */}
      <Modal open={viewModal.open} onClose={closeViewModal} title="Analytics Details">
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-2">
            <BarChart3 size={32} className="text-blue-500" />
            <div>
              <h3 className="font-semibold text-xl mb-1">{viewModal.analytic?.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>{viewModal.analytic?.type}</span>
                <span className="badge badge-success">{viewModal.analytic?.status}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-gray-500 text-xs mb-1">Period</div>
              <div className="font-medium">{viewModal.analytic?.period}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs mb-1">Last Updated</div>
              <div>{viewModal.analytic?.lastUpdated}</div>
            </div>
          </div>
          <div>
            <div className="text-gray-500 text-xs mb-1">Description</div>
            <div>{viewModal.analytic?.description || 'No description provided.'}</div>
          </div>
          <div className="flex justify-end mt-4">
            <button className="btn btn-secondary" onClick={closeViewModal}>Close</button>
          </div>
        </div>
      </Modal>
    </div>
  );
} 