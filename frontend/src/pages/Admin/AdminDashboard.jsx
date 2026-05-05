import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from '../../utils/axios';
import { HeartPulse, Users, Calendar, Activity, LogOut, BarChart3, FileText, Clock, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ patients: 0, doctors: 0, totalAppointments: 0, pendingAppointments: 0 });
  const [usersInfo, setUsersInfo] = useState([]);
  const [appointmentsInfo, setAppointmentsInfo] = useState([]);
  const [medicalRecordsInfo, setMedicalRecordsInfo] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const res = await axios.get('/admin/stats');
        setStats(res.data);
      } else if (activeTab === 'users') {
        const res = await axios.get('/admin/users');
        setUsersInfo(res.data);
      } else if (activeTab === 'appointments') {
        const res = await axios.get('/admin/appointments');
        setAppointmentsInfo(res.data);
      } else if (activeTab === 'medical-records') {
        const res = await axios.get('/admin/medical-records');
        setMedicalRecordsInfo(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const downloadPrescription = (record) => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(0, 102, 204);
    doc.text("SmartCare Hospital", 105, 20, null, null, "center");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Official Medical Prescription", 105, 28, null, null, "center");
    doc.line(20, 35, 190, 35);
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Doctor: Dr. ${record.doctor_name}`, 20, 45);
    doc.text(`Patient: ${record.patient_name}`, 120, 45);
    doc.text(`Date: ${new Date(record.created_at).toLocaleDateString()}`, 120, 52);
    doc.line(20, 60, 190, 60);
    doc.setFontSize(14);
    doc.text("Diagnosis:", 20, 75);
    doc.setFontSize(12);
    const splitDiag = doc.splitTextToSize(record.diagnosis, 170);
    doc.text(splitDiag, 20, 82);
    let currentY = 82 + (splitDiag.length * 6) + 10;
    doc.setFontSize(14);
    doc.text("Prescription:", 20, currentY);
    doc.setFontSize(12);
    const splitPresc = doc.splitTextToSize(record.prescription || 'N/A', 170);
    doc.text(splitPresc, 20, currentY + 7);
    currentY = currentY + 7 + (splitPresc.length * 6) + 10;
    if (record.notes) {
      doc.setFontSize(14);
      doc.text("Additional Notes:", 20, currentY);
      doc.setFontSize(12);
      const splitNotes = doc.splitTextToSize(record.notes, 170);
      doc.text(splitNotes, 20, currentY + 7);
    }
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text("Digitally generated document by SmartCare System.", 105, 280, null, null, "center");
    doc.save(`Prescription_${record.id.substring(0,8)}.pdf`);
  };

  return (
    <div className="dashboard-layout fade-in">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <HeartPulse size={24} /> SmartCare Admin
        </div>
        <div className="sidebar-nav">
          <button className={`sidebar-link w-100 ${activeTab === 'overview' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'overview' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('overview')}>
            <BarChart3 size={18} /> Overview Stats
          </button>
          <button className={`sidebar-link w-100 ${activeTab === 'users' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'users' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('users')}>
            <Users size={18} /> User Management
          </button>
          <button className={`sidebar-link w-100 ${activeTab === 'appointments' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'appointments' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('appointments')}>
            <Calendar size={18} /> System Appointments
          </button>
          <button className={`sidebar-link w-100 ${activeTab === 'medical-records' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'medical-records' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('medical-records')}>
            <FileText size={18} /> Medical Records
          </button>
        </div>
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ marginBottom: '12px', fontSize: '0.9rem', fontWeight: 600 }}>{user.name} (Admin)</div>
          <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={logout}>
            <LogOut size={16} /> Secure Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header style={{ marginBottom: '32px' }}>
          <h2>Administration Control Panel</h2>
          <p>Monitor system activity and users seamlessly.</p>
        </header>

        {loading ? (
          <div className="flex-center" style={{ height: '50vh' }}><div className="loader"></div></div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <>
                <div className="grid grid-cols-4">
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Users size={40} color="var(--primary-color)" />
                    <h1 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.users || (stats.patients + stats.doctors)}</h1>
                    <p style={{ margin: 0, fontWeight: 500 }}>Total Users</p>
                  </div>
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Activity size={40} color="var(--success)" />
                    <h1 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.doctors}</h1>
                    <p style={{ margin: 0, fontWeight: 500 }}>Doctors</p>
                  </div>
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Calendar size={40} color="var(--warning)" />
                    <h1 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.totalAppointments}</h1>
                    <p style={{ margin: 0, fontWeight: 500 }}>Appointments</p>
                  </div>
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Clock size={40} color="var(--error)" />
                    <h1 style={{ fontSize: '2.5rem', margin: '10px 0' }}>{stats.pendingAppointments}</h1>
                    <p style={{ margin: 0, fontWeight: 500 }}>Pending Reqs</p>
                  </div>
                </div>

                <div className="card" style={{ marginTop: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>System Overview Analytics</h3>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                      <BarChart
                        data={[
                          { name: 'Doctors', count: stats.doctors },
                          { name: 'Patients', count: (stats.users || (stats.patients + stats.doctors)) - stats.doctors },
                          { name: 'Total Appts', count: stats.totalAppointments },
                          { name: 'Pending Appts', count: stats.pendingAppointments },
                        ]}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip cursor={{ fill: 'transparent' }} />
                        <Bar dataKey="count" fill="var(--primary-color)" radius={[4, 4, 0, 0]} barSize={50} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'users' && (
              <div className="card">
                <h3>System Users</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '16px' }}>
                  <thead>
                    <tr style={{ background: '#F3F4F6', textAlign: 'left' }}>
                      <th style={{ padding: '12px' }}>Name</th>
                      <th style={{ padding: '12px' }}>Email</th>
                      <th style={{ padding: '12px' }}>Role</th>
                      <th style={{ padding: '12px' }}>Joined At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersInfo.map(u => (
                      <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                        <td style={{ padding: '12px' }}>{u.name}</td>
                        <td style={{ padding: '12px' }}>{u.email}</td>
                        <td style={{ padding: '12px' }}><span className={`badge ${u.role === 'admin' ? 'badge-danger' : (u.role === 'doctor' ? 'badge-primary' : 'badge-success')}`}>{u.role}</span></td>
                        <td style={{ padding: '12px' }}>{new Date(u.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'appointments' && (
              <div className="card">
                <h3>All Appointments Logs</h3>
                <div style={{ marginTop: '20px' }}>
                  {appointmentsInfo.length === 0 ? <p>No logs found.</p> : appointmentsInfo.map(app => (
                    <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid var(--border-color)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>Patient: {app.patient_name} <span style={{color: 'var(--text-muted)'}}>→</span> Doctor: {app.doctor_name}</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '12px', marginTop: '4px' }}>
                          <span>{new Date(app.date).toLocaleDateString()} at {app.time}</span>
                        </div>
                      </div>
                      <div>
                        <span className={`badge ${app.status === 'approved' ? 'badge-success' : (app.status === 'rejected' ? 'badge-danger' : 'badge-warning')}`}>{app.status.toUpperCase()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'medical-records' && (
              <div className="card">
                <h3>System Medical Records</h3>
                <div style={{ marginTop: '20px' }}>
                  {medicalRecordsInfo.length === 0 ? <p>No medical records found.</p> : medicalRecordsInfo.map(record => (
                    <div key={record.id} style={{ padding: '20px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontWeight: 600 }}>Patient: {record.patient_name} <span style={{color: 'var(--text-muted)'}}>→</span> Doctor: {record.doctor_name}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{new Date(record.created_at).toLocaleDateString()}</div>
                        </div>
                        <button className="btn btn-secondary" onClick={() => downloadPrescription(record)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px' }}>
                          <Download size={14} /> Download PDF
                        </button>
                      </div>
                      <div style={{ marginBottom: '8px' }}><strong>Diagnosis:</strong> {record.diagnosis}</div>
                      <div style={{ marginBottom: '8px' }}><strong>Prescription:</strong> {record.prescription || 'N/A'}</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}><strong>Notes:</strong> {record.notes || 'None'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
