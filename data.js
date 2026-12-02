window.DatumData = {
  finishes: {
    titanium: {
      id: 'titanium',
      name: 'Brushed Titanium',
      code: 'TI5',
      price: 0,
      sub: 'Bead-blasted Ti-6Al-4V',
      bodyTop: '#d7dade',
      bodyMid: '#b5b9c0',
      bodyBot: '#8b9099',
      bevel: '#eff1f5',
      island: '#17191d',
      screw: '#666b74',
      dial: '#c9cdd4',
      switchColor: '#c6b89e',
      engraving: 'rgba(18, 20, 24, 0.52)'
    },
    slate: {
      id: 'slate',
      name: 'Matte Slate',
      code: 'SLT',
      price: 40,
      sub: 'DLC carbon finish',
      bodyTop: '#2e3138',
      bodyMid: '#1d1f24',
      bodyBot: '#131518',
      bevel: '#4e535e',
      island: '#0e0f12',
      screw: '#575c68',
      dial: '#3f434c',
      switchColor: '#c6b89e',
      engraving: 'rgba(235, 237, 240, 0.34)'
    },
    ceramic: {
      id: 'ceramic',
      name: 'Warm Ceramic',
      code: 'CRM',
      price: 70,
      sub: 'Zirconia composite back',
      bodyTop: '#dfd9ce',
      bodyMid: '#c6bfb2',
      bodyBot: '#9f988b',
      bevel: '#f2eee6',
      island: '#18181a',
      screw: '#69655d',
      dial: '#d2cabd',
      switchColor: '#8f6c4a',
      engraving: 'rgba(26, 24, 20, 0.5)'
    }
  },

  storageTiers: [
    { id: '256', label: '256 GB', full: '256GB / 12GB', price: 890, sub: '12GB LPDDR5X · UFS 4.0' },
    { id: '512', label: '512 GB', full: '512GB / 16GB', price: 990, sub: '16GB LPDDR5X · UFS 4.0' },
    { id: '1tb', label: '1 TB', full: '1TB / 16GB', price: 1140, sub: '16GB LPDDR5X · RAW archive' }
  ],

  addons: [
    { id: 'dock', name: 'Machined Brass Charging Dock', desc: '420g weighted desk cradle with 45W magnetic alignment', price: 85 },
    { id: 'nd8', name: 'Sapphire ND8 Bayonet Filter', desc: '3-stop optical glass magnetic filter for 35mm and 85mm primes', price: 55 },
    { id: 'cable', name: 'Braided USB4 40Gbps Cable', desc: '2.0m Kevlar-jacketed cable supporting 100W PD and DisplayPort', price: 25 }
  ],


  workloads: [
    {
      id: 'raw',
      title: '4K60 14-bit RAW Capture',
      tag: 'Optical ISP + Dual Sensor',
      status: 'Sustained · Zero Frame Drops',
      runtime: '7.4 hrs',
      temp: '37.8 °C',
      watts: '4.6 W',
      refresh: '60 Hz LTPO',
      headroom: 74,
      efficiency: 86,
      note: 'Dedicated optical ISP offloads debayering from the main CPU cores, keeping rail surface temperatures under 38°C during continuous 4K60 DNG recording.'
    },
    {
      id: 'gaming',
      title: '120fps 3D Workload',
      tag: 'Sustained GPU Load',
      status: '99.4% Frame Stability',
      runtime: '6.2 hrs',
      temp: '39.6 °C',
      watts: '5.8 W',
      refresh: '120 Hz Locked',
      headroom: 64,
      efficiency: 81,
      note: 'Heat spreads evenly across the 4,820 mm2 vapor chamber into the bead-blasted titanium frame rather than pooling beneath your fingertips.'
    },
    {
      id: 'field',
      title: '5G Navigation + Stills',
      tag: 'Mixed Field Day',
      status: 'All-Day Reserve',
      runtime: '16.5 hrs',
      temp: '31.2 °C',
      watts: '1.9 W',
      refresh: '1–120 Hz Adaptive',
      headroom: 92,
      efficiency: 94,
      note: 'LTPO drops to 1 Hz on static map views while the rear e-paper window handles route waypoints and notifications without waking the OLED.'
    },
    {
      id: 'eink',
      title: 'Face-Down E-Ink Mode',
      tag: 'Zero-Watt Static Display',
      status: 'Ultra-Low Standby',
      runtime: '11.5 days',
      temp: '25.4 °C',
      watts: '0.08 W',
      refresh: '0 Hz E-Paper',
      headroom: 99,
      efficiency: 98,
      note: 'With the hardware bus switch engaged and the OLED asleep, the rear 300 PPI e-ink strip holds your schedule or transit pass using zero display power.'
    }
  ],

  specs: [
    { cat: 'chassis', group: 'Chassis', param: 'Enclosure', val: 'CNC Grade 5 Titanium (Ti-6Al-4V) unibody, bead-blasted finish' },
    { cat: 'chassis', group: 'Chassis', param: 'Dimensions & Mass', val: '154.2 x 73.4 x 7.9 mm · 188 g · ±0.02 mm tolerance' },
    { cat: 'chassis', group: 'Chassis', param: 'Physical Controls', val: '24-detent knurled aluminum dial · Recessed PCB bus disconnect switch' },
    { cat: 'chassis', group: 'Chassis', param: 'Repairability', val: '4 exposed Torx T3 fasteners · Pull-tab battery and modular display connector' },
    { cat: 'optics', group: 'Optics', param: '35mm Wide Prime', val: '50 MP 1/1.28-inch stacked CMOS · 6-blade mechanical iris (f/1.4 – f/4.0)' },
    { cat: 'optics', group: 'Optics', param: '85mm Portrait Prime', val: '50 MP 1/1.56-inch floating lens · f/2.0 · OIS · 14-bit DNG RAW' },
    { cat: 'optics', group: 'Optics', param: 'Front Camera', val: '24 MP fixed-focus wide · Sapphire glass cover' },
    { cat: 'silicon', group: 'Display & Silicon', param: 'Front Panel', val: '6.44-inch flat LTPO OLED · 1–144 Hz · 2,600 nits peak · 2,160 Hz PWM' },
    { cat: 'silicon', group: 'Display & Silicon', param: 'Rear Secondary Panel', val: '1.9-inch 300 PPI monochrome E-Ink telemetry window · 0 mW static hold' },
    { cat: 'silicon', group: 'Display & Silicon', param: 'System on Chip', val: 'Datum D1-Core (3nm) · 10-core CPU · Hardware 14-bit optical ISP' },
    { cat: 'silicon', group: 'Display & Silicon', param: 'Cooling', val: '4,820 mm2 sintered copper vapor chamber bonded to titanium rail' },
    { cat: 'power', group: 'Power & OS', param: 'Battery', val: '5,800 mAh dual-stacked Silicon-Carbon · 1,600 cycles to 85% health' },
    { cat: 'power', group: 'Power & OS', param: 'Ports & Charging', val: 'USB4 40Gbps · 65W USB-PD · 45W magnetic brass dock' },
    { cat: 'power', group: 'Power & OS', param: 'Software', val: 'Datum OS 1.0 · Zero telemetry · Unlocked bootloader · 7 years security patches' }
  ]
};
