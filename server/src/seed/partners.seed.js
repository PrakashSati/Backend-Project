// Representative partner network across the districts the live site actually
// serves (Firozabad, Agra, Hathras, Mathura, Aligarh, Kasganj, Etah, Greater
// Noida). In production this is replaced by the cleaned import of the real 169
// records. Discounts and addresses — which the old HTML lacked —
// are included here as realistic placeholders.

export const PARTNERS = [
 // Mathura
 { name: 'Radhika Multispeciality Hospital', owner: 'Dr. S. Agarwal', city: 'Mathura', address: 'NH-19, Krishna Nagar, Mathura', specialties: ['Multispeciality', 'IPD', 'Emergency'], contact: '+91 90000 11001', discountText: 'Up to 40% off on IPD', addOns: 'Free OPD consultation' },
 { name: 'Yamuna Diagnostics', owner: 'R. Sharma', city: 'Mathura', address: 'Gaushala Road, Mathura', specialties: ['Pathology', 'Radiology'], contact: '+91 90000 11002', discountText: '35% off on all tests', addOns: 'Home sample collection' },
 { name: 'Braj Dental Care', owner: 'Dr. N. Gupta', city: 'Mathura', address: 'Dhauli Pyau, Mathura', specialties: ['Dental'], contact: '+91 90000 11003', discountText: '30% off treatments', addOns: 'Free dental check-up' },
 { name: 'Krishna Eye Institute', owner: 'Dr. P. Verma', city: 'Mathura', address: 'Masani, Mathura', specialties: ['Ophthalmology'], contact: '+91 90000 11004', discountText: '25% off surgeries', addOns: '' },

 // Agra
 { name: 'Taj Care Hospital', owner: 'Dr. A. Khan', city: 'Agra', address: 'Fatehabad Road, Agra', specialties: ['Multispeciality', 'Cardiology'], contact: '+91 90000 12001', discountText: 'Up to 40% off', addOns: 'Free ECG' },
 { name: 'Agra Path Labs', owner: 'M. Singh', city: 'Agra', address: 'Sanjay Place, Agra', specialties: ['Pathology'], contact: '+91 90000 12002', discountText: '35% off diagnostics', addOns: 'Home collection' },
 { name: 'Sanjay Physiotherapy Centre', owner: 'Dr. Sanjay', city: 'Agra', address: 'Kamla Nagar, Agra', specialties: ['Physiotherapy'], contact: '+91 90000 12003', discountText: '30% off sessions', addOns: 'First session free' },
 { name: 'Mathura Road Skin Clinic', owner: 'Dr. R. Bansal', city: 'Agra', address: 'Dayal Bagh, Agra', specialties: ['Dermatology', 'Skin & Hair'], contact: '+91 90000 12004', discountText: '25% off procedures', addOns: '' },

 // Firozabad
 { name: 'Suhag Nagar Hospital', owner: 'Dr. V. Yadav', city: 'Firozabad', address: 'Station Road, Firozabad', specialties: ['Multispeciality', 'IPD'], contact: '+91 90000 13001', discountText: 'Up to 40% off IPD', addOns: 'All OPDs free' },
 { name: 'Glass City Diagnostics', owner: 'S. Jain', city: 'Firozabad', address: 'Sudan Nagar, Firozabad', specialties: ['Pathology', 'Radiology'], contact: '+91 90000 13002', discountText: '35% off tests', addOns: '' },
 { name: 'Om Hospital & Research Centre', owner: 'Dr. O. Prakash', city: 'Firozabad', address: 'Agra Gate, Firozabad', specialties: ['Multispeciality'], contact: '+91 90000 13003', discountText: '30% off', addOns: 'Free consultation' },

 // Hathras
 { name: 'Hathras City Hospital', owner: 'Dr. K. Chaudhary', city: 'Hathras', address: 'Aligarh Road, Hathras', specialties: ['Multispeciality'], contact: '+91 90000 14001', discountText: 'Up to 40% off', addOns: 'Free OPD' },
 { name: 'Shree Diagnostics', owner: 'A. Kumar', city: 'Hathras', address: 'Nagla Baru, Hathras', specialties: ['Pathology'], contact: '+91 90000 14002', discountText: '35% off tests', addOns: 'Home collection' },
 { name: 'Care Dental Hathras', owner: 'Dr. M. Agarwal', city: 'Hathras', address: 'Sasni Gate, Hathras', specialties: ['Dental'], contact: '+91 90000 14003', discountText: '30% off', addOns: '' },

 // Aligarh
 { name: 'Aligarh Medical Centre', owner: 'Dr. F. Ahmed', city: 'Aligarh', address: 'Ramghat Road, Aligarh', specialties: ['Multispeciality', 'Emergency'], contact: '+91 90000 15001', discountText: 'Up to 40% off', addOns: 'Free ambulance' },
 { name: 'Lock City Path Lab', owner: 'N. Varshney', city: 'Aligarh', address: 'Centre Point, Aligarh', specialties: ['Pathology'], contact: '+91 90000 15002', discountText: '35% off diagnostics', addOns: '' },
 { name: 'Vision Eye Care Aligarh', owner: 'Dr. S. Mittal', city: 'Aligarh', address: 'Marris Road, Aligarh', specialties: ['Ophthalmology'], contact: '+91 90000 15003', discountText: '25% off surgery', addOns: 'Free eye test' },
 { name: 'Wellness Physio Aligarh', owner: 'Dr. Ritu', city: 'Aligarh', address: 'Civil Lines, Aligarh', specialties: ['Physiotherapy', 'Wellness'], contact: '+91 90000 15004', discountText: '30% off', addOns: '' },

 // Kasganj
 { name: 'Kasganj Care Clinic', owner: 'Dr. H. Lal', city: 'Kasganj', address: 'Soron Gate, Kasganj', specialties: ['General Medicine'], contact: '+91 90000 16001', discountText: '30% off OPD', addOns: 'Free consultation' },
 { name: 'Ganga Diagnostics Kasganj', owner: 'P. Gupta', city: 'Kasganj', address: 'Nadrai Gate, Kasganj', specialties: ['Pathology'], contact: '+91 90000 16002', discountText: '35% off tests', addOns: '' },

 // Etah
 { name: 'Etah District Hospital Care', owner: 'Dr. B. Singh', city: 'Etah', address: 'Ghantaghar, Etah', specialties: ['Multispeciality'], contact: '+91 90000 17001', discountText: 'Up to 40% off', addOns: 'Free OPD' },
 { name: 'Etah Path Labs', owner: 'R. Dixit', city: 'Etah', address: 'Railway Road, Etah', specialties: ['Pathology'], contact: '+91 90000 17002', discountText: '35% off', addOns: 'Home collection' },

 // Greater Noida
 { name: 'Cresterra Multispeciality', owner: 'Dr. A. Malhotra', city: 'Greater Noida', address: 'Sector 135, Greater Noida', specialties: ['Multispeciality', 'Cardiology', 'IVF'], contact: '+91 90000 18001', discountText: 'Up to 40% off', addOns: 'Free health check-up' },
];
