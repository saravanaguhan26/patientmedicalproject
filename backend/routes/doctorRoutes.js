const express = require('express');
const router = express.Router();
const { getAppointments, updateAppointmentStatus, getPatientHistory, addMedicalRecord, editMedicalRecord } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('doctor'));

router.get('/appointments', getAppointments);
router.put('/appointments/:id', updateAppointmentStatus);
router.get('/patients/:patientId/history', getPatientHistory);
router.post('/medical-records', addMedicalRecord);
router.put('/medical-records/:id', editMedicalRecord);

module.exports = router;
