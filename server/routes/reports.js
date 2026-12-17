const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const { requireAuth } = require('../middleware/auth');
const { makeReportId } = require('../utils/reportId');
const { clean, isPhone } = require('../utils/validation');

const router = express.Router();

function optionalNumber(value, min, max) {
  if (value === '' || value === null || value === undefined) return undefined;
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) return null;
  return number;
}

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const name = clean(req.body.name || req.user.name, 80);
    const phone = clean(req.body.phone || req.user.phone, 30);
    const city = clean(req.body.city, 80);
    const area = clean(req.body.area, 120);
    const landmark = clean(req.body.landmark, 180);
    const type = clean(req.body.type, 60);
    const message = clean(req.body.message, 1000);
    const photoName = clean(req.body.photoName, 180);
    const photoUrl = String(req.body.photoUrl || '');
    const latitude = optionalNumber(req.body.latitude, -90, 90);
    const longitude = optionalNumber(req.body.longitude, -180, 180);

    if (name.length < 2) return res.status(400).json({ message: 'Please enter your name.' });
    if (!isPhone(phone)) return res.status(400).json({ message: 'Please enter a valid phone number.' });
    if (!city || !area || !type) return res.status(400).json({ message: 'City, area, and problem type are required.' });
    if (message.length < 10) return res.status(400).json({ message: 'Please describe the problem in at least 10 characters.' });
    if (!landmark && (latitude === undefined || longitude === undefined)) {
      return res.status(400).json({ message: 'Please add a GPS/map pin location or a nearby landmark.' });
    }
    if (latitude === null || longitude === null) {
      return res.status(400).json({ message: 'The GPS location is not valid.' });
    }
    if (photoUrl && (!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(photoUrl) || photoUrl.length > 1800000)) {
      return res.status(400).json({ message: 'Photo must be JPG, PNG, or WebP and smaller than 1.3 MB.' });
    }

    let report;
    for (let attempt = 0; attempt < 5 && !report; attempt += 1) {
      try {
        report = await Report.create({
          reportId: makeReportId(),
          user: req.user._id,
          name,
          phone,
          city,
          area,
          landmark,
          latitude,
          longitude,
          type,
          message,
          photoName,
          photoUrl,
          status: 'pending',
          statusHistory: [{ status: 'pending', note: 'Report received.', changedBy: req.user._id }],
        });
      } catch (error) {
        if (!error || error.code !== 11000 || attempt === 4) throw error;
      }
    }

    return res.status(201).json({
      message: 'Your report has been submitted. Status: Pending.',
      report: Report.privateReport(report),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(200);
    res.json({ reports: reports.map(Report.privateReport) });
  } catch (error) {
    next(error);
  }
});

// Public tracking never returns the reporter name, phone, or email.
router.get('/track/:reportId', async (req, res, next) => {
  try {
    const reportId = clean(req.params.reportId, 40).toUpperCase();
    const report = await Report.findOne({ reportId });
    if (!report) return res.status(404).json({ message: 'No report was found with this Report ID.' });
    return res.json({ report: Report.publicReport(report) });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    const report = await Report.findById(req.params.id).populate('user', 'name email phone role');
    if (!report) return res.status(404).json({ message: 'Report not found.' });
    const ownerId = report.user && report.user._id ? report.user._id.toString() : String(report.user);
    if (req.user.role !== 'admin' && ownerId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'This report does not belong to you.' });
    }
    return res.json({ report: Report.privateReport(report) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
