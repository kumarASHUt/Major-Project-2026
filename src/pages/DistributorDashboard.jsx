import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  Truck, ArrowRight, FileText, CheckCircle2, Clock, MapPin, 
  History, LayoutDashboard, Search, Filter, ChevronDown, 
  Store, Factory, ShieldCheck, Plus, Package, CheckCircle
} from 'lucide-react';

const DistributorDashboard = () => {
  const { orders, updateOrderStatus, history, registeredUsers } = useAppContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRetailer, setFilterRetailer] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Dashboard specific filters
  const pendingRequests = orders.filter(o => o.status === 'Retailer Requested');
  const inboundShipments = orders.filter(o => o.status === 'Product Received by Distributor');

  // Full Pipeline Steps including the missing ones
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

  // Get unique orders for the history tab
  const uniqueOrderHistory = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterRetailer ? order.retailerId === filterRetailer : true;
    return matchesSearch && matchesFilter;
  });

  // Helper to find specific history log for a step
  const getStepLog = (orderId, stepName) => {
    return history.find(h => h.orderId === orderId && h.action.includes(stepName));
  };

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 gap-8">
        {[
          { id: 'dashboard', label: 'Logistics Dashboard', icon: LayoutDashboard },
          { id: 'history', label: 'System History', icon: History },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setSelectedOrder(null); }}
            className={`flex items-center gap-2 py-4 px-2 border-b-2 font-bold transition-all ${
              activeTab === tab.id 
                ? 'border-blue-600 text-blue-600' 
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="text-orange-600 w-6 h-6" />
                <h2 className="text-xl font-bold text-gray-800">Retailer Requests</h2>
              </div>
              {pendingRequests.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-dashed border-gray-200 text-center text-gray-400">No new requests.</div>
              ) : (
                pendingRequests.map(order => (
                  <div key={order.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest">Incoming</span>
                        <h3 className="font-mono font-bold text-gray-900">{order.id}</h3>
                        <p className="text-sm text-gray-500">{order.product} (x{order.quantity})</p>
                      </div>
                      <button onClick={() => updateOrderStatus(order.id, 'Forwarded to Manufacturer', 'Distributor')} className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold hover:bg-orange-700 flex items-center gap-2 transition-all active:scale-95">
                        Forward to Manu. <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-400"><MapPin className="w-3 h-3" /><span>From: {order.retailerId}</span></div>
                  </div>
                ))
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <Truck className="text-blue-600 w-6 h-6" />
                <h2 className="text-xl font-bold text-gray-800">Shipment Fulfillment</h2>
              </div>
              {inboundShipments.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-dashed border-gray-200 text-center text-gray-400">No deliveries ready.</div>
              ) : (
                inboundShipments.map(order => (
                  <div key={order.id} className="bg-white p-6 rounded-2xl border-blue-100 border-2 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Ready</span>
                        <h3 className="font-mono font-bold text-gray-900">{order.id}</h3>
                        <p className="text-sm text-gray-500 font-bold">{order.product} (x{order.quantity})</p>
                      </div>
                      <button onClick={() => updateOrderStatus(order.id, 'Delivered to Retailer', 'Distributor')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 flex items-center gap-2 transition-all active:scale-95">
                        Ship to Retailer <Truck className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-lg flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-700 flex items-center gap-1"><FileText className="w-3 h-3" /> Invoice #INV-{order.id.split('-')[1]}</span>
                      <span className="text-xs font-bold text-blue-800">₹{order.totalPrice.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <input 
                placeholder="Filter by Order ID..." 
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <select className="pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 appearance-none bg-white font-medium" value={filterRetailer} onChange={e => setFilterRetailer(e.target.value)}>
                <option value="">All Retailers</option>
                {registeredUsers.filter(u => u.role === 'Retailer').map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.id})</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-3 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-4">
            {uniqueOrderHistory.map((order) => {
              const isSelected = selectedOrder === order.id;
              
              return (
                <div key={order.id} className={`bg-white border rounded-2xl overflow-hidden transition-all ${isSelected ? 'border-blue-500 shadow-lg' : 'border-gray-100'}`}>
                  {/* Order Summary Row */}
                  <div 
                    onClick={() => setSelectedOrder(isSelected ? null : order.id)}
                    className="p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                        <Package className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{order.product} (x{order.quantity})</h4>
                        <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Order ID: {order.id}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs font-bold text-gray-400 uppercase">Current Phase</p>
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${order.status.includes('Verified') || order.status.includes('Delivered') ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                          {order.status}
                        </span>
                      </div>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isSelected ? 'rotate-180' : ''}`} />
                    </div>
                  </div>

                  {/* Expanded Pipeline Detail */}
                  {isSelected && (
                    <div className="p-8 bg-blue-50/30 border-t border-blue-50 overflow-x-auto">
                      <div className="flex flex-row min-w-[1000px] justify-between relative pb-8">
                        {/* Connecting Line */}
                        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 -z-0"></div>
                        
                        {pipelineSteps.map((step, idx) => {
                          const log = getStepLog(order.id, step);
                          const isDone = order.steps.includes(step);
                          const isCurrent = order.status === step;
                          
                          return (
                            <div key={idx} className="flex flex-col items-center gap-2 relative z-10 flex-1 px-2">
                              {/* Icon Circle */}
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-500 ${
                                isDone ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 
                                isCurrent ? 'bg-white border-blue-600 text-blue-600 animate-pulse shadow-lg scale-110' : 
                                'bg-white border-gray-200 text-gray-300'
                              }`}>
                                {isDone ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                              </div>
                              
                              {/* Text Info */}
                              <div className="text-center space-y-1.5 min-h-[120px]">
                                <p className={`text-[9px] font-bold leading-tight uppercase max-w-[110px] mx-auto ${isDone || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>
                                  {step.replace('Product Received by Distributor', 'With Distributor')}
                                </p>

                                {log ? (
                                  <div className="animate-in fade-in zoom-in-95 duration-700">
                                    <span className="text-[8px] font-extrabold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-full uppercase tracking-tighter">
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

const ActivityIcon = ({ role }) => {
  if (role === 'Retailer') return <Store className="w-4 h-4" />;
  if (role === 'Manufacturer') return <Factory className="w-4 h-4" />;
  if (role === 'Supplier') return <ShieldCheck className="w-4 h-4" />;
  if (role === 'Distributor') return <Truck className="w-4 h-4" />;
  return <Plus className="w-4 h-4" />;
};

export default DistributorDashboard;
