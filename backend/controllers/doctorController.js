const db = require('../config/db');

exports.getAppointments = async (req, res) => {
  try {
    const { id } = req.user;
    const query = `
      SELECT a.id, a.date, a.time, a.status, p.id as patient_id, p.phone as patient_phone, u.name as patient_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u ON p.user_id = u.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE d.user_id = $1
      ORDER BY a.date DESC, a.time DESC
    `;
    const result = await db.query(query, [id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user_id = req.user.id;

  try {
    // Verify the appointment belongs to the doctor
    const dRes = await db.query('SELECT id FROM doctors WHERE user_id = $1', [user_id]);
    if (dRes.rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
    const doctor_id = dRes.rows[0].id;

    const result = await db.query(
      'UPDATE appointments SET status = $1 WHERE id = $2 AND doctor_id = $3 RETURNING *',
      [status, id, doctor_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found or unauthorized' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getPatientHistory = async (req, res) => {
  const { patientId } = req.params;
  try {
    const query = `
      SELECT m.id, m.diagnosis, m.prescription, m.notes, m.created_at, u.name as doctor_name, d.specialization
      FROM medical_records m
      JOIN doctors d ON m.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE m.patient_id = $1
      ORDER BY m.created_at DESC
    `;
    const result = await db.query(query, [patientId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addMedicalRecord = async (req, res) => {
  const { patient_id, appointment_id, diagnosis, prescription, notes } = req.body;
  const user_id = req.user.id;

  try {
    const dRes = await db.query('SELECT id FROM doctors WHERE user_id = $1', [user_id]);
    if (dRes.rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
    const doctor_id = dRes.rows[0].id;

    const result = await db.query(
      'INSERT INTO medical_records (patient_id, doctor_id, appointment_id, diagnosis, prescription, notes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [patient_id, doctor_id, appointment_id || null, diagnosis, prescription, notes]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.editMedicalRecord = async (req, res) => {
  const { id } = req.params;
  const { diagnosis, prescription, notes } = req.body;
  const user_id = req.user.id;

  try {
    const dRes = await db.query('SELECT id FROM doctors WHERE user_id = $1', [user_id]);
    if (dRes.rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
    const doctor_id = dRes.rows[0].id;

    const result = await db.query(
      'UPDATE medical_records SET diagnosis = $1, prescription = $2, notes = $3 WHERE id = $4 AND doctor_id = $5 RETURNING *',
      [diagnosis, prescription, notes, id, doctor_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Record not found or unauthorized' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
