export type SpeedCameraType =
  | 'Fixed Speed Camera'
  | 'Tunnel Speed Camera'
  | 'Average Speed Camera'
  | 'Mobile Speed Camera'
  | 'Police Speed Laser Camera';

export type RoadCategory = 'Expressway' | 'Tunnel Expressway' | 'Arterial Road';

export interface SpeedCamera {
  id: string;
  type: SpeedCameraType;
  operator: string;
  location: string;
  roadName: string;
  direction: string;
  roadCategory: RoadCategory;
  lat: number;
  lng: number;
}

export const CAMERA_TYPE_META: Record<
  SpeedCameraType,
  {
    shortLabel: string;
    colorHex: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    description: string;
  }
> = {
  'Fixed Speed Camera': {
    shortLabel: 'Fixed',
    colorHex: '#DC2626',
    bgClass: 'bg-red-50',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
    description: 'Permanent automated digital camera monitoring instantaneous vehicle speed.'
  },
  'Tunnel Speed Camera': {
    shortLabel: 'Tunnel',
    colorHex: '#4F46E5',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-200',
    description: 'LTA expressway tunnel speed camera along the KPE or MCE.'
  },
  'Average Speed Camera': {
    shortLabel: 'Average',
    colorHex: '#D97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-800',
    borderClass: 'border-amber-200',
    description: 'Measures average speed across a monitored corridor along Tanah Merah Coast Road.'
  },
  'Mobile Speed Camera': {
    shortLabel: 'Mobile',
    colorHex: '#EA580C',
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-200',
    description: 'Deployable enforcement unit positioned at high-risk road stretches.'
  },
  'Police Speed Laser Camera': {
    shortLabel: 'Laser',
    colorHex: '#7C3AED',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
    description: 'Manned Traffic Police laser speed enforcement location.'
  }
};

// Official Singapore Police Force Speed Enforcement Camera Locations (as of 7 July 2025)
// Source: https://www.police.gov.sg/Knowledge-Hub/Traffic/Traffic-Matters/Speed-Enforcement-Camera-Locations
export const SINGAPORE_SPEED_CAMERAS: SpeedCamera[] = [
  {
    "id": "fsc-1",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Ayer Rajah Expressway towards City",
    "roadName": "Ayer Rajah Expressway",
    "direction": "Towards City",
    "roadCategory": "Expressway",
    "lat": 1.298237,
    "lng": 103.781679
  },
  {
    "id": "fsc-2",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Ayer Rajah Expressway towards Jurong",
    "roadName": "Ayer Rajah Expressway",
    "direction": "Towards Jurong",
    "roadCategory": "Expressway",
    "lat": 1.298219,
    "lng": 103.781724
  },
  {
    "id": "fsc-3",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Boon Lay Way towards Commonwealth Avenue West",
    "roadName": "Boon Lay Way",
    "direction": "Towards Commonwealth Avenue West",
    "roadCategory": "Arterial Road",
    "lat": 1.344737,
    "lng": 103.725491
  },
  {
    "id": "fsc-4",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Boon Lay Way towards Jalan Boon Lay",
    "roadName": "Boon Lay Way",
    "direction": "Towards Jalan Boon Lay",
    "roadCategory": "Arterial Road",
    "lat": 1.344746,
    "lng": 103.725518
  },
  {
    "id": "fsc-5",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Bukit Batok Road towards Chua Chu Kang Road",
    "roadName": "Bukit Batok Road",
    "direction": "Towards Chua Chu Kang Road",
    "roadCategory": "Arterial Road",
    "lat": 1.360937,
    "lng": 103.740669
  },
  {
    "id": "fsc-6",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Bukit Batok Road towards Jurong Town Hall Road",
    "roadName": "Bukit Batok Road",
    "direction": "Towards Jurong Town Hall Road",
    "roadCategory": "Arterial Road",
    "lat": 1.360935,
    "lng": 103.740684
  },
  {
    "id": "fsc-7",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Bukit Timah Expressway towards Pan Island Expressway",
    "roadName": "Bukit Timah Expressway",
    "direction": "Towards Pan Island Expressway",
    "roadCategory": "Expressway",
    "lat": 1.382324,
    "lng": 103.775486
  },
  {
    "id": "fsc-8",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Bukit Timah Expressway towards Woodlands",
    "roadName": "Bukit Timah Expressway",
    "direction": "Towards Woodlands",
    "roadCategory": "Expressway",
    "lat": 1.382225,
    "lng": 103.775522
  },
  {
    "id": "fsc-9",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Holland Road towards Napier Road",
    "roadName": "Holland Road",
    "direction": "Towards Napier Road",
    "roadCategory": "Arterial Road",
    "lat": 1.307201,
    "lng": 103.811668
  },
  {
    "id": "fsc-10",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Holland Road towards Ulu Pandan Road",
    "roadName": "Holland Road",
    "direction": "Towards Ulu Pandan Road",
    "roadCategory": "Arterial Road",
    "lat": 1.307221,
    "lng": 103.811638
  },
  {
    "id": "fsc-11",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Pan Island Expressway towards East Coast Parkway",
    "roadName": "Pan Island Expressway",
    "direction": "Towards East Coast Parkway",
    "roadCategory": "Expressway",
    "lat": 1.336981,
    "lng": 103.808953
  },
  {
    "id": "fsc-12",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Pan Island Expressway towards Tuas",
    "roadName": "Pan Island Expressway",
    "direction": "Towards Tuas",
    "roadCategory": "Expressway",
    "lat": 1.336982,
    "lng": 103.808945
  },
  {
    "id": "fsc-13",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Seletar Expressway towards Bukit Timah Expressway",
    "roadName": "Seletar Expressway",
    "direction": "Towards Bukit Timah Expressway",
    "roadCategory": "Expressway",
    "lat": 1.409028,
    "lng": 103.807789
  },
  {
    "id": "fsc-14",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Seletar Expressway towards Central Expressway",
    "roadName": "Seletar Expressway",
    "direction": "Towards Central Expressway",
    "roadCategory": "Expressway",
    "lat": 1.409057,
    "lng": 103.807902
  },
  {
    "id": "fsc-15",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Upper Thomson Road towards Lornie Road",
    "roadName": "Upper Thomson Road",
    "direction": "Towards Lornie Road",
    "roadCategory": "Arterial Road",
    "lat": 1.387064,
    "lng": 103.820277
  },
  {
    "id": "fsc-16",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Upper Thomson Road towards Sembawang Road",
    "roadName": "Upper Thomson Road",
    "direction": "Towards Sembawang Road",
    "roadCategory": "Arterial Road",
    "lat": 1.386601,
    "lng": 103.820896
  },
  {
    "id": "fsc-17",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Yishun Avenue 1 towards Lentor Avenue",
    "roadName": "Yishun Avenue 1",
    "direction": "Towards Lentor Avenue",
    "roadCategory": "Arterial Road",
    "lat": 1.419921,
    "lng": 103.848225
  },
  {
    "id": "fsc-18",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Yishun Avenue 2 towards Lentor Avenue",
    "roadName": "Yishun Avenue 2",
    "direction": "Towards Lentor Avenue",
    "roadCategory": "Arterial Road",
    "lat": 1.41531,
    "lng": 103.832375
  },
  {
    "id": "fsc-19",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Yishun Avenue 2 towards Sembawang Road",
    "roadName": "Yishun Avenue 2",
    "direction": "Towards Sembawang Road",
    "roadCategory": "Arterial Road",
    "lat": 1.415298,
    "lng": 103.832285
  },
  {
    "id": "fsc-20",
    "type": "Fixed Speed Camera",
    "operator": "Traffic Police",
    "location": "Yishun Avenue 1 towards Yishun Avenue 8",
    "roadName": "Yishun Avenue 1",
    "direction": "Towards Yishun Avenue 8",
    "roadCategory": "Arterial Road",
    "lat": 1.412023,
    "lng": 103.835024
  },
  {
    "id": "lta-1",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Kallang-Paya Lebar Expressway 2.3 Km towards Tampines Expressway",
    "roadName": "Kallang-Paya Lebar Expressway 2.3 Km",
    "direction": "Towards Tampines Expressway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.3185,
    "lng": 103.87494
  },
  {
    "id": "lta-2",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Kallang-Paya Lebar Expressway 4.3 Km towards Tampines Expressway",
    "roadName": "Kallang-Paya Lebar Expressway 4.3 Km",
    "direction": "Towards Tampines Expressway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.32992,
    "lng": 103.88486
  },
  {
    "id": "lta-3",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Kallang-Paya Lebar Expressway 7.0 Km towards Tampines Expressway",
    "roadName": "Kallang-Paya Lebar Expressway 7.0 Km",
    "direction": "Towards Tampines Expressway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.34634,
    "lng": 103.89845
  },
  {
    "id": "lta-4",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Kallang-Paya Lebar Expressway 1.3 Km towards East Coast Parkway",
    "roadName": "Kallang-Paya Lebar Expressway 1.3 Km",
    "direction": "Towards East Coast Parkway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.31057,
    "lng": 103.87557
  },
  {
    "id": "lta-5",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Kallang-Paya Lebar Expressway 4.7 Km towards East Coast Parkway",
    "roadName": "Kallang-Paya Lebar Expressway 4.7 Km",
    "direction": "Towards East Coast Parkway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.33159,
    "lng": 103.88673
  },
  {
    "id": "lta-6",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Kallang-Paya Lebar Expressway 7.4 Km towards East Coast Parkway",
    "roadName": "Kallang-Paya Lebar Expressway 7.4 Km",
    "direction": "Towards East Coast Parkway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.34872,
    "lng": 103.89861
  },
  {
    "id": "lta-7",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 3.6 Km towards Kallang-Paya Lebar Expressway (Camera A)",
    "roadName": "Marina Coastal Expressway 3.6 Km",
    "direction": "Towards Kallang-Paya Lebar Expressway (Camera A)",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.27931,
    "lng": 103.87229
  },
  {
    "id": "lta-8",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 3.6 Km towards Kallang-Paya Lebar Expressway (Camera B)",
    "roadName": "Marina Coastal Expressway 3.6 Km",
    "direction": "Towards Kallang-Paya Lebar Expressway (Camera B)",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.2791,
    "lng": 103.87248
  },
  {
    "id": "lta-9",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 2.8 Km towards Ayer Rajah Expressway (Camera A)",
    "roadName": "Marina Coastal Expressway 2.8 Km",
    "direction": "Towards Ayer Rajah Expressway (Camera A)",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.27447,
    "lng": 103.86595
  },
  {
    "id": "lta-10",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 2.8 Km towards Ayer Rajah Expressway (Camera B)",
    "roadName": "Marina Coastal Expressway 2.8 Km",
    "direction": "Towards Ayer Rajah Expressway (Camera B)",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.27466,
    "lng": 103.86582
  },
  {
    "id": "lta-11",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 4.3 Km towards Ayer Rajah Expressway (Camera A)",
    "roadName": "Marina Coastal Expressway 4.3 Km",
    "direction": "Towards Ayer Rajah Expressway (Camera A)",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.28212,
    "lng": 103.87658
  },
  {
    "id": "lta-12",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 4.3 Km towards Ayer Rajah Expressway (Camera B)",
    "roadName": "Marina Coastal Expressway 4.3 Km",
    "direction": "Towards Ayer Rajah Expressway (Camera B)",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.28236,
    "lng": 103.87639
  },
  {
    "id": "lta-13",
    "type": "Tunnel Speed Camera",
    "operator": "LTA / Traffic Police",
    "location": "Marina Coastal Expressway 5.8 Km towards Ayer Rajah Expressway",
    "roadName": "Marina Coastal Expressway 5.8 Km",
    "direction": "Towards Ayer Rajah Expressway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.29409,
    "lng": 103.87581
  },
  {
    "id": "msc-1",
    "type": "Mobile Speed Camera",
    "operator": "Traffic Police",
    "location": "BKE (near LP 439) at Turf Club Ave (exit) towards Woodlands Checkpoint",
    "roadName": "BKE (near LP 439) at Turf Club Ave (exit)",
    "direction": "Towards Woodlands Checkpoint",
    "roadCategory": "Expressway",
    "lat": 1.4228408,
    "lng": 103.7710338
  },
  {
    "id": "msc-2",
    "type": "Mobile Speed Camera",
    "operator": "Traffic Police",
    "location": "Clementi Ave 6 (near LP 21) towards AYE",
    "roadName": "Clementi Ave 6 (near LP 21)",
    "direction": "Towards AYE",
    "roadCategory": "Expressway",
    "lat": 1.32753,
    "lng": 103.76426
  },
  {
    "id": "msc-3",
    "type": "Mobile Speed Camera",
    "operator": "Traffic Police",
    "location": "Seletar Link (LP 37) towards Seletar North Link",
    "roadName": "Seletar Link (LP 37)",
    "direction": "Towards Seletar North Link",
    "roadCategory": "Arterial Road",
    "lat": 1.40764,
    "lng": 103.88511
  },
  {
    "id": "msc-4",
    "type": "Mobile Speed Camera",
    "operator": "Traffic Police",
    "location": "Sengkang West Road (Lp 41) towards Seletar Rd",
    "roadName": "Sengkang West Road (Lp 41)",
    "direction": "Towards Seletar Rd",
    "roadCategory": "Arterial Road",
    "lat": 1.3945392,
    "lng": 103.8691929
  },
  {
    "id": "msc-5",
    "type": "Mobile Speed Camera",
    "operator": "Traffic Police",
    "location": "Upper Changi Road East (near L/P 82F) towards Simei Rd",
    "roadName": "Upper Changi Road East (near L/P 82F)",
    "direction": "Towards Simei Rd",
    "roadCategory": "Arterial Road",
    "lat": 1.345757,
    "lng": 103.962857
  },
  {
    "id": "asc-1",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A towards Aviation Park Road (Point 1)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A",
    "direction": "Towards Aviation Park Road (Point 1)",
    "roadCategory": "Arterial Road",
    "lat": 1.31955,
    "lng": 104.016
  },
  {
    "id": "asc-2",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A towards Aviation Park Road (Point 2)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A",
    "direction": "Towards Aviation Park Road (Point 2)",
    "roadCategory": "Arterial Road",
    "lat": 1.31956,
    "lng": 104.016
  },
  {
    "id": "asc-3",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A towards Aviation Park Road (Point 3)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A",
    "direction": "Towards Aviation Park Road (Point 3)",
    "roadCategory": "Arterial Road",
    "lat": 1.33557,
    "lng": 104.023
  },
  {
    "id": "asc-4",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A towards Aviation Park Road (Point 4)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A",
    "direction": "Towards Aviation Park Road (Point 4)",
    "roadCategory": "Arterial Road",
    "lat": 1.33556,
    "lng": 104.023
  },
  {
    "id": "asc-5",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A towards Aviation Park Road (Point 5)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A",
    "direction": "Towards Aviation Park Road (Point 5)",
    "roadCategory": "Arterial Road",
    "lat": 1.34912,
    "lng": 104.029
  },
  {
    "id": "asc-6",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A towards Aviation Park Road (Point 6)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 361A and Lamp Post 504A",
    "direction": "Towards Aviation Park Road (Point 6)",
    "roadCategory": "Arterial Road",
    "lat": 1.34909,
    "lng": 104.029
  },
  {
    "id": "asc-7",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361 towards East Coast Parkway (Point 1)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361",
    "direction": "Towards East Coast Parkway (Point 1)",
    "roadCategory": "Arterial Road",
    "lat": 1.31964,
    "lng": 104.016
  },
  {
    "id": "asc-8",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361 towards East Coast Parkway (Point 2)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361",
    "direction": "Towards East Coast Parkway (Point 2)",
    "roadCategory": "Arterial Road",
    "lat": 1.31948,
    "lng": 104.016
  },
  {
    "id": "asc-9",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361 towards East Coast Parkway (Point 3)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361",
    "direction": "Towards East Coast Parkway (Point 3)",
    "roadCategory": "Arterial Road",
    "lat": 1.334675,
    "lng": 104.023
  },
  {
    "id": "asc-10",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361 towards East Coast Parkway (Point 4)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361",
    "direction": "Towards East Coast Parkway (Point 4)",
    "roadCategory": "Arterial Road",
    "lat": 1.334674,
    "lng": 104.023
  },
  {
    "id": "asc-11",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361 towards East Coast Parkway (Point 5)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361",
    "direction": "Towards East Coast Parkway (Point 5)",
    "roadCategory": "Arterial Road",
    "lat": 1.34914,
    "lng": 104.029
  },
  {
    "id": "asc-12",
    "type": "Average Speed Camera",
    "operator": "Traffic Police",
    "location": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361 towards East Coast Parkway (Point 6)",
    "roadName": "Tanah Merah Coast Road between Lamp Post 504 and Lamp Post 361",
    "direction": "Towards East Coast Parkway (Point 6)",
    "roadCategory": "Arterial Road",
    "lat": 1.34908,
    "lng": 104.029
  },
  {
    "id": "pslc-1",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Aviation Park Road Towards Nicoll Drive",
    "roadName": "Aviation Park Road",
    "direction": "Towards Nicoll Drive",
    "roadCategory": "Arterial Road",
    "lat": 1.36299,
    "lng": 104.020575
  },
  {
    "id": "pslc-2",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Ayer Rajah Expressway (22 km) Towards Marina Coastal Expressway",
    "roadName": "Ayer Rajah Expressway (22 km)",
    "direction": "Towards Marina Coastal Expressway",
    "roadCategory": "Tunnel Expressway",
    "lat": 1.322029,
    "lng": 103.670658
  },
  {
    "id": "pslc-3",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Ayer Rajah Expressway (22 km) Towards Tuas",
    "roadName": "Ayer Rajah Expressway (22 km)",
    "direction": "Towards Tuas",
    "roadCategory": "Expressway",
    "lat": 1.322029,
    "lng": 103.670658
  },
  {
    "id": "pslc-4",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Braddell Road Towards Bartley Road",
    "roadName": "Braddell Road",
    "direction": "Towards Bartley Road",
    "roadCategory": "Arterial Road",
    "lat": 1.343238,
    "lng": 103.855579
  },
  {
    "id": "pslc-5",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Braddell Road Towards Lornie Road",
    "roadName": "Braddell Road",
    "direction": "Towards Lornie Road",
    "roadCategory": "Arterial Road",
    "lat": 1.343716,
    "lng": 103.850741
  },
  {
    "id": "pslc-6",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Bukit Timah Expressway (1.5 km) Towards Pan Island Expressway",
    "roadName": "Bukit Timah Expressway (1.5 km)",
    "direction": "Towards Pan Island Expressway",
    "roadCategory": "Expressway",
    "lat": 1.356713,
    "lng": 103.783556
  },
  {
    "id": "pslc-7",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Bukit Timah Expressway (1.5 km) Towards Woodlands Checkpoint",
    "roadName": "Bukit Timah Expressway (1.5 km)",
    "direction": "Towards Woodlands Checkpoint",
    "roadCategory": "Expressway",
    "lat": 1.356713,
    "lng": 103.783556
  },
  {
    "id": "pslc-8",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Bukit Timah Rd L/P 105 Towards Upper Bukit Timah Rd",
    "roadName": "Bukit Timah Rd L/P 105",
    "direction": "Towards Upper Bukit Timah Rd",
    "roadCategory": "Arterial Road",
    "lat": 1.319268,
    "lng": 103.829233
  },
  {
    "id": "pslc-9",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Central Expressway (12 km) Towards Ayer Rajah Expressway",
    "roadName": "Central Expressway (12 km)",
    "direction": "Towards Ayer Rajah Expressway",
    "roadCategory": "Expressway",
    "lat": 1.361815,
    "lng": 103.858731
  },
  {
    "id": "pslc-10",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Central Expressway (12 km) Towards Seletar Expressway",
    "roadName": "Central Expressway (12 km)",
    "direction": "Towards Seletar Expressway",
    "roadCategory": "Expressway",
    "lat": 1.361815,
    "lng": 103.858731
  },
  {
    "id": "pslc-11",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Clementi Avenue 6 Towards Ayer Rajah Expressway",
    "roadName": "Clementi Avenue 6",
    "direction": "Towards Ayer Rajah Expressway",
    "roadCategory": "Expressway",
    "lat": 1.320823,
    "lng": 103.763832
  },
  {
    "id": "pslc-12",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Clementi Avenue 6 Towards Pan Island Expressway",
    "roadName": "Clementi Avenue 6",
    "direction": "Towards Pan Island Expressway",
    "roadCategory": "Expressway",
    "lat": 1.320823,
    "lng": 103.763832
  },
  {
    "id": "pslc-13",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Commonwealth Avenue West Towards Boon Lay Way",
    "roadName": "Commonwealth Avenue West",
    "direction": "Towards Boon Lay Way",
    "roadCategory": "Arterial Road",
    "lat": 1.311354,
    "lng": 103.778325
  },
  {
    "id": "pslc-14",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Commonwealth Avenue West Towards Commonwealth Avenue",
    "roadName": "Commonwealth Avenue West",
    "direction": "Towards Commonwealth Avenue",
    "roadCategory": "Arterial Road",
    "lat": 1.311663,
    "lng": 103.778537
  },
  {
    "id": "pslc-15",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "East Coast Parkway (9 km) Towards Changi Airport",
    "roadName": "East Coast Parkway (9 km)",
    "direction": "Towards Changi Airport",
    "roadCategory": "Arterial Road",
    "lat": 1.303838,
    "lng": 103.918697
  },
  {
    "id": "pslc-16",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "East Coast Parkway (9 km) Towards Sheares Avenue",
    "roadName": "East Coast Parkway (9 km)",
    "direction": "Towards Sheares Avenue",
    "roadCategory": "Arterial Road",
    "lat": 1.303838,
    "lng": 103.918697
  },
  {
    "id": "pslc-17",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Jalan Buroh Towards Pioneer Road",
    "roadName": "Jalan Buroh",
    "direction": "Towards Pioneer Road",
    "roadCategory": "Arterial Road",
    "lat": 1.314275,
    "lng": 103.712791
  },
  {
    "id": "pslc-18",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Kranji Expressway (3.5 km) Towards BKE",
    "roadName": "Kranji Expressway (3.5 km)",
    "direction": "Towards BKE",
    "roadCategory": "Expressway",
    "lat": 1.388022,
    "lng": 103.743225
  },
  {
    "id": "pslc-19",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Kranji Expressway (3.5 km) Towards Pan Island Expressway",
    "roadName": "Kranji Expressway (3.5 km)",
    "direction": "Towards Pan Island Expressway",
    "roadCategory": "Expressway",
    "lat": 1.388022,
    "lng": 103.743225
  },
  {
    "id": "pslc-20",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Lornie Road Towards Adam Road",
    "roadName": "Lornie Road",
    "direction": "Towards Adam Road",
    "roadCategory": "Arterial Road",
    "lat": 1.342575,
    "lng": 103.837557
  },
  {
    "id": "pslc-21",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Lornie Road Towards Braddell Road",
    "roadName": "Lornie Road",
    "direction": "Towards Braddell Road",
    "roadCategory": "Arterial Road",
    "lat": 1.342575,
    "lng": 103.837557
  },
  {
    "id": "pslc-22",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Mandai Road Towards Mandai Avenue",
    "roadName": "Mandai Road",
    "direction": "Towards Mandai Avenue",
    "roadCategory": "Arterial Road",
    "lat": 1.412606,
    "lng": 103.788503
  },
  {
    "id": "pslc-23",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Mandai Road Towards Woodlands Road",
    "roadName": "Mandai Road",
    "direction": "Towards Woodlands Road",
    "roadCategory": "Arterial Road",
    "lat": 1.412411,
    "lng": 103.788858
  },
  {
    "id": "pslc-24",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Nicoll Highway Towards Esplanade Drive",
    "roadName": "Nicoll Highway",
    "direction": "Towards Esplanade Drive",
    "roadCategory": "Arterial Road",
    "lat": 1.300694,
    "lng": 103.863207
  },
  {
    "id": "pslc-25",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Nicoll Highway Towards Guillemard Road",
    "roadName": "Nicoll Highway",
    "direction": "Towards Guillemard Road",
    "roadCategory": "Arterial Road",
    "lat": 1.300694,
    "lng": 103.863207
  },
  {
    "id": "pslc-26",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Pan Island Expressway (10 km) Towards Changi Airport",
    "roadName": "Pan Island Expressway (10 km)",
    "direction": "Towards Changi Airport",
    "roadCategory": "Expressway",
    "lat": 1.325335,
    "lng": 103.902437
  },
  {
    "id": "pslc-27",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Pan Island Expressway (10 km) Towards Tuas",
    "roadName": "Pan Island Expressway (10 km)",
    "direction": "Towards Tuas",
    "roadCategory": "Expressway",
    "lat": 1.325335,
    "lng": 103.902437
  },
  {
    "id": "pslc-28",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Pan Island Expressway (17 km) Towards Changi Airport",
    "roadName": "Pan Island Expressway (17 km)",
    "direction": "Towards Changi Airport",
    "roadCategory": "Expressway",
    "lat": 1.329619,
    "lng": 103.84447
  },
  {
    "id": "pslc-29",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Pan Island Expressway (17 km) Towards Tuas",
    "roadName": "Pan Island Expressway (17 km)",
    "direction": "Towards Tuas",
    "roadCategory": "Expressway",
    "lat": 1.329619,
    "lng": 103.84447
  },
  {
    "id": "pslc-30",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Pan Island Expressway (38.5 km) Towards Changi Airport",
    "roadName": "Pan Island Expressway (38.5 km)",
    "direction": "Towards Changi Airport",
    "roadCategory": "Expressway",
    "lat": 1.342927,
    "lng": 103.686432
  },
  {
    "id": "pslc-31",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Pan Island Expressway (38.5 km) Towards Tuas",
    "roadName": "Pan Island Expressway (38.5 km)",
    "direction": "Towards Tuas",
    "roadCategory": "Expressway",
    "lat": 1.342927,
    "lng": 103.686432
  },
  {
    "id": "pslc-32",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Sengkang West Way (Lamp-Post 179) Towards Sengkang East Way",
    "roadName": "Sengkang West Way (Lamp-Post 179)",
    "direction": "Towards Sengkang East Way",
    "roadCategory": "Arterial Road",
    "lat": 1.395678,
    "lng": 103.87994
  },
  {
    "id": "pslc-33",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Sengkang West Way (Lamp-Post 182) Towards Seletar West Road 3",
    "roadName": "Sengkang West Way (Lamp-Post 182)",
    "direction": "Towards Seletar West Road 3",
    "roadCategory": "Arterial Road",
    "lat": 1.395678,
    "lng": 103.87994
  },
  {
    "id": "pslc-34",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Avenue 10 Towards Bartley Road East",
    "roadName": "Tampines Avenue 10",
    "direction": "Towards Bartley Road East",
    "roadCategory": "Arterial Road",
    "lat": 1.362451,
    "lng": 103.930999
  },
  {
    "id": "pslc-35",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Avenue 10 Towards Tampines Expressway",
    "roadName": "Tampines Avenue 10",
    "direction": "Towards Tampines Expressway",
    "roadCategory": "Expressway",
    "lat": 1.353712,
    "lng": 103.927684
  },
  {
    "id": "pslc-36",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Avenue 5 Towards Simei Avenue",
    "roadName": "Tampines Avenue 5",
    "direction": "Towards Simei Avenue",
    "roadCategory": "Arterial Road",
    "lat": 1.348435,
    "lng": 103.942033
  },
  {
    "id": "pslc-37",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Avenue 5 Towards Tampines Industrial Avenue 3",
    "roadName": "Tampines Avenue 5",
    "direction": "Towards Tampines Industrial Avenue 3",
    "roadCategory": "Arterial Road",
    "lat": 1.348413,
    "lng": 103.941928
  },
  {
    "id": "pslc-38",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Expressway (12.5 km) Towards Pan Island Expressway",
    "roadName": "Tampines Expressway (12.5 km)",
    "direction": "Towards Pan Island Expressway",
    "roadCategory": "Expressway",
    "lat": 1.401145,
    "lng": 103.872365
  },
  {
    "id": "pslc-39",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Expressway (12.5 km) Towards Seletar Expressway",
    "roadName": "Tampines Expressway (12.5 km)",
    "direction": "Towards Seletar Expressway",
    "roadCategory": "Expressway",
    "lat": 1.401145,
    "lng": 103.872365
  },
  {
    "id": "pslc-40",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Expressway (8 km) Towards Pan Island Expressway",
    "roadName": "Tampines Expressway (8 km)",
    "direction": "Towards Pan Island Expressway",
    "roadCategory": "Expressway",
    "lat": 1.391584,
    "lng": 103.909466
  },
  {
    "id": "pslc-41",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Tampines Expressway (8 km) Towards Seletar Expressway",
    "roadName": "Tampines Expressway (8 km)",
    "direction": "Towards Seletar Expressway",
    "roadCategory": "Expressway",
    "lat": 1.391584,
    "lng": 103.909466
  },
  {
    "id": "pslc-42",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Upper Thomson Road Towards Lornie Road",
    "roadName": "Upper Thomson Road",
    "direction": "Towards Lornie Road",
    "roadCategory": "Arterial Road",
    "lat": 1.363819,
    "lng": 103.828051
  },
  {
    "id": "pslc-43",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Upper Thomson Road Towards Sembawang Road",
    "roadName": "Upper Thomson Road",
    "direction": "Towards Sembawang Road",
    "roadCategory": "Arterial Road",
    "lat": 1.363819,
    "lng": 103.828051
  },
  {
    "id": "pslc-44",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "West Coast Highway Towards Jalan Buroh",
    "roadName": "West Coast Highway",
    "direction": "Towards Jalan Buroh",
    "roadCategory": "Arterial Road",
    "lat": 1.289308,
    "lng": 103.773418
  },
  {
    "id": "pslc-45",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "West Coast Highway Towards Jalan Buroh",
    "roadName": "West Coast Highway",
    "direction": "Towards Jalan Buroh",
    "roadCategory": "Arterial Road",
    "lat": 1.301656,
    "lng": 103.762136
  },
  {
    "id": "pslc-46",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "West Coast Highway Towards Pasir Panjang Road",
    "roadName": "West Coast Highway",
    "direction": "Towards Pasir Panjang Road",
    "roadCategory": "Arterial Road",
    "lat": 1.289308,
    "lng": 103.773418
  },
  {
    "id": "pslc-47",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "West Coast Highway Towards Pasir Panjang Road",
    "roadName": "West Coast Highway",
    "direction": "Towards Pasir Panjang Road",
    "roadCategory": "Arterial Road",
    "lat": 1.301713,
    "lng": 103.762249
  },
  {
    "id": "pslc-48",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Woodlands Avenue 12 Towards Woodlands Avenue 10",
    "roadName": "Woodlands Avenue 12",
    "direction": "Towards Woodlands Avenue 10",
    "roadCategory": "Arterial Road",
    "lat": 1.436269,
    "lng": 103.80695
  },
  {
    "id": "pslc-49",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Woodlands Avenue 2 Towards Riverside Road",
    "roadName": "Woodlands Avenue 2",
    "direction": "Towards Riverside Road",
    "roadCategory": "Arterial Road",
    "lat": 1.430453,
    "lng": 103.787296
  },
  {
    "id": "pslc-50",
    "type": "Police Speed Laser Camera",
    "operator": "Traffic Police (Manned)",
    "location": "Woodlands Avenue 2 Towards Seletar Expressway",
    "roadName": "Woodlands Avenue 2",
    "direction": "Towards Seletar Expressway",
    "roadCategory": "Expressway",
    "lat": 1.43043,
    "lng": 103.787411
  }
];
