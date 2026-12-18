// Plan name / tagline / features come from the database in English. This maps
// the known seeded values to Hindi for display; any unknown string passes
// through unchanged, so it degrades gracefully if the catalogue changes.
const DICT = {
  'Silver Family': 'सिल्वर फैमिली',
  'Gold Family': 'गोल्ड फैमिली',
  'Essential cover for a small family': 'छोटे परिवार के लिए ज़रूरी कवर',
  'Complete wellness for the whole family': 'पूरे परिवार के लिए संपूर्ण वेलनेस',
  'OPD & IPD discounts up to 50%': 'ओपीडी और आईपीडी पर 50% तक छूट',
  'Covers up to 4 family members': 'अधिकतम 4 परिवार सदस्य कवर',
  'Pathology, diagnostics & pharmacy': 'पैथोलॉजी, डायग्नोस्टिक्स और फार्मेसी',
  'Free ambulance assistance': 'मुफ़्त एम्बुलेंस सहायता',
  'Dental & physiotherapy': 'डेंटल और फिज़ियोथेरेपी',
  'Preventive health screenings': 'निवारक स्वास्थ्य जाँच',
  'Everything in Silver': 'सिल्वर की सभी सुविधाएँ',
  'Covers up to 4 family members': 'अधिकतम 4 परिवार सदस्य कवर',
  'Skin & hair treatments': 'त्वचा और बाल उपचार',
  'Dedicated priority helpline': 'समर्पित प्राथमिकता हेल्पलाइन',
};

const tr = (s, lang) => (lang === 'hi' && DICT[s]) || s;

export const localizePlan = (plan, lang) =>
  !plan
    ? plan
    : {
        ...plan,
        name: tr(plan.name, lang),
        tagline: tr(plan.tagline, lang),
        features: Array.isArray(plan.features) ? plan.features.map((f) => tr(f, lang)) : plan.features,
      };
