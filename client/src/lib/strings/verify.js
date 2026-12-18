export const en = {
  verify: {
    // Landing
    heroTitle: 'Verify a membership card',
    heroSub: "For partners: confirm a member's status in seconds. Scan their card's QR code, or paste the card link or code below.",
    inputPlaceholder: 'Paste card link or token…',
    inputAria: 'Card link or token',
    verifyBtn: 'Verify card',
    privacyNote: "We only show the member's name, plan and status — never sensitive details.",

    // Loading
    verifying: 'Verifying card…',

    // Error states
    notFoundTitle: 'Card not found',
    errorTitle: "Couldn't verify right now",
    notFoundBody: 'No membership matches this code. Please double-check the card link or QR code and try again.',
    errorBody: 'Something went wrong while verifying this card. Please check your connection and try again in a moment.',
    verifyAnotherCard: 'Verify another card',

    // Result details
    member: 'Member',
    plan: 'Plan',
    membersCovered: 'Members covered',
    validThru: 'Valid thru',
    cardNo: 'Card no.',
    verified: 'Verified',
    verifyAnother: 'Verify another',
    notInsurance: 'Arogya Bachat is a discount membership programme, not insurance.',

    // Status band
    status: {
      active: { label: 'Valid membership', note: 'This card is active and in good standing.' },
      pending: { label: 'Pending activation', note: 'Payment received — the card activates after verification. Benefits are not available yet.' },
      expired: { label: 'Membership expired', note: 'This membership has lapsed. The member needs to renew before using benefits.' },
      suspended: { label: 'Membership suspended', note: 'This card is currently suspended and benefits should not be honoured.' },
      cancelled: { label: 'Membership cancelled', note: 'This membership has been cancelled and is no longer valid.' },
    },
  },
};

export const hi = {
  verify: {
    // Landing
    heroTitle: 'मेम्बरशिप कार्ड सत्यापित करें',
    heroSub: 'पार्टनर्स के लिए: कुछ ही सेकंड में किसी सदस्य की स्थिति की पुष्टि करें। उनके कार्ड का QR कोड स्कैन करें, या नीचे कार्ड लिंक या कोड पेस्ट करें।',
    inputPlaceholder: 'कार्ड लिंक या टोकन पेस्ट करें…',
    inputAria: 'कार्ड लिंक या टोकन',
    verifyBtn: 'कार्ड सत्यापित करें',
    privacyNote: 'हम केवल सदस्य का नाम, योजना और स्थिति दिखाते हैं — संवेदनशील जानकारी कभी नहीं।',

    // Loading
    verifying: 'कार्ड सत्यापित किया जा रहा है…',

    // Error states
    notFoundTitle: 'कार्ड नहीं मिला',
    errorTitle: 'अभी सत्यापित नहीं कर सके',
    notFoundBody: 'इस कोड से कोई मेम्बरशिप मेल नहीं खाती। कृपया कार्ड लिंक या QR कोड दोबारा जाँचें और फिर से कोशिश करें।',
    errorBody: 'इस कार्ड को सत्यापित करते समय कुछ गड़बड़ हो गई। कृपया अपना कनेक्शन जाँचें और थोड़ी देर में फिर से कोशिश करें।',
    verifyAnotherCard: 'दूसरा कार्ड सत्यापित करें',

    // Result details
    member: 'सदस्य',
    plan: 'योजना',
    membersCovered: 'कवर सदस्य',
    validThru: 'वैध तिथि',
    cardNo: 'कार्ड नं.',
    verified: 'सत्यापित',
    verifyAnother: 'दूसरा सत्यापित करें',
    notInsurance: 'आरोग्य बचत एक छूट मेम्बरशिप कार्यक्रम है, बीमा नहीं।',

    // Status band
    status: {
      active: { label: 'वैध मेम्बरशिप', note: 'यह कार्ड सक्रिय है और पूरी तरह मान्य है।' },
      pending: { label: 'सक्रियण लंबित', note: 'भुगतान प्राप्त हो गया है — सत्यापन के बाद कार्ड सक्रिय होगा। लाभ अभी उपलब्ध नहीं हैं।' },
      expired: { label: 'मेम्बरशिप समाप्त', note: 'यह मेम्बरशिप समाप्त हो चुकी है। लाभ इस्तेमाल करने से पहले सदस्य को इसे रिन्यू करना होगा।' },
      suspended: { label: 'मेम्बरशिप निलंबित', note: 'यह कार्ड फ़िलहाल निलंबित है और इसके लाभ नहीं दिए जाने चाहिए।' },
      cancelled: { label: 'मेम्बरशिप रद्द', note: 'यह मेम्बरशिप रद्द कर दी गई है और अब मान्य नहीं है।' },
    },
  },
};
