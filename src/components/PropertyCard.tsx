import React from 'react';
import { Home, MapPin, Building, Ruler, HelpCircle, Eye, Calculator, Edit, Trash, CheckCircle } from 'lucide-react';
import { PropertyListing } from '../types';

interface PropertyCardProps {
  key?: string | number;
  property: PropertyListing;
  isEditing: boolean;
  onEdit: (updated: PropertyListing) => void;
  onDelete: (id: string) => void;
  onSelectForAnalysis: (property: PropertyListing) => void;
}

export default function PropertyCard({
  property,
  isEditing,
  onEdit,
  onDelete,
  onSelectForAnalysis
}: PropertyCardProps) {

  // Formatter for NPR Currency
  const formatNPR = (val: number) => {
    // A-lakh is 100,000; A-crore is 10,000,000
    // property.price enters in lakhs of currency
    const totalNpr = val * 100000;
    if (totalNpr >= 10000000) {
      return `Rs. ${(totalNpr / 10000000).toFixed(2)} Crore`;
    } else {
      return `Rs. ${(totalNpr / 100000).toFixed(0)} Lakh`;
    }
  };

  const handleInputChange = (field: keyof PropertyListing, value: any) => {
    onEdit({
      ...property,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col h-full group relative">
      
      {/* Verification overlay badge */}
      {property.status === 'Verified' && (
        <div className="absolute top-4 left-4 z-10 bg-emerald-600/95 backdrop-blur-xs text-white px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-lg flex items-center gap-1.5 border border-emerald-400/20 group/verified cursor-help">
          <CheckCircle className="h-3.5 w-3.5" />
          <span>✓ Wonder Verified</span>
          
          {/* Hover tooltip detailing our 3 core specialists' audits */}
          <div className="absolute top-8 left-0 hidden group-hover/verified:block w-72 bg-brand-900 border border-brand-800 text-gray-200 p-4 rounded-xl shadow-2xl z-20 text-[11px] normal-case tracking-normal space-y-2 pointer-events-none">
            <p className="font-bold text-gold-500 text-[12px] pb-1 border-b border-brand-800">Assured Vetting Report Details</p>
            <p><strong>🛠️ Physical Integrity:</strong> Er. Ramesh Adhikari verified 12 safety points and structural foundation charts.</p>
            <p><strong>📊 Price Audited:</strong> Mr. Saroj Dhakal computed current market valuation metrics (Zero artificial inflation).</p>
            <p><strong>⚖️ Title Deed Vetted:</strong> Adv. Keshav Sapkota cleared Land Office blue-prints and verified Lalpurja deeds.</p>
          </div>
        </div>
      )}

      {/* Property visual banner */}
      <div className="relative h-56 w-full overflow-hidden bg-gray-100">
        <img
          src={property.imageUrl || "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800"}
          alt={property.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex justify-between items-end">
          <span className="inline-flex items-center gap-1 bg-brand-900/90 text-white text-xs font-semibold px-2.5 py-1 rounded-md border border-brand-700">
            <Building className="h-3.5 w-3.5 text-gold-500" />
            {property.type}
          </span>
          <span className="text-white font-black text-lg tracking-tight font-display">
            {formatNPR(property.price)}
          </span>
        </div>
      </div>

      {/* CMS Interface or Normal Card Content */}
      {isEditing ? (
        <div className="p-5 flex-1 flex flex-col justify-between bg-cream-50/70 space-y-3 border-t-2 border-gold-500">
          <div className="space-y-2.5 text-xs">
            <span className="font-bold text-brand-900 block pb-1 border-b border-gray-200">🛠️ Property Editor</span>
            
            <div>
              <label className="block font-medium text-gray-600 mb-1">Title</label>
              <input 
                type="text" 
                value={property.title} 
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-gray-600 mb-1">Price (Lakhs)</label>
                <input 
                  type="number" 
                  value={property.price} 
                  onChange={(e) => handleInputChange('price', Number(e.target.value))}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-600 mb-1">Expected Rent (p.m.)</label>
                <input 
                  type="number" 
                  value={property.monthlyIncome} 
                  onChange={(e) => handleInputChange('monthlyIncome', Number(e.target.value))}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-gray-600 mb-1">Refurbish Est. (NPR)</label>
                <input 
                  type="number" 
                  value={property.refurbishEstimate} 
                  onChange={(e) => handleInputChange('refurbishEstimate', Number(e.target.value))}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
                />
              </div>
              <div>
                <label className="block font-medium text-gray-600 mb-1">Area Measure</label>
                <input 
                  type="text" 
                  value={property.area} 
                  onChange={(e) => handleInputChange('area', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-gray-600 mb-1">Kathmandu Location</label>
              <input 
                type="text" 
                value={property.location} 
                onChange={(e) => handleInputChange('location', e.target.value)}
                className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-gray-600 mb-1">Property Type</label>
                <select 
                  value={property.type} 
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
                >
                  <option value="House">House</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Land">Land</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-gray-600 mb-1">Vetting Status</label>
                <select 
                  value={property.status} 
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
                >
                  <option value="Verified">Verified</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-gray-600 mb-1">Image URL</label>
              <input 
                type="text" 
                value={property.imageUrl} 
                onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                className="w-full bg-white border border-gray-300 rounded px-2 py-1 text-xs text-brand-900 font-medium"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-3 border-t border-gray-200 mt-3">
            <button
              onClick={() => onDelete(property.id)}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Trash className="h-3.5 w-3.5" /> De-list
            </button>
          </div>
        </div>
      ) : (
        // Normal View
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-1">
              <h4 className="text-base font-bold text-brand-900 tracking-tight leading-snug group-hover:text-gold-600 transition-colors line-clamp-1">
                {property.title}
              </h4>
              <div className="flex items-center justify-center h-7 w-12 bg-cream-50 rounded-lg text-[10px] font-black border border-cream-100 text-gold-600 shrink-0 select-none">
                {property.feasibilityScore}%
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <MapPin className="h-3.5 w-3.5 text-gold-500 shrink-0" />
              <span className="line-clamp-1">{property.location}</span>
            </div>

            <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
              {property.description}
            </p>

            <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl my-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <Ruler className="h-3.5 w-3.5 text-brand-500" />
                <span className="text-gray-600">{property.area}</span>
              </div>
              {property.beds !== undefined && property.beds > 0 ? (
                <div className="flex items-center gap-1.5">
                  <Home className="h-3.5 w-3.5 text-brand-500" />
                  <span className="text-gray-600">{property.beds} BHK Layout</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-gold-500 rounded-full" />
                  <span className="text-gray-600">Premium Lot</span>
                </div>
              )}
            </div>

            {/* Feasibility Breakdown info segment */}
            <div className="border-t border-gray-100 pt-3 space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Expected Monthly Rent:</span>
                <span className="font-mono font-bold text-emerald-600">+{property.monthlyIncome.toLocaleString('en-NP')} NPR</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-500">Est. Refurbish Work:</span>
                <span className="font-mono font-bold text-amber-600">
                  {property.refurbishEstimate > 0 ? `${property.refurbishEstimate.toLocaleString('en-NP')} NPR` : "None"}
                </span>
              </div>
              <div className="flex justify-between text-[11px] font-bold text-brand-900">
                <span>Acquisition Fee Vetted:</span>
                <span>Includes 2% Registries</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onSelectForAnalysis(property)}
            className="w-full mt-4 bg-brand-900 hover:bg-gold-500 hover:text-brand-900 text-white font-semibold text-xs py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 border border-brand-900 cursor-pointer shadow-sm"
          >
            <Calculator className="h-3.5 w-3.5" /> Analyze Financial Feasibility
          </button>
        </div>
      )}
    </div>
  );
}
