// Merges every string namespace into one { en, hi } dictionary. Each module
// owns a distinct set of top-level keys, so a shallow Object.assign is enough.
import * as ui from './ui';
import * as common from './common';
import * as home from './home';
import * as plans from './plans';
import * as services from './services';
import * as network from './network';
import * as about from './about';
import * as contact from './contact';
import * as faq from './faq';
import * as careers from './careers';
import * as savings from './savings';
import * as verify from './verify';

const MODULES = [ui, common, home, plans, services, network, about, contact, faq, careers, savings, verify];

export const STRINGS = {
  en: Object.assign({}, ...MODULES.map((m) => m.en || {})),
  hi: Object.assign({}, ...MODULES.map((m) => m.hi || {})),
};
