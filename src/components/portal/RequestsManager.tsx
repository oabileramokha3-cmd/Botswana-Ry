import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  Save,
  Search,
  Send,
  Tractor,
  Upload,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CustomerInquiryRecord,
  InquiryStatus,
  PortalUserPublic,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from '../../types';
import { buildWhatsAppUrl } from '../../utils/contact';
import {
  claimCustomerInquiry,
  sendCustomerQuote,
  updateInquiryRecord,
  updateServiceRequestRecord,
} from '../../services/api';

interface RequestsManagerProps {
  token: string;
  currentUser: PortalUserPublic;
  smtpConfigured?: boolean;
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
  currentUser,
  smtpConfigured = false,
  inquiries,
  serviceRequests,
  onInquiryUpdated,
  onServiceRequestUpdated,
  onToast,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'inquiries' | 'service' | 'send-quote'>('inquiries');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const [selectedInquiry, setSelectedInquiry] = useState<CustomerInquiryRecord | null>(null);
  const [selectedService, setSelectedService] = useState<ServiceRequestRecord | null>(null);

  const [editStatus, setEditStatus] = useState<string>('New');
  const [editAssignee, setEditAssignee] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [saving, setSaving] = useState(false);

  // Upload & Send Quote state
  const [quoteCustomerId, setQuoteCustomerId] = useState<string>('');
  const [quoteEmail, setQuoteEmail] = useState<string>('');
  const [quoteSubject, setQuoteSubject] = useState<string>('');
  const [quoteMessage, setQuoteMessage] = useState<string>('');
  const [quoteFileName, setQuoteFileName] = useState<string>('');
  const [quoteFileData, setQuoteFileData] = useState<string>('');
  const [sendingQuote, setSendingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteSuccessInfo, setQuoteSuccessInfo] = useState<{
    emailSent: boolean;
    deliveryNote: string;
    recipientEmail: string;
    customerPhone: string;
    customerName: string;
    fileUrl: string;
    subject: string;
    message: string;
    sentVia: 'email' | 'whatsapp';
  } | null>(null);

  const getInquiryLock = (inq: CustomerInquiryRecord) => {
    const isDirectedToOther = Boolean(
      inq.preferredSalesId && inq.preferredSalesId !== currentUser.id
    );
    const isTaken = Boolean(inq.takenById);
    const isTakenByMe = Boolean(inq.takenById && inq.takenById === currentUser.id);
    const isLockedByOther =
      Boolean(inq.takenById && inq.takenById !== currentUser.id) || isDirectedToOther;
    const ownerLabel =
      inq.takenByName || inq.preferredSalesName || inq.assignedTo || 'Another Team Member';
    return { isTaken, isTakenByMe, isDirectedToOther, isLockedByOther, ownerLabel };
  };

  const selectedQuoteCustomer = useMemo(
    () => inquiries.find((i) => i.id === quoteCustomerId) || null,
    [inquiries, quoteCustomerId]
  );

  const handleClaimInquiry = async (inq: CustomerInquiryRecord) => {
    setClaimingId(inq.id);
    try {
      const { inquiry } = await claimCustomerInquiry(token, inq.id);
      onInquiryUpdated(inquiry);
      if (selectedInquiry?.id === inquiry.id) {
        setSelectedInquiry(inquiry);
        setEditAssignee(inquiry.assignedTo || currentUser.displayName);
      }
      onToast(`You have taken customer ${inquiry.fullName} (${inquiry.referenceId}).`);
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Unable to take customer request.');
    } finally {
      setClaimingId(null);
    }
  };

  const selectCustomerForQuote = (inq: CustomerInquiryRecord | null) => {
    setQuoteError(null);
    setQuoteSuccessInfo(null);
    if (!inq) {
      setQuoteCustomerId('');
      setQuoteEmail('');
      setQuoteSubject('');
      setQuoteMessage('');
      return;
    }
    setQuoteCustomerId(inq.id);
    setQuoteEmail(inq.email || '');
    setQuoteSubject(
      `RY AGRI Botswana Official Quotation (${inq.referenceId}) - ${inq.machineryName || 'Agricultural Machinery'}`
    );
    setQuoteMessage(
      `Dear ${inq.fullName},\n\nPlease find attached your official BWP quotation from RY AGRI Botswana regarding ${inq.machineryName || 'your machinery enquiry'} (Reference: ${inq.referenceId}).\n\nPlease contact us on WhatsApp (+267 74 448 655) or reply to this email if you need any adjustments for cash, CEDA, NDB, or bank funding.\n\nKind regards,\nRY AGRI Botswana Sales Team`
    );
  };

  const openSendQuoteForCustomer = (inq: CustomerInquiryRecord) => {
    const lock = getInquiryLock(inq);
    if (lock.isLockedByOther) {
      onToast(`Customer is taken by ${lock.ownerLabel}. Only they can assist this customer.`);
      return;
    }
    selectCustomerForQuote(inq);
    setSelectedInquiry(null);
    setSelectedService(null);
    setActiveSubTab('send-quote');
  };

  const handleQuoteFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQuoteError(null);
    if (file.size > 10 * 1024 * 1024) {
      setQuoteError('Quotation file exceeds the 10MB size limit.');
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
        reader.readAsDataURL(file);
      });
      setQuoteFileName(file.name);
      setQuoteFileData(dataUrl);
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : 'Unable to read quotation file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSendQuoteSubmit = async (deliveryMethod: 'email' | 'whatsapp') => {
    setQuoteError(null);
    setQuoteSuccessInfo(null);

    if (!selectedQuoteCustomer) {
      setQuoteError('Please choose a customer from the dropdown first.');
      return;
    }
    if (!quoteFileData) {
      setQuoteError('Please upload a quotation file (PDF, PNG, JPG, or WEBP) before sending.');
      return;
    }
    if (deliveryMethod === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quoteEmail.trim())) {
      setQuoteError('Please enter a valid customer email address to send the quotation by email.');
      return;
    }

    setSendingQuote(true);
    try {
      const result = await sendCustomerQuote(token, selectedQuoteCustomer.id, {
        fileName: quoteFileName || 'RY-AGRI-Quotation.pdf',
        fileData: quoteFileData,
        deliveryMethod,
        recipientEmail: quoteEmail.trim(),
        subject: quoteSubject.trim(),
        message: quoteMessage.trim(),
      });

      onInquiryUpdated(result.inquiry);
      setQuoteSuccessInfo({
        emailSent: result.emailSent,
        deliveryNote: result.deliveryNote,
        recipientEmail: quoteEmail.trim(),
        customerPhone: selectedQuoteCustomer.phone,
        customerName: selectedQuoteCustomer.fullName,
        fileUrl: result.quoteRecord.fileUrl,
        subject: quoteSubject.trim(),
        message: quoteMessage.trim(),
        sentVia: deliveryMethod,
      });
      setQuoteFileData('');
      setQuoteFileName('');

      if (deliveryMethod === 'email') {
        onToast(
          result.emailSent
            ? `Quotation emailed directly to ${quoteEmail.trim()}!`
            : `Quotation uploaded for ${selectedQuoteCustomer.fullName}.`
        );
      } else {
        onToast(`Quotation uploaded & logged for WhatsApp dispatch to ${selectedQuoteCustomer.fullName}.`);
      }
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : 'Failed to send quotation.');
    } finally {
      setSendingQuote(false);
    }
  };

  const stats = useMemo(() => {
    const openQuotes = inquiries.filter((i) => i.status !== 'Won' && i.status !== 'Archived').length;
    const openService = serviceRequests.filter(
      (s) => s.status !== 'Completed' && s.status !== 'Cancelled'
    ).length;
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
        (item.email || '').toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        (item.assignedTo || '').toLowerCase().includes(q) ||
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
    if (activeSubTab !== 'service') {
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
        'Assigned Salesperson',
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
        <div className="flex flex-wrap items-center gap-2">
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
            <span>Quotes &amp; Enquiries ({inquiries.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSubTab('send-quote');
              if (!quoteCustomerId && inquiries.length > 0) {
                const firstAssistable =
                  inquiries.find((i) => !getInquiryLock(i).isLockedByOther) || inquiries[0];
                selectCustomerForQuote(firstAssistable);
              }
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
              activeSubTab === 'send-quote'
                ? 'bg-red-600 text-white'
                : 'bg-[#181c28] text-emerald-300 hover:text-white border border-emerald-800/50'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Upload &amp; Send Quote</span>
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

        {activeSubTab !== 'send-quote' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, rep, ref..."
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
        )}
      </div>

      {/* Upload & Send Quote Tab */}
      {activeSubTab === 'send-quote' ? (
        <div className="bg-[#11141c] border border-[#222736] rounded-xl p-5 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#222736] pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-red-400" />
                <span>Upload Quotation &amp; Send to Customer</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Choose a customer from your portal enquiries, upload their prepared quotation file (PDF or image), and send it to their email or WhatsApp.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold border ${
                smtpConfigured
                  ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                  : 'bg-amber-950/60 border-amber-800 text-amber-200'
              }`}
            >
              {smtpConfigured
                ? 'Direct Email Server Ready'
                : 'Email App Fallback Mode (Configure SMTP env vars for automatic sending)'}
            </span>
          </div>

          {inquiries.length === 0 ? (
            <div className="py-10 text-center space-y-2 text-xs text-gray-400">
              <FileText className="w-10 h-10 text-gray-600 mx-auto" />
              <div className="text-white font-bold">No Customer Enquiries Available Yet</div>
              <p>Once a customer submits a quotation enquiry on the public website, select them here to upload and email their quote.</p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-12 gap-6 items-start text-xs">
              <div className="lg:col-span-7 space-y-4">
                {quoteError && (
                  <div className="p-3 rounded-xl bg-red-950/60 border border-red-700 text-red-200 font-semibold">
                    {quoteError}
                  </div>
                )}

                {quoteSuccessInfo && (
                  <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-700/70 space-y-3">
                    <div className="flex items-start gap-2.5 text-emerald-200">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-white">
                          {quoteSuccessInfo.sentVia === 'email'
                            ? quoteSuccessInfo.emailSent
                              ? 'Quotation Emailed Directly to Customer'
                              : 'Quotation Uploaded & Logged'
                            : 'Quotation Uploaded & Logged for WhatsApp'}
                        </div>
                        <p className="text-gray-300 mt-0.5">{quoteSuccessInfo.deliveryNote}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={quoteSuccessInfo.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-lg bg-[#192030] hover:bg-[#222b40] border border-[#303a52] text-white font-semibold flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-red-400" />
                        <span>View Uploaded Quote</span>
                      </a>

                      {quoteSuccessInfo.sentVia === 'email' && !quoteSuccessInfo.emailSent && (
                        <a
                          href={`mailto:${quoteSuccessInfo.recipientEmail}?subject=${encodeURIComponent(
                            quoteSuccessInfo.subject
                          )}&body=${encodeURIComponent(
                            `${quoteSuccessInfo.message}\n\nQuotation File Link: ${window.location.origin}${quoteSuccessInfo.fileUrl}`
                          )}`}
                          className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold flex items-center gap-1.5"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Open Email App to Send Now</span>
                        </a>
                      )}

                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${quoteSuccessInfo.customerName}, your RY AGRI Botswana quotation is ready: ${window.location.origin}${quoteSuccessInfo.fileUrl}`,
                          quoteSuccessInfo.customerPhone
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Send via WhatsApp</span>
                      </a>
                    </div>
                  </div>
                )}

                {selectedQuoteCustomer && getInquiryLock(selectedQuoteCustomer).isLockedByOther && (
                  <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-700/80 text-amber-200 flex items-center gap-2.5 font-semibold">
                    <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Taken by {getInquiryLock(selectedQuoteCustomer).ownerLabel} — Only{' '}
                      {getInquiryLock(selectedQuoteCustomer).ownerLabel} can assist this customer or send quotations.
                    </span>
                  </div>
                )}

                <div>
                  <label className="block font-bold text-gray-300 mb-1.5">
                    1. Choose Customer *
                  </label>
                  <select
                    value={quoteCustomerId}
                    onChange={(e) => {
                      const found = inquiries.find((x) => x.id === e.target.value) || null;
                      selectCustomerForQuote(found);
                    }}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  >
                    <option value="">-- Select Customer Enquiry --</option>
                    {inquiries.map((inq) => {
                      const lock = getInquiryLock(inq);
                      const tag = lock.isTakenByMe
                        ? '[Taken by You]'
                        : lock.isLockedByOther
                          ? `[Taken by ${lock.ownerLabel} - Locked]`
                          : '[General - Available]';
                      return (
                        <option key={inq.id} value={inq.id}>
                          {inq.fullName} ({inq.referenceId}) {tag} — {inq.machineryName || 'General'}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-300 mb-1.5">
                    2. Customer Email Address *
                  </label>
                  <input
                    type="email"
                    value={quoteEmail}
                    onChange={(e) => setQuoteEmail(e.target.value)}
                    placeholder="customer@example.com"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-300 mb-1.5">
                    3. Upload Quotation File (PDF, PNG, JPG, WEBP up to 10MB) *
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="px-4 py-2.5 rounded-xl bg-[#191f2e] hover:bg-[#222a3d] border border-[#323a52] text-white font-bold cursor-pointer inline-flex items-center gap-2">
                      <Upload className="w-4 h-4 text-red-400" />
                      <span>{quoteFileName ? 'Change Quotation File' : 'Choose Quotation PDF / Image'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf,image/png,image/jpeg,image/webp"
                        onChange={handleQuoteFileChange}
                        className="hidden"
                      />
                    </label>
                    {quoteFileName && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/50 border border-emerald-800/60 text-emerald-300 font-semibold">
                        <Paperclip className="w-3.5 h-3.5" />
                        <span>{quoteFileName}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-gray-300 mb-1.5">Email Subject</label>
                  <input
                    type="text"
                    value={quoteSubject}
                    onChange={(e) => setQuoteSubject(e.target.value)}
                    placeholder="RY AGRI Botswana Official Quotation"
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-300 mb-1.5">Cover Message</label>
                  <textarea
                    rows={4}
                    value={quoteMessage}
                    onChange={(e) => setQuoteMessage(e.target.value)}
                    className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-red-500 resize-none"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    disabled={
                      sendingQuote ||
                      Boolean(selectedQuoteCustomer && getInquiryLock(selectedQuoteCustomer).isLockedByOther)
                    }
                    onClick={() => handleSendQuoteSubmit('email')}
                    className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{sendingQuote ? 'Sending...' : 'Upload & Send to Customer Email'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      sendingQuote ||
                      Boolean(selectedQuoteCustomer && getInquiryLock(selectedQuoteCustomer).isLockedByOther)
                    }
                    onClick={() => handleSendQuoteSubmit('whatsapp')}
                    className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Upload &amp; Send on WhatsApp</span>
                  </button>
                </div>
              </div>

              {/* Selected Customer Preview Card */}
              <div className="lg:col-span-5 bg-[#151822] border border-[#252b3b] rounded-xl p-5 space-y-4">
                <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400">
                  Selected Customer Summary
                </div>
                {selectedQuoteCustomer ? (
                  <>
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white">
                        {selectedQuoteCustomer.fullName}
                      </div>
                      <div className="font-mono text-red-400 font-bold">
                        {selectedQuoteCustomer.referenceId}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-gray-300 border-t border-[#222838] pt-3">
                      <div>
                        <span className="text-gray-400">Phone / WhatsApp:</span>{' '}
                        <strong className="text-white tabular-nums">{selectedQuoteCustomer.phone}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400">Email:</span>{' '}
                        <strong className="text-white">{selectedQuoteCustomer.email || 'Not provided'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400">District:</span>{' '}
                        <span>{selectedQuoteCustomer.district}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Equipment:</span>{' '}
                        <strong className="text-white">
                          {selectedQuoteCustomer.machineryName || 'General Package'}
                        </strong>
                      </div>
                      {selectedQuoteCustomer.assignedTo && (
                        <div>
                          <span className="text-gray-400">Routed Sales Rep:</span>{' '}
                          <span className="text-emerald-400 font-semibold">
                            {selectedQuoteCustomer.assignedTo}
                          </span>
                        </div>
                      )}
                    </div>

                    {selectedQuoteCustomer.sentQuotes && selectedQuoteCustomer.sentQuotes.length > 0 && (
                      <div className="border-t border-[#222838] pt-3 space-y-2">
                        <div className="text-[11px] font-bold text-gray-400 uppercase">
                          Previously Sent Quotes ({selectedQuoteCustomer.sentQuotes.length})
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {selectedQuoteCustomer.sentQuotes.map((sq) => (
                            <div
                              key={sq.id}
                              className="p-2.5 rounded-lg bg-[#10131b] border border-[#222838] flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-white truncate">{sq.fileName}</div>
                                <div className="text-[10px] text-gray-400">
                                  {sq.sentVia.toUpperCase()} &middot; {sq.sentBy} &middot;{' '}
                                  {new Date(sq.sentAt).toLocaleDateString('en-GB')}
                                </div>
                              </div>
                              <a
                                href={sq.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded bg-[#1b2130] text-red-300 hover:text-white text-[10px] font-bold shrink-0"
                              >
                                View
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-gray-400">Select a customer on the left to review their request details and previous quotes.</p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : activeSubTab === 'inquiries' ? (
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
                    <th className="py-3 px-4 font-semibold">Equipment / Request Routing</th>
                    <th className="py-3 px-4 font-semibold">Status &amp; Assignment</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1d2230]">
                  {filteredInquiries.map((inq) => {
                    const lock = getInquiryLock(inq);
                    return (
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
                          {inq.preferredSalesName ? (
                            <div className="text-[11px] text-sky-300 flex items-center gap-1 mt-0.5 font-semibold">
                              <UserCheck className="w-3 h-3" />
                              <span>Individual: {inq.preferredSalesName}</span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-gray-400 mt-0.5">
                              General Desk Enquiry
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 align-top whitespace-nowrap space-y-1">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded border text-[11px] font-bold ${statusTone(
                              inq.status
                            )}`}
                          >
                            {inq.status}
                          </span>
                          <div>
                            {lock.isTaken || lock.isDirectedToOther ? (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-bold ${
                                  lock.isTakenByMe
                                    ? 'bg-emerald-950/80 border-emerald-700/80 text-emerald-300'
                                    : 'bg-amber-950/80 border-amber-700/80 text-amber-300'
                                }`}
                              >
                                <Lock className="w-2.5 h-2.5" />
                                <span>
                                  {lock.isTakenByMe
                                    ? 'Taken by You'
                                    : `Taken by ${lock.ownerLabel}`}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-sky-950/60 border-sky-800/70 text-sky-300 text-[10px] font-bold">
                                Available (General)
                              </span>
                            )}
                          </div>
                          {inq.sentQuotes && inq.sentQuotes.length > 0 && (
                            <div className="text-[10px] text-sky-300">
                              {inq.sentQuotes.length} quote file{inq.sentQuotes.length > 1 ? 's' : ''} sent
                            </div>
                          )}
                        </td>
                        <td
                          className="py-3.5 px-4 align-top text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            {!lock.isTaken && !lock.isLockedByOther && (
                              <button
                                type="button"
                                disabled={claimingId === inq.id}
                                onClick={() => handleClaimInquiry(inq)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <UserCheck className="w-3 h-3" />
                                <span>{claimingId === inq.id ? 'Taking...' : 'Take Customer'}</span>
                              </button>
                            )}

                            {!lock.isLockedByOther ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openSendQuoteForCustomer(inq)}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Send Quote</span>
                                </button>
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
                              </>
                            ) : (
                              <span
                                title={`Locked to ${lock.ownerLabel}`}
                                className="px-2.5 py-1.5 rounded-lg bg-[#181b25] border border-amber-800/50 text-amber-300 font-semibold inline-flex items-center gap-1"
                              >
                                <Lock className="w-3 h-3" />
                                <span>Locked</span>
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={() => openInquiryDrawer(inq)}
                              className="px-3 py-1.5 rounded-lg bg-[#1d2230] hover:bg-[#272d40] text-white font-semibold cursor-pointer"
                            >
                              {lock.isLockedByOther ? 'View' : 'Manage'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
              {selectedInquiry && (() => {
                const lock = getInquiryLock(selectedInquiry);
                if (lock.isLockedByOther) {
                  return (
                    <div className="p-3.5 rounded-xl bg-amber-950/70 border border-amber-700/80 text-amber-200 flex items-start gap-2.5 font-semibold">
                      <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        Customer Taken by <strong>{lock.ownerLabel}</strong>. Only {lock.ownerLabel} can assist this customer, update status, or send quotes.
                      </span>
                    </div>
                  );
                }
                if (!lock.isTaken) {
                  return (
                    <div className="p-3.5 rounded-xl bg-sky-950/50 border border-sky-800/70 flex items-center justify-between gap-3">
                      <span className="text-sky-200 font-semibold">
                        General Enquiry &middot; Not yet taken
                      </span>
                      <button
                        type="button"
                        disabled={claimingId === selectedInquiry.id}
                        onClick={() => handleClaimInquiry(selectedInquiry)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{claimingId === selectedInquiry.id ? 'Taking...' : 'Take Customer'}</span>
                      </button>
                    </div>
                  );
                }
                return (
                  <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700/70 text-emerald-200 flex items-center gap-2 font-semibold">
                    <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Taken by You ({currentUser.displayName})</span>
                  </div>
                );
              })()}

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
                {(!selectedInquiry || !getInquiryLock(selectedInquiry).isLockedByOther) && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#222838]">
                    {selectedInquiry && (
                      <button
                        type="button"
                        onClick={() => openSendQuoteForCustomer(selectedInquiry)}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Upload &amp; Send Quote</span>
                      </button>
                    )}
                    <a
                      href={`tel:${
                        selectedInquiry ? selectedInquiry.phone : selectedService?.phone
                      }`}
                      className="px-3 py-1.5 rounded-lg bg-[#1d2332] hover:bg-[#262d40] text-white font-semibold flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-red-400" />
                      <span>Call</span>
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
                  </div>
                )}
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

              {/* Sent Quote History inside Inquiry Drawer */}
              {selectedInquiry?.sentQuotes && selectedInquiry.sentQuotes.length > 0 && (
                <div className="bg-[#141822] border border-[#242a3a] rounded-xl p-4 space-y-2">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400">
                    Sent Quotations ({selectedInquiry.sentQuotes.length})
                  </div>
                  <div className="space-y-2">
                    {selectedInquiry.sentQuotes.map((sq) => (
                      <div
                        key={sq.id}
                        className="p-2.5 rounded-lg bg-[#0e1118] border border-[#222838] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{sq.fileName}</div>
                          <div className="text-[10px] text-gray-400">
                            {sq.sentVia.toUpperCase()} &middot; {sq.sentBy} &middot;{' '}
                            {new Date(sq.sentAt).toLocaleDateString('en-GB')}
                          </div>
                        </div>
                        <a
                          href={sq.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-[#1b2130] text-red-300 hover:text-white text-[11px] font-bold shrink-0"
                        >
                          Open
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Staff Update Form */}
              <form onSubmit={handleSaveDrawer} className="space-y-4">
                {(() => {
                  const locked = Boolean(
                    selectedInquiry && getInquiryLock(selectedInquiry).isLockedByOther
                  );
                  return (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-gray-300 mb-1.5">
                          Request Status
                        </label>
                        <select
                          disabled={locked}
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 disabled:opacity-50"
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
                          {selectedInquiry ? 'Taken / Assigned Sales Representative' : 'Assigned Mobile Technician'}
                        </label>
                        <input
                          type="text"
                          disabled={locked || Boolean(selectedInquiry?.takenById)}
                          value={editAssignee}
                          onChange={(e) => setEditAssignee(e.target.value)}
                          placeholder={
                            selectedInquiry ? 'e.g. Kagiso (Mmamashia Sales)' : 'e.g. Unit 2 - Mmamashia'
                          }
                          className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-300 mb-1.5">
                          Internal Dealership Notes
                        </label>
                        <textarea
                          rows={4}
                          disabled={locked}
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Record call outcomes, pro-forma invoice status, trade-in quotes, or parts ETA..."
                          className="w-full bg-[#171a25] border border-[#2e3446] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 resize-none disabled:opacity-50"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={saving || locked}
                        className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Save className="w-4 h-4" />
                        <span>
                          {locked
                            ? 'Locked to Assigned Consultant'
                            : saving
                              ? 'Saving Update...'
                              : 'Save Customer Update'}
                        </span>
                      </button>
                    </>
                  );
                })()}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
