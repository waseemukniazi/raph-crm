import React, { useState, useEffect } from 'react';
import { Truck, DollarSign, TrendingUp, TrendingDown, Users, Package, Plus, Edit2, Trash2, Search, Mail, Phone, MapPin, FileText, Send, Bell, BarChart3, Activity, User, X, Check, Fuel, Wrench, Receipt, Building2, Percent, Calendar, CheckCircle, Settings, Clock } from 'lucide-react';

// Storage helper
const storage = {
  get: async (key) => {
    try {
      const result = await window.storage.get(key, false);
      return result ? JSON.parse(result.value) : null;
    } catch (error) {
      return null;
    }
  },
  set: async (key, value) => {
    try {
      await window.storage.set(key, JSON.stringify(value), false);
    } catch (error) {
      console.error('Storage error:', error);
    }
  }
};

export default function RAPHLogisticsCRM() {
  const [activeView, setActiveView] = useState('master-dashboard');
  const [userRole, setUserRole] = useState('owner');
  
  const [vehicles, setVehicles] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [clients, setClients] = useState([]);
  const [trips, setTrips] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // Load data
  useEffect(() => {
    const loadData = async () => {
      const [v, i, c, t, e] = await Promise.all([
        storage.get('raph-vehicles'),
        storage.get('raph-investors'),
        storage.get('raph-clients'),
        storage.get('raph-trips'),
        storage.get('raph-expenses')
      ]);
      
      if (v) setVehicles(v);
      if (i) setInvestors(i);
      if (c) setClients(c);
      if (t) setTrips(t);
      if (e) setExpenses(e);
      setIsLoading(false);
    };
    loadData();
  }, []);

  // Save data
  useEffect(() => { if (!isLoading) storage.set('raph-vehicles', vehicles); }, [vehicles, isLoading]);
  useEffect(() => { if (!isLoading) storage.set('raph-investors', investors); }, [investors, isLoading]);
  useEffect(() => { if (!isLoading) storage.set('raph-clients', clients); }, [clients, isLoading]);
  useEffect(() => { if (!isLoading) storage.set('raph-trips', trips); }, [trips, isLoading]);
  useEffect(() => { if (!isLoading) storage.set('raph-expenses', expenses); }, [expenses, isLoading]);

  // CRUD operations
  const addVehicle = (v) => setVehicles([...vehicles, { ...v, id: Date.now(), createdAt: new Date().toISOString() }]);
  const updateVehicle = (id, u) => setVehicles(vehicles.map(v => v.id === id ? { ...v, ...u } : v));
  const deleteVehicle = (id) => setVehicles(vehicles.filter(v => v.id !== id));

  const addInvestor = (i) => setInvestors([...investors, { ...i, id: Date.now(), createdAt: new Date().toISOString() }]);
  const updateInvestor = (id, u) => setInvestors(investors.map(i => i.id === id ? { ...i, ...u } : i));
  const deleteInvestor = (id) => setInvestors(investors.filter(i => i.id !== id));

  const addClient = (c) => setClients([...clients, { ...c, id: Date.now(), createdAt: new Date().toISOString() }]);
  const updateClient = (id, u) => setClients(clients.map(c => c.id === id ? { ...c, ...u } : c));
  const deleteClient = (id) => setClients(clients.filter(c => c.id !== id));

  const addTrip = (trip) => {
    const newTrip = { 
      ...trip, 
      id: Date.now(), 
      createdAt: new Date().toISOString(),
      status: 'scheduled',
      invoiceNumber: `INV-${Date.now()}`
    };
    setTrips([...trips, newTrip]);
    
    const vehicle = vehicles.find(v => v.code === trip.vehicleCode);
    if (vehicle?.investorId) {
      const investor = investors.find(i => i.id === vehicle.investorId);
      if (investor) {
        console.log(`📧 Notification sent to ${investor.name} (${investor.email})`);
        console.log(`   New trip for vehicle ${vehicle.code}: ${trip.route}`);
        console.log(`   Revenue: AED ${trip.rate}`);
      }
    }
    
    const client = clients.find(c => c.id === trip.clientId);
    if (client) {
      console.log(`📧 Invoice ${newTrip.invoiceNumber} sent to ${client.name}`);
      console.log(`   Email: ${client.email} | WhatsApp: ${client.whatsapp}`);
    }
  };

  const updateTrip = (id, updates) => {
    setTrips(trips.map(t => {
      if (t.id === id) {
        if (updates.status && updates.status !== t.status) {
          const client = clients.find(c => c.id === t.clientId);
          if (client) {
            console.log(`📧 Status update sent to ${client.name}`);
            console.log(`   Trip ${t.invoiceNumber} is now: ${updates.status}`);
            console.log(`   WhatsApp: ${client.whatsapp}`);
          }
        }
        return { ...t, ...updates };
      }
      return t;
    }));
  };

  const deleteTrip = (id) => setTrips(trips.filter(t => t.id !== id));

  const addExpense = (expense) => {
    const newExpense = { ...expense, id: Date.now(), createdAt: new Date().toISOString() };
    setExpenses([...expenses, newExpense]);
    
    if (expense.vehicleCode) {
      const vehicle = vehicles.find(v => v.code === expense.vehicleCode);
      if (vehicle?.investorId) {
        const investor = investors.find(i => i.id === vehicle.investorId);
        if (investor) {
          console.log(`📧 Expense notification sent to ${investor.name}`);
          console.log(`   ${expense.type} expense: AED ${expense.amount} for ${expense.vehicleCode}`);
        }
      }
    }
  };

  const updateExpense = (id, u) => setExpenses(expenses.map(e => e.id === id ? { ...e, ...u } : e));
  const deleteExpense = (id) => setExpenses(expenses.filter(e => e.id !== id));

  // Analytics
  const calculateAnalytics = (vehicleCode = null, investorId = null, clientId = null, timeRange = 'all') => {
    const now = new Date();
    let filteredTrips = trips;
    let filteredExpenses = expenses;
    
    if (vehicleCode) {
      filteredTrips = filteredTrips.filter(t => t.vehicleCode === vehicleCode);
      filteredExpenses = filteredExpenses.filter(e => e.vehicleCode === vehicleCode);
    }
    
    if (investorId) {
      const investorVehicles = vehicles.filter(v => v.investorId === investorId).map(v => v.code);
      filteredTrips = filteredTrips.filter(t => investorVehicles.includes(t.vehicleCode));
      filteredExpenses = filteredExpenses.filter(e => investorVehicles.includes(e.vehicleCode));
    }
    
    if (clientId) {
      filteredTrips = filteredTrips.filter(t => t.clientId === clientId);
    }
    
    if (timeRange === 'month') {
      const month = now.getMonth();
      const year = now.getFullYear();
      filteredTrips = filteredTrips.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === month && d.getFullYear() === year;
      });
      filteredExpenses = filteredExpenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === month && d.getFullYear() === year;
      });
    } else if (timeRange === 'year') {
      const year = now.getFullYear();
      filteredTrips = filteredTrips.filter(t => new Date(t.date).getFullYear() === year);
      filteredExpenses = filteredExpenses.filter(e => new Date(e.date).getFullYear() === year);
    }
    
    const totalRevenue = filteredTrips.reduce((sum, t) => sum + (parseFloat(t.rate) || 0), 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
    const totalProfit = totalRevenue - totalExpenses;
    
    return {
      totalRevenue,
      totalExpenses,
      totalProfit,
      investorShare: investorId ? totalProfit * 0.5 : 0,
      companyShare: investorId ? totalProfit * 0.5 : totalProfit,
      tripCount: filteredTrips.length,
      completedTrips: filteredTrips.filter(t => t.status === 'completed').length,
      activeTrips: filteredTrips.filter(t => t.status === 'in-progress').length,
      expensesByType: {
        diesel: filteredExpenses.filter(e => e.type === 'diesel').reduce((s, e) => s + parseFloat(e.amount), 0),
        repair: filteredExpenses.filter(e => e.type === 'repair').reduce((s, e) => s + parseFloat(e.amount), 0),
        maintenance: filteredExpenses.filter(e => e.type === 'maintenance').reduce((s, e) => s + parseFloat(e.amount), 0),
        other: filteredExpenses.filter(e => e.type === 'other').reduce((s, e) => s + parseFloat(e.amount), 0),
      }
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950" style={{ fontFamily: "'Inter Tight', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      
      {/* Header */}
      <header className="border-b border-blue-900/50 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500 blur-xl opacity-50 rounded-full"></div>
                <div className="relative w-12 h-12 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-2xl">
                  <Truck className="w-7 h-7 text-white" strokeWidth={2.5} />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">RAPH Logistics LLC</h1>
                <p className="text-xs text-blue-400 font-bold">Fleet & Partnership Management</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <select 
                value={userRole} 
                onChange={(e) => {
                  setUserRole(e.target.value);
                  setActiveView(e.target.value === 'owner' ? 'master-dashboard' : e.target.value === 'investor' ? 'investor-dashboard' : 'client-dashboard');
                }}
                className="px-4 py-2 bg-blue-500/10 border border-blue-500/30 rounded-lg text-white font-bold text-sm focus:outline-none"
              >
                <option value="owner">Owner</option>
                <option value="investor">Investor</option>
                <option value="client">Client</option>
              </select>
              <button className="p-3 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg">
                <Bell className="w-5 h-5 text-blue-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b border-blue-900/50 bg-slate-950/50 backdrop-blur-xl sticky top-[73px] z-40">
        <div className="max-w-[1600px] mx-auto px-6 overflow-x-auto">
          <div className="flex gap-1">
            {userRole === 'owner' && (
              <>
                <NavBtn active={activeView === 'master-dashboard'} onClick={() => setActiveView('master-dashboard')} icon={BarChart3} label="Dashboard" />
                <NavBtn active={activeView === 'trips'} onClick={() => setActiveView('trips')} icon={Package} label="Trips" />
                <NavBtn active={activeView === 'expenses'} onClick={() => setActiveView('expenses')} icon={Receipt} label="Expenses" />
                <NavBtn active={activeView === 'vehicles'} onClick={() => setActiveView('vehicles')} icon={Truck} label="Vehicles" />
                <NavBtn active={activeView === 'investors'} onClick={() => setActiveView('investors')} icon={Users} label="Investors" />
                <NavBtn active={activeView === 'clients'} onClick={() => setActiveView('clients')} icon={Building2} label="Clients" />
              </>
            )}
            {userRole === 'investor' && (
              <>
                <NavBtn active={activeView === 'investor-dashboard'} onClick={() => setActiveView('investor-dashboard')} icon={BarChart3} label="Dashboard" />
                <NavBtn active={activeView === 'my-vehicles'} onClick={() => setActiveView('my-vehicles')} icon={Truck} label="My Vehicles" />
                <NavBtn active={activeView === 'my-trips'} onClick={() => setActiveView('my-trips')} icon={Package} label="My Trips" />
              </>
            )}
            {userRole === 'client' && (
              <>
                <NavBtn active={activeView === 'client-dashboard'} onClick={() => setActiveView('client-dashboard')} icon={BarChart3} label="Dashboard" />
                <NavBtn active={activeView === 'my-shipments'} onClick={() => setActiveView('my-shipments')} icon={Package} label="Shipments" />
                <NavBtn active={activeView === 'invoices'} onClick={() => setActiveView('invoices')} icon={FileText} label="Invoices" />
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-6 py-8">
        {userRole === 'owner' && (
          <>
            {activeView === 'master-dashboard' && (
              <MasterDashboard 
                vehicles={vehicles}
                investors={investors}
                clients={clients}
                trips={trips}
                expenses={expenses}
                calculateAnalytics={calculateAnalytics}
              />
            )}
            {activeView === 'trips' && (
              <TripsManagement
                trips={trips}
                vehicles={vehicles}
                clients={clients}
                onAdd={() => setShowModal('trip')}
                onEdit={(t) => { setEditingItem(t); setShowModal('trip'); }}
                onDelete={deleteTrip}
                onUpdateStatus={updateTrip}
              />
            )}
            {activeView === 'expenses' && (
              <ExpensesManagement
                expenses={expenses}
                vehicles={vehicles}
                onAdd={() => setShowModal('expense')}
                onEdit={(e) => { setEditingItem(e); setShowModal('expense'); }}
                onDelete={deleteExpense}
              />
            )}
            {activeView === 'vehicles' && (
              <VehiclesManagement
                vehicles={vehicles}
                investors={investors}
                onAdd={() => setShowModal('vehicle')}
                onEdit={(v) => { setEditingItem(v); setShowModal('vehicle'); }}
                onDelete={deleteVehicle}
              />
            )}
            {activeView === 'investors' && (
              <InvestorsManagement
                investors={investors}
                vehicles={vehicles}
                calculateAnalytics={calculateAnalytics}
                onAdd={() => setShowModal('investor')}
                onEdit={(i) => { setEditingItem(i); setShowModal('investor'); }}
                onDelete={deleteInvestor}
              />
            )}
            {activeView === 'clients' && (
              <ClientsManagement
                clients={clients}
                trips={trips}
                calculateAnalytics={calculateAnalytics}
                onAdd={() => setShowModal('client')}
                onEdit={(c) => { setEditingItem(c); setShowModal('client'); }}
                onDelete={deleteClient}
              />
            )}
          </>
        )}
        
        {userRole === 'investor' && (
          <>
            {activeView === 'investor-dashboard' && (
              <InvestorDashboard investors={investors} vehicles={vehicles} calculateAnalytics={calculateAnalytics} />
            )}
            {activeView === 'my-vehicles' && (
              <MyVehicles vehicles={vehicles} calculateAnalytics={calculateAnalytics} />
            )}
            {activeView === 'my-trips' && (
              <MyTrips trips={trips} vehicles={vehicles} clients={clients} />
            )}
          </>
        )}
        
        {userRole === 'client' && (
          <>
            {activeView === 'client-dashboard' && (
              <ClientDashboard clients={clients} trips={trips} calculateAnalytics={calculateAnalytics} />
            )}
            {activeView === 'my-shipments' && (
              <MyShipments trips={trips} vehicles={vehicles} />
            )}
            {activeView === 'invoices' && (
              <Invoices trips={trips} />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {showModal === 'vehicle' && (
        <VehicleModal
          vehicle={editingItem}
          investors={investors}
          onClose={() => { setShowModal(null); setEditingItem(null); }}
          onSave={(v) => {
            editingItem ? updateVehicle(editingItem.id, v) : addVehicle(v);
            setShowModal(null);
            setEditingItem(null);
          }}
        />
      )}
      
      {showModal === 'investor' && (
        <InvestorModal
          investor={editingItem}
          onClose={() => { setShowModal(null); setEditingItem(null); }}
          onSave={(i) => {
            editingItem ? updateInvestor(editingItem.id, i) : addInvestor(i);
            setShowModal(null);
            setEditingItem(null);
          }}
        />
      )}
      
      {showModal === 'client' && (
        <ClientModal
          client={editingItem}
          onClose={() => { setShowModal(null); setEditingItem(null); }}
          onSave={(c) => {
            editingItem ? updateClient(editingItem.id, c) : addClient(c);
            setShowModal(null);
            setEditingItem(null);
          }}
        />
      )}
      
      {showModal === 'trip' && (
        <TripModal
          trip={editingItem}
          vehicles={vehicles}
          clients={clients}
          onClose={() => { setShowModal(null); setEditingItem(null); }}
          onSave={(t) => {
            editingItem ? updateTrip(editingItem.id, t) : addTrip(t);
            setShowModal(null);
            setEditingItem(null);
          }}
        />
      )}
      
      {showModal === 'expense' && (
        <ExpenseModal
          expense={editingItem}
          vehicles={vehicles}
          onClose={() => { setShowModal(null); setEditingItem(null); }}
          onSave={(e) => {
            editingItem ? updateExpense(editingItem.id, e) : addExpense(e);
            setShowModal(null);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}

function NavBtn({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-5 py-3 font-bold text-sm flex items-center gap-2 transition-all relative whitespace-nowrap ${
        active ? 'text-blue-400' : 'text-slate-400 hover:text-slate-300'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
      {active && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-400 to-blue-600" />}
    </button>
  );
}

function KPICard({ icon: Icon, label, value, gradient, iconBg, iconColor }) {
  return (
    <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 shadow-2xl hover:scale-105 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-14 h-14 ${iconBg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-7 h-7 ${iconColor}`} />
        </div>
      </div>
      <div className={`text-4xl font-black bg-gradient-to-r ${gradient} bg-clip-text text-transparent mb-2`}>
        {value}
      </div>
      <div className="text-sm text-slate-400 font-semibold">{label}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    'scheduled': { bg: 'bg-blue-500/20', text: 'text-blue-400', label: 'Scheduled' },
    'in-progress': { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'In Progress' },
    'completed': { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Completed' },
    'cancelled': { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Cancelled' },
  }[status] || { bg: 'bg-slate-500/20', text: 'text-slate-400', label: status };
  
  return <span className={`px-3 py-1 rounded-lg text-xs font-bold ${config.bg} ${config.text}`}>{config.label}</span>;
}

// Continue in next part due to character limit...

function MasterDashboard({ vehicles, investors, clients, trips, expenses, calculateAnalytics }) {
  const [timeRange, setTimeRange] = useState('month');
  const allStats = calculateAnalytics(null, null, null, timeRange);
  
  const companyVehicles = vehicles.filter(v => !v.investorId);
  const investorVehicles = vehicles.filter(v => v.investorId);
  
  const companyTrips = trips.filter(t => {
    const v = vehicles.find(veh => veh.code === t.vehicleCode);
    return v && !v.investorId;
  });
  const companyExpenses = expenses.filter(e => {
    const v = vehicles.find(veh => veh.code === e.vehicleCode);
    return v && !v.investorId;
  });
  
  const companyRevenue = companyTrips.reduce((s, t) => s + parseFloat(t.rate || 0), 0);
  const companyExpensesTotal = companyExpenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  const companyProfit = companyRevenue - companyExpensesTotal;
  
  const investorTrips = trips.filter(t => {
    const v = vehicles.find(veh => veh.code === t.vehicleCode);
    return v && v.investorId;
  });
  const investorExpenses = expenses.filter(e => {
    const v = vehicles.find(veh => veh.code === e.vehicleCode);
    return v && v.investorId;
  });
  const investorRevenue = investorTrips.reduce((s, t) => s + parseFloat(t.rate || 0), 0);
  const investorExpensesTotal = investorExpenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  const investorProfit = investorRevenue - investorExpensesTotal;
  const companyShareFromInvestors = investorProfit * 0.5;
  
  const totalCompanyProfit = companyProfit + companyShareFromInvestors;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Master Dashboard</h2>
          <p className="text-slate-400">Complete RAPH Logistics operations overview</p>
        </div>
        <div className="flex gap-2">
          {['month', 'year', 'all'].map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-4 py-2 rounded-lg font-bold text-sm capitalize ${
                timeRange === r ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {r === 'all' ? 'All Time' : `This ${r}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={DollarSign} label="Total Revenue" value={`AED ${allStats.totalRevenue.toLocaleString()}`} gradient="from-emerald-500 to-green-500" iconBg="bg-emerald-500/10" iconColor="text-emerald-400" />
        <KPICard icon={TrendingDown} label="Total Expenses" value={`AED ${allStats.totalExpenses.toLocaleString()}`} gradient="from-red-500 to-rose-500" iconBg="bg-red-500/10" iconColor="text-red-400" />
        <KPICard icon={TrendingUp} label="Company Profit" value={`AED ${totalCompanyProfit.toLocaleString()}`} gradient="from-blue-500 to-cyan-500" iconBg="bg-blue-500/10" iconColor="text-blue-400" />
        <KPICard icon={Package} label="Total Trips" value={allStats.tripCount} gradient="from-purple-500 to-pink-500" iconBg="bg-purple-500/10" iconColor="text-purple-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
          <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-400" />
            Company Owned Fleet
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Vehicles</span>
              <span className="text-white font-black">{companyVehicles.length}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Revenue</span>
              <span className="text-emerald-400 font-black">AED {companyRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Expenses</span>
              <span className="text-red-400 font-black">AED {companyExpensesTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl">
              <span className="text-white font-bold">Net Profit (100%)</span>
              <span className="text-blue-400 font-black text-xl">AED {companyProfit.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-2xl">
          <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-400" />
            Investor Partnership Fleet
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Vehicles</span>
              <span className="text-white font-black">{investorVehicles.length}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Revenue</span>
              <span className="text-emerald-400 font-black">AED {investorRevenue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Expenses</span>
              <span className="text-red-400 font-black">AED {investorExpensesTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-800/50 rounded-xl">
              <span className="text-slate-400">Net Profit</span>
              <span className="text-slate-300 font-black">AED {investorProfit.toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-4 bg-blue-500/20 border border-blue-500/30 rounded-xl">
              <span className="text-white font-bold flex items-center gap-2">Company Share <Percent className="w-4 h-4" /> 50%</span>
              <span className="text-blue-400 font-black text-xl">AED {companyShareFromInvestors.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <Truck className="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Fleet</p>
              <p className="text-3xl font-black text-white">{vehicles.length}</p>
            </div>
          </div>
          <p className="text-xs text-slate-400"><span className="text-blue-400 font-bold">{companyVehicles.length}</span> Company • <span className="text-purple-400 font-bold">{investorVehicles.length}</span> Investor</p>
        </div>

        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-purple-500/10 rounded-xl flex items-center justify-center">
              <Users className="w-7 h-7 text-purple-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Investors</p>
              <p className="text-3xl font-black text-white">{investors.length}</p>
            </div>
          </div>
          <p className="text-xs text-slate-400">50% partnership</p>
        </div>

        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <Building2 className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Clients</p>
              <p className="text-3xl font-black text-white">{clients.length}</p>
            </div>
          </div>
          <p className="text-xs text-slate-400">Total shipments: {allStats.tripCount}</p>
        </div>
      </div>
    </div>
  );
}

function TripsManagement({ trips, vehicles, clients, onAdd, onEdit, onDelete, onUpdateStatus }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = trips.filter(t => {
    const matchesSearch = t.route.toLowerCase().includes(search.toLowerCase()) || 
                         t.vehicleCode.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || t.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Trip Management</h2>
          <p className="text-slate-400">Manage all shipments and deliveries</p>
        </div>
        <button onClick={onAdd} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold flex items-center gap-2 hover:shadow-lg hover:shadow-blue-500/30">
          <Plus className="w-5 h-5" />
          Add Trip
        </button>
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="flex-1 min-w-[300px] relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="text" placeholder="Search trips..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none">
          <option value="all">All Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-12 border border-slate-700/50 text-center">
          <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No trips found</h3>
          <button onClick={onAdd} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold inline-flex items-center gap-2 mt-4">
            <Plus className="w-5 h-5" />
            Create First Trip
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(trip => {
            const vehicle = vehicles.find(v => v.code === trip.vehicleCode);
            const client = clients.find(c => c.id === trip.clientId);
            return (
              <div key={trip.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-bold">{trip.invoiceNumber}</span>
                      <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-sm font-bold">{trip.vehicleCode}</span>
                      <StatusBadge status={trip.status} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{trip.route}</h3>
                    <div className="flex gap-4 text-sm text-slate-400">
                      <span>{client?.name || 'Unknown'}</span>
                      <span>•</span>
                      <span>{trip.date}</span>
                      <span>•</span>
                      <span>{trip.tripType}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="text-right">
                      <p className="text-slate-400 text-sm mb-1">Revenue</p>
                      <p className="text-3xl font-black text-emerald-400">AED {trip.rate}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => onEdit(trip)} className="p-2 hover:bg-slate-700 rounded-lg">
                        <Edit2 className="w-5 h-5 text-slate-400" />
                      </button>
                      <button onClick={() => onDelete(trip.id)} className="p-2 hover:bg-slate-700 rounded-lg">
                        <Trash2 className="w-5 h-5 text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-700">
                  <span className="text-sm text-slate-400 font-bold">Status:</span>
                  <select value={trip.status} onChange={(e) => onUpdateStatus(trip.id, { status: e.target.value })} className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none">
                    <option value="scheduled">Scheduled</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button className="ml-auto px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-bold text-sm flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    Send Update
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ExpensesManagement({ expenses, vehicles, onAdd, onEdit, onDelete }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? expenses : expenses.filter(e => e.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Expense Management</h2>
          <p className="text-slate-400">Track all vehicle expenses</p>
        </div>
        <button onClick={onAdd} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Expense
        </button>
      </div>

      <div className="flex gap-2">
        {['all', 'diesel', 'repair', 'maintenance', 'other'].map(t => (
          <button key={t} onClick={() => setFilter(t)} className={`px-4 py-2 rounded-lg font-bold text-sm capitalize ${filter === t ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>{t}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-12 border border-slate-700/50 text-center">
          <Receipt className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No expenses found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(expense => (
            <div key={expense.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  {expense.type === 'diesel' && <Fuel className="w-5 h-5 text-amber-400" />}
                  {expense.type === 'repair' && <Wrench className="w-5 h-5 text-red-400" />}
                  {expense.type === 'maintenance' && <Settings className="w-5 h-5 text-blue-400" />}
                  {expense.type === 'other' && <Receipt className="w-5 h-5 text-purple-400" />}
                  <span className="text-slate-300 font-bold capitalize">{expense.type}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onEdit(expense)} className="p-1.5 hover:bg-slate-700 rounded-lg">
                    <Edit2 className="w-4 h-4 text-slate-400" />
                  </button>
                  <button onClick={() => onDelete(expense.id)} className="p-1.5 hover:bg-slate-700 rounded-lg">
                    <Trash2 className="w-4 h-4 text-red-400" />
                  </button>
                </div>
              </div>
              <p className="text-3xl font-black text-red-400 mb-2">AED {expense.amount}</p>
              <p className="text-sm text-slate-400 mb-4">{expense.description || 'No description'}</p>
              <div className="flex justify-between text-sm pt-4 border-t border-slate-700">
                <div>
                  <p className="text-slate-500 font-bold">Vehicle</p>
                  <p className="text-white font-bold">{expense.vehicleCode}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500 font-bold">Date</p>
                  <p className="text-white font-bold">{expense.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function VehiclesManagement({ vehicles, investors, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Fleet Management</h2>
          <p className="text-slate-400">Manage company and investor vehicles</p>
        </div>
        <button onClick={onAdd} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Vehicle
        </button>
      </div>

      {vehicles.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-12 border border-slate-700/50 text-center">
          <Truck className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No vehicles found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map(vehicle => {
            const investor = investors.find(i => i.id === vehicle.investorId);
            return (
              <div key={vehicle.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${vehicle.investorId ? 'bg-purple-500/10' : 'bg-blue-500/10'}`}>
                      <Truck className={`w-6 h-6 ${vehicle.investorId ? 'text-purple-400' : 'text-blue-400'}`} />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">{vehicle.code}</h3>
                      <p className="text-sm text-slate-400">{vehicle.type}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(vehicle)} className="p-2 hover:bg-slate-700 rounded-lg">
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                    <button onClick={() => onDelete(vehicle.id)} className="p-2 hover:bg-slate-700 rounded-lg">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-xs text-slate-500 font-bold mb-1">Ownership</p>
                    {vehicle.investorId ? (
                      <div>
                        <p className="text-white font-bold">{investor?.name || 'Unknown'}</p>
                        <p className="text-xs text-purple-400 font-bold mt-1">50% Partnership</p>
                      </div>
                    ) : (
                      <p className="text-white font-bold">RAPH Logistics LLC</p>
                    )}
                  </div>
                  {vehicle.licensePlate && (
                    <div className="p-3 bg-slate-800/50 rounded-lg">
                      <p className="text-xs text-slate-500 font-bold mb-1">License</p>
                      <p className="text-white font-bold font-mono">{vehicle.licensePlate}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InvestorsManagement({ investors, vehicles, calculateAnalytics, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Investor Management</h2>
          <p className="text-slate-400">Track partnerships and performance</p>
        </div>
        <button onClick={onAdd} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Investor
        </button>
      </div>

      {investors.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-12 border border-slate-700/50 text-center">
          <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No investors found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {investors.map(investor => {
            const investorVehicles = vehicles.filter(v => v.investorId === investor.id);
            const analytics = calculateAnalytics(null, investor.id, null, 'all');
            return (
              <div key={investor.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-black text-lg">
                      {investor.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">{investor.name}</h3>
                      <p className="text-sm text-slate-400">{investorVehicles.length} Vehicles</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(investor)} className="p-2 hover:bg-slate-700 rounded-lg">
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                    <button onClick={() => onDelete(investor.id)} className="p-2 hover:bg-slate-700 rounded-lg">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between p-3 bg-slate-800/50 rounded-lg">
                    <span className="text-slate-400 text-sm">Revenue</span>
                    <span className="text-emerald-400 font-black">AED {analytics.totalRevenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-purple-500/20 border border-purple-500/30 rounded-lg">
                    <span className="text-white font-bold text-sm">Share (50%)</span>
                    <span className="text-purple-400 font-black text-xl">AED {analytics.investorShare.toLocaleString()}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  {investor.email && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Mail className="w-4 h-4 text-slate-500" />
                      <span className="truncate">{investor.email}</span>
                    </div>
                  )}
                  {investor.phone && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Phone className="w-4 h-4 text-slate-500" />
                      <span>{investor.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ClientsManagement({ clients, trips, calculateAnalytics, onAdd, onEdit, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Client Management</h2>
          <p className="text-slate-400">Manage customer relationships</p>
        </div>
        <button onClick={onAdd} className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Add Client
        </button>
      </div>

      {clients.length === 0 ? (
        <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-12 border border-slate-700/50 text-center">
          <Building2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No clients found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map(client => {
            const clientTrips = trips.filter(t => t.clientId === client.id);
            const analytics = calculateAnalytics(null, null, client.id, 'all');
            return (
              <div key={client.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50 shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center text-white font-black text-lg">
                      {client.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white">{client.name}</h3>
                      <p className="text-sm text-slate-400">{clientTrips.length} Shipments</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(client)} className="p-2 hover:bg-slate-700 rounded-lg">
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                    <button onClick={() => onDelete(client.id)} className="p-2 hover:bg-slate-700 rounded-lg">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1 mb-4">
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Mail className="w-4 h-4 text-slate-500" />
                      <span className="truncate">{client.email}</span>
                    </div>
                  )}
                  {client.whatsapp && (
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Phone className="w-4 h-4 text-green-500" />
                      <span>{client.whatsapp}</span>
                    </div>
                  )}
                </div>
                <div className="p-3 bg-slate-800/50 rounded-lg">
                  <p className="text-slate-400 text-xs mb-1">Total Business Value</p>
                  <p className="text-emerald-400 font-black text-2xl">AED {analytics.totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InvestorDashboard({ investors, vehicles, calculateAnalytics }) {
  const currentInvestor = investors[0];
  if (!currentInvestor) return <div className="text-white text-center py-12">No investor account found</div>;

  const [timeRange, setTimeRange] = useState('month');
  const analytics = calculateAnalytics(null, currentInvestor.id, null, timeRange);
  const myVehicles = vehicles.filter(v => v.investorId === currentInvestor.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Welcome, {currentInvestor.name}</h2>
          <p className="text-slate-400">Partnership performance with RAPH Logistics</p>
        </div>
        <div className="flex gap-2">
          {['month', 'year', 'all'].map(r => (
            <button key={r} onClick={() => setTimeRange(r)} className={`px-4 py-2 rounded-lg font-bold text-sm capitalize ${timeRange === r ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {r === 'all' ? 'All Time' : `This ${r}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard icon={DollarSign} label="Revenue" value={`AED ${analytics.totalRevenue.toLocaleString()}`} gradient="from-emerald-500 to-green-500" iconBg="bg-emerald-500/10" iconColor="text-emerald-400" />
        <KPICard icon={TrendingDown} label="Expenses" value={`AED ${analytics.totalExpenses.toLocaleString()}`} gradient="from-red-500 to-rose-500" iconBg="bg-red-500/10" iconColor="text-red-400" />
        <KPICard icon={TrendingUp} label="Your Share (50%)" value={`AED ${analytics.investorShare.toLocaleString()}`} gradient="from-purple-500 to-pink-500" iconBg="bg-purple-500/10" iconColor="text-purple-400" />
        <KPICard icon={Truck} label="Your Vehicles" value={myVehicles.length} gradient="from-blue-500 to-cyan-500" iconBg="bg-blue-500/10" iconColor="text-blue-400" />
      </div>

      <div className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
        <h3 className="text-xl font-black text-white mb-4">Partnership Agreement</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
            <p className="text-slate-400 text-sm mb-2">Your Share</p>
            <p className="text-4xl font-black text-purple-400">50%</p>
          </div>
          <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
            <p className="text-slate-400 text-sm mb-2">Company Share</p>
            <p className="text-4xl font-black text-blue-400">50%</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MyVehicles({ vehicles, calculateAnalytics }) {
  const myVehicles = vehicles.filter(v => v.investorId);
  
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">My Vehicles</h2>
      {myVehicles.length === 0 ? (
        <div className="text-slate-400 text-center py-12">No vehicles registered</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myVehicles.map(vehicle => {
            const analytics = calculateAnalytics(vehicle.code, null, null, 'all');
            return (
              <div key={vehicle.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
                <h3 className="text-xl font-black text-white mb-4">{vehicle.code}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between p-2 bg-slate-800/50 rounded">
                    <span className="text-slate-400 text-sm">Revenue</span>
                    <span className="text-emerald-400 font-bold">AED {analytics.totalRevenue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between p-2 bg-purple-500/20 rounded">
                    <span className="text-white text-sm font-bold">Your Share</span>
                    <span className="text-purple-400 font-black">AED {analytics.investorShare.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MyTrips({ trips, vehicles, clients }) {
  const myTrips = trips.filter(t => {
    const v = vehicles.find(veh => veh.code === t.vehicleCode);
    return v && v.investorId;
  });

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">My Trips</h2>
      {myTrips.length === 0 ? (
        <div className="text-slate-400 text-center py-12">No trips yet</div>
      ) : (
        <div className="space-y-4">
          {myTrips.map(trip => {
            const client = clients.find(c => c.id === trip.clientId);
            return (
              <div key={trip.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex gap-2 mb-2">
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs font-bold">{trip.invoiceNumber}</span>
                      <StatusBadge status={trip.status} />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-1">{trip.route}</h3>
                    <p className="text-sm text-slate-400">{client?.name} • {trip.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-black text-emerald-400">AED {trip.rate}</p>
                    <p className="text-purple-400 font-bold text-sm mt-1">Your Share: AED {(trip.rate * 0.5).toFixed(2)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ClientDashboard({ clients, trips, calculateAnalytics }) {
  const currentClient = clients[0];
  if (!currentClient) return <div className="text-white text-center py-12">No client account found</div>;

  const [timeRange, setTimeRange] = useState('month');
  const analytics = calculateAnalytics(null, null, currentClient.id, timeRange);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-white mb-2">Welcome, {currentClient.name}</h2>
          <p className="text-slate-400">Your shipment history</p>
        </div>
        <div className="flex gap-2">
          {['month', 'year', 'all'].map(r => (
            <button key={r} onClick={() => setTimeRange(r)} className={`px-4 py-2 rounded-lg font-bold text-sm capitalize ${timeRange === r ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
              {r === 'all' ? 'All Time' : `This ${r}`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard icon={Package} label="Shipments" value={analytics.tripCount} gradient="from-blue-500 to-cyan-500" iconBg="bg-blue-500/10" iconColor="text-blue-400" />
        <KPICard icon={CheckCircle} label="Completed" value={analytics.completedTrips} gradient="from-emerald-500 to-green-500" iconBg="bg-emerald-500/10" iconColor="text-emerald-400" />
        <KPICard icon={DollarSign} label="Total Invoiced" value={`AED ${analytics.totalRevenue.toLocaleString()}`} gradient="from-purple-500 to-pink-500" iconBg="bg-purple-500/10" iconColor="text-purple-400" />
      </div>
    </div>
  );
}

function MyShipments({ trips, vehicles }) {
  const myShipments = trips.filter(t => t.clientId);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">My Shipments</h2>
      {myShipments.length === 0 ? (
        <div className="text-slate-400 text-center py-12">No shipments yet</div>
      ) : (
        <div className="space-y-4">
          {myShipments.map(trip => (
            <div key={trip.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
              <div className="flex justify-between mb-4">
                <div>
                  <div className="flex gap-2 mb-2">
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs font-bold">{trip.invoiceNumber}</span>
                    <StatusBadge status={trip.status} />
                  </div>
                  <h3 className="text-lg font-bold text-white">{trip.route}</h3>
                  <p className="text-sm text-slate-400">{trip.date} • {trip.vehicleCode}</p>
                </div>
                <p className="text-2xl font-black text-emerald-400">AED {trip.rate}</p>
              </div>
              <button className="w-full px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-bold text-sm">Track Shipment</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Invoices({ trips }) {
  const myInvoices = trips.filter(t => t.clientId);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black text-white">Invoices</h2>
      {myInvoices.length === 0 ? (
        <div className="text-slate-400 text-center py-12">No invoices yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myInvoices.map(trip => (
            <div key={trip.id} className="bg-gradient-to-br from-slate-900/90 to-slate-800/90 rounded-2xl p-6 border border-slate-700/50">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="w-6 h-6 text-blue-400" />
                <div>
                  <h3 className="font-bold text-white">{trip.invoiceNumber}</h3>
                  <p className="text-sm text-slate-400">{trip.date}</p>
                </div>
              </div>
              <p className="text-3xl font-black text-emerald-400 mb-4">AED {trip.rate}</p>
              <button className="w-full px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-bold text-sm">Download</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Modals continue...

function VehicleModal({ vehicle, investors, onClose, onSave }) {
  const [form, setForm] = useState(vehicle || { code: '', type: '', model: '', licensePlate: '', investorId: null });
  return (
    <Modal title={vehicle ? 'Edit Vehicle' : 'Add Vehicle'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <Input label="Vehicle Code *" value={form.code} onChange={(v) => setForm({...form, code: v})} placeholder="TRK-001" required />
        <Input label="Type *" value={form.type} onChange={(v) => setForm({...form, type: v})} placeholder="Flatbed Truck" required />
        <Input label="Model" value={form.model || ''} onChange={(v) => setForm({...form, model: v})} placeholder="Freightliner" />
        <Input label="License Plate" value={form.licensePlate || ''} onChange={(v) => setForm({...form, licensePlate: v})} placeholder="ABC1234" />
        <Select label="Ownership" value={form.investorId || ''} onChange={(v) => setForm({...form, investorId: v ? parseInt(v) : null})}>
          <option value="">RAPH Logistics LLC</option>
          {investors.map(i => <option key={i.id} value={i.id}>{i.name} (50% Partnership)</option>)}
        </Select>
        <Buttons onCancel={onClose} submitLabel={vehicle ? 'Update' : 'Create'} />
      </form>
    </Modal>
  );
}

function InvestorModal({ investor, onClose, onSave }) {
  const [form, setForm] = useState(investor || { name: '', email: '', phone: '', whatsapp: '' });
  return (
    <Modal title={investor ? 'Edit Investor' : 'Add Investor'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <Input label="Name *" value={form.name} onChange={(v) => setForm({...form, name: v})} required />
        <Input label="Email *" type="email" value={form.email} onChange={(v) => setForm({...form, email: v})} required />
        <Input label="Phone *" value={form.phone} onChange={(v) => setForm({...form, phone: v})} required />
        <Input label="WhatsApp" value={form.whatsapp || ''} onChange={(v) => setForm({...form, whatsapp: v})} />
        <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
          <p className="text-sm text-purple-400 font-bold">50% profit share on their vehicles</p>
        </div>
        <Buttons onCancel={onClose} submitLabel={investor ? 'Update' : 'Create'} />
      </form>
    </Modal>
  );
}

function ClientModal({ client, onClose, onSave }) {
  const [form, setForm] = useState(client || { name: '', email: '', phone: '', whatsapp: '', company: '' });
  return (
    <Modal title={client ? 'Edit Client' : 'Add Client'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <Input label="Name *" value={form.name} onChange={(v) => setForm({...form, name: v})} required />
        <Input label="Email *" type="email" value={form.email} onChange={(v) => setForm({...form, email: v})} required />
        <Input label="Phone *" value={form.phone} onChange={(v) => setForm({...form, phone: v})} required />
        <Input label="WhatsApp *" value={form.whatsapp || form.phone} onChange={(v) => setForm({...form, whatsapp: v})} helper="Updates will be sent here" required />
        <Input label="Company" value={form.company || ''} onChange={(v) => setForm({...form, company: v})} />
        <Buttons onCancel={onClose} submitLabel={client ? 'Update' : 'Create'} />
      </form>
    </Modal>
  );
}

function TripModal({ trip, vehicles, clients, onClose, onSave }) {
  const [form, setForm] = useState(trip || { date: new Date().toISOString().split('T')[0], vehicleCode: '', clientId: '', route: '', tripType: 'one-way', rate: '' });
  return (
    <Modal title={trip ? 'Edit Trip' : 'Add Trip'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <Input label="Date *" type="date" value={form.date} onChange={(v) => setForm({...form, date: v})} required />
        <Select label="Vehicle *" value={form.vehicleCode} onChange={(v) => setForm({...form, vehicleCode: v})} required>
          <option value="">Select Vehicle</option>
          {vehicles.map(v => <option key={v.id} value={v.code}>{v.code} - {v.type}</option>)}
        </Select>
        <Select label="Client *" value={form.clientId} onChange={(v) => setForm({...form, clientId: parseInt(v)})} required>
          <option value="">Select Client</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Input label="Route *" value={form.route} onChange={(v) => setForm({...form, route: v})} placeholder="Dubai to Abu Dhabi" required />
        <Select label="Trip Type *" value={form.tripType} onChange={(v) => setForm({...form, tripType: v})} required>
          <option value="one-way">One Way</option>
          <option value="round-trip">Round Trip</option>
          <option value="multi-stop">Multi Stop</option>
        </Select>
        <Input label="Rate (AED) *" type="number" step="0.01" value={form.rate} onChange={(v) => setForm({...form, rate: v})} required />
        <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
          <p className="text-sm text-blue-400 font-bold">📧 Auto Notifications</p>
          <p className="text-xs text-slate-400 mt-1">Invoice sent to client. Vehicle owner/investor notified.</p>
        </div>
        <Buttons onCancel={onClose} submitLabel={trip ? 'Update' : 'Create Trip'} />
      </form>
    </Modal>
  );
}

function ExpenseModal({ expense, vehicles, onClose, onSave }) {
  const [form, setForm] = useState(expense || { date: new Date().toISOString().split('T')[0], vehicleCode: '', type: 'diesel', amount: '', description: '' });
  return (
    <Modal title={expense ? 'Edit Expense' : 'Add Expense'} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <Input label="Date *" type="date" value={form.date} onChange={(v) => setForm({...form, date: v})} required />
        <Select label="Vehicle *" value={form.vehicleCode} onChange={(v) => setForm({...form, vehicleCode: v})} required>
          <option value="">Select Vehicle</option>
          {vehicles.map(v => <option key={v.id} value={v.code}>{v.code} - {v.type}</option>)}
        </Select>
        <Select label="Type *" value={form.type} onChange={(v) => setForm({...form, type: v})} required>
          <option value="diesel">Diesel</option>
          <option value="repair">Repair</option>
          <option value="maintenance">Maintenance</option>
          <option value="other">Other</option>
        </Select>
        <Input label="Amount (AED) *" type="number" step="0.01" value={form.amount} onChange={(v) => setForm({...form, amount: v})} required />
        <Textarea label="Description" value={form.description || ''} onChange={(v) => setForm({...form, description: v})} rows={3} />
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl">
          <p className="text-sm text-amber-400 font-bold">📧 Auto Notification</p>
          <p className="text-xs text-slate-400 mt-1">Investor notified if vehicle belongs to them</p>
        </div>
        <Buttons onCancel={onClose} submitLabel={expense ? 'Update' : 'Add Expense'} />
      </form>
    </Modal>
  );
}

// Helper Components
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-700 flex items-center justify-between sticky top-0 bg-slate-900/95">
          <h2 className="text-2xl font-black text-white">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', placeholder, helper, required, step }) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-300 mb-2">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        step={step}
        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {helper && <p className="text-xs text-slate-400 mt-1">{helper}</p>}
    </div>
  );
}

function Select({ label, value, onChange, children, required }) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-300 mb-2">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {children}
      </select>
    </div>
  );
}

function Textarea({ label, value, onChange, rows, placeholder }) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-300 mb-2">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

function Buttons({ onCancel, submitLabel }) {
  return (
    <div className="flex gap-3 pt-4">
      <button type="button" onClick={onCancel} className="flex-1 px-6 py-3 bg-slate-700 text-white rounded-xl font-bold hover:bg-slate-600">
        Cancel
      </button>
      <button type="submit" className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/30">
        {submitLabel}
      </button>
    </div>
  );
}

