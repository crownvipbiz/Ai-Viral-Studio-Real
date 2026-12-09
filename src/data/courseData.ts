import { Language } from './translations';

/**
 * EASY CONFIGURATION:
 * Replace these WhatsApp numbers with your actual business WhatsApp numbers (country code without +).
 */
export const WHATSAPP_CONFIG = {
  pakistanNumber: '923376579269',
  internationalNumber: '923376579269',
};

export interface OfficialAccount {
  id: string;
  handle: string;
  platform: 'TikTok' | 'Instagram' | 'Facebook';
  followers: string;
  views: string;
  niche: Record<Language, string>;
  url: string;
}

export const OFFICIAL_ACCOUNTS: OfficialAccount[] = [
  {
    id: 'acc-1',
    handle: '@motupatlucrazeofficial',
    platform: 'TikTok',
    followers: '11.2K+',
    views: '5M+ Views',
    niche: {
      urdu: 'Flagship Viral 3D Comedy Reels',
      hindi: 'फ्लैगशिप वायरल 3D कॉमेडी रील्स',
      english: 'Flagship Viral 3D Comedy Episodes',
    },
    url: 'https://www.tiktok.com/@motupatlucrazeofficial',
  },
  {
    id: 'acc-2',
    handle: '@motupatluvibesofficial',
    platform: 'Instagram',
    followers: '185K+',
    views: '31M+ Views',
    niche: {
      urdu: 'Daily AI Parody & Desi Humor',
      hindi: 'डेली AI पैरोडी और देसी ह्यूमर',
      english: 'Daily AI Parody & Desi Humor',
    },
    url: 'https://www.instagram.com/motupatlufanworld?dmpr=MWlqcGpnYTNiZDZ6eQ==',
  },
  {
    id: 'acc-3',
    handle: '@motupatluworldstudio',
    platform: 'TikTok',
    followers: '101K+',
    views: '24M+ Views',
    niche: {
      urdu: 'High-Retention Story Arcs',
      hindi: 'हाई-रिटेंशन स्टोरी एपिसोड्स',
      english: 'High-Retention Story Arcs',
    },
    url: 'https://www.tiktok.com/@motupatluvibesofficial?_r=1&_t=ZS-9Bw601Ym4hE',
  },
  {
    id: 'acc-4',
    handle: '@motupatlufanworld',
    platform: 'TikTok',
    followers: '500K+',
    views: '14M+ Views',
    niche: {
      urdu: 'Trending Audio & Remix Clips',
      hindi: 'ट्रेंडिंग ऑडियो और रीमिक्स क्लिप्स',
      english: 'Trending Audio & Remix Clips',
    },
    url: 'https://www.tiktok.com/@motupatluworldstudio?is_from_webapp=1&sender_device=pc',
  },
  {
    id: 'acc-5',
    handle: 'Motu Patlu Craze Official',
    platform: 'Facebook',
    followers: '625K+',
    views: '19M+ Views',
    niche: {
      urdu: 'Facebook Reels Monetized Page',
      hindi: 'Facebook रील्स मोनेटाइज़्ड पेज',
      english: 'Monetized Facebook Reels Hub',
    },
    url: 'https://www.facebook.com/share/19g79LgEuD/',
  },
];

export interface ViralVideoItem {
  id: string;
  /**
   * EASY .MP4 REPLACEMENT:
   * Drop your .mp4 files into /public/videos/ and set mp4Src to "/videos/clip-1.mp4".
   * When mp4Src is empty or unavailable, the player runs a live animated 60fps canvas-to-video stream automatically.
   */
  mp4Src?: string;
  posterSrc: string;
  accountHandle: string;
  viewsCount: string;
  likesCount: string;
  durationSec: string;
  sceneTheme: 'bazaar' | 'kitchen' | 'rickshaw' | 'chai';
  title: Record<Language, string>;
  captionOverlay: Record<Language, string>;
}

export const HERO_VIDEO_MP4_URL =
  'https://res.cloudinary.com/n59puaim/video/upload/q_auto,f_mp4/v1796743925/Ai_Viral_Studio_Course.mp4';

export const HERO_VIDEO: ViralVideoItem = {
  id: 'hero-viral',
  mp4Src: HERO_VIDEO_MP4_URL,
  posterSrc: '/src/assets/images/viral_reel_frame_1_1796399249521.jpg',
  accountHandle: '@motupatlucrazeofficial',
  viewsCount: '14.8M',
  likesCount: '1.2M',
  durationSec: '0:18',
  sceneTheme: 'bazaar',
  title: {
    urdu: 'Flying Samosa Bazaar Chase',
    hindi: 'उड़ता समोसा बाज़ार चेज़',
    english: 'Flying Samosa Bazaar Chase',
  },
  captionOverlay: {
    urdu: 'Arre bhai, samosa ud gaya!',
    hindi: 'अरे भाई, समोसा उड़ गया!',
    english: 'Wait for the samosa twist!',
  },
};

export interface PayoutItem {
  id: string;
  monthLabel: Record<Language, string>;
  amountUsd: string;
  amountPkr: string;
  viewsMetric: string;
  statusText: Record<Language, string>;
  imageSrc: string;
}

export const PAYOUT_SCREENSHOTS: PayoutItem[] = [
  {
    id: 'payout-1',
    monthLabel: {
      urdu: 'Month 1 Payout',
      hindi: 'पहला महीना पेआउट',
      english: 'Month 1 Payout',
    },
    amountUsd: '$428.50',
    amountPkr: 'PKR 119,000',
    viewsMetric: '1.6M Qualified Views',
    statusText: {
      urdu: 'First Monetized Month',
      hindi: 'पहला मोनेटाइज़्ड महीना',
      english: 'First Monetized Month',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.40.56_PM_f3d8642a.jpeg',
  },
  {
    id: 'payout-2',
    monthLabel: {
      urdu: 'Month 2 Payout',
      hindi: 'दूसरा महीना पेआउट',
      english: 'Month 2 Payout',
    },
    amountUsd: '$1,184.20',
    amountPkr: 'PKR 330,500',
    viewsMetric: '4.2M Qualified Views',
    statusText: {
      urdu: 'Consistent Daily Posting',
      hindi: 'लगातार डेली पोस्टिंग',
      english: 'Scaled Daily Posting',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.42.36_PM_327acccd.jpeg',
  },
  {
    id: 'payout-3',
    monthLabel: {
      urdu: 'Month 3 Payout',
      hindi: 'तीसरा महीना पेआउट',
      english: 'Month 3 Payout',
    },
    amountUsd: '$2,460.80',
    amountPkr: 'PKR 686,000',
    viewsMetric: '11.8M Qualified Views',
    statusText: {
      urdu: 'Viral Series Breakthrough',
      hindi: 'वायरल सीरीज़ ब्रेकथ्रू',
      english: 'Viral Series Breakthrough',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.40.58_PM_5dc77a88.jpeg',
  },
  {
    id: 'payout-4',
    monthLabel: {
      urdu: 'Latest Monthly Payout',
      hindi: 'लेटेस्ट मासिक पेआउट',
      english: 'Latest Monthly Payout',
    },
    amountUsd: '$3,892.45',
    amountPkr: 'PKR 1,086,000',
    viewsMetric: '19.4M Qualified Views',
    statusText: {
      urdu: 'Completed Bank Transfer',
      hindi: 'बैंक ट्रांसफर कम्प्लीट',
      english: 'Completed Bank Transfer',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.40.55_PM_639ac8ca.jpeg',
  },
  {
    id: 'payout-5',
    monthLabel: {
      urdu: 'Bonus Payout 5',
      hindi: 'बोनस पेआउट 5',
      english: 'Creator Payout 5',
    },
    amountUsd: '$1,540.00',
    amountPkr: 'PKR 430,000',
    viewsMetric: '6.8M Qualified Views',
    statusText: {
      urdu: 'Verified Creator Rewards',
      hindi: 'वेरिफाइड क्रिएटर रिवॉर्ड्स',
      english: 'Verified Creator Rewards',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.42.37_PM__2__dcc94cc0.jpeg',
  },
  {
    id: 'payout-6',
    monthLabel: {
      urdu: 'Bonus Payout 6',
      hindi: 'बोनस पेआउट 6',
      english: 'Creator Payout 6',
    },
    amountUsd: '$2,180.40',
    amountPkr: 'PKR 608,000',
    viewsMetric: '9.5M Qualified Views',
    statusText: {
      urdu: 'Monthly Rewards Summary',
      hindi: 'मासिक रिवॉर्ड्स समरी',
      english: 'Monthly Rewards Summary',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.40.57_PM__2__b0eb2c6f.jpeg',
  },
  {
    id: 'payout-7',
    monthLabel: {
      urdu: 'Bonus Payout 7',
      hindi: 'बोनस पेआउट 7',
      english: 'Creator Payout 7',
    },
    amountUsd: '$3,125.90',
    amountPkr: 'PKR 872,000',
    viewsMetric: '14.2M Qualified Views',
    statusText: {
      urdu: 'Completed Bank Transfer',
      hindi: 'बैंक ट्रांसफर कम्प्लीट',
      english: 'Completed Bank Transfer',
    },
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-12-05_at_5.40.57_PM_b8655781.jpeg',
  },
];

export function buildWhatsAppUrl(params: {
  region: 'PAKISTAN' | 'INTERNATIONAL';
  language: Language;
  name: string;
  country?: string;
  handle: string;
  device?: string;
}): string {
  const number =
    params.region === 'PAKISTAN'
      ? WHATSAPP_CONFIG.pakistanNumber
      : WHATSAPP_CONFIG.internationalNumber;

  const cleanName = params.name.trim() || 'Not provided';
  const cleanWhatsapp = params.handle.trim() || 'Not provided';
  const cleanCountry = params.country?.trim() || 'Not specified';

  const message =
    params.region === 'PAKISTAN'
      ? [
          `Name: ${cleanName}`,
          `Phone: ${cleanWhatsapp}`,
          'Hello! I want to enroll in the AI Viral Studio course for making Ai videos so please give me payment details so i can buy and join in your course.',
        ].join('\n')
      : [
          `Name: ${cleanName}`,
          `Phone: ${cleanWhatsapp}`,
          `Country: ${cleanCountry}`,
          'Hello! I want to enroll in the AI Viral Studio course for making Ai videos so please give me payment details so i can buy and join in your course.',
        ].join('\n');

  return `https://api.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(message)}`;
}
