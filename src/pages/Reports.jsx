import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  ShoppingCart,
  Filter,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import Modal from '../components/Modal';

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState('');
  const [reports, setReports] = useState([
    { id: 1, name: 'Sales Report', type: 'Monthly', lastGenerated: '2024-02-15', status: 'Ready' },
    { id: 2, name: 'User Analytics', type: 'Weekly', lastGenerated: '2024-02-14', status: 'Ready' },
    { id: 3, name: 'Inventory Report', type: 'Daily', lastGenerated: '2024-02-15', status: 'Processing' },
    { id: 4, name: 'Revenue Summary', type: 'Monthly', lastGenerated: '2024-02-10', status: 'Ready' },
    { id: 5, name: 'Customer Insights', type: 'Weekly', lastGenerated: '2024-02-13', status: 'Ready' }
  ]);
  const [modal, setModal] = useState({ open: false, type: null, report: null });
  const [notification, setNotification] = useState(null);

  // Filter state
  const [filter, setFilter] = useState({ type: '', status: '', dateRange: '' });
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  // Add/Edit Report form state
  const [form, setForm] = useState({ name: '', type: 'Monthly', schedule: '', description: '' });

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filter.type ? report.type === filter.type : true;
    const matchesStatus = filter.status ? report.status === filter.status : true;
    const matchesDateRange = filter.dateRange ? 
      (filter.dateRange === 'Today' ? report.lastGenerated === new Date().toISOString().slice(0, 10) :
       filter.dateRange === 'This Week' ? new Date(report.lastGenerated) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) :
       filter.dateRange === 'This Month' ? new Date(report.lastGenerated) >= new Date(new Date().getFullYear(), new Date().getMonth(), 1) : true) : true;
    return matchesSearch && matchesType && matchesStatus && matchesDateRange;
  });

  const openAddModal = () => {
    setForm({ name: '', type: 'Monthly', schedule: '', description: '' });
    setModal({ open: true, type: 'add', report: null });
  };

  const openEditModal = (report) => {
    setForm({ 
      name: report.name, 
      type: report.type, 
      schedule: report.schedule || '', 
      description: report.description || '' 
    });
    setModal({ open: true, type: 'edit', report });
  };

  const openDeleteModal = (report) => {
    setModal({ open: true, type: 'delete', report });
  };

  const handleAddReport = (e) => {
    e.preventDefault();
    if (!form.name || !form.type) return;
    setReports([
      ...reports,
      {
        id: Date.now(),
        name: form.name,
        type: form.type,
        lastGenerated: new Date().toISOString().slice(0, 10),
        status: 'Ready',
        schedule: form.schedule,
        description: form.description
      }
    ]);
    setModal({ open: false, type: null, report: null });
    setNotification({ type: 'success', message: 'Report added successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleEditReport = (e) => {
    e.preventDefault();
    if (!form.name || !form.type) return;
    setReports(reports.map(r =>
      r.id === modal.report.id
        ? { 
            ...r, 
            name: form.name, 
            type: form.type, 
            schedule: form.schedule,
            description: form.description
          }
        : r
    ));
    setModal({ open: false, type: null, report: null });
    setNotification({ type: 'success', message: 'Report updated successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleDeleteReport = () => {
    setReports(reports.filter(r => r.id !== modal.report.id));
    setModal({ open: false, type: null, report: null });
    setNotification({ type: 'success', message: 'Report deleted successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleDownloadReport = (report) => {
    const data = JSON.stringify(report, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.name.replace(/\s+/g, '_').toLowerCase()}_report.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Scheduled reports state
  const [scheduledReports, setScheduledReports] = useState([
    { name: 'Weekly Sales Summary', schedule: 'Every Monday', nextRun: '2024-02-19' },
    { name: 'Monthly Revenue Report', schedule: '1st of month', nextRun: '2024-03-01' },
    { name: 'Daily Inventory Check', schedule: 'Daily at 9 AM', nextRun: '2024-02-16' }
  ]);
  const [scheduleModal, setScheduleModal] = useState({ open: false, index: null, data: { name: '', schedule: '', nextRun: '' } });

  const openScheduleModal = (data, index = null) => {
    setScheduleModal({ open: true, index, data: { ...data } });
  };
  const closeScheduleModal = () => setScheduleModal({ open: false, index: null, data: { name: '', schedule: '', nextRun: '' } });
  const handleScheduleChange = (e) => {
    const { name, value } = e.target;
    setScheduleModal((prev) => ({ ...prev, data: { ...prev.data, [name]: value } }));
  };
  const handleSaveSchedule = (e) => {
    e.preventDefault();
    setScheduledReports((prev) => prev.map((item, idx) => idx === scheduleModal.index ? { ...scheduleModal.data } : item));
    closeScheduleModal();
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Reports</h2>
          <p className="text-gray-500">Generate and download business reports</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Generate Report
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[2000] px-4 py-2 rounded-lg shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      {/* Add Report Modal */}
      <Modal open={modal.open && modal.type === 'add'} onClose={() => setModal({ open: false, type: null, report: null })} title="Generate Report">
        <form onSubmit={handleAddReport} className="space-y-4">
          <div>
            <label className="form-label">Report Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Report Type</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label className="form-label">Schedule (Optional)</label>
            <input className="form-input" value={form.schedule} onChange={e => setForm(f => ({ ...f, schedule: e.target.value }))} placeholder="e.g., Every Monday at 9 AM" />
          </div>
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the report..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, report: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Generate</button>
          </div>
        </form>
      </Modal>

      {/* Edit Report Modal */}
      <Modal open={modal.open && modal.type === 'edit'} onClose={() => setModal({ open: false, type: null, report: null })} title="Edit Report">
        <form onSubmit={handleEditReport} className="space-y-4">
          <div>
            <label className="form-label">Report Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Report Type</label>
            <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label className="form-label">Schedule (Optional)</label>
            <input className="form-input" value={form.schedule} onChange={e => setForm(f => ({ ...f, schedule: e.target.value }))} placeholder="e.g., Every Monday at 9 AM" />
          </div>
          <div>
            <label className="form-label">Description (Optional)</label>
            <textarea className="form-input" rows="3" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the report..." />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, report: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* Delete Report Modal */}
      <Modal open={modal.open && modal.type === 'delete'} onClose={() => setModal({ open: false, type: null, report: null })} title="Delete Report">
        <div className="mb-6">Are you sure you want to delete <b>{modal.report?.name}</b>?</div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, report: null })}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteReport}>Delete</button>
        </div>
      </Modal>

      {/* Filter Modal */}
      <Modal open={filterModalOpen} onClose={() => setFilterModalOpen(false)} title="Filter Reports">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); setFilterModalOpen(false); }}>
          <div>
            <label className="form-label">Report Type</label>
            <select className="form-select" value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}>
              <option value="">All Types</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Status</option>
              <option value="Ready">Ready</option>
              <option value="Processing">Processing</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
          <div>
            <label className="form-label">Date Range</label>
            <select className="form-select" value={filter.dateRange} onChange={e => setFilter(f => ({ ...f, dateRange: e.target.value }))}>
              <option value="">All Dates</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setFilterModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Apply</button>
          </div>
        </form>
      </Modal>

      {/* Quick Stats */}
      <div className="grid grid-4 mb-6">
        <div className="stats-card">
          <div className="stats-value">{reports.length}</div>
          <div className="stats-label">Total Reports</div>
        </div>
        <div className="stats-card success">
          <div className="stats-value">
            {reports.filter(report => report.status === 'Ready').length}
          </div>
          <div className="stats-label">Ready</div>
        </div>
        <div className="stats-card warning">
          <div className="stats-value">
            {reports.filter(report => report.status === 'Processing').length}
          </div>
          <div className="stats-label">Processing</div>
        </div>
        <div className="stats-card danger">
          <div className="stats-value">
            {reports.filter(report => report.status === 'Failed').length}
          </div>
          <div className="stats-label">Failed</div>
        </div>
      </div>

      {/* Report Types */}
      <div className="grid grid-3 gap-6 mb-6">
        <div className="card hover:shadow-lg cursor-pointer">
          <div className="text-center p-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
              <DollarSign size={32} className="text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Sales Reports</h3>
            <p className="text-gray-500 mb-4">Track revenue, orders, and sales performance</p>
            <button className="btn btn-primary">Generate</button>
          </div>
        </div>

        <div className="card hover:shadow-lg cursor-pointer">
          <div className="text-center p-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <Users size={32} className="text-green-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">User Reports</h3>
            <p className="text-gray-500 mb-4">Analyze user behavior and demographics</p>
            <button className="btn btn-primary">Generate</button>
          </div>
        </div>

        <div className="card hover:shadow-lg cursor-pointer">
          <div className="text-center p-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-100 flex items-center justify-center">
              <ShoppingCart size={32} className="text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Inventory Reports</h3>
            <p className="text-gray-500 mb-4">Monitor stock levels and product performance</p>
            <button className="btn btn-primary">Generate</button>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="search-input">
            <FileText size={16} />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-secondary${filter.type || filter.status || filter.dateRange ? ' border-blue-500 text-blue-700' : ''}`} onClick={() => setFilterModalOpen(true)}>
              <Filter size={16} />
              Filter
              {(filter.type || filter.status || filter.dateRange) && <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">Active</span>}
            </button>
            {(filter.type || filter.status || filter.dateRange) && (
              <button className="btn btn-secondary" onClick={() => setFilter({ type: '', status: '', dateRange: '' })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3>Recent Reports</h3>
        </div>
        
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Type</th>
                <th>Last Generated</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <FileText size={20} className="text-blue-500" />
                      <span className="font-medium">{report.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-primary">{report.type}</span>
                  </td>
                  <td>{report.lastGenerated}</td>
                  <td>
                    <span className={`badge ${
                      report.status === 'Ready' ? 'badge-success' : 
                      report.status === 'Processing' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {report.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="action-btn action-btn-edit" onClick={() => openEditModal(report)}>
                        <Edit size={14} />
                      </button>
                      <button className="action-btn action-btn-delete" onClick={() => openDeleteModal(report)}>
                        <Trash2 size={14} />
                      </button>
                      <button className="action-btn action-btn-edit" onClick={() => handleDownloadReport(report)}>
                        <Download size={14} />
                      </button>
                      <button className="action-btn action-btn-edit" onClick={() => openScheduleModal({ name: report.name, schedule: report.schedule || '', nextRun: report.lastGenerated }, null)}>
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
        {filteredReports.length === 0 && (
          <div className="text-center py-12">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
            <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
            <button className="btn btn-primary" onClick={() => { setSearchTerm(''); setFilter({ type: '', status: '', dateRange: '' }); }}>
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Scheduled Reports */}
      <div className="card mt-6">
        <h3 className="mb-4">Scheduled Reports</h3>
        <div className="space-y-4">
          {scheduledReports.map((scheduled, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <h4 className="font-medium">{scheduled.name}</h4>
                <p className="text-sm text-gray-500">{scheduled.schedule}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">Next: {scheduled.nextRun}</span>
                <button className="btn btn-secondary" onClick={() => openScheduleModal(scheduled, index)}>Edit</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Edit Modal */}
      <Modal open={scheduleModal.open} onClose={closeScheduleModal} title="Edit Schedule">
        <form className="space-y-4" onSubmit={handleSaveSchedule}>
          <div>
            <label className="form-label">Report Name</label>
            <input className="form-input" name="name" value={scheduleModal.data.name} onChange={handleScheduleChange} required />
          </div>
          <div>
            <label className="form-label">Schedule</label>
            <input className="form-input" name="schedule" value={scheduleModal.data.schedule} onChange={handleScheduleChange} required />
          </div>
          <div>
            <label className="form-label">Next Run</label>
            <input className="form-input" name="nextRun" type="date" value={scheduleModal.data.nextRun} onChange={handleScheduleChange} required />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={closeScheduleModal}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
} 