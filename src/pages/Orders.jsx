import React, { useState } from 'react';
import { 
  Search, 
  Filter,
  Eye,
  Package,
  Truck,
  CheckCircle,
  Clock,
  Edit,
  Trash2,
  Plus
} from 'lucide-react';
import Modal from '../components/Modal';

export default function Orders() {
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState([
    { 
      id: '#ORD-001', 
      customer: 'John Doe', 
      product: 'Wireless Headphones', 
      amount: 99.99, 
      status: 'Delivered', 
      date: '2024-02-15' 
    },
    { 
      id: '#ORD-002', 
      customer: 'Jane Smith', 
      product: 'Smart Watch', 
      amount: 199.99, 
      status: 'Shipped', 
      date: '2024-02-14' 
    },
    { 
      id: '#ORD-003', 
      customer: 'Mike Johnson', 
      product: 'Running Shoes', 
      amount: 79.99, 
      status: 'Processing', 
      date: '2024-02-13' 
    },
    { 
      id: '#ORD-004', 
      customer: 'Sarah Wilson', 
      product: 'Coffee Maker', 
      amount: 149.99, 
      status: 'Delivered', 
      date: '2024-02-12' 
    },
    { 
      id: '#ORD-005', 
      customer: 'Tom Brown', 
      product: 'Laptop Stand', 
      amount: 29.99, 
      status: 'Pending', 
      date: '2024-02-11' 
    }
  ]);
  const [modal, setModal] = useState({ open: false, type: null, order: null });
  const [notification, setNotification] = useState(null);

  // Filter state
  const [filter, setFilter] = useState({ status: '', dateRange: '', amountRange: '' });
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  // Add/Edit Order form state
  const [form, setForm] = useState({ customer: '', product: '', amount: '', status: 'Pending', date: '' });

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.product.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filter.status ? order.status === filter.status : true;
    const matchesDateRange = filter.dateRange ? 
      (filter.dateRange === 'Today' ? order.date === new Date().toISOString().slice(0, 10) :
       filter.dateRange === 'This Week' ? new Date(order.date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) :
       filter.dateRange === 'This Month' ? new Date(order.date) >= new Date(new Date().getFullYear(), new Date().getMonth(), 1) : true) : true;
    const matchesAmountRange = filter.amountRange ? 
      (filter.amountRange === 'Under $50' ? order.amount < 50 :
       filter.amountRange === '$50-$100' ? order.amount >= 50 && order.amount <= 100 :
       filter.amountRange === '$100-$200' ? order.amount >= 100 && order.amount <= 200 :
       filter.amountRange === 'Over $200' ? order.amount > 200 : true) : true;
    return matchesSearch && matchesStatus && matchesDateRange && matchesAmountRange;
  });

  const openAddModal = () => {
    setForm({ customer: '', product: '', amount: '', status: 'Pending', date: new Date().toISOString().slice(0, 10) });
    setModal({ open: true, type: 'add', order: null });
  };

  const openEditModal = (order) => {
    setForm({ 
      customer: order.customer, 
      product: order.product, 
      amount: order.amount.toString(), 
      status: order.status, 
      date: order.date 
    });
    setModal({ open: true, type: 'edit', order });
  };

  const openDeleteModal = (order) => {
    setModal({ open: true, type: 'delete', order });
  };

  const openViewModal = (order) => {
    setModal({ open: true, type: 'view', order });
  };

  const handleAddOrder = (e) => {
    e.preventDefault();
    if (!form.customer || !form.product || !form.amount) return;
    setOrders([
      ...orders,
      {
        id: `#ORD-${String(orders.length + 1).padStart(3, '0')}`,
        customer: form.customer,
        product: form.product,
        amount: parseFloat(form.amount),
        status: form.status,
        date: form.date
      }
    ]);
    setModal({ open: false, type: null, order: null });
    setNotification({ type: 'success', message: 'Order added successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleEditOrder = (e) => {
    e.preventDefault();
    if (!form.customer || !form.product || !form.amount) return;
    setOrders(orders.map(o =>
      o.id === modal.order.id
        ? { 
            ...o, 
            customer: form.customer, 
            product: form.product, 
            amount: parseFloat(form.amount), 
            status: form.status,
            date: form.date
          }
        : o
    ));
    setModal({ open: false, type: null, order: null });
    setNotification({ type: 'success', message: 'Order updated successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const handleDeleteOrder = () => {
    setOrders(orders.filter(o => o.id !== modal.order.id));
    setModal({ open: false, type: null, order: null });
    setNotification({ type: 'success', message: 'Order deleted successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered':
        return <CheckCircle size={16} className="text-green-500" />;
      case 'Shipped':
        return <Truck size={16} className="text-blue-500" />;
      case 'Processing':
        return <Package size={16} className="text-yellow-500" />;
      case 'Pending':
        return <Clock size={16} className="text-gray-500" />;
      default:
        return <Clock size={16} className="text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return 'badge-success';
      case 'Shipped':
        return 'badge-primary';
      case 'Processing':
        return 'badge-warning';
      case 'Pending':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Orders</h2>
          <p className="text-gray-500">Manage and track your orders</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Order
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[2000] px-4 py-2 rounded-lg shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      {/* Add Order Modal */}
      <Modal open={modal.open && modal.type === 'add'} onClose={() => setModal({ open: false, type: null, order: null })} title="Add Order">
        <form onSubmit={handleAddOrder} className="space-y-4">
          <div>
            <label className="form-label">Customer Name</label>
            <input className="form-input" value={form.customer} onChange={e => setForm(f => ({ ...f, customer: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Product</label>
            <input className="form-input" value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} required />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="form-label">Amount</label>
              <input className="form-input" type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
            </div>
            <div className="flex-1">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, order: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </Modal>

      {/* Edit Order Modal */}
      <Modal open={modal.open && modal.type === 'edit'} onClose={() => setModal({ open: false, type: null, order: null })} title="Edit Order">
        <form onSubmit={handleEditOrder} className="space-y-4">
          <div>
            <label className="form-label">Customer Name</label>
            <input className="form-input" value={form.customer} onChange={e => setForm(f => ({ ...f, customer: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Product</label>
            <input className="form-input" value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} required />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="form-label">Amount</label>
              <input className="form-input" type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
            </div>
            <div className="flex-1">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, order: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* Delete Order Modal */}
      <Modal open={modal.open && modal.type === 'delete'} onClose={() => setModal({ open: false, type: null, order: null })} title="Delete Order">
        <div className="mb-6">Are you sure you want to delete order <b>{modal.order?.id}</b>?</div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, order: null })}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteOrder}>Delete</button>
        </div>
      </Modal>

      {/* View Order Modal */}
      <Modal open={modal.open && modal.type === 'view'} onClose={() => setModal({ open: false, type: null, order: null })} title="Order Details">
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-2">
            <span className="font-mono font-semibold text-lg">{modal.order?.id}</span>
            <span className={`badge ${getStatusBadge(modal.order?.status)}`}>{modal.order?.status}</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-gray-500 text-xs mb-1">Customer</div>
              <div className="font-medium">{modal.order?.customer}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs mb-1">Product</div>
              <div className="font-medium">{modal.order?.product}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs mb-1">Amount</div>
              <div className="font-semibold text-green-600">${modal.order?.amount}</div>
            </div>
            <div>
              <div className="text-gray-500 text-xs mb-1">Date</div>
              <div>{modal.order?.date}</div>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, order: null })}>Close</button>
          </div>
        </div>
      </Modal>

      {/* Filter Modal */}
      <Modal open={filterModalOpen} onClose={() => setFilterModalOpen(false)} title="Filter Orders">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); setFilterModalOpen(false); }}>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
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
          <div>
            <label className="form-label">Amount Range</label>
            <select className="form-select" value={filter.amountRange} onChange={e => setFilter(f => ({ ...f, amountRange: e.target.value }))}>
              <option value="">All Amounts</option>
              <option value="Under $50">Under $50</option>
              <option value="$50-$100">$50-$100</option>
              <option value="$100-$200">$100-$200</option>
              <option value="Over $200">Over $200</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setFilterModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Apply</button>
          </div>
        </form>
      </Modal>

      {/* Filters and Search */}
      <div className="card mb-6">
        <div className="flex items-center justify-between">
          <div className="search-input">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-secondary${filter.status || filter.dateRange || filter.amountRange ? ' border-blue-500 text-blue-700' : ''}`} onClick={() => setFilterModalOpen(true)}>
              <Filter size={16} />
              Filter
              {(filter.status || filter.dateRange || filter.amountRange) && <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">Active</span>}
            </button>
            {(filter.status || filter.dateRange || filter.amountRange) && (
              <button className="btn btn-secondary" onClick={() => setFilter({ status: '', dateRange: '', amountRange: '' })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order.id}>
                <td className="font-mono font-medium">{order.id}</td>
                <td>{order.customer}</td>
                <td>{order.product}</td>
                <td className="font-semibold">${order.amount}</td>
                <td>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(order.status)}
                    <span className={`badge ${getStatusBadge(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </td>
                <td>{order.date}</td>
                <td>
                  <div className="flex gap-2">
                    <button className="action-btn action-btn-edit" onClick={() => openEditModal(order)}>
                      <Edit size={14} />
                    </button>
                    <button className="action-btn action-btn-delete" onClick={() => openDeleteModal(order)}>
                      <Trash2 size={14} />
                    </button>
                    <button className="action-btn action-btn-edit" onClick={() => openViewModal(order)}>
                      <Eye size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <Package size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
          <button className="btn btn-primary" onClick={() => { setSearchTerm(''); setFilter({ status: '', dateRange: '', amountRange: '' }); }}>
            Clear Filters
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-4 mt-6">
        <div className="stats-card">
          <div className="stats-value">{orders.length}</div>
          <div className="stats-label">Total Orders</div>
        </div>
        <div className="stats-card success">
          <div className="stats-value">
            ${orders.reduce((sum, order) => sum + order.amount, 0).toFixed(2)}
          </div>
          <div className="stats-label">Total Revenue</div>
        </div>
        <div className="stats-card warning">
          <div className="stats-value">
            {orders.filter(order => order.status === 'Delivered').length}
          </div>
          <div className="stats-label">Delivered</div>
        </div>
        <div className="stats-card danger">
          <div className="stats-value">
            {orders.filter(order => order.status === 'Pending').length}
          </div>
          <div className="stats-label">Pending</div>
        </div>
      </div>
    </div>
  );
} 