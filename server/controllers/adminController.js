const Report = require('../models/Report');
const Category = require('../models/Category');

// @desc    Get all incident reports for admin management
// @route   GET /api/admin/reports
// @access  Private (Admin)
const getAllReports = async (req, res, next) => {
  try {
    const { category, status, search, startDate, endDate, limit = 50, page = 1 } =
      req.query;
    const query = {};

    if (category) {
      const catDoc = await Category.findOne({
        $or: [{ _id: category }, { slug: category }],
      });
      if (catDoc) query.category = catDoc._id;
    }

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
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
      .populate('reportedBy', 'name email')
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

// @desc    Update status of an incident report
// @route   PUT /api/admin/reports/:id/status
// @access  Private (Admin)
const updateReportStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Incident report not found.',
      });
    }

    const previousStatus = report.status;
    report.status = status;

    // Append to status history
    report.statusHistory.push({
      status,
      changedAt: new Date(),
      changedBy: req.user._id,
      note: note || `Status transitioned from '${previousStatus}' to '${status}'.`,
    });

    await report.save();

    const updatedReport = await Report.findById(report._id)
      .populate('category', 'name slug')
      .populate('reportedBy', 'name email')
      .populate('statusHistory.changedBy', 'name role');

    res.status(200).json({
      success: true,
      message: `Report status updated to '${status}'.`,
      data: updatedReport,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard analytics metrics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAnalytics = async (req, res, next) => {
  try {
    const totalReports = await Report.countDocuments();

    // Status counts
    const statusCounts = await Report.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const statuses = [
      'Submitted',
      'Under Review',
      'Verified',
      'In Progress',
      'Resolved',
      'Rejected',
    ];

    const statusMap = {};
    statuses.forEach((s) => (statusMap[s] = 0));
    statusCounts.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    // Category distribution
    const categoryDistribution = await Report.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      {
        $unwind: '$categoryInfo',
      },
      {
        $project: {
          _id: 1,
          name: '$categoryInfo.name',
          slug: '$categoryInfo.slug',
          count: 1,
        },
      },
      {
        $sort: { count: -1 },
      },
    ]);

    // Reports over time (grouped by last 14 days or by date)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 30);

    const timelineData = await Report.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
      {
        $project: {
          date: '$_id',
          count: 1,
          _id: 0,
        },
      },
    ]);

    // Recent reports
    const recentReports = await Report.find()
      .populate('category', 'name slug')
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: {
        totalReports,
        statusCounts: statusMap,
        categoryDistribution,
        timelineData,
        recentReports,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllReports,
  updateReportStatus,
  getAnalytics,
};
