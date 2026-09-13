const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['image', 'video'],
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  filename: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
  },
  size: {
    type: Number,
  },
});

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: [
      'Submitted',
      'Under Review',
      'Verified',
      'In Progress',
      'Resolved',
      'Rejected',
    ],
    required: true,
  },
  changedAt: {
    type: Date,
    default: Date.now,
  },
  changedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  note: {
    type: String,
    default: '',
    trim: true,
  },
});

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Report title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Report description is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Incident category is required'],
    },
    media: [mediaSchema],
    location: {
      latitude: {
        type: Number,
        required: [true, 'Incident latitude is required'],
      },
      longitude: {
        type: Number,
        required: [true, 'Incident longitude is required'],
      },
      address: {
        type: String,
        default: 'Location specified on map',
        trim: true,
      },
    },
    incidentDateTime: {
      type: Date,
      default: Date.now,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Verified',
        'In Progress',
        'Resolved',
        'Rejected',
      ],
      default: 'Submitted',
    },
    statusHistory: [statusHistorySchema],
  },
  {
    timestamps: true,
  }
);

// Indexes for fast querying
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ reportedBy: 1, createdAt: -1 });
reportSchema.index({ category: 1 });

module.exports = mongoose.model('Report', reportSchema);
