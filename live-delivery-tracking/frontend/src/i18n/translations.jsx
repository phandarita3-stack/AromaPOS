import React, { createContext, useContext, useState } from 'react';

export const TRANSLATIONS = {
  en: {
    appName: 'Aroma Delivery',
    langLabel: 'ខ្មែរ',
    live: 'Live',
    reconnecting: 'Reconnecting...',
    offline: 'Disconnected',
    loading: 'Loading...',
    backHome: 'Home',
    logout: 'Sign Out',
    login: 'Sign In',
    email: 'Email Address',
    password: 'Password',
    signingIn: 'Signing in...',

    // Home
    homeSubtitle: 'Real-Time Delivery Tracking Platform (English & Khmer)',
    openDemoTrack: 'Open Demo Customer Tracking (#ORD-1001)',
    openDriverApp: 'Driver Portal (Mobile)',
    openAdminPanel: 'Admin Fleet Dashboard',
    demoAccounts: 'Demo Credentials',

    // Order statuses
    status_ORDER_PLACED: 'Order placed',
    status_PREPARING: 'Preparing',
    status_PICKED_UP: 'Picked up',
    status_ON_THE_WAY: 'On the way',
    status_DELIVERED: 'Delivered',

    // Customer Track Page
    trackOrderTitle: 'Track Your Delivery',
    etaLabel: 'Estimated Arrival',
    distanceLabel: 'Distance Remaining',
    mins: 'min',
    km: 'km',
    storeLabel: 'Store',
    destinationLabel: 'Delivery Address',
    driverLabel: 'Your Delivery Driver',
    callDriver: 'Call Driver',
    noDriverYet: 'Assigning a driver to your order...',
    waitingForGps: 'Waiting for live GPS signal from driver...',
    deliveredBannerTitle: 'Order Delivered!',
    deliveredBannerDesc:
      'Your delivery is complete. For driver privacy, live GPS tracking has stopped.',
    missingTokenTitle: 'Tracking Access Denied',
    missingTokenDesc:
      'A valid order tracking link and token are required to view this delivery.',
    orderItems: 'Order Summary',

    // Driver Page
    driverPortalTitle: 'Driver Delivery Console',
    driverLoginHint: 'Sign in with your driver account to share live GPS updates.',
    assignedOrders: 'Assigned Orders',
    noAssignedOrders: 'No orders assigned to you yet.',
    startDelivery: 'Start Delivery',
    markDelivered: 'Mark as Delivered',
    gpsActive: 'GPS Sharing Active (every 5s)',
    gpsStopped: 'GPS Idle',
    gpsDeniedTitle: 'Location Permission Denied',
    gpsDeniedHelp:
      'Please enable Location Services in your browser settings and tap Retry GPS so customers can track your delivery.',
    gpsUnsupported: 'Geolocation is not supported by this browser.',
    retryGps: 'Retry GPS',
    lastSent: 'Last GPS sent',
    callCustomer: 'Call Customer',
    openNav: 'Open Maps',

    // Admin Page
    adminTitle: 'Admin Live Fleet Dashboard',
    adminLoginHint: 'Sign in with an administrator account to monitor drivers and assign orders.',
    activeDriversMap: 'All Active Drivers (Live Map)',
    activeDriversCount: 'Active Drivers',
    ordersList: 'Orders & Dispatch',
    assignDriver: 'Assign Driver',
    unassigned: 'Unassigned',
    selectDriver: 'Select driver...',
    assignBtn: 'Assign',
    createOrderBtn: 'New Test Order',
    copyTrackLink: 'Copy Track Link',
    copied: 'Copied!',
    driverLastSeen: 'Last GPS update',
    status: 'Status'
  },
  km: {
    appName: 'សេវាដឹកជញ្ជូន អារ៉ូម៉ា',
    langLabel: 'EN',
    live: 'ផ្សាយផ្ទាល់',
    reconnecting: 'កំពុងភ្ជាប់ឡើងវិញ...',
    offline: 'ដាច់ការតភ្ជាប់',
    loading: 'កំពុងផ្ទុក...',
    backHome: 'ទំព័រដើម',
    logout: 'ចាកចេញ',
    login: 'ចូលគណនី',
    email: 'អ៊ីមែល',
    password: 'ពាក្យសម្ងាត់',
    signingIn: 'កំពុងចូល...',

    // Home
    homeSubtitle: 'ប្រព័ន្ធតាមដានការដឹកជញ្ជូនផ្ទាល់ (ភាសាខ្មែរ និង អង់គ្លេស)',
    openDemoTrack: 'បើកទំព័រតាមដានអតិថិជនសាកល្បង (#ORD-1001)',
    openDriverApp: 'ទំព័រអ្នកដឹកជញ្ជូន (ទូរស័ព្ទ)',
    openAdminPanel: 'ផ្ទាំងគ្រប់គ្រង Admin',
    demoAccounts: 'គណនីសាកល្បង',

    // Order statuses
    status_ORDER_PLACED: 'បានបញ្ជាទិញ',
    status_PREPARING: 'កំពុងរៀបចំ',
    status_PICKED_UP: 'អ្នកដឹកបានទទួល',
    status_ON_THE_WAY: 'កំពុងដឹកជញ្ជូន',
    status_DELIVERED: 'បានដឹកជញ្ជូនរួចរាល់',

    // Customer Track Page
    trackOrderTitle: 'តាមដានការដឹកជញ្ជូនរបស់អ្នក',
    etaLabel: 'ពេលវេលាមកដល់ប៉ាន់ស្មាន',
    distanceLabel: 'ចម្ងាយនៅសល់',
    mins: 'នាទី',
    km: 'គ.ម',
    storeLabel: 'ហាង',
    destinationLabel: 'អាសយដ្ឋានដឹកជញ្ជូន',
    driverLabel: 'អ្នកដឹកជញ្ជូនរបស់អ្នក',
    callDriver: 'ទូរស័ព្ទទៅអ្នកដឹក',
    noDriverYet: 'កំពុងរៀបចំចាត់ចែងអ្នកដឹកជញ្ជូន...',
    waitingForGps: 'កំពុងរង់ចាំសញ្ញា GPS ផ្ទាល់ពីអ្នកដឹកជញ្ជូន...',
    deliveredBannerTitle: 'ការដឹកជញ្ជូនបានបញ្ចប់!',
    deliveredBannerDesc:
      'ការបញ្ជាទិញរបស់អ្នកត្រូវបានប្រគល់រួចរាល់។ ដើម្បីឯកជនភាព ការតាមដាន GPS ត្រូវបានបញ្ឈប់។',
    missingTokenTitle: 'មិនអនុញ្ញាតឱ្យចូលមើល',
    missingTokenDesc:
      'ត្រូវការតំណភ្ជាប់ និងលេខសម្ងាត់ត្រឹមត្រូវ ដើម្បីមើលទីតាំងដឹកជញ្ជូននេះ។',
    orderItems: 'ព័ត៌មានការបញ្ជាទិញ',

    // Driver Page
    driverPortalTitle: 'ប្រព័ន្ធអ្នកដឹកជញ្ជូន',
    driverLoginHint: 'សូមចូលគណនីអ្នកដឹកជញ្ជូនដើម្បីផ្ញើទីតាំង GPS ផ្ទាល់។',
    assignedOrders: 'ការបញ្ជាទិញដែលបានចាត់ចែង',
    noAssignedOrders: 'មិនទាន់មានការបញ្ជាទិញសម្រាប់អ្នកនៅឡើយទេ។',
    startDelivery: 'ចាប់ផ្តើមដឹកជញ្ជូន',
    markDelivered: 'បញ្ជាក់ថាបានដឹករួច',
    gpsActive: 'កំពុងផ្ញើ GPS (រៀងរាល់ ៥ វិនាទី)',
    gpsStopped: 'GPS បានឈប់',
    gpsDeniedTitle: 'ត្រូវបានបដិសេធសិទ្ធិប្រើ GPS',
    gpsDeniedHelp:
      'សូមបើកសិទ្ធិទីតាំង (Location) ក្នុងកម្មវិធីរុករករបស់អ្នក ហើយចុចសាកល្បង GPS ម្តងទៀត។',
    gpsUnsupported: 'កម្មវិធីរុករកនេះមិនគាំទ្រ GPS ទេ។',
    retryGps: 'សាកល្បង GPS ម្តងទៀត',
    lastSent: 'ផ្ញើទីតាំងចុងក្រោយ',
    callCustomer: 'ទូរស័ព្ទទៅអតិថិជន',
    openNav: 'បើកផែនទី',

    // Admin Page
    adminTitle: 'ផ្ទាំងគ្រប់គ្រងការដឹកជញ្ជូនផ្ទាល់',
    adminLoginHint: 'សូមចូលគណនី Admin ដើម្បីមើលអ្នកដឹកជញ្ជូនទាំងអស់ និងចាត់ចែងការបញ្ជាទិញ។',
    activeDriversMap: 'អ្នកដឹកជញ្ជូនសកម្មទាំងអស់ (ផែនទីផ្ទាល់)',
    activeDriversCount: 'អ្នកដឹកជញ្ជូនសកម្ម',
    ordersList: 'បញ្ជីការបញ្ជាទិញ',
    assignDriver: 'ចាត់ចែងអ្នកដឹក',
    unassigned: 'មិនទាន់ចាត់ចែង',
    selectDriver: 'ជ្រើសរើសអ្នកដឹក...',
    assignBtn: 'ចាត់ចែង',
    createOrderBtn: 'បង្កើតការបញ្ជាទិញសាកល្បង',
    copyTrackLink: 'ចម្លងតំណតាមដាន',
    copied: 'បានចម្លង!',
    driverLastSeen: 'បច្ចុប្បន្នភាព GPS ចុងក្រោយ',
    status: 'ស្ថានភាព'
  }
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('tracking_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'km' : 'en';
      try {
        localStorage.setItem('tracking_lang', next);
      } catch {}
      return next;
    });
  };

  const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageToggle({ className = '' }) {
  const { lang, toggleLang, t } = useLanguage();
  return (
    <button
      type="button"
      onClick={toggleLang}
      className={`inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition ${className}`}
      title="Switch English / Khmer"
    >
      <span>{lang === 'en' ? '🇰🇭' : '🇺🇸'}</span>
      <span>{t('langLabel')}</span>
    </button>
  );
}
