const Category = require('../models/Category');

const INITIAL_CATEGORIES = [
  {
    name: 'Rash Driving',
    slug: 'rash-driving',
    description: 'Reckless, aggressive, or negligent driving endangering road users.',
  },
  {
    name: 'Accident',
    slug: 'accident',
    description: 'Collision involving vehicles, pedestrians, or road structures.',
  },
  {
    name: 'Drunk Driving',
    slug: 'drunk-driving',
    description: 'Operation of a motor vehicle under the influence of alcohol or substances.',
  },
  {
    name: 'Overspeeding',
    slug: 'overspeeding',
    description: 'Vehicles traveling significantly beyond prescribed speed limits.',
  },
  {
    name: 'Hit-and-Run',
    slug: 'hit-and-run',
    description: 'Vehicle involved in a collision fleeing the scene without stopping.',
  },
];

// @desc    Get all active incident categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    let categories = await Category.find({ isActive: true }).sort({ name: 1 });

    // Auto-seed initial 5 categories if collection is empty
    if (categories.length === 0) {
      console.log('[CategoryController] No categories found. Seeding initial 5 incident categories...');
      await Category.insertMany(INITIAL_CATEGORIES);
      categories = await Category.find({ isActive: true }).sort({ name: 1 });
    }

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, INITIAL_CATEGORIES };
