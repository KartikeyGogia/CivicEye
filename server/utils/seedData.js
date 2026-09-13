const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Report = require('../models/Report');

const seedDatabase = async (autoDisconnect = false) => {
  try {
    console.log('[Seed] Ensuring database connection...');
    await connectDB();

    console.log('[Seed] Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Report.deleteMany({});

    console.log('[Seed] Creating demo users...');
    // 1. Demo Citizen
    const citizen = await User.create({
      name: 'John Citizen',
      email: 'citizen@civiceye.org',
      password: 'Citizen@123',
      role: 'citizen',
    });

    // 2. Demo Administrator
    const admin = await User.create({
      name: 'Sarah Chief Admin',
      email: 'admin@civiceye.org',
      password: 'Admin@123',
      role: 'admin',
    });

    console.log('[Seed] Seeding initial 5 incident categories...');
    const categoriesData = [
      {
        name: 'Rash Driving',
        slug: 'rash-driving',
        description:
          'Reckless overtaking, lane cutting, aggressive tailgating, or dangerous maneuvering endangering other road users.',
        isActive: true,
      },
      {
        name: 'Accident',
        slug: 'accident',
        description:
          'Collision involving motor vehicles, bicycles, pedestrians, or road dividers resulting in damage or injury.',
        isActive: true,
      },
      {
        name: 'Drunk Driving',
        slug: 'drunk-driving',
        description:
          'Erratic driving, swerving across lanes, or driving under suspected influence of alcohol or intoxicants.',
        isActive: true,
      },
      {
        name: 'Overspeeding',
        slug: 'overspeeding',
        description:
          'Vehicles exceeding posted speed limits in urban corridors, school zones, or dense residential streets.',
        isActive: true,
      },
      {
        name: 'Hit-and-Run',
        slug: 'hit-and-run',
        description:
          'Vehicle causing property damage or personal injury and fleeing the scene without stopping or rendering aid.',
        isActive: true,
      },
    ];

    const seededCategories = await Category.insertMany(categoriesData);
    const categoryMap = {};
    seededCategories.forEach((cat) => {
      categoryMap[cat.name] = cat._id;
    });

    // Ensure sample upload placeholder assets exist
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const sampleImgPath = path.join(uploadsDir, 'sample-incident.svg');
    if (!fs.existsSync(sampleImgPath)) {
      const sampleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
        <rect width="100%" height="100%" fill="#1e293b"/>
        <path d="M0 350 L800 350" stroke="#f59e0b" stroke-width="4" stroke-dasharray="20,15"/>
        <circle cx="400" cy="250" r="80" fill="#ef4444" opacity="0.8"/>
        <text x="50%" y="240" font-family="Arial, sans-serif" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">CIVIC EYE EVIDENCE RECORD</text>
        <text x="50%" y="280" font-family="Arial, sans-serif" font-size="18" fill="#94a3b8" text-anchor="middle">Incident Documentation Photo</text>
      </svg>`;
      fs.writeFileSync(sampleImgPath, sampleSvg);
    }

    console.log('[Seed] Creating realistic sample incident reports across all 5 categories and various statuses...');
    const now = new Date();
    const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

    const sampleReports = [
      {
        title: 'SUV driving recklessly and cutting lanes near Central Junction',
        description:
          'A black SUV was seen repeatedly cutting between lanes at high speed without using turn signals, forcing multiple motorists to brake abruptly near the primary intersection.',
        category: categoryMap['Rash Driving'],
        media: [
          {
            type: 'image',
            url: '/uploads/sample-incident.svg',
            filename: 'sample-incident.svg',
            originalName: 'dashcam_frame_01.jpg',
            size: 145000,
          },
        ],
        location: {
          latitude: 37.7749,
          longitude: -122.4194,
          address: 'Market St & 5th St, Central Metro Junction',
        },
        incidentDateTime: daysAgo(1),
        reportedBy: citizen._id,
        status: 'Under Review',
        statusHistory: [
          {
            status: 'Submitted',
            changedAt: daysAgo(1),
            changedBy: citizen._id,
            note: 'Initial incident report submitted by citizen.',
          },
          {
            status: 'Under Review',
            changedAt: daysAgo(0.8),
            changedBy: admin._id,
            note: 'Assigned to Traffic Division Officer for dashcam analysis.',
          },
        ],
      },
      {
        title: 'Rear-end collision between two sedans during evening peak hours',
        description:
          'Two private sedans were involved in a moderate rear-end impact right before the expressway exit ramp. Vehicles moved to shoulder, but traffic obstruction occurred.',
        category: categoryMap['Accident'],
        media: [
          {
            type: 'image',
            url: '/uploads/sample-incident.svg',
            filename: 'sample-incident.svg',
            originalName: 'collision_photo_scene.jpg',
            size: 210000,
          },
        ],
        location: {
          latitude: 37.7833,
          longitude: -122.4167,
          address: 'Expressway Exit 14B, Northbound Connector',
        },
        incidentDateTime: daysAgo(3),
        reportedBy: citizen._id,
        status: 'Verified',
        statusHistory: [
          {
            status: 'Submitted',
            changedAt: daysAgo(3),
            changedBy: citizen._id,
            note: 'Report submitted by citizen witness.',
          },
          {
            status: 'Under Review',
            changedAt: daysAgo(2.5),
            changedBy: admin._id,
            note: 'Incident footage reviewed by administrator.',
          },
          {
            status: 'Verified',
            changedAt: daysAgo(2),
            changedBy: admin._id,
            note: 'Incident confirmed with highway patrol incident dispatch log.',
          },
        ],
      },
      {
        title: 'Vehicle driving against flow of traffic late night suspected DUI',
        description:
          'White hatchback observed swerving erratically across double yellow lines and straddling oncoming lanes on Grand Avenue around midnight.',
        category: categoryMap['Drunk Driving'],
        media: [
          {
            type: 'image',
            url: '/uploads/sample-incident.svg',
            filename: 'sample-incident.svg',
            originalName: 'erratic_vehicle_evidence.jpg',
            size: 320000,
          },
        ],
        location: {
          latitude: 37.769,
          longitude: -122.4467,
          address: 'Grand Avenue near Sunset Boulevard',
        },
        incidentDateTime: daysAgo(4),
        reportedBy: citizen._id,
        status: 'In Progress',
        statusHistory: [
          {
            status: 'Submitted',
            changedAt: daysAgo(4),
            changedBy: citizen._id,
            note: 'Citizen report received.',
          },
          {
            status: 'Under Review',
            changedAt: daysAgo(3.8),
            changedBy: admin._id,
            note: 'High priority review initiated.',
          },
          {
            status: 'Verified',
            changedAt: daysAgo(3.5),
            changedBy: admin._id,
            note: 'Cross-checked with patrol sector report.',
          },
          {
            status: 'In Progress',
            changedAt: daysAgo(3),
            changedBy: admin._id,
            note: 'Traffic Enforcement unit investigating vehicle registration.',
          },
        ],
      },
      {
        title: 'Motorcycle speeding estimated 90+ km/h in designated 40 km/h school zone',
        description:
          'Sports motorcycle repeatedly accelerating at extreme speeds through the school crossing corridor during afternoon hours.',
        category: categoryMap['Overspeeding'],
        media: [
          {
            type: 'image',
            url: '/uploads/sample-incident.svg',
            filename: 'sample-incident.svg',
            originalName: 'speeding_bike_capture.jpg',
            size: 185000,
          },
        ],
        location: {
          latitude: 37.7558,
          longitude: -122.4208,
          address: 'Valencia St & 22nd St, School Crossing Zone',
        },
        incidentDateTime: daysAgo(6),
        reportedBy: citizen._id,
        status: 'Resolved',
        statusHistory: [
          {
            status: 'Submitted',
            changedAt: daysAgo(6),
            changedBy: citizen._id,
            note: 'Incident reported by citizen.',
          },
          {
            status: 'Under Review',
            changedAt: daysAgo(5.5),
            changedBy: admin._id,
            note: 'Reviewing video evidence and location parameters.',
          },
          {
            status: 'Verified',
            changedAt: daysAgo(5),
            changedBy: admin._id,
            note: 'Automated radar camera matched vehicle registration.',
          },
          {
            status: 'In Progress',
            changedAt: daysAgo(4),
            changedBy: admin._id,
            note: 'Notice of violation dispatched.',
          },
          {
            status: 'Resolved',
            changedAt: daysAgo(1),
            changedBy: admin._id,
            note: 'Speed enforcement action issued and resolved.',
          },
        ],
      },
      {
        title: 'Delivery van struck parked vehicle bumper and sped away',
        description:
          'A commercial delivery van clipped the rear quarter panel of a legally parked sedan while reversing out, causing visible fender deformation, and drove away without leaving contact info.',
        category: categoryMap['Hit-and-Run'],
        media: [
          {
            type: 'image',
            url: '/uploads/sample-incident.svg',
            filename: 'sample-incident.svg',
            originalName: 'hit_run_damaged_bumper.jpg',
            size: 290000,
          },
        ],
        location: {
          latitude: 37.7885,
          longitude: -122.401,
          address: 'Howard St & 2nd St, Financial Commercial District',
        },
        incidentDateTime: daysAgo(2),
        reportedBy: citizen._id,
        status: 'Submitted',
        statusHistory: [
          {
            status: 'Submitted',
            changedAt: daysAgo(2),
            changedBy: citizen._id,
            note: 'Citizen report logged into the system.',
          },
        ],
      },
      {
        title: 'Vehicle parking dispute report with unclear safety violation',
        description:
          'Citizen reported a car taking up two parking spaces at a private supermarket parking lot without moving violation evidence.',
        category: categoryMap['Rash Driving'],
        media: [],
        location: {
          latitude: 37.765,
          longitude: -122.41,
          address: 'Commercial Plaza Lot B',
        },
        incidentDateTime: daysAgo(7),
        reportedBy: citizen._id,
        status: 'Rejected',
        statusHistory: [
          {
            status: 'Submitted',
            changedAt: daysAgo(7),
            changedBy: citizen._id,
            note: 'Incident submitted.',
          },
          {
            status: 'Under Review',
            changedAt: daysAgo(6.5),
            changedBy: admin._id,
            note: 'Assessing relevance to road safety standards.',
          },
          {
            status: 'Rejected',
            changedAt: daysAgo(6),
            changedBy: admin._id,
            note: 'Private parking dispute outside road safety incident reporting criteria.',
          },
        ],
      },
    ];

    await Report.insertMany(sampleReports);

    console.log('[Seed] Database seeded successfully!');
    console.log('----------------------------------------------------');
    console.log('DEMO ACCOUNTS READY:');
    console.log('1. Demo Citizen:       citizen@civiceye.org / Citizen@123');
    console.log('2. Demo Administrator: admin@civiceye.org   / Admin@123');
    console.log('Categories Seeded:     5 (Rash Driving, Accident, Drunk Driving, Overspeeding, Hit-and-Run)');
    console.log(`Sample Reports Seeded: ${sampleReports.length}`);
    console.log('----------------------------------------------------');

    if (autoDisconnect) {
      await disconnectDB();
      process.exit(0);
    }
  } catch (error) {
    console.error('[Seed Error]:', error);
    if (autoDisconnect) {
      process.exit(1);
    }
    throw error;
  }
};

if (require.main === module) {
  seedDatabase(true);
}

module.exports = seedDatabase;
