import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from '../../utils/axios';
import { HeartPulse, Calendar, Activity, LogOut, Plus, Clock, CheckCircle, XCircle, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('appointments');
  const [appointments, setAppointments] = useState([]);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking details
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');
  
  // Reschedule state
  const [rescheduleId, setRescheduleId] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [apptRes, histRes, docRes] = await Promise.all([
        axios.get('/patient/appointments'),
        axios.get('/patient/medical-history'),
        axios.get('/patient/doctors')
      ]);
      setAppointments(apptRes.data);
      setMedicalHistory(histRes.data);
      setDoctors(docRes.data);
      if(docRes.data.length > 0) setDoctorId(docRes.data[0].doctor_id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingMsg('');
    try {
      await axios.post('/patient/appointments', { doctor_id: doctorId, date, time });
      setBookingMsg('Appointment booked successfully!');
      setDate('');
      setTime('');
      fetchData();
      setActiveTab('appointments');
    } catch (err) {
      setBookingMsg('Failed to book appointment.');
    }
  };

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
    doc.text(`Specialization: ${record.specialization || 'General'}`, 20, 52);
    doc.text(`Patient: ${user.name}`, 120, 45);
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

  const handleCancel = async (id) => {
    if(!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await axios.put(`/patient/appointments/${id}/cancel`);
      fetchData();
    } catch (err) {
      alert('Failed to cancel appointment');
    }
  };

  const handleReschedule = async (e, id) => {
    e.preventDefault();
    try {
      await axios.put(`/patient/appointments/${id}/reschedule`, { date: rescheduleDate, time: rescheduleTime });
      setRescheduleId(null);
      fetchData();
    } catch (err) {
      alert('Failed to reschedule appointment');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed': return <span className="badge badge-success"><CheckCircle size={12} style={{marginRight: '4px', verticalAlign: 'text-bottom'}} /> {status}</span>;
      case 'Completed': return <span className="badge badge-primary"><CheckCircle size={12} style={{marginRight: '4px', verticalAlign: 'text-bottom'}} /> {status}</span>;
      case 'Cancelled': return <span className="badge badge-danger"><XCircle size={12} style={{marginRight: '4px', verticalAlign: 'text-bottom'}} /> {status}</span>;
      default: return <span className="badge badge-warning"><Clock size={12} style={{marginRight: '4px', verticalAlign: 'text-bottom'}} /> {status}</span>;
    }
  };

  return (
    <div className="dashboard-layout fade-in">
      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <HeartPulse size={24} /> SmartCare
        </div>
        <div className="sidebar-nav">
          <button className={`sidebar-link w-100 ${activeTab === 'appointments' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'appointments' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('appointments')}>
            <Calendar size={18} /> My Appointments
          </button>
          <button className={`sidebar-link w-100 ${activeTab === 'book' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'book' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('book')}>
            <Plus size={18} /> Book Appointment
          </button>
          <button className={`sidebar-link w-100 ${activeTab === 'history' ? 'active' : ''}`} style={{ width: '100%', border: 'none', background: activeTab === 'history' ? '' : 'transparent', textAlign: 'left' }} onClick={() => setActiveTab('history')}>
            <Activity size={18} /> Medical History
          </button>
        </div>
        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ marginBottom: '12px', fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</div>
          <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header style={{ marginBottom: '32px' }}>
          <h2>Hello, {user.name}</h2>
          <p>Welcome to your patient dashboard</p>
        </header>

        {loading ? (
          <div className="flex-center" style={{ height: '50vh' }}><div className="loader"></div></div>
        ) : (
          <>
            {activeTab === 'appointments' && (
              <div className="card">
                <h3>My Appointments</h3>
                <div style={{ marginTop: '20px' }}>
                  {appointments.length === 0 ? <p>No appointments found.</p> : appointments.map(app => (
                    <React.Fragment key={app.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid var(--border-color)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>Dr. {app.doctor_name} ({app.specialization})</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', gap: '12px', marginTop: '4px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> {new Date(app.date).toLocaleDateString()}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> {app.time}</span>
                        </div>
                      </div>
                      <div>
                        {getStatusBadge(app.status)}
                        {(app.status === 'Pending' || app.status === 'Confirmed') && (
                          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                            <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={() => { setRescheduleId(app.id); setRescheduleDate(app.date.split('T')[0]); setRescheduleTime(app.time); }}>Reschedule</button>
                            <button className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '0.8rem' }} onClick={() => handleCancel(app.id)}>Cancel</button>
                          </div>
                        )}
                      </div>
                    </div>
                    {rescheduleId === app.id && (
                      <div style={{ padding: '16px', background: '#F9FAFB', borderTop: '1px solid var(--border-color)' }}>
                        <form onSubmit={(e) => handleReschedule(e, app.id)} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                          <div>
                            <label className="form-label" style={{ fontSize: '0.8rem' }}>New Date</label>
                            <input type="date" className="form-input" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
                          </div>
                          <div>
                            <label className="form-label" style={{ fontSize: '0.8rem' }}>New Time</label>
                            <input type="time" className="form-input" value={rescheduleTime} onChange={(e) => setRescheduleTime(e.target.value)} required />
                          </div>
                          <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }}>Save</button>
                          <button type="button" className="btn btn-secondary" style={{ padding: '8px 16px' }} onClick={() => setRescheduleId(null)}>Close</button>
                        </form>
                      </div>
                    )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'book' && (
              <div className="card" style={{ maxWidth: '600px' }}>
                <h3>Book a New Appointment</h3>
                {bookingMsg && <div className={`badge ${bookingMsg.includes('success') ? 'badge-success' : 'badge-danger'}`} style={{ display: 'block', padding: '12px', margin: '20px 0', textAlign: 'center' }}>{bookingMsg}</div>}
                
                <form onSubmit={handleBook} style={{ marginTop: '20px' }}>
                  <div className="form-group">
                    <label className="form-label">Select Doctor</label>
                    <select className="form-select" value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
                      {doctors.map(d => (
                        <option key={d.doctor_id} value={d.doctor_id}>Dr. {d.doctor_name} (ID: {d.doctor_id.substring(0,8)}) - {d.specialization} ({d.experience_years}y exp)</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-2">
                    <div className="form-group">
                      <label className="form-label">Date</label>
                      <input type="date" className="form-input" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Time</label>
                      <input type="time" className="form-input" value={time} onChange={(e) => setTime(e.target.value)} required />
                    </div>
                  </div>
                  
                  <button type="submit" className="btn btn-primary" style={{ marginTop: '16px' }}>Confirm Booking</button>
                </form>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="card">
                <h3>Medical History</h3>
                <div style={{ marginTop: '20px' }}>
                  {medicalHistory.length === 0 ? <p>No medical history found.</p> : medicalHistory.map(record => (
                    <div key={record.id} style={{ padding: '20px', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontWeight: 600 }}>Dr. {record.doctor_name} ({record.specialization})</div>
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

export default PatientDashboard;
