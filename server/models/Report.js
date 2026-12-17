const mongoose = require('mongoose');

const STATUSES = ['pending', 'accepted', 'in-progress', 'solved', 'rejected'];

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    reportId: { type: String, required: true, unique: true, uppercase: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    area: { type: String, required: true, trim: true, maxlength: 120 },
    landmark: { type: String, trim: true, maxlength: 180, default: '' },
    latitude: { type: Number, min: -90, max: 90 },
    longitude: { type: Number, min: -180, max: 180 },
    type: { type: String, required: true, trim: true, maxlength: 60 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
    photoName: { type: String, trim: true, maxlength: 180, default: '' },
    // A small photo is saved as a data URL. For a large production site, use Cloudinary or S3.
    photoUrl: { type: String, default: '' },
    status: { type: String, enum: STATUSES, default: 'pending', index: true },
    adminNote: { type: String, trim: true, maxlength: 500, default: '' },
    statusHistory: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

function publicReport(report) {
  return {
    reportId: report.reportId,
    type: report.type,
    city: report.city,
    area: report.area,
    landmark: report.landmark,
    status: report.status,
    adminNote: report.adminNote,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
    statusHistory: (report.statusHistory || []).map((item) => ({
      status: item.status,
      note: item.note,
      changedAt: item.changedAt,
    })),
  };
}

function privateReport(report) {
  const user = report.user && report.user.email
    ? {
        id: report.user._id.toString(),
        name: report.user.name,
        email: report.user.email,
        phone: report.user.phone,
        role: report.user.role,
      }
    : { id: report.user ? report.user.toString() : null };

  return {
    id: report._id.toString(),
    reportId: report.reportId,
    user,
    name: report.name,
    phone: report.phone,
    city: report.city,
    area: report.area,
    landmark: report.landmark,
    latitude: report.latitude,
    longitude: report.longitude,
    type: report.type,
    message: report.message,
    photoName: report.photoName,
    photoUrl: report.photoUrl,
    status: report.status,
    adminNote: report.adminNote,
    statusHistory: report.statusHistory,
    createdAt: report.createdAt,
    updatedAt: report.updatedAt,
  };
}

module.exports = mongoose.models.Report || mongoose.model('Report', reportSchema);
module.exports.STATUSES = STATUSES;
module.exports.publicReport = publicReport;
module.exports.privateReport = privateReport;
