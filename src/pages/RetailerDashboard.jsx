import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  ShoppingCart, Package, Clock, CheckCircle2, ArrowRight, 
  Info, CreditCard, History, LayoutDashboard, Search, 
  ChevronDown, Store, Factory, ShieldCheck, Truck, Plus 
} from 'lucide-react';

const RetailerDashboard = () => {
  const { user, products, orders, createOrder, updateOrderStatus, history, account } = useAppContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProductName, setSelectedProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Filter orders by both local ID and wallet address for robustness
  const myOrders = orders.filter(o => 
    o.retailerId.toLowerCase() === user.id.toLowerCase() || 
    (account && o.retailerId.toLowerCase() === account.toLowerCase())
  );
  const selectedProduct = products.find(p => p.name === selectedProductName);
  const totalPrice = selectedProduct ? selectedProduct.price * (parseInt(quantity) || 0) : 0;

  // Full 8-Step Pipeline
  const pipelineSteps = [
    'Retailer Requested',
    'Forwarded to Manufacturer',
    'Raw Material Requested',
    'Raw Material Received',
    'Manufacturing',
    'Product Received by Distributor',
    'Delivered to Retailer',
    'Final Receipt Verified'
  ];

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!selectedProductName || quantity < 1) return;
    createOrder(selectedProductName, user.id, quantity);
    setSelectedProductName('');
    setQuantity(1);
  };

  // Improved helper for step log lookup (uses partial match for robustness)
  const getStepLog = (orderId, stepName) => {
    return (history || []).find(h => 
      h.orderId === orderId && 
      (h.action === stepName || h.action.includes(stepName) || stepName.includes(h.action))
    );
  };

  // Filter for history tab
  const filteredHistory = myOrders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 gap-8">
        {[
          { id: 'dashboard', label: 'Order Center', icon: LayoutDashboard },
          { id: 'history', label: 'System History', icon: History },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setSelectedOrder(null); }}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-bold transition-all ${
              activeTab === tab.id 
                ? 'border-purple-600 text-purple-600' 
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' ? (
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* New Inventory Request */}
          <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <ShoppingCart className="text-purple-600 w-6 h-6" />
              <h2 className="text-xl font-bold">New Inventory Request</h2>
            </div>
            <form onSubmit={handlePlaceOrder} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase">Select Product</label>
                  <select 
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 appearance-none bg-white"
                    value={selectedProductName}
                    onChange={(e) => setSelectedProductName(e.target.value)}
                    required
                  >
                    <option value="">Choose a product...</option>
                    {products.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase">Quantity (Mandatory)</label>
                  <input type="number" min="1" required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                  />
                </div>
              </div>
              {selectedProduct && (
                <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white rounded-xl shadow-sm"><CreditCard className="text-purple-600 w-6 h-6" /></div>
                    <div>
                      <p className="text-xs font-bold text-purple-400 uppercase">Pricing Breakdown</p>
                      <p className="text-lg font-medium text-gray-700">₹{selectedProduct.price} <span className="text-sm text-gray-400">per unit</span></p>
                    </div>
                  </div>
                  <div className="text-center md:text-right">
                    <p className="text-xs font-bold text-purple-400 uppercase">Net Total Price</p>
                    <p className="text-3xl font-extrabold text-purple-700">₹{totalPrice.toLocaleString()}</p>
                  </div>
                  <button type="submit" className="w-full md:w-auto px-10 py-4 bg-purple-600 text-white rounded-xl font-bold text-lg hover:bg-purple-700 transition-all shadow-lg shadow-purple-200 flex items-center justify-center gap-2">
                    Place Order <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </form>
          </section>

          {/* Manage Active Requests */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <Plus className="text-purple-600 w-6 h-6" />
              <h2 className="text-xl font-bold">Manage Active Requests</h2>
            </div>
            {myOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 py-20 text-center text-gray-400 italic">No orders yet.</div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {myOrders.filter(o => o.status !== 'Final Receipt Verified').map(order => (
                  <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden border-l-4 border-purple-600 p-6 flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <span className="text-xs font-bold text-gray-400 uppercase">Tracking ID</span>
                      <h4 className="font-mono font-bold text-gray-900">{order.id}</h4>
                      <p className="text-sm text-gray-600">{order.product} (x{order.quantity})</p>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-400 uppercase">Status</span>
                      <p className="text-sm font-extrabold text-purple-700">{order.status}</p>
                    </div>
                    {order.status === 'Delivered to Retailer' && (
                      <button onClick={() => updateOrderStatus(order.id, 'Final Receipt Verified', 'Retailer')}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all active:scale-95">
                        Verify Receipt
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input placeholder="Filter History by Order ID..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 outline-none"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="space-y-4">
            {filteredHistory.map((order) => {
              const isSelected = selectedOrder === order.id;
              return (
                <div key={order.id} className={`bg-white border rounded-2xl overflow-hidden transition-all ${isSelected ? 'border-purple-500 shadow-lg' : 'border-gray-100'}`}>
                  <div onClick={() => setSelectedOrder(isSelected ? null : order.id)}
                    className="p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Package className="w-6 h-6" /></div>
                      <div>
                        <h4 className="font-bold text-gray-900">{order.product} (x{order.quantity})</h4>
                        <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Order ID: {order.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right mr-4">
                        <p className="text-xs font-bold text-gray-400 uppercase">Value</p>
                        <p className="text-sm font-bold text-purple-700">₹{order.totalPrice.toLocaleString()}</p>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isSelected ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                  {isSelected && (
                    <div className="p-8 bg-purple-50/30 border-t border-purple-50 overflow-x-auto">
                      <div className="flex flex-row min-w-[1100px] justify-between relative pb-8">
                        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 -z-0"></div>
                        {pipelineSteps.map((step, idx) => {
                          const log = getStepLog(order.id, step);
                          const isDone = order.steps.includes(step);
                          const isCurrent = order.status === step;
                          return (
                            <div key={idx} className="flex flex-col items-center gap-2 relative z-10 flex-1 px-2">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-500 ${
                                isDone ? 'bg-purple-600 border-purple-600 text-white shadow-md' : 
                                isCurrent ? 'bg-white border-purple-600 text-purple-600 animate-pulse shadow-lg scale-110' : 
                                'bg-white border-gray-200 text-gray-300'
                              }`}>
                                {isDone ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                              </div>
                              <div className="text-center space-y-1.5 min-h-[120px]">
                              <p className={`text-[9px] font-bold leading-tight uppercase max-w-[110px] mx-auto ${isDone || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>
                                {step.replace('Final Receipt Verified', 'Verified')}
                              </p>
                              {log ? (
                                <div className="animate-in fade-in zoom-in-95 duration-700">
                                  <span className="text-[8px] font-extrabold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded-full uppercase tracking-tighter">
                                    {log.role}
                                  </span>
                                  <div className="mt-1 flex flex-col items-center">
                                    <p className="text-[8px] text-gray-500 font-mono leading-none">{log.timestamp.split(', ')[1]}</p>
                                    <p className="text-[8px] text-gray-400 font-mono leading-none mt-0.5">{log.timestamp.split(', ')[0]}</p>
                                  </div>
                                  {log.actor && (
                                    <p className="text-[7px] text-blue-500 font-mono mt-2 truncate w-24 mx-auto" title={log.actor}>
                                      Verified: {log.actor.substring(0, 6)}...{log.actor.substring(log.actor.length - 4)}
                                    </p>
                                  )}
                                </div>
                              ) : (                                  <div className="h-6 flex items-center justify-center">
                                    <span className="w-1 h-1 bg-gray-200 rounded-full"></span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RetailerDashboard;
