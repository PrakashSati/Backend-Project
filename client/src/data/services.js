import {
 Stethoscope, BedDouble, FlaskConical, Pill, Smile, Salad, Baby, Brain,
 HeartHandshake, Activity, ScanLine, Sparkles, Leaf,
} from 'lucide-react';

// The 13 service lines, ported from the live site's templated service pages
//. Each renders through one <ServiceDetail> component.
export const SERVICES = [
 {
 slug: 'opd', icon: Stethoscope, title: 'OPD — Doctor Consultation',
 short: 'Discounted consultations across specialities',
 focus: 'Everyday doctor visits, made affordable.',
 overview:
 'Out-Patient Department (OPD) covers your routine doctor visits — from a fever or check-up to specialist consultations. With your Arogya Bachat card, consultation fees at partner clinics and hospitals are discounted so seeing a doctor never feels like a luxury.',
 departments: ['Internal Medicine', 'Pediatrics', 'Orthopedics', 'ENT', 'Gynecology & Obstetrics', 'Dermatology', 'Neurology', 'Cardiology', 'Psychiatry', 'Gastroenterology'],
 features: ['Up to 50% off consultation fees', 'Access across all partner specialities', 'No cap on the number of visits', 'Whole family covered on one card'],
 },
 {
 slug: 'ipd', icon: BedDouble, title: 'IPD — Hospitalisation',
 short: 'Savings on admissions, surgeries & room charges',
 focus: 'Real savings when hospital stays get serious.',
 overview:
 'In-Patient Department (IPD) covers hospital admissions, surgeries, room rent and procedures. When a hospital stay is unavoidable, your membership brings meaningful discounts on the bills that matter most.',
 departments: ['General Surgery', 'Orthopedic Surgery', 'Cardiac Care', 'Maternity', 'ICU & Critical Care', 'Oncology Support'],
 features: ['Discounts on room rent & procedures', 'Support for planned & emergency admissions', 'Covers pre-existing conditions at partners', 'Assistance with hospital coordination'],
 },
 {
 slug: 'lab-tests', icon: FlaskConical, title: 'In-Vitro Lab Tests',
 short: 'Pathology & diagnostics at member rates',
 focus: 'Diagnostics that don\'t drain your wallet.',
 overview:
 'From routine blood work to advanced panels, get pathology and diagnostic tests at discounted rates across our partner labs — many with free home sample collection.',
 departments: ['Blood Tests', 'Biochemistry', 'Microbiology', 'Histopathology', 'Hormone Panels', 'Health Packages'],
 features: ['Up to 35% off diagnostic tests', 'Home sample collection at many partners', 'Fast digital reports', 'Preventive health packages'],
 },
 {
 slug: 'pharmacy', icon: Pill, title: 'Pharmacy',
 short: 'Discounts on medicines & essentials',
 focus: 'Everyday medicines, everyday savings.',
 overview:
 'Prescription medicines add up. Your membership unlocks discounts at partner pharmacies on medicines and health essentials, month after month.',
 departments: ['Prescription Medicines', 'OTC & Wellness', 'Chronic-care Refills', 'Surgical Supplies'],
 features: ['Discounts on medicines at partner pharmacies', 'Savings on chronic-care refills', 'Wide network across your city', 'Genuine, quality-assured products'],
 },
 {
 slug: 'dental', icon: Smile, title: 'Dental Care',
 short: 'Cleanings, fillings, root canals & more',
 focus: 'A healthy smile, minus the sticker shock.',
 overview:
 'Dental treatment is often skipped because of cost. With partner dental clinics offering member discounts, routine and advanced dental care becomes far more accessible for the whole family.',
 departments: ['Scaling & Cleaning', 'Fillings', 'Root Canal', 'Extractions', 'Braces & Aligners', 'Implants'],
 features: ['Up to 30% off dental treatments', 'Free routine check-ups at many partners', 'Cosmetic & corrective dentistry', 'Kids\' dental care'],
 },
 {
 slug: 'dieticians', icon: Salad, title: 'Dieticians & Nutritionists',
 short: 'Personalised nutrition & diet plans',
 focus: 'Eat right, guided by experts.',
 overview:
 'Certified dieticians and nutritionists help you build sustainable eating habits — for weight management, diabetes, heart health, or general wellness. Included with Platinum membership.',
 departments: ['Weight Management', 'Diabetic Diets', 'Heart-healthy Plans', 'Sports Nutrition', 'Child & Elderly Nutrition'],
 features: ['Personalised diet consultations', 'Ongoing progress support', 'Condition-specific plans', 'Included in Platinum plan'],
 },
 {
 slug: 'ivf', icon: Baby, title: 'IVF & Fertility',
 short: 'Compassionate fertility support',
 focus: 'Support on the path to parenthood.',
 overview:
 'Fertility care is deeply personal and often expensive. Partner fertility centres offer member benefits on consultations and treatments, with care and privacy. Included with Platinum membership.',
 departments: ['Fertility Consultation', 'IUI', 'IVF', 'Fertility Diagnostics', 'Counselling'],
 features: ['Member benefits at fertility partners', 'Confidential, compassionate care', 'Diagnostics & counselling', 'Included in Platinum plan'],
 },
 {
 slug: 'mental-health', icon: Brain, title: 'Mental Health Therapy',
 short: 'Counselling & psychological support',
 focus: 'Because mental health is health.',
 overview:
 'Talk to qualified therapists and counsellors for stress, anxiety, relationships, and more — in a safe, confidential setting. Included with Platinum membership.',
 departments: ['Individual Therapy', 'Stress & Anxiety', 'Relationship Counselling', 'Adolescent Support', 'Wellbeing Coaching'],
 features: ['Sessions with qualified therapists', 'Confidential & judgement-free', 'In-person & tele-counselling', 'Included in Platinum plan'],
 },
 {
 slug: 'home-care', icon: HeartHandshake, title: 'Patient Home Care',
 short: 'Nursing & care at your doorstep',
 focus: 'Quality care, in the comfort of home.',
 overview:
 'For recovery, elderly care, or chronic conditions, trained caregivers and nurses provide medical support at home — so loved ones heal where they\'re most comfortable. Included with Platinum membership.',
 departments: ['Home Nursing', 'Elderly Care', 'Post-surgery Recovery', 'Physiotherapy at Home', 'Medical Equipment'],
 features: ['Trained nurses & caregivers', 'Post-operative & elderly care', 'Equipment assistance', 'Included in Platinum plan'],
 },
 {
 slug: 'physiotherapy', icon: Activity, title: 'Physiotherapy & Wellness',
 short: 'Recovery, mobility & pain relief',
 focus: 'Move better, live better.',
 overview:
 'Recover from injury, manage chronic pain, or improve mobility with member discounts on physiotherapy sessions at partner wellness centres.',
 departments: ['Orthopedic Physio', 'Sports Injury', 'Neuro Rehab', 'Post-surgery Rehab', 'Pain Management'],
 features: ['Up to 30% off physiotherapy', 'First session often free', 'Sports & injury rehab', 'Chronic pain management'],
 },
 {
 slug: 'screening', icon: ScanLine, title: 'Screening & Tests',
 short: 'Preventive full-body health checks',
 focus: 'Catch it early. Stay ahead.',
 overview:
 'Preventive screening packages help you detect issues before they become serious. Members get discounted full-body check-ups and targeted screening panels.',
 departments: ['Full-body Check-ups', 'Cardiac Screening', 'Diabetes Panels', 'Cancer Markers', 'Senior Citizen Packages'],
 features: ['Discounted preventive packages', 'Targeted screening panels', 'Early detection focus', 'Whole-family health tracking'],
 },
 {
 slug: 'skin-hair', icon: Sparkles, title: 'Skin & Hair',
 short: 'Dermatology & transplant treatments',
 focus: 'Confidence, expertly cared for.',
 overview:
 'From dermatology consultations to advanced skin and hair treatments, partner clinics extend member benefits on aesthetic and corrective care. Included with Platinum membership.',
 departments: ['Dermatology', 'Acne & Pigmentation', 'Hair Loss Treatment', 'Hair Transplant', 'Cosmetic Procedures'],
 features: ['Member benefits on skin & hair care', 'Qualified dermatologists', 'Advanced transplant options', 'Included in Platinum plan'],
 },
 {
 slug: 'ayurveda-spa', icon: Leaf, title: 'Spa, Ayurveda & Natural Therapies',
 short: 'Holistic wellness & rejuvenation',
 focus: 'Ancient wisdom, modern wellbeing.',
 overview:
 'Balance body and mind with Ayurvedic therapies, natural treatments and wellness spa services at partner centres. Included with Platinum membership.',
 departments: ['Ayurvedic Therapy', 'Panchakarma', 'Wellness Spa', 'Naturopathy', 'Yoga & Meditation'],
 features: ['Member rates on Ayurvedic therapies', 'Holistic wellness programmes', 'Natural & drug-free treatments', 'Included in Platinum plan'],
 },
];

// Hindi (Devanagari) translations, matched to SERVICES by slug.
const SERVICES_HI = [
  {
    slug: 'opd', title: 'ओपीडी (OPD) — डॉक्टर परामर्श',
    short: 'सभी विशेषज्ञताओं में परामर्श पर छूट',
    focus: 'रोज़मर्रा की डॉक्टर विज़िट, अब किफ़ायती।',
    overview:
      'आउट-पेशेंट डिपार्टमेंट (OPD) आपकी रोज़मर्रा की डॉक्टर विज़िट को कवर करता है — बुखार या जाँच से लेकर विशेषज्ञ परामर्श तक। आपके आरोग्य बचत कार्ड के साथ पार्टनर क्लीनिक और अस्पतालों में परामर्श शुल्क पर छूट मिलती है, ताकि डॉक्टर को दिखाना कभी विलासिता न लगे।',
    departments: ['इंटरनल मेडिसिन', 'पीडियाट्रिक्स', 'ऑर्थोपेडिक्स', 'ईएनटी (ENT)', 'गायनकोलॉजी और प्रसूति', 'डर्मेटोलॉजी', 'न्यूरोलॉजी', 'कार्डियोलॉजी', 'साइकियाट्री', 'गैस्ट्रोएंटरोलॉजी'],
    features: ['परामर्श शुल्क पर 50% तक छूट', 'सभी पार्टनर विशेषज्ञताओं तक पहुँच', 'विज़िट की संख्या पर कोई सीमा नहीं', 'एक ही कार्ड पर पूरा परिवार कवर'],
  },
  {
    slug: 'ipd', title: 'आईपीडी (IPD) — अस्पताल में भर्ती',
    short: 'भर्ती, सर्जरी और कमरे के शुल्क पर बचत',
    focus: 'जब अस्पताल में भर्ती गंभीर हो, तब असली बचत।',
    overview:
      'इन-पेशेंट डिपार्टमेंट (IPD) अस्पताल में भर्ती, सर्जरी, कमरे के किराए और प्रक्रियाओं को कवर करता है। जब अस्पताल में भर्ती होना ज़रूरी हो, तब आपकी मेम्बरशिप उन बिलों पर उल्लेखनीय छूट देती है जो सबसे ज़्यादा मायने रखते हैं।',
    departments: ['जनरल सर्जरी', 'ऑर्थोपेडिक सर्जरी', 'कार्डियक केयर', 'मातृत्व देखभाल', 'आईसीयू (ICU) और क्रिटिकल केयर', 'ऑन्कोलॉजी सहायता'],
    features: ['कमरे के किराए और प्रक्रियाओं पर छूट', 'नियोजित और आपातकालीन भर्ती में सहायता', 'पार्टनर के यहाँ पहले से मौजूद बीमारियाँ भी कवर', 'अस्पताल समन्वय में सहायता'],
  },
  {
    slug: 'lab-tests', title: 'इन-विट्रो लैब जाँच',
    short: 'पैथोलॉजी और जाँच मेम्बर दरों पर',
    focus: 'जाँच जो आपकी जेब पर भारी न पड़े।',
    overview:
      'रोज़मर्रा की रक्त जाँच से लेकर एडवांस पैनल तक, हमारी पार्टनर लैब में पैथोलॉजी और जाँच रियायती दरों पर पाएँ — कई जगह मुफ़्त होम सैम्पल कलेक्शन के साथ।',
    departments: ['रक्त जाँच', 'बायोकेमिस्ट्री', 'माइक्रोबायोलॉजी', 'हिस्टोपैथोलॉजी', 'हार्मोन पैनल', 'हेल्थ पैकेज'],
    features: ['जाँच पर 35% तक छूट', 'कई पार्टनर के यहाँ होम सैम्पल कलेक्शन', 'तेज़ डिजिटल रिपोर्ट', 'निवारक हेल्थ पैकेज'],
  },
  {
    slug: 'pharmacy', title: 'फार्मेसी',
    short: 'दवाइयों और ज़रूरी सामान पर छूट',
    focus: 'रोज़ की दवाइयाँ, रोज़ की बचत।',
    overview:
      'दवाइयों का खर्च बढ़ता ही जाता है। आपकी मेम्बरशिप पार्टनर फार्मेसी पर दवाइयों और सेहत से जुड़ी ज़रूरी चीज़ों पर हर महीने छूट दिलाती है।',
    departments: ['प्रिस्क्रिप्शन दवाइयाँ', 'ओटीसी और वेलनेस', 'लंबी बीमारी की दवाइयाँ', 'सर्जिकल सामान'],
    features: ['पार्टनर फार्मेसी पर दवाइयों पर छूट', 'लंबी बीमारी की दवाइयों पर बचत', 'आपके शहर भर में बड़ा नेटवर्क', 'असली, गुणवत्ता-सुनिश्चित उत्पाद'],
  },
  {
    slug: 'dental', title: 'दंत चिकित्सा',
    short: 'सफ़ाई, फिलिंग, रूट कैनाल और भी बहुत कुछ',
    focus: 'स्वस्थ मुस्कान, बिना जेब पर बोझ के।',
    overview:
      'खर्च के डर से दाँतों का इलाज अक्सर टाल दिया जाता है। पार्टनर डेंटल क्लीनिक पर मेम्बर छूट के साथ, रोज़मर्रा और एडवांस दंत चिकित्सा पूरे परिवार के लिए कहीं ज़्यादा सुलभ हो जाती है।',
    departments: ['स्केलिंग और सफ़ाई', 'फिलिंग', 'रूट कैनाल', 'दाँत निकालना', 'ब्रेसेस और अलाइनर', 'इम्प्लांट'],
    features: ['दंत उपचार पर 30% तक छूट', 'कई पार्टनर के यहाँ मुफ़्त नियमित जाँच', 'कॉस्मेटिक और सुधारात्मक दंत चिकित्सा', 'बच्चों की दंत देखभाल'],
  },
  {
    slug: 'dieticians', title: 'डाइटीशियन और न्यूट्रिशनिस्ट',
    short: 'व्यक्तिगत पोषण और डाइट प्लान',
    focus: 'सही खान-पान, विशेषज्ञों के मार्गदर्शन में।',
    overview:
      'प्रमाणित डाइटीशियन और न्यूट्रिशनिस्ट आपको टिकाऊ खान-पान की आदतें बनाने में मदद करते हैं — वज़न प्रबंधन, डायबिटीज़, हृदय स्वास्थ्य या सामान्य सेहत के लिए। प्लैटिनम मेम्बरशिप में शामिल।',
    departments: ['वज़न प्रबंधन', 'डायबिटिक डाइट', 'हृदय-हितैषी प्लान', 'स्पोर्ट्स न्यूट्रिशन', 'बच्चों और बुज़ुर्गों का पोषण'],
    features: ['व्यक्तिगत डाइट परामर्श', 'निरंतर प्रगति में सहयोग', 'बीमारी-विशेष प्लान', 'प्लैटिनम प्लान में शामिल'],
  },
  {
    slug: 'ivf', title: 'आईवीएफ (IVF) और प्रजनन',
    short: 'सहानुभूतिपूर्ण प्रजनन सहायता',
    focus: 'माता-पिता बनने की राह में सहारा।',
    overview:
      'प्रजनन देखभाल बेहद निजी और अक्सर महँगी होती है। पार्टनर फर्टिलिटी केंद्र परामर्श और उपचार पर मेम्बर लाभ देते हैं, वह भी देखभाल और गोपनीयता के साथ। प्लैटिनम मेम्बरशिप में शामिल।',
    departments: ['फर्टिलिटी परामर्श', 'आईयूआई (IUI)', 'आईवीएफ (IVF)', 'फर्टिलिटी जाँच', 'काउंसलिंग'],
    features: ['फर्टिलिटी पार्टनर के यहाँ मेम्बर लाभ', 'गोपनीय, सहानुभूतिपूर्ण देखभाल', 'जाँच और काउंसलिंग', 'प्लैटिनम प्लान में शामिल'],
  },
  {
    slug: 'mental-health', title: 'मानसिक स्वास्थ्य थेरेपी',
    short: 'काउंसलिंग और मनोवैज्ञानिक सहायता',
    focus: 'क्योंकि मानसिक स्वास्थ्य भी स्वास्थ्य है।',
    overview:
      'तनाव, चिंता, रिश्तों और भी बहुत कुछ के लिए योग्य थेरेपिस्ट और काउंसलर से बात करें — एक सुरक्षित, गोपनीय माहौल में। प्लैटिनम मेम्बरशिप में शामिल।',
    departments: ['व्यक्तिगत थेरेपी', 'तनाव और चिंता', 'रिश्तों की काउंसलिंग', 'किशोरों के लिए सहायता', 'वेलबीइंग कोचिंग'],
    features: ['योग्य थेरेपिस्ट के साथ सेशन', 'गोपनीय और बिना किसी पूर्वाग्रह के', 'आमने-सामने और टेली-काउंसलिंग', 'प्लैटिनम प्लान में शामिल'],
  },
  {
    slug: 'home-care', title: 'मरीज़ की घरेलू देखभाल',
    short: 'नर्सिंग और देखभाल आपके घर पर',
    focus: 'बेहतरीन देखभाल, घर के आराम में।',
    overview:
      'रिकवरी, बुज़ुर्गों की देखभाल या लंबी बीमारियों के लिए, प्रशिक्षित केयरगिवर और नर्सें घर पर ही चिकित्सा सहायता देती हैं — ताकि आपके अपने वहीं ठीक हों जहाँ वे सबसे सहज महसूस करते हैं। प्लैटिनम मेम्बरशिप में शामिल।',
    departments: ['होम नर्सिंग', 'बुज़ुर्गों की देखभाल', 'सर्जरी के बाद रिकवरी', 'घर पर फिजियोथेरेपी', 'चिकित्सा उपकरण'],
    features: ['प्रशिक्षित नर्सें और केयरगिवर', 'ऑपरेशन के बाद और बुज़ुर्गों की देखभाल', 'उपकरण में सहायता', 'प्लैटिनम प्लान में शामिल'],
  },
  {
    slug: 'physiotherapy', title: 'फिजियोथेरेपी और वेलनेस',
    short: 'रिकवरी, गतिशीलता और दर्द से राहत',
    focus: 'बेहतर चलें, बेहतर जिएँ।',
    overview:
      'पार्टनर वेलनेस केंद्रों पर फिजियोथेरेपी सेशन पर मेम्बर छूट के साथ चोट से उबरें, लंबे दर्द को संभालें या अपनी गतिशीलता बेहतर करें।',
    departments: ['ऑर्थोपेडिक फिजियो', 'खेल चोट', 'न्यूरो रिहैब', 'सर्जरी के बाद रिहैब', 'दर्द प्रबंधन'],
    features: ['फिजियोथेरेपी पर 30% तक छूट', 'पहला सेशन अक्सर मुफ़्त', 'खेल और चोट रिहैब', 'लंबे दर्द का प्रबंधन'],
  },
  {
    slug: 'screening', title: 'स्क्रीनिंग और जाँच',
    short: 'निवारक फुल-बॉडी हेल्थ जाँच',
    focus: 'समय रहते पहचानें। आगे रहें।',
    overview:
      'निवारक स्क्रीनिंग पैकेज आपको समस्याओं के गंभीर होने से पहले ही उन्हें पहचानने में मदद करते हैं। मेम्बर्स को फुल-बॉडी जाँच और लक्षित स्क्रीनिंग पैनल पर छूट मिलती है।',
    departments: ['फुल-बॉडी जाँच', 'कार्डियक स्क्रीनिंग', 'डायबिटीज़ पैनल', 'कैंसर मार्कर', 'वरिष्ठ नागरिक पैकेज'],
    features: ['निवारक पैकेज पर छूट', 'लक्षित स्क्रीनिंग पैनल', 'जल्द पहचान पर ज़ोर', 'पूरे परिवार की सेहत की निगरानी'],
  },
  {
    slug: 'skin-hair', title: 'त्वचा और बाल',
    short: 'डर्मेटोलॉजी और ट्रांसप्लांट उपचार',
    focus: 'आत्मविश्वास, विशेषज्ञ देखभाल के साथ।',
    overview:
      'डर्मेटोलॉजी परामर्श से लेकर एडवांस त्वचा और बाल उपचार तक, पार्टनर क्लीनिक सौंदर्य और सुधारात्मक देखभाल पर मेम्बर लाभ देते हैं। प्लैटिनम मेम्बरशिप में शामिल।',
    departments: ['डर्मेटोलॉजी', 'मुँहासे और पिगमेंटेशन', 'बाल झड़ने का उपचार', 'हेयर ट्रांसप्लांट', 'कॉस्मेटिक प्रक्रियाएँ'],
    features: ['त्वचा और बाल देखभाल पर मेम्बर लाभ', 'योग्य डर्मेटोलॉजिस्ट', 'एडवांस ट्रांसप्लांट विकल्प', 'प्लैटिनम प्लान में शामिल'],
  },
  {
    slug: 'ayurveda-spa', title: 'स्पा, आयुर्वेद और प्राकृतिक चिकित्सा',
    short: 'समग्र वेलनेस और कायाकल्प',
    focus: 'प्राचीन ज्ञान, आधुनिक सेहत।',
    overview:
      'पार्टनर केंद्रों पर आयुर्वेदिक चिकित्सा, प्राकृतिक उपचार और वेलनेस स्पा सेवाओं के साथ शरीर और मन को संतुलित करें। प्लैटिनम मेम्बरशिप में शामिल।',
    departments: ['आयुर्वेदिक चिकित्सा', 'पंचकर्म', 'वेलनेस स्पा', 'नेचुरोपैथी', 'योग और ध्यान'],
    features: ['आयुर्वेदिक चिकित्सा पर मेम्बर दरें', 'समग्र वेलनेस कार्यक्रम', 'प्राकृतिक और दवा-रहित उपचार', 'प्लैटिनम प्लान में शामिल'],
  },
];

export const getServices = (lang) =>
  lang === 'hi'
    ? SERVICES.map((s) => ({ ...s, ...(SERVICES_HI.find((h) => h.slug === s.slug) || {}) }))
    : SERVICES;

export const getService = (slug, lang) => getServices(lang).find((s) => s.slug === slug);
