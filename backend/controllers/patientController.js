const db = require('../config/db');

exports.getAppointments = async (req, res) => {
  try {
    const { id } = req.user;
    const query = `
      SELECT a.id, a.date, a.time, a.status, d.specialization, u.name as doctor_name
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      JOIN patients p ON a.patient_id = p.id
      WHERE p.user_id = $1
      ORDER BY a.date DESC, a.time DESC
    `;
    const result = await db.query(query, [id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.bookAppointment = async (req, res) => {
  const { doctor_id, date, time } = req.body;
  const user_id = req.user.id;

  try {
    const pRes = await db.query('SELECT id FROM patients WHERE user_id = $1', [user_id]);
    if (pRes.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    const patient_id = pRes.rows[0].id;

    const result = await db.query(
      'INSERT INTO appointments (patient_id, doctor_id, date, time) VALUES ($1, $2, $3, $4) RETURNING *',
      [patient_id, doctor_id, date, time]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getMedicalHistory = async (req, res) => {
  try {
    const { id } = req.user;
    const query = `
      SELECT m.id, m.diagnosis, m.prescription, m.notes, m.created_at, u.name as doctor_name, d.specialization
      FROM medical_records m
      JOIN doctors d ON m.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      JOIN patients p ON m.patient_id = p.id
      WHERE p.user_id = $1
      ORDER BY m.created_at DESC
    `;
    const result = await db.query(query, [id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getDoctorsList = async (req, res) => {
  try {
    const query = `
      SELECT d.id as doctor_id, u.name as doctor_name, d.specialization, d.experience_years
      FROM doctors d
      JOIN users u ON d.user_id = u.id
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.cancelAppointment = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    const pRes = await db.query('SELECT id FROM patients WHERE user_id = $1', [user_id]);
    if (pRes.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    const patient_id = pRes.rows[0].id;

    const result = await db.query(
      "UPDATE appointments SET status = 'Cancelled' WHERE id = $1 AND patient_id = $2 AND status IN ('Pending', 'Confirmed') RETURNING *",
      [id, patient_id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Cannot cancel this appointment or it does not exist' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.rescheduleAppointment = async (req, res) => {
  const { id } = req.params;
  const { date, time } = req.body;
  const user_id = req.user.id;

  try {
    const pRes = await db.query('SELECT id FROM patients WHERE user_id = $1', [user_id]);
    if (pRes.rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    const patient_id = pRes.rows[0].id;

    const result = await db.query(
      "UPDATE appointments SET date = $1, time = $2, status = 'Pending' WHERE id = $3 AND patient_id = $4 AND status IN ('Pending', 'Confirmed') RETURNING *",
      [date, time, id, patient_id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Cannot reschedule this appointment or it does not exist' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
