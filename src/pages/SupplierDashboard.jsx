import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  ShieldCheck, Box, Send, CheckCircle2, Clock, Truck, 
  History, LayoutDashboard, Search, Package, ChevronDown 
} from 'lucide-react';

const SupplierDashboard = () => {
  const { orders, updateOrderStatus, bom, history } = useAppContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const materialRequests = orders.filter(o => o.status === 'Raw Material Requested');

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

  const getMaterialsForProduct = (productName) => {
    const item = bom.find(b => b.product === productName);
    return item ? item.materials : [];
  };

  const getStepLog = (orderId, stepName) => {
    return (history || []).find(h => 
      h.orderId === orderId && 
      (h.action === stepName || h.action.includes(stepName) || stepName.includes(h.action))
    );
  };

  const filteredHistory = orders.filter(order => 
    order.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 gap-8">
        {[
          { id: 'dashboard', label: 'Material Requests', icon: LayoutDashboard },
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Box className="w-6 h-6" /></div>
              <div><p className="text-xs font-bold text-gray-400 uppercase">Total Inventory</p><p className="text-2xl font-bold text-gray-900">4,280 Units</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-xl"><Clock className="w-6 h-6" /></div>
              <div><p className="text-xs font-bold text-gray-400 uppercase">Pending Fulfilment</p><p className="text-2xl font-bold text-gray-900">{materialRequests.length} Requests</p></div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-green-50 text-green-600 rounded-xl"><ShieldCheck className="w-6 h-6" /></div>
              <div><p className="text-xs font-bold text-gray-400 uppercase">Trust Score</p><p className="text-2xl font-bold text-gray-900">99.9% Verified</p></div>
            </div>
          </div>

          <section className="space-y-6">
            <div className="flex items-center gap-3"><Truck className="text-blue-600 w-6 h-6" /><h2 className="text-xl font-bold">Incoming Material Requests</h2></div>
            {materialRequests.length === 0 ? (
              <div className="bg-white py-16 rounded-2xl border border-dashed border-gray-200 text-center">
                <Box className="w-12 h-12 mx-auto text-gray-200 mb-4" /><p className="text-gray-500 font-medium">No pending requests.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {materialRequests.map(order => {
                  const materials = getMaterialsForProduct(order.product);
                  return (
                    <div key={order.id} className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden border-l-4 border-blue-600">
                      <div className="p-6 flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2"><span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded">SUPPL-BATCH-{order.id.split('-')[1]}</span><span className="text-[10px] font-bold text-gray-400 uppercase">• Req ID: {order.id}</span></div>
                          <h3 className="text-xl font-bold text-gray-900 mb-4">Request for {order.product} (x{order.quantity})</h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{materials.map((m, i) => (<div key={i} className="flex flex-col p-3 bg-gray-50 rounded-xl border border-gray-100"><span className="text-[10px] font-bold text-gray-400 uppercase">{m.name}</span><span className="text-sm font-bold text-gray-900">Qty: {m.qty}</span></div>))}</div>
                        </div>
                        <div className="md:w-64 flex flex-col justify-center gap-3 bg-blue-50/30 p-4 rounded-xl border border-blue-50">
                          <div className="mb-2"><span className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Status</span><div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-600" /><span className="text-sm font-bold text-blue-900">Awaiting Fulfillment</span></div></div>
                          <button onClick={() => updateOrderStatus(order.id, 'Raw Material Received', 'Supplier')} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 flex items-center justify-center gap-2 transition-all active:scale-95"><Send className="w-4 h-4" /> Fulfill & Verify</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <input placeholder="Filter History by Order ID..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="space-y-4">
            {filteredHistory.map((order) => {
              const isSelected = selectedOrder === order.id;
              return (
                <div key={order.id} className={`bg-white border rounded-2xl overflow-hidden transition-all ${isSelected ? 'border-blue-500 shadow-lg' : 'border-gray-100'}`}>
                  <div onClick={() => setSelectedOrder(isSelected ? null : order.id)} className="p-4 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50">
                    <div className="flex items-center gap-4"><div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Package className="w-6 h-6" /></div><div><h4 className="font-bold text-gray-900">{order.product} (x{order.quantity})</h4><p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Order ID: {order.id}</p></div></div>
                    <div className="flex items-center gap-4">
                      <div className="text-right mr-4"><p className="text-xs font-bold text-gray-400 uppercase">Status</p><span className="px-2 py-1 rounded-md text-[10px] font-bold uppercase bg-blue-100 text-blue-700">{order.status}</span></div>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isSelected ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                  {isSelected && (
                    <div className="p-8 bg-blue-50/30 border-t border-blue-50 overflow-x-auto">
                      <div className="flex flex-row min-w-[1100px] justify-between relative pb-8">
                        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 -z-0"></div>
                        {pipelineSteps.map((step, idx) => {
                          const log = getStepLog(order.id, step);
                          const isDone = order.steps.includes(step);
                          const isCurrent = order.status === step;
                          return (
                            <div key={idx} className="flex flex-col items-center gap-2 relative z-10 flex-1 px-2">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-500 ${isDone ? 'bg-blue-600 border-blue-600 text-white shadow-md' : isCurrent ? 'bg-white border-blue-600 text-blue-600 animate-pulse shadow-lg scale-110' : 'bg-white border-gray-200 text-gray-300'}`}>{isDone ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs font-bold">{idx + 1}</span>}</div>
                              <div className="text-center space-y-1.5 min-h-[120px]"><p className={`text-[9px] font-bold leading-tight uppercase max-w-[110px] mx-auto ${isDone || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>{step.replace('Forwarded to Manufacturer', 'Logistics')}</p>{log ? (<div className="animate-in fade-in duration-700"><span className="text-[8px] font-extrabold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-full uppercase tracking-tighter">{log.role}</span><div className="mt-1"><p className="text-[8px] text-gray-500 font-mono leading-none">{log.timestamp.split(', ')[1]}</p><p className="text-[8px] text-gray-400 font-mono leading-none mt-0.5">{log.timestamp.split(', ')[0]}</p></div>{log.actor && (<p className="text-[7px] text-blue-500 font-mono mt-2 truncate w-24 mx-auto" title={log.actor}>Verified: {log.actor.substring(0, 6)}...{log.actor.substring(log.actor.length - 4)}</p>)}</div>) : (<div className="h-6 flex items-center justify-center"><span className="w-1 h-1 bg-gray-200 rounded-full"></span></div>)}</div>                            </div>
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

export default SupplierDashboard;
