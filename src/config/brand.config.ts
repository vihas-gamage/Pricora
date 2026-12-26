/**
 * White-label brand configuration.
 * Change name, domain, currency, country, colours and legal copy here to
 * rebrand or localise Pricora (e.g. Pricora Maldives or Pricora India) in minutes.
 */
export interface BrandConfig {
  name: string;
  tagline: string;
  domain: string;
  country: string;
  countryCode: string;
  language: string;
  currency: {
    code: string;
    symbol: string;
    locale: string;
    decimals: number;
  };
  contact: {
    generalEmail: string;
    legalEmail: string;
    partnerEmail: string;
    takedownEmail: string;
    crawlerUserAgent: string;
  };
  colors: {
    accentStart: string;
    accentEnd: string;
    darkBg: string;
    lightBg: string;
  };
  freshness: {
    liveWindowMinutes: number;
    staleAfterHours: number;
  };
  legal: {
    trademarkNotice: string;
    demoWatermark: string;
    templateNotice: string;
  };
}

export const brandConfig: BrandConfig = {
  name: 'Pricora',
  tagline: 'One search. Every store. The best deal.',
  domain: 'pricora.lk',
  country: 'Sri Lanka',
  countryCode: 'LK',
  language: 'en-LK',
  currency: {
    code: 'LKR',
    symbol: 'Rs.',
    locale: 'en-US',
    decimals: 0,
  },
  contact: {
    generalEmail: 'hello@pricora.lk',
    legalEmail: 'legal@pricora.lk',
    partnerEmail: 'sellers@pricora.lk',
    takedownEmail: 'takedown@pricora.lk',
    crawlerUserAgent: 'PricoraBot/1.0 (+https://pricora.lk/legal/takedown)',
  },
  colors: {
    accentStart: '#7C5CFF',
    accentEnd: '#2DD4FF',
    darkBg: '#050507',
    lightBg: '#FBFBFD',
  },
  freshness: {
    liveWindowMinutes: 60,
    staleAfterHours: 48,
  },
  legal: {
    trademarkNotice: 'Product names and logos are trademarks of their respective owners.',
    demoWatermark: 'Demo data',
    templateNotice: 'Template document — must be reviewed by a qualified lawyer before commercial launch.',
  },
};
