const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { clean, escapeRegex } = require('../utils/validation');

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/reports', async (req, res, next) => {
  try {
    const status = clean(req.query.status, 30);
    const search = clean(req.query.search, 100);
    const filter = {};
    if (status && status !== 'all') {
      if (!Report.STATUSES.includes(status)) {
        return res.status(400).json({ message: 'The selected status is not valid.' });
      }
      filter.status = status;
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { reportId: regex },
        { name: regex },
        { phone: regex },
        { city: regex },
        { area: regex },
        { landmark: regex },
        { type: regex },
        { message: regex },
      ];
    }

    const [reports, grouped] = await Promise.all([
      Report.find(filter)
        .populate('user', 'name email phone role')
        .sort({ createdAt: -1 })
        .limit(500),
      Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const stats = { total: 0, pending: 0, accepted: 0, 'in-progress': 0, solved: 0, rejected: 0 };
    grouped.forEach((item) => {
      stats[item._id] = item.count;
      stats.total += item.count;
    });

    return res.json({ reports: reports.map(Report.privateReport), stats });
  } catch (error) {
    return next(error);
  }
});

router.patch('/reports/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    const status = clean(req.body.status, 30);
    const adminNote = clean(req.body.adminNote, 500);
    if (!Report.STATUSES.includes(status)) {
      return res.status(400).json({ message: 'The selected status is not valid.' });
    }

    const report = await Report.findById(req.params.id).populate('user', 'name email phone role');
    if (!report) return res.status(404).json({ message: 'Report not found.' });

    report.status = status;
    if (Object.prototype.hasOwnProperty.call(req.body, 'adminNote')) {
      report.adminNote = adminNote;
    }
    report.statusHistory.push({
      status,
      note: adminNote,
      changedBy: req.user._id,
      changedAt: new Date(),
    });
    await report.save();

    return res.json({ message: 'Report status updated.', report: Report.privateReport(report) });
  } catch (error) {
    return next(error);
  }
});

router.delete('/reports/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    const report = await Report.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found.' });
    return res.json({ message: 'Report deleted.', reportId: report.reportId });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
