import React, { useState, useEffect } from 'react';
import { LayoutGrid, ClipboardList, Plus, Trash2, Edit3, Check, X, Loader2, RefreshCw } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { api } from '../utils/api';

export const RestaurantDashboard = ({ onCartToggle }) => {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' or 'menu'
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states for menu CRUD
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null); // null means adding new item
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImage, setFormImage] = useState('/assets/burger.png');

  // Seed restaurant ID
  const restaurantId = 1;

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch menu
      const menu = await api.get(`/restaurants/${restaurantId}/menu`);
      setMenuItems(menu);

      // Fetch orders
      const ordersList = await api.get(`/restaurants/${restaurantId}/orders`);
      setOrders(ordersList);
    } catch (err) {
      setError(err.message || 'Failed to load restaurant data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setFormName('');
    setFormPrice('');
    setFormDescription('');
    setFormImage('/assets/burger.png');
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormPrice(item.price);
    setFormDescription(item.description || '');
    setFormImage(item.image_path);
    setIsModalOpen(true);
  };

  // Handle Form Submit (Add or Edit)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formPrice) return;

    try {
      const payload = {
        name: formName.trim(),
        price: Number(formPrice),
        description: formDescription.trim(),
        image_path: formImage,
      };

      if (editingItem) {
        // Edit API call
        const updated = await api.put(`/menu-items/${editingItem.id}`, payload);
        setMenuItems(menuItems.map((item) => (item.id === editingItem.id ? updated : item)));
        alert('Menu item updated successfully!');
      } else {
        // Add API call
        const created = await api.post(`/restaurants/${restaurantId}/menu`, payload);
        setMenuItems([...menuItems, created]);
        alert('Menu item created successfully!');
      }
      setIsModalOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to process request.');
    }
  };

  // Delete Menu Item
  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await api.delete(`/menu-items/${itemId}`);
      setMenuItems(menuItems.filter((item) => item.id !== itemId));
      alert('Item deleted.');
    } catch (err) {
      alert(err.message || 'Failed to delete item.');
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const updated = await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      alert(err.message || 'Failed to update order status.');
    }
  };

  // Filter pending/active orders
  const pendingOrders = orders.filter((o) => o.status === 'Pending');
  const preparingOrders = orders.filter((o) => o.status === 'Preparing');
  const deliveringOrders = orders.filter((o) => o.status === 'Delivering');
  const pastOrders = orders.filter((o) => o.status === 'Delivered' || o.status === 'Rejected');

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar onCartToggle={onCartToggle} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        
        {/* Dashboard Title & Tabs Navigation */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Manage Your Business
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase font-bold tracking-widest">
              Restaurant Partner Portal • Burger Bistro
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs border transition-colors ${
                activeTab === 'orders'
                  ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                  : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Orders ({pendingOrders.length + preparingOrders.length})</span>
            </button>
            
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-bold text-xs border transition-colors ${
                activeTab === 'menu'
                  ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                  : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Menu Manager</span>
            </button>

            <button
              onClick={fetchData}
              className="p-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Global Loading / Error */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
            <p className="text-sm text-gray-500 font-medium">Fetching details...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-150 text-red-650 px-6 py-5 rounded-2xl max-w-2xl mx-auto text-sm text-center">
            {error}
          </div>
        ) : (
          <>
            {/* Orders Panel Tab */}
            {activeTab === 'orders' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Active/Incoming Orders List */}
                <div className="lg:col-span-8 space-y-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
                    <span>Active Orders</span>
                  </h3>

                  {pendingOrders.length === 0 && preparingOrders.length === 0 && deliveringOrders.length === 0 ? (
                    <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl p-10 text-center space-y-2">
                      <p className="text-3xl">☕</p>
                      <h4 className="text-base font-bold text-gray-900 dark:text-white">All caught up!</h4>
                      <p className="text-xs text-gray-500">There are no pending or active customer orders right now.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Section: Incoming Pending */}
                      {pendingOrders.map((o) => (
                        <div key={o.id} className="bg-white dark:bg-gray-900 border border-orange-200 dark:border-orange-950/40 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="space-y-3 flex-grow">
                            <div className="flex items-center space-x-2.5">
                              <span className="bg-orange-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">
                                New Order
                              </span>
                              <span className="text-sm font-bold text-gray-900 dark:text-white">Order #{o.id}</span>
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                              <p className="font-bold text-gray-700 dark:text-gray-200">
                                Address: <span className="font-semibold">{o.delivery_address}</span>
                              </p>
                              <p>Phone: <span className="font-semibold">{o.delivery_phone}</span></p>
                            </div>
                          </div>

                          <div className="flex items-center space-x-3.5 flex-shrink-0 self-end md:self-center">
                            <button
                              onClick={() => handleUpdateOrderStatus(o.id, 'Rejected')}
                              className="px-3.5 py-2 border border-red-200 text-red-500 hover:bg-red-50 rounded-xl text-xs font-bold transition-colors flex items-center space-x-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                            <button
                              onClick={() => handleUpdateOrderStatus(o.id, 'Preparing')}
                              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center space-x-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Accept</span>
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Section: Preparing Orders */}
                      {preparingOrders.map((o) => (
                        <div key={o.id} className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="space-y-3 flex-grow">
                            <div className="flex items-center space-x-2.5">
                              <span className="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">
                                Preparing
                              </span>
                              <span className="text-sm font-bold text-gray-900 dark:text-white">Order #{o.id}</span>
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-300">
                              <p className="font-bold">Address: <span className="font-semibold">{o.delivery_address}</span></p>
                              <p className="mt-1">Phone: <span className="font-semibold">{o.delivery_phone}</span></p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleUpdateOrderStatus(o.id, 'Delivering')}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors self-end md:self-center flex items-center space-x-1"
                          >
                            <span>Send to Delivery</span>
                          </button>
                        </div>
                      ))}

                      {/* Section: Delivering Orders */}
                      {deliveringOrders.map((o) => (
                        <div key={o.id} className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="space-y-3 flex-grow">
                            <div className="flex items-center space-x-2.5">
                              <span className="bg-blue-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">
                                Out for Delivery
                              </span>
                              <span className="text-sm font-bold text-gray-900 dark:text-white">Order #{o.id}</span>
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-300">
                              <p className="font-bold">Address: <span className="font-semibold">{o.delivery_address}</span></p>
                              <p className="mt-1">Phone: <span className="font-semibold">{o.delivery_phone}</span></p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleUpdateOrderStatus(o.id, 'Delivered')}
                            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition-colors self-end md:self-center flex items-center space-x-1"
                          >
                            <span>Mark as Delivered</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Past Orders History Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Orders Log</h3>
                  {pastOrders.length === 0 ? (
                    <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 rounded-3xl p-6 text-center text-xs text-gray-400">
                      No order log history yet.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                      {pastOrders.map((o) => (
                        <div key={o.id} className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-100 dark:border-gray-800 shadow-sm flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-gray-900 dark:text-white">Order #{o.id}</p>
                            <p className="text-[10px] text-gray-450 mt-0.5">${Number(o.total_price).toFixed(2)}</p>
                          </div>

                          <span className={`px-2.5 py-1 rounded-full font-bold text-[9px] uppercase tracking-wider ${
                            o.status === 'Delivered' 
                              ? 'bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400' 
                              : 'bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400'
                          }`}>
                            {o.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Menu Manager Tab */}
            {activeTab === 'menu' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Menu Items</h3>
                  <button
                    onClick={openAddModal}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2.5 px-4 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center space-x-1.5 text-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Menu Item</span>
                  </button>
                </div>

                {menuItems.length === 0 ? (
                  <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl p-12 text-center text-sm text-gray-500">
                    Your menu is currently empty. Click "Add Menu Item" to get started!
                  </div>
                ) : (
                  <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-150 dark:border-gray-800 font-bold text-xs text-gray-500 uppercase tracking-wider">
                            <th className="p-4 sm:p-5">Dish details</th>
                            <th className="p-4 sm:p-5">Price</th>
                            <th className="p-4 sm:p-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {menuItems.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-850/40">
                              <td className="p-4 sm:p-5">
                                <div className="flex items-center space-x-3.5">
                                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                    <img src={item.image_path} alt={item.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-bold text-gray-900 dark:text-white truncate">{item.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-sm mt-0.5">{item.description}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 sm:p-5 font-bold text-orange-500">${Number(item.price).toFixed(2)}</td>
                              <td className="p-4 sm:p-5 text-right">
                                <div className="inline-flex items-center space-x-2">
                                  <button
                                    onClick={() => openEditModal(item)}
                                    className="p-2 text-gray-500 hover:text-orange-500 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    title="Edit"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-2 text-gray-400 hover:text-red-500 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                                    title="Delete"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Add / Edit Menu Item Dialog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          {/* Overlay */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />

          {/* Dialog Container */}
          <div className="relative bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl z-10 space-y-6">
            <h3 className="text-lg font-black text-gray-900 dark:text-white tracking-tight border-b border-gray-100 dark:border-gray-800 pb-3">
              {editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bacon Double Cheeseburger"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-750 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 10.99"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-750 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows="3"
                  placeholder="Describe the dish ingredients, allergens, etc."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-250 dark:border-gray-750 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900 dark:text-white"
                />
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-gray-250 dark:border-gray-750 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
