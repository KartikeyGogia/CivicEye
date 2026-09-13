const fs = require('fs');
const path = require('path');
const Report = require('../models/Report');
const Category = require('../models/Category');

// @desc    Create a new incident report
// @route   POST /api/reports
// @access  Private (Citizen)
const createReport = async (req, res, next) => {
  try {
    const { title, description, category, latitude, longitude, address, incidentDateTime } =
      req.body;

    // Validate Category exists
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident category selected.',
      });
    }

    // Process media files from Multer
    const media = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        const isVideo = file.mimetype.startsWith('video');
        media.push({
          type: isVideo ? 'video' : 'image',
          url: `/uploads/${file.filename}`,
          filename: file.filename,
          originalName: file.originalname,
          size: file.size,
        });
      });
    }

    const newReport = await Report.create({
      title,
      description,
      category: categoryDoc._id,
      media,
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address || 'Location specified on map',
      },
      incidentDateTime: incidentDateTime ? new Date(incidentDateTime) : new Date(),
      reportedBy: req.user._id,
      status: 'Submitted',
      statusHistory: [
        {
          status: 'Submitted',
          changedAt: new Date(),
          changedBy: req.user._id,
          note: 'Initial incident report submitted by citizen.',
        },
      ],
    });

    const populatedReport = await Report.findById(newReport._id)
      .populate('category', 'name slug')
      .populate('reportedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Incident report submitted successfully.',
      data: populatedReport,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports (with filters & search)
// @route   GET /api/reports
// @access  Public
const getReports = async (req, res, next) => {
  try {
    const { category, status, search, limit = 20, page = 1 } = req.query;
    const query = {};

    if (category) {
      const categoryDoc = await Category.findOne({
        $or: [{ _id: category }, { slug: category }],
      });
      if (categoryDoc) {
        query.category = categoryDoc._id;
      }
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await Report.countDocuments(query);

    const reports = await Report.find(query)
      .populate('category', 'name slug')
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    res.status(200).json({
      success: true,
      count: reports.length,
      total,
      page: parseInt(page, 10),
      pages: Math.ceil(total / parseInt(limit, 10)),
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports submitted by current logged-in citizen
// @route   GET /api/reports/user/my-reports
// @access  Private (Citizen)
const getMyReports = async (req, res, next) => {
  try {
    const { category, status, search, limit = 50, page = 1 } = req.query;
    const query = { reportedBy: req.user._id };

    if (category) {
      const categoryDoc = await Category.findOne({
        $or: [{ _id: category }, { slug: category }],
      });
      if (categoryDoc) {
        query.category = categoryDoc._id;
      }
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const total = await Report.countDocuments(query);

    const reports = await Report.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    // Calculate status counts for citizen dashboard
    const allUserReports = await Report.find({ reportedBy: req.user._id });
    const counts = {
      total: allUserReports.length,
      submitted: allUserReports.filter((r) => r.status === 'Submitted').length,
      underReview: allUserReports.filter((r) => r.status === 'Under Review').length,
      verified: allUserReports.filter((r) => r.status === 'Verified').length,
      inProgress: allUserReports.filter((r) => r.status === 'In Progress').length,
      resolved: allUserReports.filter((r) => r.status === 'Resolved').length,
      rejected: allUserReports.filter((r) => r.status === 'Rejected').length,
    };

    res.status(200).json({
      success: true,
      counts,
      total,
      page: parseInt(page, 10),
      pages: Math.ceil(total / parseInt(limit, 10)),
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single report by ID
// @route   GET /api/reports/:id
// @access  Public / Private
const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('category', 'name slug description')
      .populate('reportedBy', 'name email role')
      .populate('statusHistory.changedBy', 'name role');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an incident report (Citizen can edit own report if Submitted or Under Review)
// @route   PUT /api/reports/:id
// @access  Private (Citizen)
const updateReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found.',
      });
    }

    // Check ownership or admin
    if (
      report.reportedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this report.',
      });
    }

    // Only allow editing if report is still in Submitted or Under Review status
    if (
      req.user.role !== 'admin' &&
      !['Submitted', 'Under Review'].includes(report.status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Reports in '${report.status}' status cannot be modified.`,
      });
    }

    const { title, description, category, latitude, longitude, address, incidentDateTime } =
      req.body;

    if (title) report.title = title;
    if (description) report.description = description;
    if (category) {
      const categoryDoc = await Category.findById(category);
      if (categoryDoc) report.category = categoryDoc._id;
    }
    if (latitude && longitude) {
      report.location.latitude = parseFloat(latitude);
      report.location.longitude = parseFloat(longitude);
    }
    if (address !== undefined) report.location.address = address;
    if (incidentDateTime) report.incidentDateTime = new Date(incidentDateTime);

    // Append any newly uploaded media
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        const isVideo = file.mimetype.startsWith('video');
        report.media.push({
          type: isVideo ? 'video' : 'image',
          url: `/uploads/${file.filename}`,
          filename: file.filename,
          originalName: file.originalname,
          size: file.size,
        });
      });
    }

    await report.save();

    const updatedReport = await Report.findById(report._id)
      .populate('category', 'name slug')
      .populate('reportedBy', 'name email');

    res.status(200).json({
      success: true,
      message: 'Report updated successfully.',
      data: updatedReport,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an incident report
// @route   DELETE /api/reports/:id
// @access  Private (Citizen author or Admin)
const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found.',
      });
    }

    // Check ownership or admin
    if (
      report.reportedBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this report.',
      });
    }

    // Citizens can only delete if report is in Submitted status
    if (req.user.role !== 'admin' && report.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Reports that are under review or verified cannot be deleted by citizens.',
      });
    }

    // Remove attached files from disk
    if (report.media && report.media.length > 0) {
      report.media.forEach((item) => {
        const filePath = path.join(__dirname, '..', 'uploads', item.filename);
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch (e) {
            console.warn(`Could not delete file ${filePath}:`, e.message);
          }
        }
      });
    }

    await Report.findByIdAndDelete(report._id);

    res.status(200).json({
      success: true,
      message: 'Incident report deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  getReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport,
};
