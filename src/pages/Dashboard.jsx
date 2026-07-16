import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Package, 
  ShoppingCart, 
  DollarSign,
  Activity,
  Calendar
} from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    {
      title: 'Total Users',
      value: '2,847',
      change: '+12.5%',
      isPositive: true,
      icon: Users,
      color: 'primary'
    },
    {
      title: 'Total Products',
      value: '1,234',
      change: '+8.2%',
      isPositive: true,
      icon: Package,
      color: 'success'
    },
    {
      title: 'Total Orders',
      value: '892',
      change: '-2.1%',
      isPositive: false,
      icon: ShoppingCart,
      color: 'warning'
    },
    {
      title: 'Revenue',
      value: '$45,678',
      change: '+15.3%',
      isPositive: true,
      icon: DollarSign,
      color: 'danger'
    }
  ];

  const recentActivity = [
    { id: 1, user: 'John Doe', action: 'placed an order', time: '2 minutes ago', type: 'order' },
    { id: 2, user: 'Jane Smith', action: 'registered', time: '5 minutes ago', type: 'user' },
    { id: 3, user: 'Mike Johnson', action: 'updated profile', time: '10 minutes ago', type: 'profile' },
    { id: 4, user: 'Sarah Wilson', action: 'made a purchase', time: '15 minutes ago', type: 'order' },
    { id: 5, user: 'Tom Brown', action: 'left a review', time: '20 minutes ago', type: 'review' }
  ];

  // Demo data for monthly revenue
  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Revenue ($)',
        data: [3200, 4200, 3800, 5000, 6100, 7000, 8000, 7500, 6900, 7200, 8100, 9000],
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
      y: { beginAtZero: true, ticks: { stepSize: 2000 } },
    },
  };

  return (
    <div className="fade-in">
      {/* Stats Cards */}
      <div className="grid grid-4 mb-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stats-card">
              <div className="flex justify-between items-start">
                <div>
                  <div className="stats-value">{stat.value}</div>
                  <div className="stats-label">{stat.title}</div>
                  <div className={`stats-change ${stat.isPositive ? 'positive' : 'negative'}`}>
                    {stat.isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg" style={{ 
                  background: stat.color === 'primary' ? 'rgba(102, 126, 234, 0.1)' :
                             stat.color === 'success' ? 'rgba(67, 233, 123, 0.1)' :
                             stat.color === 'warning' ? 'rgba(255, 206, 86, 0.1)' :
                             'rgba(245, 87, 108, 0.1)'
                }}>
                  <Icon size={24} style={{ 
                    color: stat.color === 'primary' ? '#667eea' :
                           stat.color === 'success' ? '#43e97b' :
                           stat.color === 'warning' ? '#ffce56' :
                           '#f5576c'
                  }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-2 gap-6 mb-6">
        {/* Revenue Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3>Monthly Revenue</h3>
            <button className="btn btn-secondary">
              <Calendar size={16} />
              Last 12 Months
            </button>
          </div>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <Bar data={revenueData} options={revenueOptions} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3>Recent Activity</h3>
            <button className="btn btn-secondary">
              <Activity size={16} />
              View All
            </button>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'order' ? 'bg-green-500' :
                  activity.type === 'user' ? 'bg-blue-500' :
                  activity.type === 'profile' ? 'bg-yellow-500' : 'bg-purple-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.user}</p>
                  <p className="text-xs text-gray-500">{activity.action}</p>
                </div>
                <span className="text-xs text-gray-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card mt-4">
        <h3 className="mb-4">Quick Actions</h3>
        <div className="grid grid-4 gap-3">
          <button className="btn btn-primary" onClick={() => navigate('/users')}>
            <Users size={16} />
            Add User
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/products')}>
            <Package size={16} />
            Add Product
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/orders')}>
            <ShoppingCart size={16} />
            View Orders
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/reports')}>
            <Activity size={16} />
            View Reports
          </button>
        </div>
      </div>
    </div>
  );
} 