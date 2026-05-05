const express = require('express');
const router = express.Router();
const { getAppointments, bookAppointment, getMedicalHistory, getDoctorsList, cancelAppointment, rescheduleAppointment } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/doctors', getDoctorsList);
router.get('/appointments', authorize('patient'), getAppointments);
router.post('/appointments', authorize('patient'), bookAppointment);
router.get('/medical-history', authorize('patient'), getMedicalHistory);

router.put('/appointments/:id/cancel', authorize('patient'), cancelAppointment);
router.put('/appointments/:id/reschedule', authorize('patient'), rescheduleAppointment);

module.exports = router;
