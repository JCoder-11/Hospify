const Hospital = require('../models/Hospital');
const User = require('../models/User');

const ADMIN_EMAIL = 'admin@gmai.com';
const ADMIN_PASSWORD = '12345678';

const beninHospitals = [
  {
    name: 'University of Benin Teaching Hospital',
    phone: '+234 803 730 0888',
    email: 'info@ubth.org',
    address: 'Ugbowo-Lagos Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3939, longitude: 5.6145 },
    services: ['Emergency Care', 'Outpatient', 'Inpatient', 'Surgery', 'Maternity', 'Laboratory'],
    beds: 850,
    staff: 1200,
    verified: true,
    rating: 4.5
  },
  {
    name: 'Central Hospital Benin City',
    phone: '+234 803 333 7211',
    email: 'centralhospitalbenin@edostate.gov.ng',
    address: 'Sapele Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3306, longitude: 5.6253 },
    services: ['Emergency Care', 'Outpatient', 'Inpatient', 'Maternity', 'Diagnostics'],
    beds: 400,
    staff: 700,
    verified: true,
    rating: 4.1
  },
  {
    name: 'Igbinedion University Teaching Hospital',
    phone: '+234 803 400 7200',
    email: 'info@iuth.org',
    address: 'Okada Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3392, longitude: 5.5917 },
    services: ['Emergency Care', 'Outpatient', 'Surgery', 'Paediatrics', 'Radiology'],
    beds: 250,
    staff: 450,
    verified: true,
    rating: 4.0
  },
  {
    name: 'St Philomena Catholic Hospital',
    phone: '+234 802 345 6600',
    email: 'stphilomenahospital@example.com',
    address: 'Dawson Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3478, longitude: 5.6266 },
    services: ['Emergency Care', 'Outpatient', 'Maternity', 'Laboratory', 'Pharmacy'],
    beds: 180,
    staff: 320,
    verified: true,
    rating: 4.2
  },
  {
    name: 'Lily Hospitals Benin',
    phone: '+234 704 625 7072',
    email: 'benin@lilyhospitals.com',
    address: 'Sapele Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3177, longitude: 5.6102 },
    services: ['Emergency Care', 'Outpatient', 'Diagnostics', 'Surgery', 'Specialist Clinics'],
    beds: 120,
    staff: 220,
    verified: true,
    rating: 4.4
  },
  {
    name: 'St Camillus Hospital',
    phone: '+234 803 571 7762',
    email: 'stcamillusbenin@example.com',
    address: 'Airport Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3155, longitude: 5.6049 },
    services: ['Emergency Care', 'Outpatient', 'Maternity', 'Laboratory', 'Pharmacy'],
    beds: 100,
    staff: 180,
    verified: true,
    rating: 4.1
  },
  {
    name: 'Faith Mediplex Hospital',
    phone: '+234 805 609 7040',
    email: 'info@faithmediplex.example.com',
    address: 'Airport Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3198, longitude: 5.6032 },
    services: ['Emergency Care', 'Outpatient', 'Diagnostics', 'Surgery', 'Specialist Clinics'],
    beds: 90,
    staff: 160,
    verified: true,
    rating: 4.2
  },
  {
    name: 'St Bridget Hospital',
    phone: '+234 806 389 1506',
    email: 'stbridgethospital@example.com',
    address: 'Off Airport Road, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3244, longitude: 5.5987 },
    services: ['Emergency Care', 'Outpatient', 'Maternity', 'Paediatrics', 'Pharmacy'],
    beds: 75,
    staff: 130,
    verified: true,
    rating: 4.0
  },
  {
    name: 'Raytouch Specialist Hospital',
    phone: '+234 803 535 0124',
    email: 'raytouchhospital@example.com',
    address: 'Airport Road Axis, Benin City',
    city: 'Benin City',
    state: 'Edo',
    location: { latitude: 6.3079, longitude: 5.5996 },
    services: ['Emergency Care', 'Outpatient', 'Diagnostics', 'Specialist Clinics'],
    beds: 65,
    staff: 110,
    verified: true,
    rating: 4.0
  }
];

async function seedDefaults() {
  try {
    let admin = await User.findOne({ email: ADMIN_EMAIL });

    if (!admin) {
      admin = new User({
        firstName: 'System',
        lastName: 'Admin',
        email: ADMIN_EMAIL,
        phone: '+2340000000000',
        userType: 'hospital_admin',
        password: ADMIN_PASSWORD,
        isVerified: true,
        isActive: true
      });
      await admin.save();
      console.log('[v0] Default admin account created:', ADMIN_EMAIL);
    }

    let primaryHospitalId = admin.hospitalId;

    for (const hospitalData of beninHospitals) {
      const hospital = await Hospital.findOneAndUpdate(
        { name: hospitalData.name, city: hospitalData.city, state: hospitalData.state },
        {
          $set: hospitalData,
          $addToSet: { admins: admin._id }
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      if (!primaryHospitalId) {
        primaryHospitalId = hospital._id;
      }
    }

    if (!admin.hospitalId && primaryHospitalId) {
      admin.hospitalId = primaryHospitalId;
      await admin.save();
    }

    console.log('[v0] Default Benin City hospitals seeded');
  } catch (error) {
    console.log('[v0] Default seed error:', error.message);
  }
}

module.exports = seedDefaults;
