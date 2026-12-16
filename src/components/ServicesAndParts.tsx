import React, { useState } from 'react';
import { 
  Wrench, 
  Truck, 
  ShieldCheck, 
  Cog, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Send,
  PhoneCall,
  CalendarCheck
} from 'lucide-react';
import { BOTSWANA_DISTRICTS } from '../data/inventory';
import { RY_AGRI_CONTACT, buildWhatsAppUrl } from '../utils/contact';
import { submitServiceRequest } from '../services/api';

interface ServicesAndPartsProps {
  onSuccessToast: (msg: string) => void;
}

export const ServicesAndParts: React.FC<ServicesAndPartsProps> = ({ onSuccessToast }) => {
  const [formSubmittedRef, setFormSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    district: BOTSWANA_DISTRICTS[0],
    machineModel: '',
    serviceType: '50-Hour / 250-Hour Scheduled Field Service',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitServiceRequest(formData);
      setFormSubmittedRef(result.referenceId);
      onSuccessToast(
        `Service Request ${result.referenceId} registered! An RY AGRI mobile field coordinator will call you shortly.`
      );
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to register service request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="service-parts" className="py-16 sm:py-20 bg-[#090a0d] border-t border-[#1e222e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#241111] border border-red-900/60 text-red-400 text-xs font-bold uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" />
            Nationwide After-Sales Support
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight font-heading">
            MOBILE FIELD SERVICE &amp; GENUINE SPARE PARTS
          </h2>
          <p className="text-xs sm:text-sm text-gray-300">
            Never haul your tractor back to town. Our heavy-duty 4x4 mobile workshop vehicles travel directly to your lands and cattle posts across Botswana.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {/* Card 1 */}
          <div className="bg-[#12141c] border border-[#232838] rounded-2xl p-6 space-y-4 hover:border-red-600/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">
              On-Farm 4x4 Mobile Field Workshops
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Equipped with heavy hydraulic presses, generators, oil evacuation pumps, and digital engine diagnostic units to perform full services right in your field.
            </p>
            <div className="pt-2 border-t border-white/5 text-[11px] text-gray-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Covers all 10 districts in Botswana</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#12141c] border border-[#232838] rounded-2xl p-6 space-y-4 hover:border-red-600/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center">
              <Cog className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">
              P8.5M In-Stock Genuine Spare Parts
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Full warehouse inventory of original fuel filters, hydraulic seal kits, boron disc blades, shear pins, alternator belts, and clutches stocked at our Mmamashia Main Warehouse with dispatch to Kang, Francistown, and Palapye.
            </p>
            <div className="pt-2 border-t border-white/5 text-[11px] text-gray-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Same-day collection or next-day courier dispatch</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#12141c] border border-[#232838] rounded-2xl p-6 space-y-4 hover:border-red-600/40 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-800 text-red-400 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">
              Harvest Season Emergency Breakdown
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              During crucial planting and harvesting windows in Pandamatenga and Barolong, our rapid-response technicians operate extended 24/7 coverage.
            </p>
            <div className="pt-2 border-t border-white/5 text-[11px] text-gray-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Harvest hotline: +267 71 889 900</span>
            </div>
          </div>
        </div>

        {/* Quick Service / Spare Parts Booking Form */}
        <div className="bg-[#12141c] border border-[#262c3c] rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#222736] gap-2">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-red-500" />
                <span>Book Mobile Field Service or Inquire for Parts</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Our workshop manager will review your location and assign the nearest mobile vehicle.
              </p>
            </div>
            <div className="text-xs font-semibold text-red-400 flex flex-wrap items-center gap-3">
              <a href={RY_AGRI_CONTACT.phoneHref} className="flex items-center gap-1.5 hover:underline tabular-nums">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Workshop Desk: {RY_AGRI_CONTACT.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello RY AGRI Botswana, I need mobile field service or spare parts assistance.')}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline tabular-nums"
              >
                WA: {RY_AGRI_CONTACT.whatsappDisplay}
              </a>
            </div>
          </div>

          {formSubmittedRef ? (
            <div className="text-center py-8 space-y-3 bg-[#191d28] rounded-xl border border-emerald-900/60 p-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h4 className="text-lg font-bold text-white">Service Request Registered</h4>
              <p className="text-xs text-red-400 font-mono font-bold">
                Reference: {formSubmittedRef}
              </p>
              <p className="text-xs text-gray-300 max-w-md mx-auto">
                Thank you, {formData.name}. Our Mmamashia Main Warehouse mobile service coordinator will call you back shortly at <strong>{formData.phone}</strong> with estimated technician travel time.
              </p>
              <button
                type="button"
                onClick={() => setFormSubmittedRef(null)}
                className="mt-4 px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
              >
                Submit Another Service Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {submitError && (
                <div className="sm:col-span-2 p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
                  {submitError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Full Name / Farm Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Kagiso Motlhanka (Panda Agronomics)"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Botswana Mobile / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. +267 72 123 456"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Farm District / Location *
                </label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                >
                  {BOTSWANA_DISTRICTS.map((dist, i) => (
                    <option key={i} value={dist}>{dist}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Machine Model &amp; Serial / Hours
                </label>
                <input
                  type="text"
                  value={formData.machineModel}
                  onChange={(e) => setFormData({ ...formData, machineModel: e.target.value })}
                  placeholder="e.g. RY-Pro 185 (Hours: 250)"
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Type of Service Needed
                </label>
                <select
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500"
                >
                  <option value="50-Hour / 250-Hour Scheduled Field Service">Scheduled Periodic Maintenance (50hr / 250hr / 500hr)</option>
                  <option value="Urgent Breakdown / Mechanical Diagnostic">Urgent Field Repair &amp; Diagnostic (Engine / Hydraulics)</option>
                  <option value="Spare Parts Order / Quotation">Order Replacement Spare Parts (Filters, Hoses, Blades)</option>
                  <option value="Implement Calibration & Linkage Adjustment">Implement Calibration &amp; Tractor Setup</option>
                  <option value="Pre-Harvest Full Inspection Check">Pre-Harvest 30-Point Comprehensive Inspection</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Specific Parts Needed or Fault Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your issue or list part numbers/filters needed..."
                  className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-md shadow-red-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Sending Dispatch...' : 'Dispatch Mobile Service Request'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
