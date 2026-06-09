import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { 
  Building, 
  MapPin, 
  Users, 
  Percent, 
  Phone, 
  Mail, 
  Map, 
  Plus, 
  Trash2, 
  Check, 
  Activity, 
  Lock, 
  Unlock, 
  ShieldCheck, 
  RefreshCw, 
  Hammer, 
  Sparkles, 
  HelpCircle,
  FileText,
  AlertCircle
} from 'lucide-react';
import { SiteData, PropertyListing, TeamMember, LoanPartner, WebsiteSettings } from './types';
import PropertyCard from './components/PropertyCard';
import InvestmentCalculator from './components/InvestmentCalculator';

export default function App() {
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Property Search/Filters
  const [selectedType, setSelectedType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // CMS/Admin states
  const [showPortal, setShowPortal] = useState<boolean>(false);
  const [password, setPassword] = useState<string>('');
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // Active property selected for feasibility simulation
  const [calculatorOverrides, setCalculatorOverrides] = useState<{
    price?: number;
    refurbish?: number;
    rent?: number;
  }>({});

  // Form states for adding elements in CMS mode
  const [newProperty, setNewProperty] = useState<Partial<PropertyListing>>({
    title: '',
    price: 150,
    location: 'Baneshwor, Kathmandu',
    type: 'House',
    beds: 3,
    baths: 2,
    area: '4 Aana 2 Paisa',
    status: 'Verified',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
    monthlyIncome: 65000,
    totalCostEstimate: 15500000,
    refurbishEstimate: 1200000,
    description: 'Beautifully physically structurally sound building vetted by our engineers. Full title records cleared by Sapkota Law Associates.',
    featured: false,
    feasibilityScore: 85
  });

  const [newTeam, setNewTeam] = useState<Partial<TeamMember>>({
    name: '',
    role: 'Engineer',
    title: '',
    valueProvided: '',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
  });

  const [newLoan, setNewLoan] = useState<Partial<LoanPartner>>({
    bankName: '',
    type: 'Commercial A-Grade',
    interestRateRange: '9.0% - 10.5%',
    maxTenureYears: 20
  });

  // Fetch current database content on startup
  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await fetch('/api/site-data');
      if (!res.ok) throw new Error('Failed to retrieve content from backend server.');
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      setErrorMsg(e.message || 'Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Flash a success brief
  const triggerToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 4000);
  };

  // 1-Click Reset to Initial defaults
  const handleResetDatabase = async () => {
    if (!window.confirm("This will overwrite all active inline changes and restore back to our classic Kathmandu-specific template setup. Proceed?")) return;
    try {
      setLoading(true);
      const res = await fetch('/api/site-data/reset', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        triggerToast("Database restored successfully!");
      }
    } catch (e: any) {
      setErrorMsg("Failed to reset database: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle staff authorization
  const handleAuthorize = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'wonder123') {
      setIsAuthorized(true);
      setIsEditMode(true);
      setPassword('');
      setErrorMsg(null);
      triggerToast("🔐 Staff Mode Unlocked! Feel free to edit headers, add properties, or change numbers live.");
    } else {
      setErrorMsg('Incorrect authentication code. Please write: wonder123');
    }
  };

  // General Settings Saving
  const handleSaveSettings = async () => {
    if (!data) return;
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.settings)
      });
      if (res.ok) {
        triggerToast("🌐 General Website Layout and Information saved successfully!");
      }
    } catch (e: any) {
      setErrorMsg("Error saving config: " + e.message);
    }
  };

  const handleSettingsFieldChange = (field: keyof WebsiteSettings, value: string) => {
    if (!data) return;
    setData({
      ...data,
      settings: {
        ...data.settings,
        [field]: value
      }
    });
  };

  // Listings Saving (Addition/Edits)
  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !newProperty.title) return;
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProperty)
      });
      if (res.ok) {
        const json = await res.json();
        // Reload all data to acquire standard state
        await fetchData();
        // Reset properties form
        setNewProperty({
          title: '',
          price: 150,
          location: 'Baneshwor, Kathmandu',
          type: 'House',
          beds: 3,
          baths: 2,
          area: '4 Aana 2 Paisa',
          status: 'Verified',
          imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
          monthlyIncome: 65000,
          totalCostEstimate: 15500000,
          refurbishEstimate: 1200000,
          description: 'Physically seismically vetted residential layout. Clear land boundaries.',
          featured: false,
          feasibilityScore: 85
        });
        triggerToast(`🎉 Listing added onto the Kathmandu Database!`);
      }
    } catch (er: any) {
      setErrorMsg("Failed to add listing: " + er.message);
    }
  };

  const handleEditProperty = async (updated: PropertyListing) => {
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        // Optimistically update memory values
        if (data) {
          const index = data.listings.findIndex(p => p.id === updated.id);
          if (index > -1) {
            const newList = [...data.listings];
            newList[index] = updated;
            setData({ ...data, listings: newList });
          }
        }
        triggerToast(`✏️ Property "${updated.title}" live stats saved!`);
      }
    } catch (er: any) {
      setErrorMsg("Failed to edit property: " + er.message);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    if (!window.confirm("Permanently de-list this property?")) return;
    try {
      const res = await fetch(`/api/listings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (data) {
          setData({
            ...data,
            listings: data.listings.filter(p => p.id !== id)
          });
        }
        triggerToast("Property de-listed successfully.");
      }
    } catch (er: any) {
      setErrorMsg(er.message);
    }
  };

  // Team Expert Operations (Addition/Deletions)
  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !newTeam.name) return;
    try {
      const res = await fetch('/api/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTeam)
      });
      if (res.ok) {
        await fetchData();
        setNewTeam({
          name: '',
          role: 'Engineer',
          title: '',
          valueProvided: '',
          imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300'
        });
        triggerToast("💼 Registered replacement expert into Wonder Nepal!");
      }
    } catch (er: any) {
      setErrorMsg(er.message);
    }
  };

  const handleDeleteTeam = async (id: string) => {
    if (!window.confirm("Remove this expert from portal listings?")) return;
    try {
      const res = await fetch(`/api/team/${id}`, { method: 'DELETE' });
      if (res.ok) {
        if (data) {
          setData({
            ...data,
            team: data.team.filter(t => t.id !== id)
          });
        }
        triggerToast("Expert removed safely.");
      }
    } catch (er: any) {
      setErrorMsg(er.message);
    }
  };

  // Interactive Property loading into Simulation Sandbox
  const handleAnalyzeFeasibility = (property: PropertyListing) => {
    // ExpectedRent: Direct NPR. Price: In lakhs. Refurbish: In Lakhs (NPR/100,000)
    const priceLakhs = property.price;
    const refurbishLakhs = property.refurbishEstimate / 100000;
    
    setCalculatorOverrides({
      price: priceLakhs,
      refurbish: refurbishLakhs,
      rent: property.monthlyIncome
    });

    triggerToast(`📊 Loaded "${property.title}" parameters into the Feasibility Sandbox below!`);

    // Smooth scroll straight down to Simulation Dashboard
    const element = document.getElementById('calculator-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filters logic
  const filteredListings = data ? data.listings.filter(p => {
    const matchesFilter = selectedType === 'All' || p.type === selectedType;
    const matchesKeyword = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.location.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.type.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesKeyword;
  }) : [];

  if (loading && !data) {
    return (
      <div id="loading-state" className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="h-12 w-12 border-4 border-gold-500 border-t-brand-900 rounded-full animate-spin" />
          <div>
            <h2 className="text-lg font-bold text-brand-900 font-display">Concurring Kathmandu Portal</h2>
            <p className="text-xs text-gray-400 mt-1">Booting database and verifying professional directories...</p>
          </div>
        </div>
      </div>
    );
  }

  const settings = data?.settings || initialDataOutline.settings;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 select-text text-gray-800">
      
      {/* 1. TOP PORTAL CONTROLS (Floating CMS Bar) */}
      <div className="sticky top-0 z-50 bg-brand-900 shadow-md border-b border-gold-500/30">
        <div className="max-w-7xl mx-auto px-4 py-2 sm:py-3 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 rounded-md bg-gold-500 text-brand-900 font-black text-xs font-mono uppercase tracking-widest">
              Kathmandu HQ
            </span>
            <span className="text-stone-300 text-xs hidden md:block">
              Wonder Nepal Real Estate Pvt. Ltd. Codebase
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Reset defaults button */}
            <button 
              onClick={handleResetDatabase}
              title="Reset values back to base template defaults"
              className="flex items-center gap-1 bg-white/10 hover:bg-white/20 text-stone-200 hover:text-white px-2 py-1 rounded text-xs font-medium cursor-pointer transition-colors"
            >
              <RefreshCw className="h-3 w-3" /> Reset Template
            </button>

            {/* Portal toggler */}
            {!isAuthorized ? (
              <button 
                onClick={() => setShowPortal(!showPortal)}
                className="flex items-center gap-1.5 bg-gold-500 hover:bg-gold-600 font-semibold text-brand-900 px-3 py-1 rounded text-xs transition-transform hover:scale-[1.02] cursor-pointer"
              >
                <Lock className="h-3 w-3" /> Portal Access
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <Unlock className="h-3.5 w-3.5" /> Staff Mode Active
                </span>
                <button 
                  onClick={() => setIsEditMode(!isEditMode)}
                  className={`px-2.5 py-1 text-xs font-bold rounded cursor-pointer transition-all ${
                    isEditMode 
                    ? "bg-red-600 text-white hover:bg-red-700" 
                    : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  {isEditMode ? "Close Editor UI" : "Open Editor UI"}
                </button>
                <button 
                  onClick={() => {
                    setIsAuthorized(false);
                    setIsEditMode(false);
                  }}
                  className="text-stone-300 hover:text-white text-xs underline"
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Portal Unlocking Drop-down Form */}
        {showPortal && !isAuthorized && (
          <div className="bg-brand-800 text-white border-t border-brand-700">
            <div className="max-w-xl mx-auto px-4 py-6 text-center space-y-4">
              <div className="mx-auto h-11 w-11 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center text-gold-500">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-wider uppercase text-white font-display">Staff Portal Authentication</h4>
                <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">
                  To modify frontend content, listings, bank logs, and metadata parameters, unlock live CMS with the pre-arranged credentials.
                </p>
              </div>
              <form onSubmit={handleAuthorize} className="flex gap-2 max-w-sm mx-auto">
                <input
                  type="password"
                  placeholder="Enter Password (wonder123)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-brand-900 border border-brand-600 rounded text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gold-500"
                />
                <button
                  type="submit"
                  className="bg-gold-500 hover:bg-gold-600 font-bold text-brand-900 px-4 py-1.5 rounded text-xs cursor-pointer"
                >
                  Unlock Live-CMS
                </button>
              </form>
              <p className="text-[10px] text-gold-400">
                💡 Tip: Use password <strong>wonder123</strong> to unlock instantly.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* SUCCESS/ERROR NOTIFICATION TOASTS */}
      {successMsg && (
        <div id="toast-success" className="fixed bottom-6 right-6 z-50 max-w-md bg-brand-900 text-white border-l-4 border-gold-400 p-4 rounded-xl shadow-2xl animate-bounce flex items-start gap-3">
          <Check className="h-5 w-5 text-gold-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-gold-500 block">System Event</span>
            <p className="text-gray-200 mt-0.5">{successMsg}</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div id="toast-error" className="fixed bottom-6 right-6 z-50 max-w-md bg-red-950 text-white border-l-4 border-red-500 p-4 rounded-xl shadow-2xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold text-red-400 block">Connection Warning</span>
            <p className="text-red-200 mt-0.5">{errorMsg}</p>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-gray-400 hover:text-white text-xs ml-auto font-bold">×</button>
        </div>
      )}

      {/* 2. MAIN HEADER & BRAND NAVIGATION */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            
            {/* Logo and company title block */}
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-xl bg-gradient-to-tr from-brand-900 to-brand-750 flex items-center justify-center text-gold-500 shadow-lg border border-brand-700 shrink-0 select-none">
                <Building className="h-7 w-7" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-gold-600 block leading-tight">Kathmandu Elite Services</span>
                <span className="text-xl sm:text-2xl font-black tracking-tight text-brand-900 font-display block leading-none">
                  Wonder Nepal Real Estate Pvt. Ltd.
                </span>
                <span className="text-xs text-gray-500 font-sans mt-0.5 block">
                  Legitimate Property Platform with Verified Nepalese Experts
                </span>
              </div>
            </div>

            {/* Quick anchors */}
            <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold text-brand-700 font-sans">
              <a href="#properties-section" className="hover:text-gold-600 transition-colors">Properties</a>
              <span className="text-gray-300">|</span>
              <a href="#calculator-section" className="hover:text-gold-600 transition-colors">Feasibility Portal</a>
              <span className="text-gray-300">|</span>
              <a href="#team-section" className="hover:text-gold-600 transition-colors">Professional Team</a>
              <span className="text-gray-300">|</span>
              <a href="#refurbish-section" className="hover:text-gold-600 transition-colors">Refurbishments</a>
              <span className="text-gray-300">|</span>
              <a href="#loans-section" className="hover:text-gold-600 transition-colors">Home Loans</a>
            </nav>
          </div>
        </div>
      </header>

      {/* 3. HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-900 py-20 sm:py-28 text-white">
        
        {/* Background photo of premium modern structural real estate */}
        <div className="absolute inset-0 z-0">
          <img 
            src={settings.heroImage} 
            alt="Kathmandu Luxury Estate"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-900/90 to-brand-900/60" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-6 sm:space-y-8">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gold-500/15 text-gold-400 border border-gold-500/30">
            <ShieldCheck className="h-4 w-4" /> 100% Legitimate Kathmandu Listings
          </div>

          {/* EDITABLE HERO SECTION */}
          {isEditMode ? (
            <div className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/10 text-left max-w-3xl mx-auto">
              <h5 className="text-xs font-bold text-gold-400 uppercase tracking-widest pb-1 border-b border-white/10">✏️ Hero Live Layout Editor</h5>
              
              <div className="space-y-2 text-xs">
                <label className="block text-gray-300">Hero Main Headline</label>
                <input
                  type="text"
                  value={settings.heroTitle}
                  onChange={(e) => handleSettingsFieldChange('heroTitle', e.target.value)}
                  className="w-full px-3 py-2 bg-brand-900 border border-brand-700 rounded text-xs text-white placeholder-gray-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="block text-gray-300">Hero Subtitle/Intro Text</label>
                <textarea
                  rows={2}
                  value={settings.heroSubtitle}
                  onChange={(e) => handleSettingsFieldChange('heroSubtitle', e.target.value)}
                  className="w-full px-3 py-2 bg-brand-900 border border-brand-700 rounded text-xs text-white placeholder-gray-500 focus:outline-none"
                />
              </div>

              <div className="space-y-2 text-xs">
                <label className="block text-gray-300">Hero Landscape Image URL</label>
                <input
                  type="text"
                  value={settings.heroImage}
                  onChange={(e) => handleSettingsFieldChange('heroImage', e.target.value)}
                  className="w-full px-3 py-2 bg-brand-900 border border-brand-700 rounded text-xs text-white placeholder-gray-500 focus:outline-none"
                />
              </div>

              <button
                onClick={handleSaveSettings}
                className="bg-gold-500 hover:bg-gold-600 text-brand-900 px-4 py-1.5 rounded text-xs font-bold cursor-pointer"
              >
                Save Layout State
              </button>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-6">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-display tracking-tight text-white max-w-4xl mx-auto leading-tight">
                {settings.heroTitle}
              </h1>
              <p className="text-sm sm:text-lg text-stone-300 max-w-3xl mx-auto font-light leading-relaxed">
                {settings.heroSubtitle}
              </p>
            </div>
          )}

          {/* Quick numbers widget */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 text-center">
            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/5">
              <span className="text-2xl sm:text-3xl font-black text-gold-500 font-display block">100%</span>
              <span className="text-[10px] text-gray-400 uppercase tracking-widest block mt-0.5">Vetted Listings</span>
            </div>
            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/5">
              <span className="text-2xl sm:text-3xl font-black text-gold-500 font-display block">Rs. 0</span>
              <span className="text-[10px] text-gray-400 uppercase tracking-widest block mt-0.5">Hidden Agent Fee</span>
            </div>
            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/5">
              <span className="text-2xl sm:text-3xl font-black text-gold-500 font-display block">5 Highs</span>
              <span className="text-[10px] text-gray-400 uppercase tracking-widest block mt-0.5">Expert Vetting Classes</span>
            </div>
            <div className="bg-white/5 backdrop-blur-xs p-4 rounded-xl border border-white/5">
              <span className="text-2xl sm:text-3xl font-black text-gold-500 font-display block">NPR 15Cr+</span>
              <span className="text-[10px] text-gray-400 uppercase tracking-widest block mt-0.5">Volume Vetted</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPANY MISSION & CORE VALUES ( Kathmandu Context ) */}
      <section className="bg-white border-y border-gray-100 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <div className="flex items-center gap-2">
            <span className="h-px bg-gold-500 flex-1" />
            <h2 className="text-xs font-black uppercase tracking-widest text-gold-600 text-center px-4 font-display">
              Legitimate Market Correction
            </h2>
            <span className="h-px bg-gold-500 flex-1" />
          </div>

          {isEditMode ? (
            <div className="space-y-4 p-5 bg-cream-50 rounded-xl border border-cream-100">
              <span className="text-xs font-bold text-brand-900 block">✏️ Editorial Board Description</span>
              <textarea
                rows={5}
                value={settings.companyDescription}
                onChange={(e) => handleSettingsFieldChange('companyDescription', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-brand-900 focus:outline-none focus:ring-1 focus:ring-brand-900"
              />
              <button
                onClick={handleSaveSettings}
                className="bg-brand-900 text-white px-4 py-1.5 rounded text-xs font-bold cursor-pointer"
              >
                Save Layout State
              </button>
            </div>
          ) : (
            <p className="text-sm font-sans text-brand-700 leading-relaxed text-center font-light">
              {settings.companyDescription}
            </p>
          )}

          {/* Quick value grids detailing our legitimacy blueprint */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            <div className="p-5 bg-stone-50 rounded-2xl border border-gray-100">
              <h4 className="text-sm font-bold text-brand-900 font-display flex items-center gap-1.5">
                <span className="text-gold-500">✔</span> Vetted Physical Safety
              </h4>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Every building listed comes with an engineer-issued blueprint check and seismic foundation safety tolerances after rigorous structural inspections.
              </p>
            </div>
            <div className="p-5 bg-stone-50 rounded-2xl border border-gray-100">
              <h4 className="text-sm font-bold text-brand-900 font-display flex items-center gap-1.5">
                <span className="text-gold-500">✔</span> Transparent Valuation
              </h4>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                No arbitrary price spikes. Our valuators check official registry values and 12-month area matrices so you acquire land at objective prices.
              </p>
            </div>
            <div className="p-5 bg-stone-50 rounded-2xl border border-gray-100">
              <h4 className="text-sm font-bold text-brand-900 font-display flex items-center gap-1.5">
                <span className="text-gold-500">✔</span> Double-Mapping Checked
              </h4>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                Our in-house lawyers audit Lalpurja state titles and check boundaries to protect you from common Himalayan overlapping lease disputes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LISTINGS DISPLAY & SEARCH FILTERS */}
      <section id="properties-section" className="max-w-7xl mx-auto px-4 py-16 sm:py-24 space-y-8">
        
        {/* Dynamic header */}
        <div className="flex flex-col md:flex-row items-baseline justify-between gap-4 border-b border-gray-150 pb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-900 tracking-tight font-display">
              Vetted Kathmandu Property Listings
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Select or search verified properties to automatically analyze their monthly profit/cost metrics below
            </p>
          </div>

          <div className="flex items-center gap-2 mt-2 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search Baluwatar, Jhamsikhel, plots..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-64 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>
        </div>

        {/* Filter categories tabs & CRM count label */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'House', 'Apartment', 'Land', 'Commercial'].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedType(category)}
                className={`px-3 py-1.5 rounded-lg border font-semibold tracking-tight transition-all cursor-pointer ${
                  selectedType === category 
                  ? "bg-brand-900 border-brand-900 text-white" 
                  : "bg-white border-gray-200 text-brand-700 hover:border-gray-350"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <span className="text-[11px] font-mono text-gray-500">
            Rendered {filteredListings.length} of {data?.listings.length} verified listings on portal directory
          </span>
        </div>

        {/* PROPERTY LISTINGS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          
          {/* CMS: Add Property listing card */}
          {isEditMode && (
            <div className="bg-cream-50 rounded-2xl p-5 border-2 border-dashed border-gold-500/50 flex flex-col justify-between min-h-[500px]">
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-gold-500/20">
                  <div className="p-1.5 bg-gold-500/15 text-gold-600 rounded">
                    <Plus className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-brand-900 font-display">Fast List a New Property</span>
                </div>

                <form onSubmit={handleAddProperty} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-gray-500 mb-1">Property Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Modern Residential Villa"
                      value={newProperty.title}
                      onChange={(e) => setNewProperty({ ...newProperty, title: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1">Price (Lakhs)</label>
                      <input
                        type="number"
                        required
                        value={newProperty.price}
                        onChange={(e) => setNewProperty({ ...newProperty, price: Number(e.target.value) })}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1">Monthly Rent (NPR)</label>
                      <input
                        type="number"
                        required
                        value={newProperty.monthlyIncome}
                        onChange={(e) => setNewProperty({ ...newProperty, monthlyIncome: Number(e.target.value) })}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1">Refurbish (NPR)</label>
                      <input
                        type="number"
                        required
                        value={newProperty.refurbishEstimate}
                        onChange={(e) => setNewProperty({ ...newProperty, refurbishEstimate: Number(e.target.value) })}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1">Area Unit</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., 5 Aana"
                        value={newProperty.area}
                        onChange={(e) => setNewProperty({ ...newProperty, area: e.target.value })}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1">Type</label>
                      <select
                        value={newProperty.type}
                        onChange={(e) => setNewProperty({ ...newProperty, type: e.target.value as any })}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="House">House</option>
                        <option value="Apartment">Apartment</option>
                        <option value="Land">Land</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1">Verification</label>
                      <select
                        value={newProperty.status}
                        onChange={(e) => setNewProperty({ ...newProperty, status: e.target.value as any })}
                        className="w-full bg-white border border-gray-300 rounded px-2 py-1"
                      >
                        <option value="Verified">Verified</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Sold">Sold</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1">Kathmandu Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Baluwatar, Kathmandu"
                      value={newProperty.location}
                      onChange={(e) => setNewProperty({ ...newProperty, location: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1">Property Photo Link</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/..."
                      value={newProperty.imageUrl}
                      onChange={(e) => setNewProperty({ ...newProperty, imageUrl: e.target.value })}
                      className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-gold-400 hover:bg-gold-500 text-brand-900 font-bold py-2 rounded-xl transition duration-200 cursor-pointer text-xs"
                  >
                    🚀 Write to Database file
                  </button>
                </form>
              </div>
              <p className="text-[10px] text-gray-400 mt-4 leading-relaxed bg-white p-2.5 rounded border border-gold-500/10">
                Notice: Newly registered listings default to receiving structural and legal signoff indicators automatically.
              </p>
            </div>
          )}

          {/* Render Active listings */}
          {filteredListings.length > 0 ? (
            filteredListings.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isEditing={isEditMode}
                onEdit={handleEditProperty}
                onDelete={handleDeleteProperty}
                onSelectForAnalysis={handleAnalyzeFeasibility}
              />
            ))
          ) : (
            <div className="col-span-1 md:col-span-3 py-16 text-center bg-white rounded-3xl border border-gray-150 p-8 space-y-3">
              <span className="text-3xl">🏜️</span>
              <h4 className="text-base font-bold text-brand-900 font-display">No Verified Listings Found Matching Filters</h4>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                Try clearing search boxes or resetting layout defaults. If in Admin mode, append your proprietary listings at the first square panel!
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. COHESIVE SYSTEM FEASIBILITY ANALYSIS INTERMEDIARY PORTAL */}
      <section className="bg-brand-900 text-white border-y border-gold-500/20 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <span className="inline-block bg-gold-500 text-brand-950 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider font-mono">
                Mandate Core
              </span>
              <h2 className="text-3xl font-black font-display tracking-tight text-white leading-tight">
                Evaluating Income VS Cost
              </h2>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
                Arbitrary valuations damage buyer trust. We provide fully computed expected rental incomes against overall purchase down payments, renovation reserves, and bank loan amortization.
              </p>
              
              <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3 text-xs leading-relaxed">
                <span className="font-bold text-gold-400 block">How We Audit Feasibility:</span>
                <p>1. <strong>Cap Rate Assessment:</strong> Target average 6%-9% Kathmandu rental returns depending on local sub-sectors.</p>
                <p>2. <strong>Debt Service Coverage:</strong> Ensure net rental inflows comfortably offset Commercial Bank EMIs to minimize stress.</p>
              </div>
            </div>

            <div className="p-4 bg-cream-100/10 rounded-xl border border-gold-500/20 text-xs">
              <span className="text-gold-400 font-semibold block">📊 Verification Note:</span>
              <p className="text-gray-300 mt-1">Click <strong>"Analyze Financial Feasibility"</strong> on any property card above to load its real metrics into the simulator instantly! Adjust variables dynamically to assess cashflow.</p>
            </div>
          </div>

          <div className="lg:col-span-8">
            {/* The core interactive component embedding overrides */}
            <InvestmentCalculator 
              selectedPrice={calculatorOverrides.price}
              selectedRefurbish={calculatorOverrides.refurbish}
              selectedRent={calculatorOverrides.rent}
            />
          </div>
        </div>
      </section>

      {/* 7. EXPERT RESIDENT TEAM PORTAL (Engineers, Valuators, Designers, Lawyers, IT Specialists) */}
      <section id="team-section" className="max-w-7xl mx-auto px-4 py-16 sm:py-24 space-y-8">
        <div className="text-center space-y-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-gold-600 block">Sovereign Directory</span>
          <h2 className="text-2xl sm:text-3xl font-black text-brand-900 tracking-tight font-display">
            Meet Our Certified Expert Board
          </h2>
          <p className="text-xs text-gray-500 max-w-2xl mx-auto leading-relaxed">
            Wonder Nepal is operated by verified practitioners spanning critical real estate categories. Each member guarantees real, protective client advantages.
          </p>
        </div>

        {/* TEAM MEMEBER CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          
          {/* Loop Team */}
          {data?.team.map((member) => (
            <div key={member.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col justify-between hover:shadow-md transition-all duration-300 text-center relative group">
              
              {/* Delete button in CMS mode */}
              {isEditMode && (
                <button
                  onClick={() => handleDeleteTeam(member.id)}
                  title="Remove team member"
                  className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full shadow-xs hover:bg-red-700 cursor-pointer z-10"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}

              <div className="space-y-3">
                <div className="h-20 w-20 rounded-full mx-auto overflow-hidden bg-gray-50 border-2 border-gold-500/20 shadow-inner">
                  <img 
                    src={member.imageUrl} 
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <h4 className="text-sm font-bold text-brand-900 tracking-tight block">{member.name}</h4>
                  <span className="inline-block bg-brand-900/5 text-brand-700 border border-brand-900/10 px-2 py-0.5 rounded text-[9px] font-bold uppercase mt-1">
                    {member.role}
                  </span>
                  <span className="text-[10px] text-gray-500 block font-medium mt-0.5">{member.title}</span>
                </div>
              </div>

              {/* The core explicitly stated value prompt */}
              <div className="mt-4 pt-3 border-t border-gray-100 text-left">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gold-600 block mb-1">Value Provided:</span>
                <p className="text-[11px] text-gray-600 leading-relaxed font-sans font-light">
                  {member.valueProvided}
                </p>
              </div>
            </div>
          ))}

          {/* CMS ADD TEAM MEMBER CARD */}
          {isEditMode && (
            <div className="bg-cream-50/70 rounded-2xl border-2 border-dashed border-gold-500/40 p-4 font-sans text-xs">
              <span className="font-bold text-brand-900 block pb-1 border-b border-gold-500/20 mb-3">💼 Enroll New Expert</span>
              
              <form onSubmit={handleAddTeam} className="space-y-2">
                <div>
                  <label className="block text-gray-500 mb-0.5">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Er. Sunil Bhandari"
                    value={newTeam.name}
                    onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-gray-500 mb-0.5">Professional Role</label>
                  <select
                    value={newTeam.role}
                    onChange={(e) => setNewTeam({ ...newTeam, role: e.target.value as any })}
                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs"
                  >
                    <option value="Engineer">Engineer</option>
                    <option value="Valuator">Valuator</option>
                    <option value="Designer">Designer</option>
                    <option value="Lawyer">Lawyer</option>
                    <option value="IT Professional">IT Professional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-500 mb-0.5">Specific Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lead Concrete Specialist"
                    value={newTeam.title}
                    onChange={(e) => setNewTeam({ ...newTeam, title: e.target.value })}
                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-gray-500 mb-0.5">Value Provided to Clients</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Details what direct advantage this role ensures for buyers..."
                    value={newTeam.valueProvided}
                    onChange={(e) => setNewTeam({ ...newTeam, valueProvided: e.target.value })}
                    className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-900 hover:bg-brand-850 text-white font-bold py-1.5 rounded text-[11px] cursor-pointer mt-2"
                >
                  Confirm Expert Enrollment
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* 8. REFURBISHING & RENOVATION WORKS SHOWCASE */}
      <section id="refurbish-section" className="bg-cream-50 border-t border-b border-cream-100 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-gold-600 tracking-wider uppercase font-mono">
              <Hammer className="h-4 w-4" /> Comprehensive Renovation Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-brand-900 tracking-tight font-display">
              Post-Acquisition Refurbishments
            </h2>

            {isEditMode ? (
              <div className="space-y-4">
                <textarea
                  rows={4}
                  value={settings.refurbishIntro}
                  onChange={(e) => handleSettingsFieldChange('refurbishIntro', e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-brand-900 focus:outline-none"
                />
                <button
                  onClick={handleSaveSettings}
                  className="bg-brand-900 text-white px-4 py-1.5 rounded text-xs font-bold cursor-pointer"
                >
                  Save Layout State
                </button>
              </div>
            ) : (
              <p className="text-sm text-brand-700 leading-relaxed font-sans font-light">
                {settings.refurbishIntro}
              </p>
            )}

            <div className="space-y-4">
              <div className="flex gap-3 items-start">
                <div className="h-6 w-6 rounded-full bg-gold-500/15 text-gold-600 flex items-center justify-center text-xs shrink-0 font-bold mt-0.5">1</div>
                <div>
                  <h4 className="text-xs font-bold text-brand-900 uppercase tracking-widest">Acoustic & Solar Micro-Grids</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Adapting older Kathmandu bricks with modern insulation and efficient lithium solar battery arrays.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="h-6 w-6 rounded-full bg-gold-500/15 text-gold-600 flex items-center justify-center text-xs shrink-0 font-bold mt-0.5">2</div>
                <div>
                  <h4 className="text-xs font-bold text-brand-900 uppercase tracking-widest">Earthquake Retrofitting</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Embedding subtle metal trusses and concrete curing into historical architecture structures safely.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {/* High visual quality before-after placeholder */}
            <div className="bg-white rounded-3xl p-6 border border-cream-100 shadow-md relative overflow-hidden space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-800 font-display">Active Renovation Matrix</span>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-lg border border-emerald-100">
                  Approved Standard
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block text-center">Unrenovated Brick Layout</span>
                  <div className="h-44 rounded-xl overflow-hidden shadow-xs relative">
                    <img 
                      src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=400" 
                      alt="Before" 
                      className="w-full h-full object-cover grayscale opacity-80"
                    />
                    <span className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 text-[9px] text-white font-mono rounded">Yield: 2.2%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-gold-600 uppercase tracking-widest block text-center">Refurbished Modern Studio</span>
                  <div className="h-44 rounded-xl overflow-hidden shadow-xs border-2 border-gold-500 relative">
                    <img 
                      src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=400" 
                      alt="After" 
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 bg-emerald-600 px-2 py-0.5 text-[9px] text-white font-mono font-bold rounded">Yield: 7.8%</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 text-center font-light leading-relaxed">
                *Studies show spatial modernization and physical concrete treatment boosts active rent values by over <strong>35% - 50%</strong> in Kathmandu's premium expat markets.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. HOME LOAN FUNDING FRAMEWORK ( Commercial A-Grade to Microfinances ) */}
      <section id="loans-section" className="max-w-7xl mx-auto px-4 py-16 sm:py-24 space-y-8">
        <div className="text-center space-y-3">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-gold-600 block">Sovereign Financial Support</span>
          <h2 className="text-2xl sm:text-3xl font-black text-brand-900 tracking-tight font-display">
            Fast-Track Financial Alliances
          </h2>
          
          {isEditMode ? (
            <div className="max-w-2xl mx-auto">
              <textarea
                rows={3}
                value={settings.loanFaqIntro}
                onChange={(e) => handleSettingsFieldChange('loanFaqIntro', e.target.value)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded text-xs text-brand-900 focus:outline-none"
              />
              <button
                onClick={handleSaveSettings}
                className="bg-brand-900 text-white px-4 py-1.5 rounded text-xs font-bold cursor-pointer mt-2"
              >
                Save Layout State
              </button>
            </div>
          ) : (
            <p className="text-xs text-gray-500 max-w-2xl mx-auto leading-relaxed">
              {settings.loanFaqIntro}
            </p>
          )}
        </div>

        {/* BANK RATES MATRIX CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {data?.loans.map((partner) => (
            <div key={partner.id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-gold-500/30 transition-all duration-300">
              <div className="space-y-4">
                <span className="inline-block bg-gold-500/10 border border-gold-500/20 text-gold-600 text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                  {partner.type}
                </span>

                <div>
                  <h4 className="text-sm font-bold text-brand-900 tracking-tight block">{partner.bankName}</h4>
                  <span className="text-xs text-gray-400 block mt-0.5">Approved Corridor</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-2 gap-2 text-center text-xs">
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase">Interest</span>
                  <span className="font-bold text-brand-900 text-ellipsis inline-block max-w-full">{partner.interestRateRange}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[9px] uppercase">Tenure Max</span>
                  <span className="font-bold text-brand-950">{partner.maxTenureYears} Years</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* BANK FAQS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-gray-50/50 p-6 sm:p-8 rounded-3xl border border-gray-100 mt-10">
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-brand-900 font-display">Who processes the loan documentation?</h4>
            <p className="text-xs text-gray-500 leading-relaxed font-light">
              Our in-house legal advisor Keshav Sapkota coordinates directly with credit officers of Nabil, Global IME, state-backed banks, and Microfinances. We manage Lalpurja blueprint verification, property evaluation mappings, and bank filing from start to finish.
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-brand-900 font-display">Are outskirts agricultural land plots eligible?</h4>
            <p className="text-xs text-gray-500 leading-relaxed font-light">
              Yes. While standard Commercial A-Grade Banks prioritize concrete buildings, our deep integrations with microfinance corridors (such as Chhimek or Sana Kisan) unlock niche financing for outer boundaries farming plots.
            </p>
          </div>
        </div>
      </section>

      {/* 10. ELITE FOOTER & EDITABLE CONTACT FIELDS */}
      <footer className="bg-brand-900 text-stone-300 border-t border-gold-500/15 py-16">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-12 gap-10">
          
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-gold-400 flex items-center justify-center text-brand-900">
                <Building className="h-5 w-5" />
              </div>
              <span className="text-sm font-bold tracking-wider uppercase text-white font-display">Wonder Nepal Real Estate</span>
            </div>
            <p className="text-xs text-stone-400 leading-relaxed font-light">
              Kathmandu's premier full-service property acquisition, valuation, legal audit, and refurbishment service provider. Establishing transaction safety across the Valley.
            </p>
            <p className="text-[10px] text-gold-400 font-mono">
              Registered Real Estate Pvt. Ltd. | Kathmandu, Nepal.
            </p>
          </div>

          {/* EDITABLE CONTACT BLOCKS */}
          <div className="md:col-span-7 space-y-6">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest font-display pb-1 border-b border-white/10">
              Verified Office Details
            </h4>

            {isEditMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-white/5 p-4 rounded-xl">
                <div className="space-y-1">
                  <label className="text-gray-400">Office Mail</label>
                  <input
                    type="text"
                    value={settings.contactEmail}
                    onChange={(e) => handleSettingsFieldChange('contactEmail', e.target.value)}
                    className="w-full bg-brand-900 border border-brand-700 rounded px-2 py-1 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400">Office Phones</label>
                  <input
                    type="text"
                    value={settings.contactPhone}
                    onChange={(e) => handleSettingsFieldChange('contactPhone', e.target.value)}
                    className="w-full bg-brand-900 border border-brand-700 rounded px-2 py-1 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400">Office Location</label>
                  <input
                    type="text"
                    value={settings.contactAddress}
                    onChange={(e) => handleSettingsFieldChange('contactAddress', e.target.value)}
                    className="w-full bg-brand-900 border border-brand-700 rounded px-2 py-1 text-white"
                  />
                </div>
                <div className="col-span-3 pt-2 text-right">
                  <button
                    onClick={handleSaveSettings}
                    className="bg-gold-500 hover:bg-gold-600 text-brand-900 px-4 py-1 rounded font-bold"
                  >
                    Save Contact Info
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-stone-300">
                <div className="flex gap-2.5 items-start">
                  <Mail className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Email Enquiries</span>
                    <a href={`mailto:${settings.contactEmail}`} className="hover:text-gold-400 text-stone-400 block mt-1 break-all select-all">
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>

                <div className="flex gap-2.5 items-start">
                  <Phone className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Call Vetting Officers</span>
                    <span className="text-stone-400 block mt-1 select-all">
                      {settings.contactPhone}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 items-start">
                  <MapPin className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">Physical Headquarters</span>
                    <address className="text-stone-400 block mt-1 not-italic whitespace-pre-line leading-relaxed select-all">
                      {settings.contactAddress}
                    </address>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-white/5 text-center text-[11px] text-stone-500">
          <p>© {new Date().getFullYear()} Wonder Nepal Real Estate Pvt. Ltd. All rights reserved. Vetted by our resident Structural Engineers, Valuators, and Attorneys.</p>
        </div>
      </footer>
    </div>
  );
}

// Sturdy fallback outlines in case network experiences delay during startup
const initialDataOutline = {
  settings: {
    heroTitle: "Verified Properties. Trusted Gurus. Legitimate Transactions.",
    heroSubtitle: "Welcome to Kathmandu's premium client-first real estate platform. Backed by a full house of senior engineers, professional valuators, interior designers, land lawyers, and IT experts.",
    heroImage: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1600",
    companyDescription: "Wonder Nepal Real Estate Pvt. Ltd. is a premier real estate platform established to reform property exchanges within Kathmandu and wider Nepal.",
    loanFaqIntro: "Through our long-term structural alliances, we fast-track financing from Nepal's Commercial A-Grade Banks down to localized microfinances.",
    refurbishIntro: "Do not pass on a house just because it looks dated. We handle post-purchase spatial restructuring from start to finish.",
    contactEmail: "info@wondernepalrealestate.com",
    contactPhone: "+977-1-4439088",
    contactAddress: "Lal Durbar Marg, Kamaladi, Kathmandu"
  }
};
