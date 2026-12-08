import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import * as XLSX from 'xlsx';
import {
  Target,
  Plus,
  Download,
  FileSpreadsheet,
  Upload,
  Search,
  UserCheck,
  Calendar,
  CalendarPlus,
  Clock,
  MessageSquare,
  SlidersHorizontal,
  Filter,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Wrench,
  Phone,
  MessageCircle,
  Mail,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { getTelLink, getWhatsAppLink, getMailLink } from '../../utils/commLinks';

const ManageLeads = () => {
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Server-Side Pagination States
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalLeads: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false
  });

  // Assignment Separation Tabs: 'unassigned' | 'assigned' | 'all'
  const [activeTab, setActiveTab] = useState('unassigned');
  const [tabCounts, setTabCounts] = useState({
    total: 0,
    unassigned: 0,
    assigned: 0
  });

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [assignedFilter, setAssignedFilter] = useState('');
  const [search, setSearch] = useState('');

  // Bulk selection
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [assignUserTarget, setAssignUserTarget] = useState('');

  // Reassign Modal State
  const [reassignModalLead, setReassignModalLead] = useState(null);
  const [reassignTargetUser, setReassignTargetUser] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [submittingReassign, setSubmittingReassign] = useState(false);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [groupFilter, setGroupFilter] = useState('');
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const filteredLeads = groupFilter ? leads.filter((l) => l.groupName === groupFilter) : leads;
  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / itemsPerPage));
  const paginatedLeads = filteredLeads.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const [isExcelOpen, setIsExcelOpen] = useState(false);
  const [excelAssignTo, setExcelAssignTo] = useState('');
  const [excelGroupName, setExcelGroupName] = useState('');
  const [selectedGroupToAssign, setSelectedGroupToAssign] = useState('');
  const [groupAssignUser, setGroupAssignUser] = useState('');
  const [assigningGroup, setAssigningGroup] = useState(false);

  const handleAssignGroup = async () => {
    if (!selectedGroupToAssign || !groupAssignUser) return;
    try {
      setAssigningGroup(true);
      const res = await api.post('/admin/leads/assign-group', {
        groupName: selectedGroupToAssign,
        assignedTo: groupAssignUser
      });
      alert(res.data?.message || 'Group assigned successfully!');
      setSelectedGroupToAssign('');
      setGroupAssignUser('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign group');
    } finally {
      setAssigningGroup(false);
    }
  };
  const [selectedLeadDetails, setSelectedLeadDetails] = useState(null);

  // Services / Products Catalog State
  const [services, setServices] = useState([]);
  const [isServicesModalOpen, setIsServicesModalOpen] = useState(false);
  const [newServiceForm, setNewServiceForm] = useState({ name: '', description: '', price: '' });
  const [submittingService, setSubmittingService] = useState(false);
  const [isCustomService, setIsCustomService] = useState(false);
  const [customServiceName, setCustomServiceName] = useState('');
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  // Follow-up modal state
  const [selectedFollowUpLead, setSelectedFollowUpLead] = useState(null);
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [pipelineSettings, setPipelineSettings] = useState({
    leadStatuses: []
  });
  const [followUpForm, setFollowUpForm] = useState({
    status: '',
    followUpDate: '',
    message: ''
  });

  const fetchPipelineSettings = async () => {
    try {
      const res = await api.get('/admin/pipeline-settings');
      setPipelineSettings(res.data.data);
    } catch (err) {
      console.error('Failed to load pipeline settings:', err);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await api.get('/admin/services');
      setServices(res.data?.data?.services || []);
    } catch (err) {
      console.error('Failed to load services:', err);
    }
  };

  useEffect(() => {
    fetchPipelineSettings();
    fetchServices();
  }, []);

  const openFollowUpModal = (lead) => {
    setSelectedFollowUpLead(lead);
    const defaultStatus = lead.status || pipelineSettings.leadStatuses[0]?.name || 'FOLLOW_UP';

    setFollowUpForm({
      status: defaultStatus,
      followUpDate: lead.followUpDate ? new Date(lead.followUpDate).toISOString().slice(0, 10) : '',
      message: ''
    });
  };

  const handleAddFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpForm.message.trim()) {
      alert('Please enter follow-up message / discussion remarks');
      return;
    }
    try {
      setSubmittingFollowUp(true);
      const res = await api.post(`/admin/leads/${selectedFollowUpLead._id}/follow-up`, {
        status: followUpForm.status,
        followUpDate: followUpForm.followUpDate || null,
        message: followUpForm.message,
        remark: followUpForm.message
      });

      if (res.data?.data?.lead) {
        setSelectedFollowUpLead(res.data.data.lead);
      }
      setFollowUpForm((prev) => ({
        ...prev,
        status: res.data?.data?.lead?.status || prev.status,
        followUpDate: res.data?.data?.lead?.followUpDate ? new Date(res.data.data.lead.followUpDate).toISOString().slice(0, 10) : '',
        message: ''
      }));
      fetchData();
      alert('Follow-up message added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving follow-up');
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  const openReassignModal = (lead) => {
    setReassignModalLead(lead);
    setReassignTargetUser(lead.assignedTo?._id || '');
    setReassignReason('');
  };

  const handleConfirmReassign = async (e) => {
    e.preventDefault();
    if (!reassignTargetUser) {
      alert('Please select an employee or unassign.');
      return;
    }
    try {
      setSubmittingReassign(true);
      const isUnassign = reassignTargetUser === 'unassign';
      await api.post('/admin/leads/assign', {
        leadIds: [reassignModalLead._id],
        assignedTo: isUnassign ? null : reassignTargetUser,
        reason: reassignReason.trim() || undefined
      });
      setReassignModalLead(null);
      fetchData();
      alert(isUnassign ? 'Lead unassigned successfully!' : 'Lead reassigned to employee successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error reassigning lead');
    } finally {
      setSubmittingReassign(false);
    }
  };

  // Excel Import state
  const [excelFile, setExcelFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [excelError, setExcelError] = useState('');
  const [importing, setImporting] = useState(false);

  // Add lead manual form
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    serviceRequired: '',
    assignedTo: '',
    notes: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit);
      params.append('assignmentTab', activeTab);
      if (statusFilter) params.append('status', statusFilter);
      if (assignedFilter && activeTab !== 'unassigned') params.append('assignedTo', assignedFilter);
      if (search) params.append('search', search);

      const [leadsRes, usersRes] = await Promise.all([
        api.get(`/admin/leads?${params.toString()}`),
        api.get('/admin/users')
      ]);

      const leadsData = leadsRes.data?.data?.leads || [];
      const paginationData = leadsRes.data?.data?.pagination;
      const countsData = leadsRes.data?.data?.counts;

      setLeads(leadsData);
      if (paginationData) {
        setPagination(paginationData);
      }
      if (countsData) {
        setTabCounts(countsData);
      }
      setUsers(usersRes.data?.data?.users || []);
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when page or limit changes
  useEffect(() => {
    fetchData();
  }, [page, limit]);

  // When filters or activeTab change, reset to page 1 and clear selections
  useEffect(() => {
    setSelectedLeads([]);
    if (page === 1) {
      fetchData();
    } else {
      setPage(1);
    }
  }, [activeTab, statusFilter, assignedFilter, search]);

  // Download Sample Excel Template
  const handleDownloadSample = () => {
    const sampleData = [
      {
        'Client Name': 'Rahul Sharma',
        'Mobile': '9876543210',
        'Email': 'rahul.sharma@example.com',
        'Service Required': 'Website & App Development',
        'Notes': 'Needs e-commerce web platform quotation'
      },
      {
        'Client Name': 'Pooja Patel',
        'Mobile': '9823456789',
        'Email': 'pooja.patel@example.com',
        'Service Required': 'GST & Company Registration',
        'Notes': 'Requires Pvt Ltd incorporation'
      },
      {
        'Client Name': 'Amit Verma',
        'Mobile': '9812345678',
        'Email': '',
        'Service Required': 'Commercial Solar Installation',
        'Notes': 'Inquired about rooftop solar for factory'
      },
      {
        'Client Name': 'Deepak Gupta',
        'Mobile': '9845612345',
        'Email': 'deepak@guptatraders.in',
        'Service Required': 'Retail POS & Billing Software',
        'Notes': 'Store counter billing software'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads Template');

    // Auto-fit column widths
    worksheet['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 28 },
      { wch: 32 },
      { wch: 35 }
    ];

    XLSX.writeFile(workbook, 'leads_sample_template.xlsx');
  };

  // Handle Excel File Selection & Client-Side Parse
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setExcelFile(file);
    setExcelError('');

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          setExcelError('The uploaded spreadsheet is empty.');
          setParsedRows([]);
          return;
        }

        // Normalize rows
        const normalized = rawJson.map((row, idx) => {
          const name = row['Client Name'] || row['Name'] || row['clientName'] || row['client_name'] || '';
          const mobile = row['Mobile'] || row['Mobile Number'] || row['Phone'] || row['phone'] || row['mobile'] || '';
          const email = row['Email'] || row['Email Address'] || row['email'] || '';
          const serviceRequired = row['Service Required'] || row['Service'] || row['serviceRequired'] || row['service'] || '';
          const notes = row['Notes'] || row['Remark'] || row['remarks'] || row['notes'] || '';

          const isValid = !!(String(name).trim() && String(mobile).trim());

          return {
            rowNumber: idx + 2,
            name: String(name).trim(),
            mobile: String(mobile).trim(),
            email: String(email).trim(),
            serviceRequired: String(serviceRequired).trim() || 'General Inquiry',
            notes: String(notes).trim(),
            isValid
          };
        });

        setParsedRows(normalized);
      } catch (err) {
        console.error('Error reading excel:', err);
        setExcelError('Failed to parse Excel file. Please ensure it is a valid .xlsx, .xls, or .csv file.');
      }
    };
    reader.readAsBinaryString(file);
  };

  // Confirm Excel Bulk Import
  const handleConfirmImport = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      alert('No valid rows found in the uploaded file. Name and Mobile are required.');
      return;
    }

    setImporting(true);
    try {
      const res = await api.post('/admin/leads/bulk-import', {
        leads: validRows,
        assignedTo: excelAssignTo || undefined,
        groupName: excelGroupName.trim() || undefined
      });
      alert(res.data?.message || `Successfully imported ${validRows.length} client leads!`);
      setIsExcelOpen(false);
      setParsedRows([]);
      setExcelFile(null);
      setExcelAssignTo('');
      setExcelGroupName('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error during bulk import');
    } finally {
      setImporting(false);
    }
  };

  // Export Leads to Excel
  const handleExportExcel = async () => {
    try {
      setExportingExcel(true);
      const res = await api.get('/admin/leads/export-excel', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_export_${new Date().toISOString().slice(0, 10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Backend export failed, generating via client-side XLSX:', err);
      if (leads && leads.length > 0) {
        const rows = leads.map(l => ({
          'Client Name': l.name,
          'Mobile Number': l.mobile || l.phone,
          'Email': l.email || '-',
          'Service Required': l.serviceRequired,
          'Status': l.status,
          'Assigned Agent': l.assignedTo ? l.assignedTo.name : 'Unassigned',
          'Next Follow-Up': l.followUpDate ? new Date(l.followUpDate).toLocaleDateString() : 'None',
          'Latest Note': l.notes ? l.notes.split('\n').pop() : '',
          'Created Date': new Date(l.createdAt).toLocaleDateString()
        }));
        const worksheet = XLSX.utils.json_to_sheet(rows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
        XLSX.writeFile(workbook, `leads_export_${new Date().toISOString().slice(0, 10)}.xlsx`);
      } else {
        alert('No leads available to export.');
      }
    } finally {
      setExportingExcel(false);
    }
  };

  // Add Service to Catalog
  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newServiceForm.name.trim()) {
      alert('Please enter a service name.');
      return;
    }
    try {
      setSubmittingService(true);
      const res = await api.post('/admin/services', newServiceForm);
      setServices(res.data?.data?.services || []);
      setNewServiceForm({ name: '', description: '', price: '' });
      alert('Product / Service added to catalog!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding service');
    } finally {
      setSubmittingService(false);
    }
  };

  // Delete Service from Catalog
  const handleDeleteService = async (name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the catalog?`)) return;
    try {
      const res = await api.delete(`/admin/services/${encodeURIComponent(name)}`);
      setServices(res.data?.data?.services || []);
      alert('Service removed successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Error removing service');
    }
  };

  // Create Manual Lead
  const handleCreateLead = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('Client name is required.');
      return;
    }
    const cleanDigits = (form.mobile || '').replace(/[^0-9]/g, '');
    if (cleanDigits.length < 10 || cleanDigits.length > 13) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    const finalService = isCustomService ? customServiceName.trim() : form.serviceRequired.trim();
    if (!finalService) {
      alert('Please select or specify the service required.');
      return;
    }

    try {
      setSubmittingAdd(true);
      await api.post('/admin/leads', {
        ...form,
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        serviceRequired: finalService
      });

      // Auto add custom service to catalog if not already present
      if (isCustomService && !services.some(s => s.name.toLowerCase() === finalService.toLowerCase())) {
        try {
          await api.post('/admin/services', { name: finalService });
          fetchServices();
        } catch (_) {}
      }

      setIsAddOpen(false);
      setForm({
        name: '',
        mobile: '',
        email: '',
        serviceRequired: '',
        assignedTo: '',
        notes: ''
      });
      setIsCustomService(false);
      setCustomServiceName('');
      fetchData();
      alert('Client lead created successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating lead');
    } finally {
      setSubmittingAdd(false);
    }
  };

  // Assign Selected Leads
  const handleAssignSelected = async () => {
    if (selectedLeads.length === 0) {
      alert('Please select at least one lead from the checkboxes.');
      return;
    }

    try {
      const isUnassign = assignUserTarget === 'unassign';
      await api.post('/admin/leads/assign', {
        leadIds: selectedLeads,
        assignedTo: isUnassign ? null : (assignUserTarget || null)
      });
      setSelectedLeads([]);
      setAssignUserTarget('');
      fetchData();
      alert(isUnassign ? 'Leads unassigned successfully!' : 'Leads assigned successfully!');
    } catch (err) {
      alert('Error assigning leads');
    }
  };

  const handleDeleteLead = async (id) => {
    if (window.confirm('Delete this client lead?')) {
      try {
        await api.delete(`/admin/leads/${id}`);
        fetchData();
      } catch (err) {
        alert('Failed to delete lead');
      }
    }
  };

  const toggleSelectLead = (id) => {
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter((i) => i !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedLeads.length === leads.length) {
      setSelectedLeads([]);
    } else {
      setSelectedLeads(leads.map((l) => l._id));
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>
            Client Leads & Inquiries
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Basic client details (Name, Mobile, Email, Service Required), Excel bulk import, and assignments
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Export Leads to Excel */}
          <button
            className="btn btn-secondary"
            onClick={handleExportExcel}
            disabled={exportingExcel}
            title="Export all client leads to formatted Excel spreadsheet"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Download size={16} color="var(--primary)" />
            <span>{exportingExcel ? 'Exporting...' : 'Export Excel'}</span>
          </button>

          {/* Download Sample Excel */}
          <button className="btn btn-secondary" onClick={handleDownloadSample} title="Download formatted Excel template">
            <Download size={16} />
            <span>Sample Excel</span>
          </button>

          {/* Import Excel */}
          <button className="btn btn-secondary" onClick={() => setIsExcelOpen(true)} title="Upload Excel spreadsheet">
            <FileSpreadsheet size={16} color="var(--success)" />
            <span>Import Excel</span>
          </button>

          {/* Services Master Catalog */}
          <button
            className="btn btn-secondary"
            onClick={() => setIsServicesModalOpen(true)}
            title="Manage Company Products & Services Catalog"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Wrench size={16} color="#8b5cf6" />
            <span>Services Catalog</span>
          </button>

          {/* Add Lead */}
          <button className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
            <Plus size={16} />
            <span>Add Client Lead</span>
          </button>
        </div>
      </div>

      {/* Assignment Separation Tabs: Unassigned | Assigned | All */}
      <div className="tabs" style={{ marginBottom: '1.25rem' }}>
        <button
          className={`tab-btn ${activeTab === 'unassigned' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('unassigned');
            setAssignedFilter('');
          }}
          style={{ position: 'relative' }}
        >
          <AlertCircle size={16} color={activeTab === 'unassigned' ? 'var(--primary)' : '#d97706'} />
          <span>Unassigned Leads ({tabCounts.unassigned})</span>
          {tabCounts.unassigned > 0 && (
            <span style={{
              background: '#fef3c7',
              color: '#d97706',
              fontSize: '0.6875rem',
              padding: '0.15rem 0.45rem',
              borderRadius: '9999px',
              fontWeight: '800'
            }}>
              Needs Allocation
            </span>
          )}
        </button>

        <button
          className={`tab-btn ${activeTab === 'assigned' ? 'active' : ''}`}
          onClick={() => setActiveTab('assigned')}
        >
          <UserCheck size={16} />
          <span>Assigned Leads ({tabCounts.assigned})</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('all');
            setAssignedFilter('');
          }}
        >
          <Target size={16} />
          <span>All Leads Overview ({tabCounts.total})</span>
        </button>
      </div>

      {/* Unassigned Quick Help Banner */}
      {activeTab === 'unassigned' && tabCounts.unassigned > 0 && (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: '10px',
          padding: '0.875rem 1.25rem',
          marginBottom: '1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          fontSize: '0.8125rem',
          color: '#92400e'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} color="#d97706" />
            <span>
              <strong>{tabCounts.unassigned} Unassigned Inquiries:</strong> Ye naye leads hain jinko abhi telecallers assign nahi hue hain. Checkbox select karke niche dropdown se agent ko assign karein.
            </span>
          </div>
        </div>
      )}

      {/* Filter and Bulk Action Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, mobile, service required..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: '180px' }}
            />

            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ flex: 1, minWidth: '150px' }}
            >
              <option value="">All Statuses</option>
              {pipelineSettings.leadStatuses.map((st) => (
                <option key={st.name} value={st.name}>
                  {st.label || st.name}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={groupFilter}
              onChange={(e) => { setGroupFilter(e.target.value); setCurrentPage(1); }}
              style={{ flex: 1, minWidth: '150px' }}
            >
              <option value="">All Groups</option>
              {Array.from(new Set(leads.map((l) => l.groupName).filter(Boolean))).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>

            {activeTab !== 'unassigned' && (
              <select
                className="form-select"
                value={assignedFilter}
                onChange={(e) => setAssignedFilter(e.target.value)}
                style={{ flex: 1, minWidth: '150px' }}
              >
                <option value="">All Telecallers</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name} ({u.designation})</option>
                ))}
              </select>
            )}
          </div>

          {/* Bulk Assign Controls */}
          {selectedLeads.length > 0 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'var(--primary-light)',
              padding: '0.375rem 0.75rem',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: 'var(--primary)' }}>
                {selectedLeads.length} selected:
              </span>
              <select
                className="form-select"
                value={assignUserTarget}
                onChange={(e) => setAssignUserTarget(e.target.value)}
                style={{ width: '180px', padding: '0.25rem 0.5rem', fontSize: '0.8125rem' }}
              >
                <option value="">{activeTab === 'assigned' ? 'Reassign to Agent...' : 'Assign to Agent...'}</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name} ({u.designation})</option>
                ))}
                {activeTab !== 'unassigned' && (
                  <option value="unassign">-- Unassign (Back to Pool) --</option>
                )}
              </select>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleAssignSelected}
                disabled={!assignUserTarget}
              >
                <span>{assignUserTarget === 'unassign' ? 'Unassign' : activeTab === 'assigned' ? 'Reassign Leads' : 'Assign Leads'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Leads Table & Cards Card with Server-Side Pagination */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {/* Desktop Leads Table (Screens > 768px) */}
        <div className="desktop-table-view">
          <div
            className="table-container"
            style={{
              width: '100%',
              maxWidth: '100%',
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            <table
              className="table-leads"
              style={{
                width: '100%',
                minWidth: '1250px',
                borderCollapse: 'collapse',
                whiteSpace: 'nowrap'
              }}
            >
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      checked={selectedLeads.length > 0 && selectedLeads.length === leads.length}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th>Client Name</th>
                  <th>Mobile Number</th>
                  <th>Email</th>
                  <th>Service Required</th>
                  <th>Status</th>
                  <th>Assigned Agent</th>
                  <th>Next Follow-up</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLeads.map((l) => (
                  <tr key={l._id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedLeads.includes(l._id)}
                        onChange={() => toggleSelectLead(l._id)}
                      />
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{l.name}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedLeadDetails(l)}
                          title="View Follow-Up & Lead Details"
                          style={{
                            background: '#f1f5f9',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            padding: '0.2rem 0.35rem',
                            cursor: 'pointer',
                            color: 'var(--primary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Eye size={13} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ fontWeight: '700', color: 'var(--text-main)', fontSize: '0.875rem' }}>
                          {l.mobile || l.phone}
                        </span>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <a
                            href={getTelLink(l.mobile || l.phone)}
                            className="action-btn-call"
                            title="Click to Call"
                            style={{ padding: '0.28rem 0.45rem' }}
                          >
                            <Phone size={13} />
                          </a>
                          <a
                            href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="action-btn-whatsapp"
                            title="Open WhatsApp Chat"
                            style={{ padding: '0.28rem 0.45rem' }}
                          >
                            <MessageCircle size={13} />
                          </a>
                          <button
                            type="button"
                            onClick={() => openFollowUpModal(l)}
                            title="Add Follow-Up"
                            style={{
                              background: '#eef2ff',
                              border: '1px solid #c7d2fe',
                              borderRadius: '6px',
                              padding: '0.28rem 0.45rem',
                              cursor: 'pointer',
                              color: 'var(--primary)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td>
                      {l.email ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{l.email}</span>
                          <div>
                            <a
                              href={getMailLink(l.email, l.name, l.serviceRequired)}
                              className="action-btn-mail"
                              title="Send Email"
                              style={{ padding: '0.28rem 0.45rem' }}
                            >
                              <Mail size={13} />
                            </a>
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#cbd5e1', fontSize: '0.75rem' }}>-</span>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-info" style={{ fontWeight: '700' }}>
                        <Wrench size={12} /> {l.serviceRequired || 'General Service'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        l.status === 'CLOSED_WON' ? 'badge-success' :
                        l.status === 'FOLLOW_UP' ? 'badge-info' :
                        l.status === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                    <td>
                      {l.assignedTo ? (
                        <span className="badge badge-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                          <UserCheck size={12} /> {l.assignedTo.name}
                        </span>
                      ) : (
                        <span className="badge badge-slate">Unassigned</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.8125rem' }}>
                      {l.followUpDate ? new Date(l.followUpDate).toLocaleDateString() : '-'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.375rem', alignItems: 'center' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openReassignModal(l)}
                          title={l.assignedTo ? "Reassign to another employee" : "Assign to employee"}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.3rem 0.55rem', fontWeight: '600', whiteSpace: 'nowrap' }}
                        >
                          <UserCheck size={13} />
                          <span>{l.assignedTo ? 'Reassign' : 'Assign'}</span>
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => openFollowUpModal(l)}
                          title="Add Follow-up & View History"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.3rem 0.55rem', fontWeight: '700', whiteSpace: 'nowrap' }}
                        >
                          <CalendarPlus size={13} />
                          <span>Follow-up</span>
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedLeadDetails(l)}
                          title="View Details & Audit Trail"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDeleteLead(l._id)}
                          style={{ color: 'var(--danger)' }}
                          title="Delete Lead"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
                      {loading ? (
                        'Loading leads...'
                      ) : activeTab === 'unassigned' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                          <CheckCircle2 size={36} color="var(--success)" />
                          <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>All Inquiries Assigned!</strong>
                          <span style={{ fontSize: '0.8125rem' }}>Koi bhi unassigned lead pending nahi hai. Saare clients telecallers ko assign ho chuke hain.</span>
                        </div>
                      ) : (
                        'No client inquiries found matching your filters.'
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile-First Leads Card View (Screens <= 768px) */}
        <div className="mobile-cards-view" style={{ padding: '0.875rem', gap: '0.875rem' }}>
          {paginatedLeads.map((l) => {
            const stObj = pipelineSettings.leadStatuses.find((s) => s.name === l.status);
            const customColor = stObj?.color || (l.status === 'CLOSED_WON' ? '#10b981' : l.status === 'FOLLOW_UP' ? '#0284c7' : l.status === 'CLOSED_LOST' ? '#ef4444' : '#f59e0b');

            return (
              <div
                key={l._id}
                className="mobile-lead-card"
                style={{ borderLeft: `5px solid ${customColor}` }}
              >
                {/* Header: Name, Service & Status */}
                <div className="mobile-lead-card-header">
                  <div>
                    <div className="mobile-lead-card-title">{l.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Wrench size={11} color="var(--primary)" />
                      <span>{l.serviceRequired || 'General Service'}</span>
                    </div>
                  </div>

                  <span
                    className="badge"
                    style={{
                      backgroundColor: `${customColor}15`,
                      color: customColor,
                      border: `1px solid ${customColor}30`,
                      fontWeight: '800',
                      fontSize: '0.6875rem'
                    }}
                  >
                    {stObj?.label || l.status}
                  </span>
                </div>

                {/* Assignment Status */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Assigned:</span>
                  {l.assignedTo ? (
                    <span className="badge badge-primary" style={{ fontWeight: '700', fontSize: '0.6875rem' }}>
                      <UserCheck size={11} /> {l.assignedTo.name}
                    </span>
                  ) : (
                    <span className="badge badge-warning" style={{ fontWeight: '800', fontSize: '0.6875rem' }}>
                      ⚠️ Unassigned Pool
                    </span>
                  )}
                </div>

                {/* Touch-Friendly Communication Bar */}
                <div className="mobile-lead-contact-row">
                  <span style={{ fontWeight: '800', fontSize: '0.9375rem', color: 'var(--text-main)' }}>
                    📱 {l.mobile || l.phone}
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <a
                      href={getTelLink(l.mobile || l.phone)}
                      className="action-btn-call"
                      title="Direct Call"
                      style={{ padding: '0.35rem 0.65rem' }}
                    >
                      <Phone size={12} />
                      <span>Call</span>
                    </a>
                    <a
                      href={getWhatsAppLink(l.mobile || l.phone, l.name, l.serviceRequired)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action-btn-whatsapp"
                      title="WhatsApp"
                      style={{ padding: '0.35rem 0.65rem' }}
                    >
                      <MessageCircle size={12} />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>

                {/* Follow-up info & Details */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>
                    <Calendar size={12} style={{ display: 'inline', marginRight: '3px' }} />
                    Next: <strong style={{ color: l.followUpDate ? 'var(--text-main)' : 'var(--text-muted)' }}>{l.followUpDate ? new Date(l.followUpDate).toLocaleDateString() : 'None'}</strong>
                  </span>
                  {l.email && (
                    <span style={{ fontSize: '0.72rem' }}>✉️ {l.email}</span>
                  )}
                </div>

                {/* Action Buttons Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.35rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openReassignModal(l)}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontWeight: '700' }}
                  >
                    <UserCheck size={14} color="var(--primary)" />
                    <span>{l.assignedTo ? 'Reassign' : 'Assign'}</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => openFollowUpModal(l)}
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem', fontWeight: '700' }}
                  >
                    <CalendarPlus size={14} />
                    <span>Follow-Up</span>
                  </button>
                </div>
              </div>
            );
          })}

          {leads.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
              No client leads found matching your filters.
            </div>
          )}
        </div>

        {/* Server-Side Pagination Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.25rem',
          borderTop: '1px solid var(--border)',
          background: '#ffffff',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          {/* Summary Count */}
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            {pagination.totalLeads > 0 ? (
              <>
                Showing <strong>{((pagination.page - 1) * pagination.limit) + 1}</strong> to{' '}
                <strong>{Math.min(pagination.page * pagination.limit, pagination.totalLeads)}</strong> of{' '}
                <strong>{pagination.totalLeads}</strong> total leads
              </>
            ) : (
              '0 leads found'
            )}
          </div>

          {/* Rows per page selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Rows per page:</span>
            <select
              className="form-select"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              style={{ width: '75px', padding: '0.25rem 0.5rem', fontSize: '0.8125rem' }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          {/* Page Navigation Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <button
              className="btn btn-secondary btn-sm"
              disabled={!pagination.hasPrevPage || loading}
              onClick={() => setPage(page - 1)}
              style={{
                padding: '0.375rem 0.625rem',
                opacity: pagination.hasPrevPage && !loading ? 1 : 0.4,
                cursor: pagination.hasPrevPage && !loading ? 'pointer' : 'not-allowed'
              }}
              title="Previous Page"
            >
              <ChevronLeft size={16} />
              <span>Prev</span>
            </button>

            {/* Page indicator pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', margin: '0 0.25rem' }}>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === pagination.totalPages || Math.abs(p - page) <= 1)
                .map((p, idx, arr) => {
                  const prev = arr[idx - 1];
                  return (
                    <React.Fragment key={p}>
                      {prev && p - prev > 1 && (
                        <span style={{ padding: '0 0.25rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>...</span>
                      )}
                      <button
                        className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setPage(p)}
                        disabled={loading}
                        style={{
                          minWidth: '32px',
                          height: '32px',
                          padding: '0',
                          borderRadius: '6px',
                          fontWeight: '700'
                        }}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  );
                })}
            </div>

            <button
              className="btn btn-secondary btn-sm"
              disabled={!pagination.hasNextPage || loading}
              onClick={() => setPage(page + 1)}
              style={{
                padding: '0.375rem 0.625rem',
                opacity: pagination.hasNextPage && !loading ? 1 : 0.4,
                cursor: pagination.hasNextPage && !loading ? 'pointer' : 'not-allowed'
              }}
              title="Next Page"
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* EXCEL IMPORT MODAL WITH PREVIEW & SAMPLE DOWNLOAD LINK   */}
      {/* ======================================================== */}
      <Modal
        isOpen={isExcelOpen}
        onClose={() => {
          setIsExcelOpen(false);
          setParsedRows([]);
          setExcelFile(null);
          setExcelError('');
        }}
        title="Import Client Leads from Excel / CSV"
        maxWidth="680px"
      >
        <div>
          {/* Template Info Card */}
          <div style={{
            background: 'linear-gradient(135deg, #eef2ff 0%, #f8fafc 100%)',
            border: '1px solid var(--primary-border)',
            borderRadius: '10px',
            padding: '1rem',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: '700', color: 'var(--primary)' }}>
                Need the exact Excel format?
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Download our pre-formatted template with headers: <strong>Client Name, Mobile, Email, Service Required, Notes</strong>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleDownloadSample}
              style={{ whiteSpace: 'nowrap' }}
            >
              <Download size={14} />
              <span>Download Template</span>
            </button>
          </div>

          {/* File Upload Box */}
          <div style={{
            border: '2px dashed var(--border)',
            borderRadius: '12px',
            padding: '1.75rem 1rem',
            textAlign: 'center',
            background: '#ffffff',
            marginBottom: '1.25rem'
          }}>
            <FileSpreadsheet size={36} color="var(--primary)" style={{ margin: '0 auto 0.75rem' }} />
            <div style={{ fontSize: '0.9375rem', fontWeight: '700', color: 'var(--text-main)' }}>
              Choose your Excel (.xlsx, .xls) or CSV file
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.25rem 0 1rem' }}>
              Drag and drop or click to select spreadsheet from your device
            </div>
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={handleFileChange}
              style={{ fontSize: '0.875rem' }}
            />
          </div>

          {excelError && (
            <div style={{
              background: 'var(--danger-light)',
              color: 'var(--danger)',
              border: '1px solid #fecaca',
              padding: '0.75rem 1rem',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              fontWeight: '600',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertCircle size={16} />
              <span>{excelError}</span>
            </div>
          )}

          {/* Parsed Rows Preview */}
          {parsedRows.length > 0 && (
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
                fontSize: '0.8125rem'
              }}>
                <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>
                  File: {excelFile?.name} ({parsedRows.length} rows)
                </span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <span className="badge badge-success">
                    <CheckCircle2 size={12} /> {validCount} Valid
                  </span>
                  {invalidCount > 0 && (
                    <span className="badge badge-danger">
                      <AlertCircle size={12} /> {invalidCount} Invalid
                    </span>
                  )}
                </div>
              </div>

              {/* Table Preview */}
              <div style={{
                maxHeight: '220px',
                overflowY: 'auto',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                marginBottom: '1.25rem'
              }}>
                <table>
                  <thead style={{ position: 'sticky', top: 0, background: '#f8fafc', zIndex: 10 }}>
                    <tr>
                      <th style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem' }}>#</th>
                      <th style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem' }}>Client Name</th>
                      <th style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem' }}>Mobile</th>
                      <th style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem' }}>Email</th>
                      <th style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem' }}>Service Required</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.slice(0, 10).map((r, i) => (
                      <tr key={i} style={{ background: r.isValid ? 'transparent' : '#fff1f2' }}>
                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {r.rowNumber}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', fontWeight: '600' }}>
                          {r.name || <span style={{ color: 'var(--danger)' }}>Missing</span>}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem' }}>
                          {r.mobile || <span style={{ color: 'var(--danger)' }}>Missing</span>}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {r.email || '-'}
                        </td>
                        <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem' }}>
                          <span className="badge badge-info">{r.serviceRequired}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {parsedRows.length > 10 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '1.25rem' }}>
                  Showing first 10 of {parsedRows.length} rows... All valid rows will be imported.
                </div>
              )}
            </div>
          )}

          {/* Direct Employee Assign & Lead Group during Excel Import */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '0.85rem', marginTop: '1rem', marginBottom: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Direct Assign to Employee (Optional)</label>
              <select
                className="form-select"
                value={excelAssignTo}
                onChange={(e) => setExcelAssignTo(e.target.value)}
              >
                <option value="">-- Keep Unassigned --</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.designation || 'Agent'})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Lead Group (Optional)</label>
              <select
                className="form-select"
                value={excelGroupName}
                onChange={(e) => setExcelGroupName(e.target.value)}
              >
                <option value="">-- Select Lead Group --</option>
                {Array.from(new Set([
                  ...(() => { try { return JSON.parse(localStorage.getItem('digicrm_lead_groups') || '[]'); } catch { return []; } })(),
                  ...leads.map((l) => l.groupName).filter(Boolean)
                ])).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Modal Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setIsExcelOpen(false);
                setParsedRows([]);
                setExcelFile(null);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={validCount === 0 || importing}
              onClick={handleConfirmImport}
            >
              <Upload size={16} />
              <span>{importing ? 'Importing...' : `Import ${validCount} Leads`}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Manual Add Lead Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Client Lead">
        <form onSubmit={handleCreateLead}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Client Name (Optional)</label>
              <input
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Ramesh Patel"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number (10 Digits) *</label>
              <input
                type="text"
                className="form-input"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="e.g. 9876543210"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address (Optional)</label>
              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="client@email.com"
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Service Required (Optional)</label>
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomService(!isCustomService);
                    if (isCustomService) setCustomServiceName('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  {isCustomService ? '← Select from Catalog' : '+ Custom Service'}
                </button>
              </div>

              {!isCustomService ? (
                <select
                  className="form-select"
                  required
                  value={form.serviceRequired}
                  onChange={(e) => {
                    if (e.target.value === '__CUSTOM__') {
                      setIsCustomService(true);
                      setCustomServiceName('');
                    } else {
                      setForm({ ...form, serviceRequired: e.target.value });
                    }
                  }}
                >
                  <option value="">-- Select Product / Service --</option>
                  {services.map((s, idx) => (
                    <option key={idx} value={s.name}>
                      {s.name} {s.price ? `(₹${s.price.toLocaleString('en-IN')})` : ''}
                    </option>
                  ))}
                  <option value="__CUSTOM__">➕ Enter Custom Service...</option>
                </select>
              ) : (
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. ERP Implementation, GST Advisory..."
                  value={customServiceName}
                  onChange={(e) => setCustomServiceName(e.target.value)}
                  autoFocus
                />
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Lead Group (Optional)</label>
            <select
              className="form-select"
              value={form.groupName || ''}
              onChange={(e) => setForm({ ...form, groupName: e.target.value })}
            >
              <option value="">-- Select Lead Group --</option>
              {Array.from(new Set([
                ...(() => { try { return JSON.parse(localStorage.getItem('digicrm_lead_groups') || '[]'); } catch { return []; } })(),
                ...leads.map((l) => l.groupName).filter(Boolean)
              ])).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Assign To Sales Agent</label>
            <select
              className="form-select"
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Leave Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name} ({u.designation})</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label">Initial Client Requirements / Notes</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Client needs quotation for 5-page business website..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setIsAddOpen(false);
                setIsCustomService(false);
                setCustomServiceName('');
              }}
              disabled={submittingAdd}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submittingAdd}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700' }}
            >
              <Plus size={16} />
              <span>{submittingAdd ? 'Saving...' : 'Save Client Lead'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Services & Products Master Catalog Modal */}
      <Modal
        isOpen={isServicesModalOpen}
        onClose={() => setIsServicesModalOpen(false)}
        title="Products & Services Catalog Master"
        maxWidth="680px"
      >
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginBottom: '1.25rem' }}>
            Manage the list of services and products your company offers. These items populate lead selection dropdowns automatically.
          </p>

          {/* Add New Service Form */}
          <form onSubmit={handleAddService} style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '1rem',
            marginBottom: '1.5rem'
          }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--text-main)' }}>
              Add New Product or Service
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Service / Product Name *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Cloud Hosting, Mobile App"
                  value={newServiceForm.name}
                  onChange={(e) => setNewServiceForm({ ...newServiceForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Standard Price / Fee (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g. 15000"
                  value={newServiceForm.price}
                  onChange={(e) => setNewServiceForm({ ...newServiceForm, price: e.target.value })}
                />
              </div>
            </div>
            <div style={{ marginBottom: '0.75rem' }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Brief Description / Deliverables</label>
              <input
                type="text"
                className="form-input"
                placeholder="Optional package description or key specifications"
                value={newServiceForm.description}
                onChange={(e) => setNewServiceForm({ ...newServiceForm, description: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={submittingService}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <Plus size={14} />
                <span>{submittingService ? 'Adding...' : 'Add to Catalog'}</span>
              </button>
            </div>
          </form>

          {/* Existing Services List */}
          <div>
            <h4 style={{ fontSize: '0.875rem', fontWeight: '700', marginBottom: '0.75rem', color: 'var(--text-main)', display: 'flex', justifyContent: 'space-between' }}>
              <span>Configured Services ({services.length})</span>
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '280px', overflowY: 'auto' }}>
              {services.map((srv, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      {srv.name}
                    </div>
                    {srv.description && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        {srv.description}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {srv.price > 0 && (
                      <span className="badge badge-success" style={{ fontWeight: '700' }}>
                        ₹{srv.price.toLocaleString('en-IN')}
                      </span>
                    )}
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleDeleteService(srv.name)}
                      style={{ color: 'var(--danger)', padding: '0.25rem 0.45rem' }}
                      title="Remove Service"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {services.length === 0 && (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                  No services added yet. Add your first service above!
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsServicesModalOpen(false)}
            >
              Done
            </button>
          </div>
        </div>
      </Modal>

      {/* Lead Details & History Modal */}
      <Modal
        isOpen={!!selectedLeadDetails}
        onClose={() => setSelectedLeadDetails(null)}
        title={`Client Details: ${selectedLeadDetails?.name}`}
      >
        {selectedLeadDetails && (
          <div>
            <div style={{ background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div><strong>Mobile:</strong> {selectedLeadDetails.mobile || selectedLeadDetails.phone}</div>
                <div><strong>Email:</strong> {selectedLeadDetails.email || 'N/A'}</div>
              </div>
              {/* Quick Communication Actions */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                <a
                  href={getTelLink(selectedLeadDetails.mobile || selectedLeadDetails.phone)}
                  className="action-btn-call"
                  title="Direct Call"
                >
                  <Phone size={12} />
                  <span>Call Now</span>
                </a>
                <a
                  href={getWhatsAppLink(selectedLeadDetails.mobile || selectedLeadDetails.phone, selectedLeadDetails.name, selectedLeadDetails.serviceRequired)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn-whatsapp"
                  title="Direct WhatsApp"
                >
                  <MessageCircle size={12} />
                  <span>WhatsApp Chat</span>
                </a>
                {selectedLeadDetails.email && (
                  <a
                    href={getMailLink(selectedLeadDetails.email, selectedLeadDetails.name, selectedLeadDetails.serviceRequired)}
                    className="action-btn-mail"
                    title="Send Direct Email"
                  >
                    <Mail size={12} />
                    <span>Send Mail</span>
                  </a>
                )}
              </div>
              <div style={{ marginBottom: '0.5rem' }}>
                <strong>Service Required: </strong>
                <span className="badge badge-info">{selectedLeadDetails.serviceRequired}</span>
              </div>
              <div>
                <strong>Status: </strong>
                <span className="badge badge-primary">{selectedLeadDetails.status}</span>
              </div>
              {selectedLeadDetails.notes && (
                <div style={{ marginTop: '0.75rem', color: 'var(--text-muted)' }}>
                  <strong>Notes:</strong> {selectedLeadDetails.notes}
                </div>
              )}
            </div>

            <h4 style={{ fontSize: '0.9375rem', fontWeight: '700', marginBottom: '0.75rem' }}>
              Call & Status History
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '250px', overflowY: 'auto' }}>
              {selectedLeadDetails.activities?.map((act, i) => (
                <div key={i} style={{ padding: '0.75rem', borderLeft: '3px solid var(--primary)', background: '#ffffff', borderRadius: '4px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <strong>{act.action}</strong>
                    <span>{new Date(act.timestamp).toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: '0.8125rem', marginTop: '0.25rem' }}>{act.details}</div>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--primary)', marginTop: '0.25rem' }}>
                    Logged by: {act.performedByName}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* Admin Follow-Up & Employee Messages Modal */}
      <Modal
        isOpen={!!selectedFollowUpLead}
        onClose={() => setSelectedFollowUpLead(null)}
        title={`Follow-up & Discussion: ${selectedFollowUpLead?.name}`}
        maxWidth="720px"
      >
        {selectedFollowUpLead && (
          <div>
            {/* Top Client Information Bar */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '1rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                    {selectedFollowUpLead.name}
                  </h4>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Service: <strong style={{ color: 'var(--primary)' }}>{selectedFollowUpLead.serviceRequired}</strong>
                    {selectedFollowUpLead.assignedTo && (
                      <span style={{ marginLeft: '0.75rem' }}>
                        Assigned: <strong>{selectedFollowUpLead.assignedTo.name}</strong>
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className={`badge ${
                    selectedFollowUpLead.status === 'CLOSED_WON' ? 'badge-success' :
                    selectedFollowUpLead.status === 'FOLLOW_UP' ? 'badge-info' :
                    selectedFollowUpLead.status === 'CLOSED_LOST' ? 'badge-danger' : 'badge-warning'
                  }`} style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', fontWeight: '700' }}>
                    Status: {selectedFollowUpLead.status}
                  </span>
                  {selectedFollowUpLead.followUpDate && (
                    <span className="badge badge-warning" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', fontWeight: '600' }}>
                      <Calendar size={12} /> Next: {new Date(selectedFollowUpLead.followUpDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Communication Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px dashed var(--border)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: '600', marginRight: '0.25rem' }}>
                  Quick Contact:
                </span>
                <a
                  href={getTelLink(selectedFollowUpLead.mobile || selectedFollowUpLead.phone)}
                  className="action-btn-call"
                  title="Call Phone"
                >
                  <Phone size={12} />
                  <span>Call {selectedFollowUpLead.mobile || selectedFollowUpLead.phone}</span>
                </a>
                <a
                  href={getWhatsAppLink(selectedFollowUpLead.mobile || selectedFollowUpLead.phone, selectedFollowUpLead.name, selectedFollowUpLead.serviceRequired)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn-whatsapp"
                  title="Open WhatsApp"
                >
                  <MessageCircle size={12} />
                  <span>WhatsApp Message</span>
                </a>
                {selectedFollowUpLead.email && (
                  <a
                    href={getMailLink(selectedFollowUpLead.email, selectedFollowUpLead.name, selectedFollowUpLead.serviceRequired)}
                    className="action-btn-mail"
                    title="Send Email"
                  >
                    <Mail size={12} />
                    <span>Send Mail</span>
                  </a>
                )}
              </div>
            </div>

            {/* Section 1: Add New Follow-Up Message */}
            <div style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '1.25rem',
              marginBottom: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CalendarPlus size={18} color="var(--primary)" />
                  <h4 style={{ fontSize: '0.9375rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                    Add Follow-Up / Admin Instruction Remark
                  </h4>
                </div>
                <Link
                  to="/admin/pipeline-settings"
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--primary)',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    textDecoration: 'none',
                    background: 'var(--primary-light)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px'
                  }}
                >
                  <SlidersHorizontal size={12} />
                  <span>Customize Statuses & Outcomes →</span>
                </Link>
              </div>

              <form onSubmit={handleAddFollowUp}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Update Stage / Status *</label>
                    <select
                      className="form-select"
                      value={followUpForm.status}
                      onChange={(e) => setFollowUpForm({ ...followUpForm, status: e.target.value })}
                      required
                    >
                      {(pipelineSettings.leadStatuses.length > 0 ? pipelineSettings.leadStatuses : [
                        { name: 'PENDING', label: 'PENDING (New / Awaiting Contact)' },
                        { name: 'FOLLOW_UP', label: 'FOLLOW_UP (Discussion in Progress)' },
                        { name: 'CLOSED_WON', label: 'CLOSED_WON (Deal Converted / Won)' },
                        { name: 'CLOSED_LOST', label: 'CLOSED_LOST (Deal Lost / Not Interested)' }
                      ]).map((st) => (
                        <option key={st.name} value={st.name}>
                          {st.label || st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Next Follow-Up Date</label>
                    <input
                      type="date"
                      className="form-input"
                      min={new Date().toISOString().split('T')[0]}
                      value={followUpForm.followUpDate}
                      onChange={(e) => setFollowUpForm({ ...followUpForm, followUpDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">Follow-Up Message / Discussion Summary *</label>
                  <textarea
                    className="form-textarea"
                    required
                    rows={3}
                    placeholder="Enter discussion notes, client requirements, pricing quotes discussed, or instructions for the team..."
                    value={followUpForm.message}
                    onChange={(e) => setFollowUpForm({ ...followUpForm, message: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submittingFollowUp}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: '700' }}
                  >
                    <CalendarPlus size={16} />
                    <span>{submittingFollowUp ? 'Saving...' : 'Save Follow-Up'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Section 2: All Previous Follow-Up Messages & Employee History */}
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.875rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MessageSquare size={18} color="var(--primary)" />
                  <h4 style={{ fontSize: '0.9375rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>
                    Follow-Up History & Notes
                  </h4>
                  <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                    {(selectedFollowUpLead.activities || []).filter(a => !['Lead Created', 'Excel Imported', 'Assigned', 'Reassigned', 'Unassigned', 'Lead Updated'].includes(a.action)).length} Records
                  </span>
                </div>
              </div>

              {/* Messages Timeline */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                maxHeight: '280px',
                overflowY: 'auto',
                paddingRight: '0.25rem'
              }}>
                {(selectedFollowUpLead.activities || []).filter(a => !['Lead Created', 'Excel Imported', 'Assigned', 'Reassigned', 'Unassigned', 'Lead Updated'].includes(a.action)).length > 0 ? (
                  (selectedFollowUpLead.activities || []).filter(a => !['Lead Created', 'Excel Imported', 'Assigned', 'Reassigned', 'Unassigned', 'Lead Updated'].includes(a.action)).map((act, index) => {
                    const empName = act.performedByName || act.performedBy?.name || 'System / Employee';
                    const empRole = act.performedByRole || act.performedBy?.designation || (act.performedBy?.role === 'CRM_ADMIN' ? 'CRM Admin' : 'Sales Representative');
                    const messageText = act.message || act.details;

                    return (
                      <div
                        key={act._id || index}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderLeft: '4px solid var(--primary)',
                          borderRadius: '8px',
                          padding: '0.875rem 1rem',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                        }}
                      >
                        {/* Top row: Employee Name & Time */}
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.5rem',
                          marginBottom: '0.375rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              background: 'var(--primary-light)',
                              color: 'var(--primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: '700'
                            }}>
                              {empName.charAt(0).toUpperCase()}
                            </div>
                            <strong style={{ fontSize: '0.875rem', color: 'var(--text-main)' }}>
                              {empName}
                            </strong>
                            <span className="badge badge-slate" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.4rem' }}>
                              {empRole}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            <Clock size={12} />
                            <span>{new Date(act.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                          </div>
                        </div>

                        {/* Follow-up Message Body */}
                        {messageText && (
                          <div style={{
                            background: '#f8fafc',
                            borderRadius: '6px',
                            padding: '0.625rem 0.75rem',
                            fontSize: '0.8125rem',
                            color: 'var(--text-main)',
                            lineHeight: 1.5,
                            marginTop: '0.35rem',
                            whiteSpace: 'pre-wrap'
                          }}>
                            {messageText}
                          </div>
                        )}

                        {/* Metadata Tags */}
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                          {act.callOutcome && (
                            <span className="badge badge-info" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.45rem' }}>
                              📞 {act.callOutcome}
                            </span>
                          )}
                          {act.followUpDate && (
                            <span className="badge badge-warning" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.45rem' }}>
                              <Calendar size={10} /> Next: {new Date(act.followUpDate).toLocaleDateString()}
                            </span>
                          )}
                          {act.action && (
                            <span className="badge badge-primary" style={{ fontSize: '0.6875rem', padding: '0.15rem 0.45rem' }}>
                              {act.action}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{
                    padding: '2rem',
                    textAlign: 'center',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px dashed #cbd5e1',
                    color: 'var(--text-muted)',
                    fontSize: '0.8125rem'
                  }}>
                    <MessageSquare size={28} style={{ opacity: 0.5, marginBottom: '0.5rem' }} />
                    <div>Abhi tak is lead par koi follow-up message record nahi hua hai.</div>
                    <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Upar diye gaye form se naya follow-up message add karein.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Reassign Lead Modal */}
      <Modal
        isOpen={Boolean(reassignModalLead)}
        onClose={() => setReassignModalLead(null)}
        title={reassignModalLead?.assignedTo ? "Reassign Lead to Another Employee" : "Assign Lead to Employee"}
      >
        {reassignModalLead && (
          <form onSubmit={handleConfirmReassign}>
            {/* Current Lead Info Summary */}
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '0.875rem 1rem',
              marginBottom: '1.25rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: '700', fontSize: '0.9375rem', color: 'var(--text-main)' }}>
                    {reassignModalLead.name}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    📱 {reassignModalLead.mobile || reassignModalLead.phone} {reassignModalLead.email ? `• ✉️ ${reassignModalLead.email}` : ''}
                  </div>
                </div>
                <span className="badge badge-info" style={{ fontWeight: '700' }}>
                  {reassignModalLead.serviceRequired || 'General Service'}
                </span>
              </div>

              <div style={{ marginTop: '0.75rem', paddingTop: '0.65rem', borderTop: '1px dashed #cbd5e1', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Current Status:</span>
                {reassignModalLead.assignedTo ? (
                  <span className="badge badge-primary">
                    <UserCheck size={12} /> Currently Assigned To: <strong>{reassignModalLead.assignedTo.name}</strong>
                  </span>
                ) : (
                  <span className="badge badge-slate">Currently Unassigned</span>
                )}
              </div>
            </div>

            {/* Target Employee Selection */}
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.4rem', fontSize: '0.875rem' }}>
                Assign / Transfer To *
              </label>
              <select
                className="input-field"
                value={reassignTargetUser}
                onChange={(e) => setReassignTargetUser(e.target.value)}
                required
                style={{ width: '100%', padding: '0.625rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value="">-- Select Team Member / Action --</option>
                {users.map((u) => {
                  const isCurrent = reassignModalLead.assignedTo?._id === u._id;
                  return (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.designation || 'Sales Agent'}) {isCurrent ? '— [Current Assignee]' : ''}
                    </option>
                  );
                })}
                {reassignModalLead.assignedTo && (
                  <option value="unassign" style={{ color: 'var(--danger)', fontWeight: 'bold' }}>
                    ❌ Remove Assignment (Move back to Unassigned Pool)
                  </option>
                )}
              </select>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                Select another employee to transfer this lead, inquiries, and follow-up history.
              </div>
            </div>

            {/* Transfer Reason / Notes */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.4rem', fontSize: '0.875rem' }}>
                Reason / Transfer Note (Optional)
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Employee on leave / Workload rebalancing / High priority client"
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                style={{ width: '100%', padding: '0.625rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                This transfer reason will be permanently recorded in the lead's activity history.
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setReassignModalLead(null)}
                disabled={submittingReassign}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingReassign || !reassignTargetUser}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                <UserCheck size={16} />
                <span>{submittingReassign ? 'Reassigning...' : 'Confirm Reassignment'}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default ManageLeads;
