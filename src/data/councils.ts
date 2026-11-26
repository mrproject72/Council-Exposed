export interface Council {
  id: string;
  ladCode: string;
  name: string;
  type: 'unitary' | 'district' | 'borough' | 'city' | 'county' | 'metropolitan';
  region: string;
  mp: string;
  mpParty: string;
  constituency: string;
  population: number;
  councilTax: {
    bandD: number;
    previousYear: number;
    percentageChange: number;
  };
  budget: {
    total: number;
    categories: { name: string; amount: number; percentage: number }[];
  };
  issues: {
    total: number;
    critical: number;
    major: number;
    moderate: number;
    minor: number;
  };
  coordinates: [number, number];
  boundaryCenter: [number, number];
}

export const councils: Council[] = [
  {
    id: "birmingham",
    ladCode: "E08000025",
    name: "Birmingham City Council",
    type: "metropolitan",
    region: "West Midlands",
    mp: "Preet Kaur Gill",
    mpParty: "Labour",
    constituency: "Birmingham Edgbaston",
    population: 1144900,
    councilTax: { bandD: 2130, previousYear: 2016, percentageChange: 5.65 },
    budget: {
      total: 3300000000,
      categories: [
        { name: "Adult Social Care", amount: 825000000, percentage: 25 },
        { name: "Children's Services", amount: 660000000, percentage: 20 },
        { name: "Highways & Transport", amount: 396000000, percentage: 12 },
        { name: "Housing", amount: 330000000, percentage: 10 },
        { name: "Education", amount: 297000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 198000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 165000000, percentage: 5 },
        { name: "Other Services", amount: 429000000, percentage: 13 }
      ]
    },
    issues: { total: 847, critical: 89, major: 203, moderate: 312, minor: 243 },
    coordinates: [52.4862, -1.8904],
    boundaryCenter: [52.4862, -1.8904]
  },
  {
    id: "manchester",
    ladCode: "E08000003",
    name: "Manchester City Council",
    type: "metropolitan",
    region: "Greater Manchester",
    mp: "Afzal Khan",
    mpParty: "Labour",
    constituency: "Manchester Rusholme",
    population: 552000,
    councilTax: { bandD: 2045, previousYear: 1942, percentageChange: 5.30 },
    budget: {
      total: 1800000000,
      categories: [
        { name: "Adult Social Care", amount: 450000000, percentage: 25 },
        { name: "Children's Services", amount: 360000000, percentage: 20 },
        { name: "Highways & Transport", amount: 216000000, percentage: 12 },
        { name: "Housing", amount: 180000000, percentage: 10 },
        { name: "Education", amount: 162000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 108000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 90000000, percentage: 5 },
        { name: "Other Services", amount: 234000000, percentage: 13 }
      ]
    },
    issues: { total: 623, critical: 67, major: 156, moderate: 234, minor: 166 },
    coordinates: [53.4808, -2.2426],
    boundaryCenter: [53.4808, -2.2426]
  },
  {
    id: "leeds",
    ladCode: "E08000035",
    name: "Leeds City Council",
    type: "metropolitan",
    region: "West Yorkshire",
    mp: "Richard Tice",
    mpParty: "Reform UK",
    constituency: "Leeds North West",
    population: 812000,
    councilTax: { bandD: 1967, previousYear: 1872, percentageChange: 5.07 },
    budget: {
      total: 1500000000,
      categories: [
        { name: "Adult Social Care", amount: 375000000, percentage: 25 },
        { name: "Children's Services", amount: 300000000, percentage: 20 },
        { name: "Highways & Transport", amount: 180000000, percentage: 12 },
        { name: "Housing", amount: 150000000, percentage: 10 },
        { name: "Education", amount: 135000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 90000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 75000000, percentage: 5 },
        { name: "Other Services", amount: 195000000, percentage: 13 }
      ]
    },
    issues: { total: 412, critical: 34, major: 98, moderate: 167, minor: 113 },
    coordinates: [53.8008, -1.5491],
    boundaryCenter: [53.8008, -1.5491]
  },
  {
    id: "liverpool",
    ladCode: "E08000012",
    name: "Liverpool City Council",
    type: "metropolitan",
    region: "Merseyside",
    mp: "Kim Johnson",
    mpParty: "Labour",
    constituency: "Liverpool Riverside",
    population: 496700,
    councilTax: { bandD: 2144, previousYear: 2024, percentageChange: 5.93 },
    budget: {
      total: 1200000000,
      categories: [
        { name: "Adult Social Care", amount: 300000000, percentage: 25 },
        { name: "Children's Services", amount: 240000000, percentage: 20 },
        { name: "Highways & Transport", amount: 144000000, percentage: 12 },
        { name: "Housing", amount: 120000000, percentage: 10 },
        { name: "Education", amount: 108000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 72000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 60000000, percentage: 5 },
        { name: "Other Services", amount: 156000000, percentage: 13 }
      ]
    },
    issues: { total: 534, critical: 56, major: 134, moderate: 198, minor: 146 },
    coordinates: [53.4084, -2.9916],
    boundaryCenter: [53.4084, -2.9916]
  },
  {
    id: "bristol",
    ladCode: "E06000023",
    name: "Bristol City Council",
    type: "unitary",
    region: "South West",
    mp: "Carla Denyer",
    mpParty: "Green",
    constituency: "Bristol Central",
    population: 472400,
    councilTax: { bandD: 1892, previousYear: 1798, percentageChange: 5.23 },
    budget: {
      total: 950000000,
      categories: [
        { name: "Adult Social Care", amount: 237500000, percentage: 25 },
        { name: "Children's Services", amount: 190000000, percentage: 20 },
        { name: "Highways & Transport", amount: 114000000, percentage: 12 },
        { name: "Housing", amount: 95000000, percentage: 10 },
        { name: "Education", amount: 85500000, percentage: 9 },
        { name: "Waste & Recycling", amount: 57000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 47500000, percentage: 5 },
        { name: "Other Services", amount: 123500000, percentage: 13 }
      ]
    },
    issues: { total: 389, critical: 28, major: 87, moderate: 156, minor: 118 },
    coordinates: [51.4545, -2.5879],
    boundaryCenter: [51.4545, -2.5879]
  },
  {
    id: "sheffield",
    ladCode: "E08000019",
    name: "Sheffield City Council",
    type: "metropolitan",
    region: "South Yorkshire",
    mp: "Clive Betts",
    mpParty: "Labour",
    constituency: "Sheffield South East",
    population: 556500,
    councilTax: { bandD: 1876, previousYear: 1785, percentageChange: 5.10 },
    budget: {
      total: 1100000000,
      categories: [
        { name: "Adult Social Care", amount: 275000000, percentage: 25 },
        { name: "Children's Services", amount: 220000000, percentage: 20 },
        { name: "Highways & Transport", amount: 132000000, percentage: 12 },
        { name: "Housing", amount: 110000000, percentage: 10 },
        { name: "Education", amount: 99000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 66000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 55000000, percentage: 5 },
        { name: "Other Services", amount: 143000000, percentage: 13 }
      ]
    },
    issues: { total: 298, critical: 22, major: 71, moderate: 123, minor: 82 },
    coordinates: [53.3811, -1.4701],
    boundaryCenter: [53.3811, -1.4701]
  },
  {
    id: "newcastle",
    ladCode: "E08000021",
    name: "Newcastle City Council",
    type: "metropolitan",
    region: "Tyne and Wear",
    mp: "Mary Kelly Foy",
    mpParty: "Labour",
    constituency: "City of Durham",
    population: 302800,
    councilTax: { bandD: 2023, previousYear: 1918, percentageChange: 5.47 },
    budget: {
      total: 800000000,
      categories: [
        { name: "Adult Social Care", amount: 200000000, percentage: 25 },
        { name: "Children's Services", amount: 160000000, percentage: 20 },
        { name: "Highways & Transport", amount: 96000000, percentage: 12 },
        { name: "Housing", amount: 80000000, percentage: 10 },
        { name: "Education", amount: 72000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 48000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 40000000, percentage: 5 },
        { name: "Other Services", amount: 104000000, percentage: 13 }
      ]
    },
    issues: { total: 267, critical: 19, major: 64, moderate: 108, minor: 76 },
    coordinates: [54.9783, -1.6178],
    boundaryCenter: [54.9783, -1.6178]
  },
  {
    id: "nottingham",
    ladCode: "E06000018",
    name: "Nottingham City Council",
    type: "unitary",
    region: "East Midlands",
    mp: "Meg Gummer",
    mpParty: "Labour",
    constituency: "Nottingham South",
    population: 332900,
    councilTax: { bandD: 1934, previousYear: 1832, percentageChange: 5.57 },
    budget: {
      total: 750000000,
      categories: [
        { name: "Adult Social Care", amount: 187500000, percentage: 25 },
        { name: "Children's Services", amount: 150000000, percentage: 20 },
        { name: "Highways & Transport", amount: 90000000, percentage: 12 },
        { name: "Housing", amount: 75000000, percentage: 10 },
        { name: "Education", amount: 67500000, percentage: 9 },
        { name: "Waste & Recycling", amount: 45000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 37500000, percentage: 5 },
        { name: "Other Services", amount: 97500000, percentage: 13 }
      ]
    },
    issues: { total: 345, critical: 31, major: 82, moderate: 138, minor: 94 },
    coordinates: [52.9548, -1.1581],
    boundaryCenter: [52.9548, -1.1581]
  },
  {
    id: "leicester",
    ladCode: "E06000016",
    name: "Leicester City Council",
    type: "unitary",
    region: "East Midlands",
    mp: "Shockat Adam",
    mpParty: "Independent",
    constituency: "Leicester South",
    population: 368600,
    councilTax: { bandD: 1856, previousYear: 1760, percentageChange: 5.45 },
    budget: {
      total: 700000000,
      categories: [
        { name: "Adult Social Care", amount: 175000000, percentage: 25 },
        { name: "Children's Services", amount: 140000000, percentage: 20 },
        { name: "Highways & Transport", amount: 84000000, percentage: 12 },
        { name: "Housing", amount: 70000000, percentage: 10 },
        { name: "Education", amount: 63000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 42000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 35000000, percentage: 5 },
        { name: "Other Services", amount: 91000000, percentage: 13 }
      ]
    },
    issues: { total: 278, critical: 24, major: 67, moderate: 112, minor: 75 },
    coordinates: [52.6369, -1.1398],
    boundaryCenter: [52.6369, -1.1398]
  },
  {
    id: "brighton",
    ladCode: "E06000043",
    name: "Brighton & Hove City Council",
    type: "unitary",
    region: "South East",
    mp: "Siân Berry",
    mpParty: "Green",
    constituency: "Brighton Pavilion",
    population: 290900,
    councilTax: { bandD: 2067, previousYear: 1956, percentageChange: 5.67 },
    budget: {
      total: 650000000,
      categories: [
        { name: "Adult Social Care", amount: 162500000, percentage: 25 },
        { name: "Children's Services", amount: 130000000, percentage: 20 },
        { name: "Highways & Transport", amount: 78000000, percentage: 12 },
        { name: "Housing", amount: 65000000, percentage: 10 },
        { name: "Education", amount: 58500000, percentage: 9 },
        { name: "Waste & Recycling", amount: 39000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 32500000, percentage: 5 },
        { name: "Other Services", amount: 84500000, percentage: 13 }
      ]
    },
    issues: { total: 312, critical: 27, major: 74, moderate: 125, minor: 86 },
    coordinates: [50.8225, -0.1372],
    boundaryCenter: [50.8225, -0.1372]
  },
  {
    id: "southampton",
    ladCode: "E06000045",
    name: "Southampton City Council",
    type: "unitary",
    region: "South East",
    mp: "Darren Paffey",
    mpParty: "Labour",
    constituency: "Southampton Test",
    population: 253700,
    councilTax: { bandD: 1823, previousYear: 1728, percentageChange: 5.50 },
    budget: {
      total: 550000000,
      categories: [
        { name: "Adult Social Care", amount: 137500000, percentage: 25 },
        { name: "Children's Services", amount: 110000000, percentage: 20 },
        { name: "Highways & Transport", amount: 66000000, percentage: 12 },
        { name: "Housing", amount: 55000000, percentage: 10 },
        { name: "Education", amount: 49500000, percentage: 9 },
        { name: "Waste & Recycling", amount: 33000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 27500000, percentage: 5 },
        { name: "Other Services", amount: 71500000, percentage: 13 }
      ]
    },
    issues: { total: 234, critical: 18, major: 56, moderate: 95, minor: 65 },
    coordinates: [50.9097, -1.4044],
    boundaryCenter: [50.9097, -1.4044]
  },
  {
    id: "plymouth",
    ladCode: "E06000026",
    name: "Plymouth City Council",
    type: "unitary",
    region: "South West",
    mp: "Luke Pollard",
    mpParty: "Labour",
    constituency: "Plymouth Sutton and Devonport",
    population: 264200,
    councilTax: { bandD: 1789, previousYear: 1698, percentageChange: 5.36 },
    budget: {
      total: 520000000,
      categories: [
        { name: "Adult Social Care", amount: 130000000, percentage: 25 },
        { name: "Children's Services", amount: 104000000, percentage: 20 },
        { name: "Highways & Transport", amount: 62400000, percentage: 12 },
        { name: "Housing", amount: 52000000, percentage: 10 },
        { name: "Education", amount: 46800000, percentage: 9 },
        { name: "Waste & Recycling", amount: 31200000, percentage: 6 },
        { name: "Culture & Leisure", amount: 26000000, percentage: 5 },
        { name: "Other Services", amount: 67600000, percentage: 13 }
      ]
    },
    issues: { total: 189, critical: 14, major: 45, moderate: 78, minor: 52 },
    coordinates: [50.3755, -4.1427],
    boundaryCenter: [50.3755, -4.1427]
  },
  {
    id: "coventry",
    ladCode: "E08000026",
    name: "Coventry City Council",
    type: "metropolitan",
    region: "West Midlands",
    mp: "Zarah Sultana",
    mpParty: "Independent",
    constituency: "Coventry South",
    population: 372700,
    councilTax: { bandD: 1945, previousYear: 1845, percentageChange: 5.42 },
    budget: {
      total: 780000000,
      categories: [
        { name: "Adult Social Care", amount: 195000000, percentage: 25 },
        { name: "Children's Services", amount: 156000000, percentage: 20 },
        { name: "Highways & Transport", amount: 93600000, percentage: 12 },
        { name: "Housing", amount: 78000000, percentage: 10 },
        { name: "Education", amount: 70200000, percentage: 9 },
        { name: "Waste & Recycling", amount: 46800000, percentage: 6 },
        { name: "Culture & Leisure", amount: 39000000, percentage: 5 },
        { name: "Other Services", amount: 101400000, percentage: 13 }
      ]
    },
    issues: { total: 356, critical: 29, major: 85, moderate: 142, minor: 100 },
    coordinates: [52.4068, -1.5197],
    boundaryCenter: [52.4068, -1.5197]
  },
  {
    id: "wolverhampton",
    ladCode: "E08000031",
    name: "Wolverhampton City Council",
    type: "metropolitan",
    region: "West Midlands",
    mp: "Warinder Juss",
    mpParty: "Labour",
    constituency: "Wolverhampton South East",
    population: 264100,
    councilTax: { bandD: 2089, previousYear: 1978, percentageChange: 5.61 },
    budget: {
      total: 620000000,
      categories: [
        { name: "Adult Social Care", amount: 155000000, percentage: 25 },
        { name: "Children's Services", amount: 124000000, percentage: 20 },
        { name: "Highways & Transport", amount: 74400000, percentage: 12 },
        { name: "Housing", amount: 62000000, percentage: 10 },
        { name: "Education", amount: 55800000, percentage: 9 },
        { name: "Waste & Recycling", amount: 37200000, percentage: 6 },
        { name: "Culture & Leisure", amount: 31000000, percentage: 5 },
        { name: "Other Services", amount: 80600000, percentage: 13 }
      ]
    },
    issues: { total: 298, critical: 26, major: 71, moderate: 119, minor: 82 },
    coordinates: [52.5870, -2.1288],
    boundaryCenter: [52.5870, -2.1288]
  },
  {
    id: "bradford",
    ladCode: "E08000032",
    name: "Bradford City Council",
    type: "metropolitan",
    region: "West Yorkshire",
    mp: "Nadia Whittome",
    mpParty: "Labour",
    constituency: "Nottingham East",
    population: 539700,
    councilTax: { bandD: 1834, previousYear: 1740, percentageChange: 5.40 },
    budget: {
      total: 900000000,
      categories: [
        { name: "Adult Social Care", amount: 225000000, percentage: 25 },
        { name: "Children's Services", amount: 180000000, percentage: 20 },
        { name: "Highways & Transport", amount: 108000000, percentage: 12 },
        { name: "Housing", amount: 90000000, percentage: 10 },
        { name: "Education", amount: 81000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 54000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 45000000, percentage: 5 },
        { name: "Other Services", amount: 117000000, percentage: 13 }
      ]
    },
    issues: { total: 378, critical: 32, major: 90, moderate: 151, minor: 105 },
    coordinates: [53.7960, -1.7594],
    boundaryCenter: [53.7960, -1.7594]
  },
  {
    id: "cardiff",
    ladCode: "W06000015",
    name: "Cardiff Council",
    type: "unitary",
    region: "Wales",
    mp: "Jo Stevens",
    mpParty: "Labour",
    constituency: "Cardiff East",
    population: 362800,
    councilTax: { bandD: 1923, previousYear: 1820, percentageChange: 5.66 },
    budget: {
      total: 850000000,
      categories: [
        { name: "Adult Social Care", amount: 212500000, percentage: 25 },
        { name: "Children's Services", amount: 170000000, percentage: 20 },
        { name: "Highways & Transport", amount: 102000000, percentage: 12 },
        { name: "Housing", amount: 85000000, percentage: 10 },
        { name: "Education", amount: 76500000, percentage: 9 },
        { name: "Waste & Recycling", amount: 51000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 42500000, percentage: 5 },
        { name: "Other Services", amount: 110500000, percentage: 13 }
      ]
    },
    issues: { total: 267, critical: 21, major: 64, moderate: 107, minor: 75 },
    coordinates: [51.4816, -3.1791],
    boundaryCenter: [51.4816, -3.1791]
  },
  {
    id: "edinburgh",
    ladCode: "S12000036",
    name: "City of Edinburgh Council",
    type: "unitary",
    region: "Scotland",
    mp: "Chris Murray",
    mpParty: "Labour",
    constituency: "Edinburgh East and Musselburgh",
    population: 527620,
    councilTax: { bandD: 1567, previousYear: 1489, percentageChange: 5.24 },
    budget: {
      total: 1400000000,
      categories: [
        { name: "Adult Social Care", amount: 350000000, percentage: 25 },
        { name: "Children's Services", amount: 280000000, percentage: 20 },
        { name: "Highways & Transport", amount: 168000000, percentage: 12 },
        { name: "Housing", amount: 140000000, percentage: 10 },
        { name: "Education", amount: 126000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 84000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 70000000, percentage: 5 },
        { name: "Other Services", amount: 182000000, percentage: 13 }
      ]
    },
    issues: { total: 312, critical: 24, major: 75, moderate: 126, minor: 87 },
    coordinates: [55.9533, -3.1883],
    boundaryCenter: [55.9533, -3.1883]
  },
  {
    id: "glasgow",
    ladCode: "S12000049",
    name: "Glasgow City Council",
    type: "unitary",
    region: "Scotland",
    mp: "John Grady",
    mpParty: "Labour",
    constituency: "Glasgow North",
    population: 635640,
    councilTax: { bandD: 1468, previousYear: 1395, percentageChange: 5.23 },
    budget: {
      total: 1600000000,
      categories: [
        { name: "Adult Social Care", amount: 400000000, percentage: 25 },
        { name: "Children's Services", amount: 320000000, percentage: 20 },
        { name: "Highways & Transport", amount: 192000000, percentage: 12 },
        { name: "Housing", amount: 160000000, percentage: 10 },
        { name: "Education", amount: 144000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 96000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 80000000, percentage: 5 },
        { name: "Other Services", amount: 208000000, percentage: 13 }
      ]
    },
    issues: { total: 445, critical: 41, major: 107, moderate: 178, minor: 119 },
    coordinates: [55.8642, -4.2518],
    boundaryCenter: [55.8642, -4.2518]
  },
  {
    id: "swansea",
    ladCode: "W06000011",
    name: "Swansea Council",
    type: "unitary",
    region: "Wales",
    mp: "Torsten Bell",
    mpParty: "Labour",
    constituency: "Swansea West",
    population: 246500,
    councilTax: { bandD: 1812, previousYear: 1718, percentageChange: 5.47 },
    budget: {
      total: 500000000,
      categories: [
        { name: "Adult Social Care", amount: 125000000, percentage: 25 },
        { name: "Children's Services", amount: 100000000, percentage: 20 },
        { name: "Highways & Transport", amount: 60000000, percentage: 12 },
        { name: "Housing", amount: 50000000, percentage: 10 },
        { name: "Education", amount: 45000000, percentage: 9 },
        { name: "Waste & Recycling", amount: 30000000, percentage: 6 },
        { name: "Culture & Leisure", amount: 25000000, percentage: 5 },
        { name: "Other Services", amount: 65000000, percentage: 13 }
      ]
    },
    issues: { total: 178, critical: 12, major: 43, moderate: 72, minor: 51 },
    coordinates: [51.6214, -3.9436],
    boundaryCenter: [51.6214, -3.9436]
  },
  {
    id: "belfast",
    ladCode: "N09000003",
    name: "Belfast City Council",
    type: "district",
    region: "Northern Ireland",
    mp: "Kate Nicholls",
    mpParty: "Alliance",
    constituency: "Belfast East",
    population: 345000,
    councilTax: { bandD: 0, previousYear: 0, percentageChange: 0 },
    budget: {
      total: 400000000,
      categories: [
        { name: "Community Services", amount: 120000000, percentage: 30 },
        { name: "Environment", amount: 80000000, percentage: 20 },
        { name: "Infrastructure", amount: 60000000, percentage: 15 },
        { name: "Housing", amount: 48000000, percentage: 12 },
        { name: "Culture", amount: 32000000, percentage: 8 },
        { name: "Economic Dev", amount: 28000000, percentage: 7 },
        { name: "Other Services", amount: 32000000, percentage: 8 }
      ]
    },
    issues: { total: 198, critical: 15, major: 47, moderate: 80, minor: 56 },
    coordinates: [54.5973, -5.9301],
    boundaryCenter: [54.5973, -5.9301]
  }
];

export const getSeverityColor = (issues: Council['issues']): string => {
  const ratio = issues.critical / Math.max(issues.total, 1);
  if (ratio > 0.15) return '#dc2626'; // Red - Critical
  if (ratio > 0.10) return '#ea580c'; // Orange - Major
  if (ratio > 0.06) return '#d97706'; // Amber - Moderate
  return '#16a34a'; // Green - Minor
};

export const getSeverityLabel = (issues: Council['issues']): string => {
  const ratio = issues.critical / Math.max(issues.total, 1);
  if (ratio > 0.15) return 'Critical';
  if (ratio > 0.10) return 'Major Concern';
  if (ratio > 0.06) return 'Moderate';
  return 'Low Risk';
};
