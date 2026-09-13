// Validation helpers
const validateRegister = (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  if (!email || !email.trim()) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;
  if (!emailRegex.test(email)) {
    return res
      .status(400)
      .json({ success: false, message: 'Please provide a valid email address' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long',
    });
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res
      .status(400)
      .json({ success: false, message: 'Passwords do not match' });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }

  if (!password) {
    return res
      .status(400)
      .json({ success: false, message: 'Password is required' });
  }

  next();
};

const validateReport = (req, res, next) => {
  const { title, description, category } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: 'Report title is required' });
  }

  if (title.trim().length > 140) {
    return res.status(400).json({
      success: false,
      message: 'Title cannot exceed 140 characters',
    });
  }

  if (!description || !description.trim()) {
    return res
      .status(400)
      .json({ success: false, message: 'Report description is required' });
  }

  if (!category) {
    return res
      .status(400)
      .json({ success: false, message: 'Incident category is required' });
  }

  // Location validation
  let latitude = req.body.latitude || (req.body.location && req.body.location.latitude);
  let longitude = req.body.longitude || (req.body.location && req.body.location.longitude);

  if (latitude === undefined || longitude === undefined) {
    return res.status(400).json({
      success: false,
      message: 'Incident location coordinates (latitude and longitude) are required',
    });
  }

  const latNum = parseFloat(latitude);
  const lngNum = parseFloat(longitude);

  if (isNaN(latNum) || latNum < -90 || latNum > 90) {
    return res
      .status(400)
      .json({ success: false, message: 'Valid latitude between -90 and 90 is required' });
  }

  if (isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
    return res.status(400).json({
      success: false,
      message: 'Valid longitude between -180 and 180 is required',
    });
  }

  next();
};

const validateStatusUpdate = (req, res, next) => {
  const { status } = req.body;
  const validStatuses = [
    'Submitted',
    'Under Review',
    'Verified',
    'In Progress',
    'Resolved',
    'Rejected',
  ];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${validStatuses.join(', ')}`,
    });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateReport,
  validateStatusUpdate,
};
