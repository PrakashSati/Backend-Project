// FAQ content for the actual two-plan product (Silver/Gold family plans).
export const FAQS = [
  {
    q: 'Is Arogya Bachat an insurance policy?',
    a: 'No. Arogya Bachat is a discount membership programme, not insurance. There are no claims or reimbursements — you simply show your card at a partner and get an instant discount on your bill.',
  },
  {
    q: 'How much can I actually save?',
    a: 'Members save up to 50% on consultations, diagnostics, medicines and hospital bills at partner facilities. Actual savings depend on the partner and service, and typically range from 10% to 50%.',
  },
  {
    q: 'Who is covered under a family plan?',
    a: 'Silver is a single-member plan, and Gold is a family plan covering up to 4 members on one card — one primary member and the rest as family.',
  },
  {
    q: 'How is the card delivered?',
    a: 'Your digital membership card is issued instantly online the moment your payment succeeds. You can view it, download it, and show it on your phone. An optional physical card is available for ₹50 extra.',
  },
  {
    q: 'When does my membership start and how long is it valid?',
    a: 'Membership activates immediately after payment and is valid for one year from the date of purchase.',
  },
  {
    q: 'Does it cover pre-existing conditions?',
    a: 'Yes. Unlike insurance, there is no waiting period — discounts at partner facilities apply to pre-existing conditions from day one.',
  },
  {
    q: 'Which cities are covered?',
    a: 'Our partner network currently spans Mathura, Agra, Firozabad, Hathras, Aligarh, Kasganj, Etah and Greater Noida, and is growing. Use the Network page to find partners near you.',
  },
  {
    q: 'What is your refund policy?',
    a: 'Refund and cancellation terms are published on our Refund Policy and Cancellation Policy pages. Please review them before purchasing.',
  },
];

const FAQS_HI = [
  {
    q: 'क्या आरोग्य बचत एक बीमा पॉलिसी है?',
    a: 'नहीं। आरोग्य बचत एक डिस्काउंट मेम्बरशिप प्रोग्राम है, बीमा नहीं। कोई क्लेम या रीइम्बर्समेंट नहीं होता — आप बस पार्टनर पर अपना कार्ड दिखाएँ और अपने बिल पर तुरंत छूट पाएँ।',
  },
  {
    q: 'मैं वास्तव में कितनी बचत कर सकता हूँ?',
    a: 'सदस्य पार्टनर सुविधाओं पर परामर्श, जाँच, दवाइयों और अस्पताल के बिलों पर 50% तक बचाते हैं। असली बचत पार्टनर और सेवा पर निर्भर करती है, और आमतौर पर 10% से 50% तक होती है।',
  },
  {
    q: 'फैमिली प्लान में किसे कवर किया जाता है?',
    a: 'दोनों योजनाएँ फैमिली प्लान हैं। सिल्वर अधिकतम 4 सदस्यों को और गोल्ड अधिकतम 8 को कवर करता है — सभी एक ही कार्ड पर, एक मुख्य सदस्य और बाकी परिवार के रूप में।',
  },
  {
    q: 'कार्ड कैसे मिलता है?',
    a: 'भुगतान सफल होते ही आपका डिजिटल मेम्बरशिप कार्ड तुरंत ऑनलाइन जारी हो जाता है। आप इसे देख सकते हैं, डाउनलोड कर सकते हैं और फ़ोन पर दिखा सकते हैं। वैकल्पिक फ़िज़िकल कार्ड ₹50 अतिरिक्त में उपलब्ध है।',
  },
  {
    q: 'मेरी मेम्बरशिप कब शुरू होती है और कब तक मान्य रहती है?',
    a: 'मेम्बरशिप भुगतान के तुरंत बाद सक्रिय हो जाती है और खरीद की तारीख़ से एक वर्ष तक मान्य रहती है।',
  },
  {
    q: 'क्या यह पुरानी बीमारियों को कवर करता है?',
    a: 'हाँ। बीमा के विपरीत, कोई प्रतीक्षा अवधि नहीं होती — पार्टनर सुविधाओं पर छूट पहले दिन से पुरानी बीमारियों पर भी लागू होती है।',
  },
  {
    q: 'कौन-कौन से शहर कवर हैं?',
    a: 'हमारा पार्टनर नेटवर्क फ़िलहाल मथुरा, आगरा, फ़िरोज़ाबाद, हाथरस, अलीगढ़, कासगंज, एटा और ग्रेटर नोएडा तक फैला है, और बढ़ रहा है। अपने पास के पार्टनर ढूँढने के लिए नेटवर्क पेज देखें।',
  },
  {
    q: 'आपकी रिफ़ंड नीति क्या है?',
    a: 'रिफ़ंड और रद्दीकरण की शर्तें हमारे रिफ़ंड पॉलिसी और कैंसलेशन पॉलिसी पेज पर प्रकाशित हैं। कृपया खरीदने से पहले उन्हें पढ़ें।',
  },
];

export const getFaqs = (lang) => (lang === 'hi' ? FAQS_HI : FAQS);
