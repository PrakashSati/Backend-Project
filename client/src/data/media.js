// Curated, verified imagery — now self-hosted under client/public/img/ (was
// hotlinked from Unsplash + randomuser.me). Files are named by their original
// id so the catalogue below stays unchanged. To refresh/add an image, drop a
// <id>.jpg into public/img/ and reference U('<id>').

const U = (id) => `/img/${id}.jpg`;

export const IMAGES = {
  careConsult: U('1666214280557-f1b5022eb634', 1000), // doctor consulting a smiling patient
  careDoctor: U('1579154204601-01588f351e67', 800), //  friendly doctor portrait
  careElderly: U('1551190822-a9333d879b1f', 1000), //   caring for an elderly patient
  wellness: U('1544367567-0f2fcb009e0b', 900), //       wellness / fitness
  hospital: U('1519494026892-80bbd2d6fd0d', 1100), //   hospital corridor
  pharmacy: U('1607619056574-7b8d3ee536b2', 700), //    pharmacist / medicines
  labTest: U('1576091160399-112ba8d25d1d', 700), //     doctor with stethoscope (was a mislabeled stock beach photo)
};

// Verified doctor portraits + facility photos for partner cards.
export const CARE_PORTRAITS = [
  U('1594824476967-48c8b964273f', 520), // female doctor, teal scrubs
  U('1622253692010-333f2da6031d', 520), // male doctor, blue scrubs
  U('1559839734-2b71ea197ec2', 520), //   female doctor, white coat
  U('1612349317150-e413f6a5b16d', 520), // doctor with glasses, white coat
  U('1591604021695-0c69b7c05981', 520), // surgeon in cap + mask
];

const FACILITY = {
  dental: U('1629909613654-28e377c37b09', 520),
  lab: U('1579165466741-7f35e4755660', 520),
  pharmacy: U('1580281658626-ee379f3cce93', 520),
  hospital: U('1586773860418-d37222d8fce3', 520),
  consult: U('1631217868264-e5b90bb7e133', 520),
  elderly: U('1576765608535-5f04d1e3f289', 520),
};

// Stable string hash so each partner always gets the same image.
function hash(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

// Pick a relevant image for a partner from its specialties, else a stable doctor.
export function partnerImage(p = {}) {
  const s = ((p.specialties || []).join(' ') + ' ' + (p.name || '')).toLowerCase();
  const seed = hash(p.slug || p.name || '');
  if (/dental/.test(s)) return [FACILITY.dental, CARE_PORTRAITS[0]][seed % 2];
  if (/ophthal|eye/.test(s)) return CARE_PORTRAITS[2];
  if (/path|diagnost|radiolog|\blab\b/.test(s)) return [FACILITY.lab, CARE_PORTRAITS[0], CARE_PORTRAITS[4]][seed % 3];
  if (/pharmac|medical store/.test(s)) return FACILITY.pharmacy;
  if (/physio|wellness|ayurved|spa/.test(s)) return FACILITY.elderly;
  if (/ivf|fertil|gyn|matern/.test(s)) return FACILITY.consult;
  if (/hospital|multispec|emergenc|ipd|cardio/.test(s)) {
    const pick = [FACILITY.hospital, CARE_PORTRAITS[1], CARE_PORTRAITS[3]];
    return pick[seed % pick.length];
  }
  return CARE_PORTRAITS[seed % CARE_PORTRAITS.length];
}

const avatar = (g, n) => `/img/avatar-${g}-${n}.jpg`;

// Real, product-accurate testimonials (illustrative copy; names/cities local).
export const TESTIMONIALS = [
  { name: 'Priya Sharma', city: 'Mathura', avatar: avatar('women', 65), rating: 5, quote: "My father's cataract surgery was ₹3,200 cheaper at a partner hospital. The card paid for itself many times over." },
  { name: 'Rajesh Verma', city: 'Agra', avatar: avatar('men', 32), rating: 5, quote: 'The whole family — five of us — is covered for under ₹1,000 a year. No insurance came close to this value.' },
  { name: 'Sunita Devi', city: 'Firozabad', avatar: avatar('women', 44), rating: 5, quote: 'No claims, no paperwork. I just showed the card at the lab and got 35% off on the spot. So simple.' },
  { name: 'Amit Kumar', city: 'Aligarh', avatar: avatar('men', 75), rating: 5, quote: 'Monthly medicines for my mother used to hurt. With the pharmacy discounts, we save every single month.' },
  { name: 'Meena Gupta', city: 'Hathras', avatar: avatar('women', 12), rating: 4, quote: "Got my kids' dental check-ups done for a fraction of the usual cost. The dentist honoured the card instantly." },
  { name: 'Vikram Singh', city: 'Etah', avatar: avatar('men', 46), rating: 5, quote: 'Signed up online and the digital card was ready in seconds. Used it the very same day at a diagnostic centre.' },
];

// Hindi testimonials — same avatars/ratings, localised names, cities and quotes.
const TESTIMONIALS_HI = [
  { name: 'प्रिया शर्मा', city: 'मथुरा', avatar: avatar('women', 65), rating: 5, quote: 'मेरे पिता के मोतियाबिंद ऑपरेशन में पार्टनर अस्पताल पर ₹3,200 की बचत हुई। कार्ड ने अपनी कीमत कई गुना वसूल कर दी।' },
  { name: 'राजेश वर्मा', city: 'आगरा', avatar: avatar('men', 32), rating: 5, quote: 'हम पाँच लोगों का पूरा परिवार साल भर के ₹1,000 से कम में कवर है। कोई बीमा इस कीमत के आसपास भी नहीं आया।' },
  { name: 'सुनीता देवी', city: 'फ़िरोज़ाबाद', avatar: avatar('women', 44), rating: 5, quote: 'कोई क्लेम नहीं, कोई कागज़ी कार्रवाई नहीं। मैंने बस लैब पर कार्ड दिखाया और मौके पर 35% छूट मिल गई। बहुत आसान।' },
  { name: 'अमित कुमार', city: 'अलीगढ़', avatar: avatar('men', 75), rating: 5, quote: 'माँ की हर महीने की दवाइयाँ बोझ बन जाती थीं। फार्मेसी छूट के साथ, अब हम हर महीने बचत करते हैं।' },
  { name: 'मीना गुप्ता', city: 'हाथरस', avatar: avatar('women', 12), rating: 4, quote: 'बच्चों की डेंटल जाँच सामान्य कीमत के एक हिस्से में हो गई। डेंटिस्ट ने तुरंत कार्ड स्वीकार कर लिया।' },
  { name: 'विक्रम सिंह', city: 'एटा', avatar: avatar('men', 46), rating: 5, quote: 'ऑनलाइन साइन-अप किया और डिजिटल कार्ड सेकंडों में तैयार था। उसी दिन एक डायग्नोस्टिक सेंटर पर इस्तेमाल किया।' },
];

export const getTestimonials = (lang) => (lang === 'hi' ? TESTIMONIALS_HI : TESTIMONIALS);
