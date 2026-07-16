import React, { useState, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Filter, 
  Eye 
} from 'lucide-react';
import Modal from '../components/Modal';

export default function Products() {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([
    { id: 1, name: 'iPhone 15 Pro', category: 'Smartphone', price: 12990000, stock: 12, status: 'Active', added: '2024-01-15' },
    { id: 2, name: 'MacBook Air M2', category: 'Laptop', price: 18990000, stock: 7, status: 'Active', added: '2024-01-20' },
    { id: 3, name: 'AirPods Pro', category: 'Accessories', price: 2990000, stock: 25, status: 'Inactive', added: '2024-01-10' },
    { id: 4, name: 'Samsung Galaxy S23', category: 'Smartphone', price: 9990000, stock: 15, status: 'Active', added: '2024-01-25' },
    { id: 5, name: 'Dell XPS 13', category: 'Laptop', price: 15990000, stock: 5, status: 'Active', added: '2024-02-01' },
  ]);
  const [modal, setModal] = useState({ open: false, type: null, product: null });
  const [notification, setNotification] = useState(null);

  // Dropdown state and ref
  const [dropdownOpenId, setDropdownOpenId] = useState(null);
  const dropdownRefs = useRef({});

  // Filter state
  const [filter, setFilter] = useState({ category: '', status: '', price: '' });
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filter.category ? product.category === filter.category : true;
    const matchesStatus = filter.status ? product.status === filter.status : true;
    const matchesPrice = filter.price ?
      (filter.price === 'Under 5M' ? product.price < 5000000 :
       filter.price === '5M-10M' ? product.price >= 5000000 && product.price <= 10000000 :
       filter.price === 'Over 10M' ? product.price > 10000000 : true) : true;
    return matchesSearch && matchesCategory && matchesStatus && matchesPrice;
  });

  // Add/Edit Product form state
  const [form, setForm] = useState({ name: '', category: 'Smartphone', price: '', stock: '', status: 'Active' });

  // Open Add Modal
  const openAddModal = () => {
    setForm({ name: '', category: 'Smartphone', price: '', stock: '', status: 'Active' });
    setModal({ open: true, type: 'add', product: null });
  };

  // Open Edit Modal
  const openEditModal = (product) => {
    setForm({ name: product.name, category: product.category, price: product.price, stock: product.stock, status: product.status });
    setModal({ open: true, type: 'edit', product });
  };

  // Open Delete Modal
  const openDeleteModal = (product) => {
    setModal({ open: true, type: 'delete', product });
  };

  // Add Product
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) return;
    setProducts([
      ...products,
      {
        id: Date.now(),
        name: form.name,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status,
        added: new Date().toISOString().slice(0, 10)
      }
    ]);
    setModal({ open: false, type: null, product: null });
    setNotification({ type: 'success', message: 'Product added successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  // Edit Product
  const handleEditProduct = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock) return;
    setProducts(products.map(p =>
      p.id === modal.product.id
        ? { ...p, name: form.name, category: form.category, price: Number(form.price), stock: Number(form.stock), status: form.status }
        : p
    ));
    setModal({ open: false, type: null, product: null });
    setNotification({ type: 'success', message: 'Product updated successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  // Delete Product
  const handleDeleteProduct = () => {
    setProducts(products.filter(p => p.id !== modal.product.id));
    setModal({ open: false, type: null, product: null });
    setNotification({ type: 'success', message: 'Product deleted successfully!' });
    setTimeout(() => setNotification(null), 2000);
  };

  // View Details Modal state
  const [viewProduct, setViewProduct] = useState(null);

  // Handle click outside for dropdown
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
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const totalPages = Math.ceil(filteredProducts.length / pageSize);
  const paginatedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Products</h2>
          <p className="text-gray-500">Manage your products and inventory</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-[2000] px-4 py-2 rounded-lg shadow-lg text-white ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}

      {/* Add Product Modal */}
      <Modal open={modal.open && modal.type === 'add'} onClose={() => setModal({ open: false, type: null, product: null })} title="Add Product">
        <form onSubmit={handleAddProduct} className="space-y-4">
          <div>
            <label className="form-label">Product Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option>Smartphone</option>
              <option>Laptop</option>
              <option>Accessories</option>
            </select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="form-label">Price (so'm)</label>
              <input className="form-input" type="number" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
            </div>
            <div className="flex-1">
              <label className="form-label">Stock</label>
              <input className="form-input" type="number" min="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, product: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </Modal>

      {/* Edit Product Modal */}
      <Modal open={modal.open && modal.type === 'edit'} onClose={() => setModal({ open: false, type: null, product: null })} title="Edit Product">
        <form onSubmit={handleEditProduct} className="space-y-4">
          <div>
            <label className="form-label">Product Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option>Smartphone</option>
              <option>Laptop</option>
              <option>Accessories</option>
            </select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="form-label">Price (so'm)</label>
              <input className="form-input" type="number" min="0" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} required />
            </div>
            <div className="flex-1">
              <label className="form-label">Stock</label>
              <input className="form-input" type="number" min="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, product: null })}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      {/* Delete Product Modal */}
      <Modal open={modal.open && modal.type === 'delete'} onClose={() => setModal({ open: false, type: null, product: null })} title="Delete Product">
        <div className="mb-6">Are you sure you want to delete <b>{modal.product?.name}</b>?</div>
        <div className="flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, type: null, product: null })}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDeleteProduct}>Delete</button>
        </div>
      </Modal>

      {/* Filter Modal */}
      <Modal open={filterModalOpen} onClose={() => setFilterModalOpen(false)} title="Filter Products">
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); setFilterModalOpen(false); }}>
          <div>
            <label className="form-label">Category</label>
            <select className="form-select" value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))}>
              <option value="">All Categories</option>
              <option value="Smartphone">Smartphone</option>
              <option value="Laptop">Laptop</option>
              <option value="Accessories">Accessories</option>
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
            <label className="form-label">Price</label>
            <select className="form-select" value={filter.price} onChange={e => setFilter(f => ({ ...f, price: e.target.value }))}>
              <option value="">All Prices</option>
              <option value="Under 5M">Under 5M</option>
              <option value="5M-10M">5M-10M</option>
              <option value="Over 10M">Over 10M</option>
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
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-secondary${filter.category || filter.status || filter.price ? ' border-blue-500 text-blue-700' : ''}`} onClick={() => setFilterModalOpen(true)}>
              <Filter size={16} />
              Filter
              {(filter.category || filter.status || filter.price) && <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-xs">Active</span>}
            </button>
            {(filter.category || filter.status || filter.price) && (
              <button className="btn btn-secondary" onClick={() => setFilter({ category: '', status: '', price: '' })}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Added</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="user-avatar">{product.name.charAt(0)}</div>
                    <span className="font-medium">{product.name}</span>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>{product.price.toLocaleString()} so'm</td>
                <td>{product.stock}</td>
                <td>
                  <span className={`badge ${product.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{product.status}</span>
                </td>
                <td>{product.added}</td>
                <td>
                  <div className="flex gap-1">
                    <button className="action-btn action-btn-edit" onClick={() => openEditModal(product)}>
                      <Edit size={14} />
                    </button>
                    <button className="action-btn action-btn-delete" onClick={() => openDeleteModal(product)}>
                      <Trash2 size={14} />
                    </button>
                    <button className="action-btn action-btn-view" style={{color:'#6c63ff'}} onClick={() => setViewProduct(product)}>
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
        <p className="text-gray-500">Showing {(page-1)*pageSize+1}-{Math.min(page*pageSize, filteredProducts.length)} of {filteredProducts.length} products</p>
        <div className="flex gap-2">
          <button className="btn btn-secondary" disabled={page===1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Previous</button>
          {Array.from({length: totalPages}, (_,i)=>(
            <button key={i+1} className={`btn ${page===i+1?'btn-primary':'btn-secondary'}`} onClick={()=>setPage(i+1)}>{i+1}</button>
          ))}
          <button className="btn btn-secondary" disabled={page===totalPages||totalPages===0} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next</button>
        </div>
      </div>

      {/* View Details Modal */}
      <Modal open={!!viewProduct} onClose={() => setViewProduct(null)} title="Product Details">
        {viewProduct && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-2">
              <div className="user-avatar text-2xl w-16 h-16 flex items-center justify-center">{viewProduct.name.charAt(0)}</div>
              <div>
                <h3 className="font-semibold text-xl mb-1">{viewProduct.name}</h3>
                <div className="text-gray-500">{viewProduct.category}</div>
                <div className="flex gap-2 mt-1">
                  <span className="badge badge-primary">{viewProduct.category}</span>
                  <span className={`badge ${viewProduct.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{viewProduct.status}</span>
                </div>
                <div className="text-sm text-gray-400 mt-1">Added: {viewProduct.added}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-gray-500 text-xs mb-1">Price</div>
                <div className="font-medium">{viewProduct.price.toLocaleString()} so'm</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs mb-1">Stock</div>
                <div className="font-medium">{viewProduct.stock}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
} 