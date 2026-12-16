import React, { useMemo, useState } from 'react';
import {
  Download,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Save,
  Search,
  Tractor,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CustomerInquiryRecord,
  InquiryStatus,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from '../../types';
import { buildWhatsAppUrl } from '../../utils/contact';
import { updateInquiryRecord, updateServiceRequestRecord } from '../../services/api';

interface RequestsManagerProps {
  token: string;
  inquiries: CustomerInquiryRecord[];
  serviceRequests: ServiceRequestRecord[];
  onInquiryUpdated: (updated: CustomerInquiryRecord) => void;
  onServiceRequestUpdated: (updated: ServiceRequestRecord) => void;
  onToast: (msg: string) => void;
}

const INQUIRY_STATUSES: InquiryStatus[] = ['New', 'Contacted', 'Quoted', 'Won', 'Archived'];
const SERVICE_STATUSES: ServiceRequestStatus[] = ['New', 'Dispatched', 'Completed', 'Cancelled'];

function escapeCsvCell(value: string): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function statusTone(status: string): string {
  switch (status) {
    case 'New':
      return 'bg-red-950/70 text-red-300 border-red-800/80';
    case 'Contacted':
    case 'Dispatched':
      return 'bg-amber-950/70 text-amber-300 border-amber-800/80';
    case 'Quoted':
      return 'bg-sky-950/70 text-sky-300 border-sky-800/80';
    case 'Won':
    case 'Completed':
      return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80';
    default:
      return 'bg-zinc-900 text-zinc-400 border-zinc-700';
  }
}

export const RequestsManager: React.FC<RequestsManagerProps> = ({
  token,
  inquiries,
  serviceRequests,
  onInquiryUpdated,
  onServiceRequestUpdated,
  onToast,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inquiries' | 'service'>('inquiries');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const [selectedInquiry, setSelectedInquiry] = useState<CustomerInquiryRecord | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceRequestRecord | null>(null);

  const [editStatus, setEditStatus] = useState<string>('New');
  const [editAssignee, setEditAssignee] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const openQuotes = inquiries.filter((i) => i.status !== 'Won' && i.status !== 'Archived').length;
    const openService = serviceRequests.filter((s) => s.status !== 'Completed' && s.status !== 'Cancelled').length;
    const newCount =
      inquiries.filter((i) => i.status === 'New').length +
      serviceRequests.filter((s) => s.status === 'New').length;
    const wonOrDone =
      inquiries.filter((i) => i.status === 'Won').length +
      serviceRequests.filter((s) => s.status === 'Completed').length;
    return { openQuotes, openService, newCount, wonOrDone };
  }, [inquiries, serviceRequests]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        (item.machineryName || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, searchQuery, statusFilter]);

  const filteredService = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return serviceRequests.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.machineModel.toLowerCase().includes(q)
      );
    });
  }, [serviceRequests, searchQuery, statusFilter]);

  const openInquiryDrawer = (record: CustomerInquiryRecord) => {
    setSelectedService(null);
    setSelectedInquiry(record);
    setEditStatus(record.status);
    setEditAssignee(record.assignedTo || '');
    setEditNotes(record.internalNotes || '');
  };

  const openServiceDrawer = (record: ServiceRequestRecord) => {
    setSelectedInquiry(null);
    setSelectedService(record);
    setEditStatus(record.status);
    setEditAssignee(record.assignedTechnician || '');
    setEditNotes(record.internalNotes || '');
  };

  const handleSaveDrawer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (selectedInquiry) {
        const { inquiry } = await updateInquiryRecord(token, selectedInquiry.id, {
          status: editStatus as InquiryStatus,
          assignedTo: editAssignee,
          internalNotes: editNotes,
        });
        onInquiryUpdated(inquiry);
        setSelectedInquiry(null);
        onToast(`Updated customer request ${inquiry.referenceId}.`);
      } else if (selectedService) {
        const { serviceRequest } = await updateServiceRequestRecord(token, selectedService.id, {
          status: editStatus as ServiceRequestStatus,
          assignedTechnician: editAssignee,
          internalNotes: editNotes,
        });
        onServiceRequestUpdated(serviceRequest);
        setSelectedService(null);
        onToast(`Updated service dispatch ${serviceRequest.referenceId}.`);
      }
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    let csv = '';
    if (activeSubTab === 'inquiries') {
      const headers = [
        'Reference',
        'Date',
        'Customer Name',
        'Phone',
        'Email',
        'District',
        'Farming Type',
        'Inquiry Type',
        'Machine',
        'Status',
        'Assigned Staff',
        'Customer Notes',
        'Internal Notes',
      ];
      const rows = filteredInquiries.map((r) =>
        [
          r.referenceId,
          r.createdAt.slice(0, 10),
          r.fullName,
          r.phone,
          r.email,
          r.district,
          r.farmingType,
          r.inquiryType,
          r.machineryName || 'General Package',
          r.status,
          r.assignedTo,
          r.notes,
          r.internalNotes,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      csv = [headers.join(','), ...rows].join('\n');
    } else {
      const headers = [
        'Reference',
        'Date',
        'Customer / Farm',
        'Phone',
        'District',
        'Machine Model',
        'Service Type',
        'Status',
        'Assigned Technician',
        'Fault / Parts Notes',
        'Internal Notes',
      ];
      const rows = filteredService.map((r) =>
        [
          r.referenceId,
          r.createdAt.slice(0, 10),
          r.name,
          r.phone,
          r.district,
          r.machineModel,
          r.serviceType,
          r.status,
          r.assignedTechnician,
          r.description,
          r.internalNotes,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
      csv = [headers.join(','), ...rows].join('\n');
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ryagri-${activeSubTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            New / Unread
          </span>
          <div className="text-2xl font-black text-red-400 tabular-nums mt-1">{stats.newCount}</div>
        </div>
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Open Quote Leads
          </span>
          <div className="text-2xl font-black text-white tabular-nums mt-1">{stats.openQuotes}</div>
        </div>
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Open Service Jobs
          </span>
          <div className="text-2xl font-black text-white tabular-nums mt-1">{stats.openService}</div>
        </div>
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Won / Completed
          </span>
          <div className="text-2xl font-black text-emerald-400 tabular-nums mt-1">
            {stats.wonOrDone}
          </div>
        </div>
      </div>

      {/* Sub-Tabs & Toolbar */}
      <div className="bg-[#11141c] border border-[#222736] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('inquiries');
              setStatusFilter('All');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeSubTab === 'inquiries'
                ? 'bg-red-600 text-white'
                : 'bg-[#181c28] text-gray-300 hover:text-white border border-[#282e3f]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Quotes &amp; Pro-Formas ({inquiries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveSubTab('service');
              setStatusFilter('All');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeSubTab === 'service'
                ? 'bg-red-600 text-white'
                : 'bg-[#181c28] text-gray-300 hover:text-white border border-[#282e3f]'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>Field Service &amp; Parts ({serviceRequests.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, ref..."
              className="w-full bg-[#171a25] border border-[#2c3244] rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#171a25] border border-[#2c3244] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
          >
            <option value="All">All Statuses</option>
            {(activeSubTab === 'inquiries' ? INQUIRY_STATUSES : SERVICE_STATUSES).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-lg bg-[#181c28] hover:bg-[#222738] border border-[#2c3244] text-xs font-semibold text-gray-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-red-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Table / Empty State */}
      {activeSubTab === 'inquiries' ? (
        filteredInquiries.length === 0 ? (
          <div className="bg-[#11141c] border border-[#222736] rounded-xl p-12 text-center space-y-2">
            <FileText className="w-10 h-10 text-gray-600 mx-auto" />
            <h3 className="text-sm font-bold text-white">No Customer Quote Requests Yet</h3>
            <p className="text-xs text-gray-400 max-w-md mx-auto">
              Submissions from the &ldquo;Request Official Quote or Pro-Forma Invoice&rdquo; form on your public website will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="bg-[#11141c] border border-[#222736] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#161a24] border-b border-[#252a3a] text-[11px] uppercase tracking-wider text-gray-400">
                    <th className="py-3 px-4 font-semibold">Ref / Date</th>
                    <th className="py-3 px-4 font-semibold">Customer Details</th>
                    <th className="py-3 px-4 font-semibold">District &amp; Farm</th>
                    <th className="py-3 px-4 font-semibold">Equipment / Purpose</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1d2230]">
                  {filteredInquiries.map((inq) => (
                    <tr
                      key={inq.id}
                      onClick={() => openInquiryDrawer(inq)}
                      className="hover:bg-[#171b26] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className="font-mono font-bold text-red-400 block tabular-nums">
                          {inq.referenceId}
                        </span>
                        <span className="text-[11px] text-gray-400 tabular-nums">
                          {new Date(inq.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-white">{inq.fullName}</div>
                        <div className="text-gray-300 tabular-nums">{inq.phone}</div>
                        {inq.email && <div className="text-[11px] text-gray-400">{inq.email}</div>}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="text-gray-200">{inq.district}</div>
                        <div className="text-[11px] text-gray-400">{inq.farmingType}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-semibold text-white">
                          {inq.machineryName || 'General Package Inquiry'}
                        </div>
                        <div className="text-[11px] text-gray-400">{inq.inquiryType}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded border text-[11px] font-bold ${statusTone(
                            inq.status
                          )}`}
                        >
                          {inq.status}
                        </span>
                        {inq.assignedTo && (
                          <div className="text-[11px] text-gray-400 mt-1">
                            Rep: {inq.assignedTo}
                          </div>
                        )}
                      </td>
                      <td
                        className="py-3.5 px-4 align-top text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={buildWhatsAppUrl(
                              `Hello ${inq.fullName}, following up from RY AGRI Botswana regarding inquiry ${inq.referenceId} (${inq.machineryName || 'Agricultural Machinery'}).`,
                              inq.phone
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Reply on WhatsApp"
                            className="p-2 rounded-lg bg-emerald-950/70 hover:bg-emerald-800/70 border border-emerald-800/60 text-emerald-300"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openInquiryDrawer(inq)}
                            className="px-3 py-1.5 rounded-lg bg-[#1d2230] hover:bg-[#272d40] text-white font-semibold cursor-pointer"
                          >
                            Manage
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : filteredService.length === 0 ? (
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-12 text-center space-y-2">
          <Wrench className="w-10 h-10 text-gray-600 mx-auto" />
          <h3 className="text-sm font-bold text-white">No Field Service Requests Yet</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Bookings from the &ldquo;Mobile Field Service &amp; Spare Parts&rdquo; form on your public website will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-[#11141c] border border-[#222736] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#161a24] border-b border-[#252a3a] text-[11px] uppercase tracking-wider text-gray-400">
                  <th className="py-3 px-4 font-semibold">Ref / Date</th>
                  <th className="py-3 px-4 font-semibold">Farmer / Farm</th>
                  <th className="py-3 px-4 font-semibold">Location</th>
                  <th className="py-3 px-4 font-semibold">Machine &amp; Job Type</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d2230]">
                {filteredService.map((srv) => (
                  <tr
                    key={srv.id}
                    onClick={() => openServiceDrawer(srv)}
                    className="hover:bg-[#171b26] cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span className="font-mono font-bold text-red-400 block tabular-nums">
                        {srv.referenceId}
                      </span>
                      <span className="text-[11px] text-gray-400 tabular-nums">
                        {new Date(srv.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-bold text-white">{srv.name}</div>
                      <div className="text-gray-300 tabular-nums">{srv.phone}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-gray-200">{srv.district}</td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-white">
                        {srv.machineModel || 'Unspecified Model'}
                      </div>
                      <div className="text-[11px] text-gray-400">{srv.serviceType}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded border text-[11px] font-bold ${statusTone(
                          srv.status
                        )}`}
                      >
                        {srv.status}
                      </span>
                      {srv.assignedTechnician && (
                        <div className="text-[11px] text-gray-400 mt-1">
                          Tech: {srv.assignedTechnician}
                        </div>
                      )}
                    </td>
                    <td
                      className="py-3.5 px-4 align-top text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => openServiceDrawer(srv)}
                        className="px-3 py-1.5 rounded-lg bg-[#1d2230] hover:bg-[#272d40] text-white font-semibold cursor-pointer"
                      >
                        Dispatch / Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail & Action Modal / Drawer */}
      {(selectedInquiry || selectedService) && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-end">
          <div className="w-full max-w-lg h-full bg-[#0e1118] border-l border-[#252a3a] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#222736] flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono font-bold text-red-400">
                  {selectedInquiry ? selectedInquiry.referenceId : selectedService?.referenceId}
                </span>
                <h3 className="text-base font-bold text-white">
                  {selectedInquiry ? selectedInquiry.fullName : selectedService?.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedInquiry(null);
                  setSelectedService(null);
                }}
                className="p-2 rounded-lg bg-[#181c28] text-gray-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* Customer Contact Box */}
              <div className="bg-[#141822] border border-[#242a3a] rounded-xl p-4 space-y-3">
                <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400">
                  Customer Contact Information
                </div>
                <div className="space-y-1.5 text-gray-200">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-red-400" />
                    <span className="tabular-nums font-semibold">
                      {selectedInquiry ? selectedInquiry.phone : selectedService?.phone}
                    </span>
                  </div>
                  {selectedInquiry?.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-red-400" />
                      <span>{selectedInquiry.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-red-400" />
                    <span>
                      {selectedInquiry ? selectedInquiry.district : selectedService?.district}
                    </span>
                  </div>
                  {selectedInquiry && (
                    <div className="flex items-center gap-2">
                      <Tractor className="w-3.5 h-3.5 text-red-400" />
                      <span>
                        {selectedInquiry.farmingType} &middot; {selectedInquiry.inquiryType}
                      </span>
                    </div>
                  )}
                </div>

                {/* Quick Contact Actions */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#222838]">
                  <a
                    href={`tel:${
                      selectedInquiry ? selectedInquiry.phone : selectedService?.phone
                    }`}
                    className="px-3 py-1.5 rounded-lg bg-[#1d2332] hover:bg-[#262d40] text-white font-semibold flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-red-400" />
                    <span>Call Customer</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      selectedInquiry
                        ? `Hello ${selectedInquiry.fullName}, regarding your RY AGRI Botswana inquiry (${selectedInquiry.referenceId}).`
                        : `Hello ${selectedService?.name}, regarding your RY AGRI mobile service booking (${selectedService?.referenceId}).`,
                      selectedInquiry ? selectedInquiry.phone : selectedService?.phone
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  {selectedInquiry?.email && (
                    <a
                      href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                        `RY AGRI Botswana Quotation (${selectedInquiry.referenceId})`
                      )}`}
                      className="px-3 py-1.5 rounded-lg bg-[#1d2332] hover:bg-[#262d40] text-white font-semibold flex items-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-sky-400" />
                      <span>Email</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Submitted Requirement Details */}
              <div className="bg-[#141822] border border-[#242a3a] rounded-xl p-4 space-y-2">
                <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400">
                  {selectedInquiry ? 'Machinery & Farm Requirements' : 'Machine & Service Details'}
                </div>
                <div className="font-bold text-white text-sm">
                  {selectedInquiry
                    ? selectedInquiry.machineryName || 'General Equipment Package'
                    : selectedService?.machineModel || 'Unspecified Machine'}
                </div>
                {selectedService && (
                  <div className="text-red-300 font-semibold">{selectedService.serviceType}</div>
                )}
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {(selectedInquiry ? selectedInquiry.notes : selectedService?.description) ||
                    'No additional notes supplied by customer.'}
                </p>
              </div>

              {/* Staff Update Form */}
              <form onSubmit={handleSaveDrawer} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    Request Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                  >
                    {(selectedInquiry ? INQUIRY_STATUSES : SERVICE_STATUSES).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    {selectedInquiry ? 'Assigned Sales Representative' : 'Assigned Mobile Technician'}
                  </label>
                  <input
                    type="text"
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                    placeholder={
                      selectedInquiry ? 'e.g. Kagiso (Mmamashia Sales)' : 'e.g. Unit 2 - Pandamatenga'
                    }
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-300 mb-1.5">
                    Internal Dealership Notes
                  </label>
                  <textarea
                    rows={4}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Record call outcomes, pro-forma invoice status, trade-in quotes, or parts ETA..."
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving Update...' : 'Save Customer Update'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
