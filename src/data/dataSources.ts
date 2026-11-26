export interface DataSource {
  id: string;
  name: string;
  description: string;
  url: string;
  apiEndpoint?: string;
  dataType: string[];
  updateFrequency: string;
  license: string;
  coverage: string;
  usage: string;
}

export const dataSources: DataSource[] = [
  {
    id: "whatdotheyknow",
    name: "WhatDoTheyKnow",
    description: "The UK's Freedom of Information (FOI) request platform by mySociety. Contains thousands of FOI requests and responses from all UK public authorities including councils. Can be used to track council transparency, response times, and uncover hidden information about council activities.",
    url: "https://www.whatdotheyknow.com",
    apiEndpoint: "https://www.whatdotheyknow.com/api/v2/",
    dataType: ["FOI Requests", "FOI Responses", "Council Transparency", "Public Authority Data"],
    updateFrequency: "Real-time (user-submitted)",
    license: "Creative Commons Attribution Share-Alike (CC BY-SA)",
    coverage: "All UK public authorities (400+ councils)",
    usage: "Track FOI requests about council spending, decision-making, complaints handling. Monitor council responsiveness to public queries. Identify patterns of non-disclosure or delayed responses."
  },
  {
    id: "data-gov-uk",
    name: "data.gov.uk - National Data Library",
    description: "The UK Government's official open data portal. Contains council spending data (transactions over £500), financial returns, and transparency data published by all English local authorities.",
    url: "https://www.data.gov.uk",
    apiEndpoint: "https://ckan.publishing.service.gov.uk/api/3/",
    dataType: ["Council Spending (>£500)", "Financial Returns", "Capital Expenditure", "Procurement Data"],
    updateFrequency: "Monthly (council spending), Annually (financial returns)",
    license: "UK Open Government Licence (OGL) v3.0",
    coverage: "All 317 English local authorities",
    usage: "Track where councils spend money, identify unusual transactions, monitor procurement patterns, analyze spending trends over time."
  },
  {
    id: "civaccount",
    name: "CivAccount",
    description: "Free public API for UK council budget data with one-line embeds. Provides readable budget breakdowns, service spending analysis, and council tax data compiled from GOV.UK sources.",
    url: "https://www.civaccount.co.uk",
    apiEndpoint: "https://www.civaccount.co.uk/developers",
    dataType: ["Budget Breakdowns", "Service Spending", "Council Tax Data", "Per-household Estimates"],
    updateFrequency: "Annually (budget cycle)",
    license: "CivAccount Data Licence v1.1 / OGL v3.0 source data",
    coverage: "All 317 English councils",
    usage: "Get structured budget data, spending by service category, council tax analysis, and per-household cost estimates for any council."
  },
  {
    id: "theyworkforyou",
    name: "TheyWorkForYou (mySociety)",
    description: "Comprehensive parliamentary monitoring platform. Provides data on MPs, their voting records, speeches, attendance, and constituency information. Essential for linking council issues to parliamentary representation.",
    url: "https://www.theyworkforyou.com",
    apiEndpoint: "https://www.theyworkforyou.com/api/v1/",
    dataType: ["MP Profiles", "Voting Records", "Parliamentary Speeches", "Constituency Data", "Attendance Records"],
    updateFrequency: "Daily (parliamentary data)",
    license: "UK Open Parliament Licence",
    coverage: "All 650 Westminster constituencies",
    usage: "Identify local MP, track their voting on local government matters, monitor their engagement with constituency issues, link council problems to parliamentary action."
  },
  {
    id: "ons-geography",
    name: "ONS Open Geography Portal",
    description: "Official geographic boundaries from the Office for National Statistics. Provides GeoJSON/TopoJSON boundaries for all administrative areas including Local Authority Districts, parliamentary constituencies, and wards.",
    url: "https://geoportal.statistics.gov.uk",
    apiEndpoint: "https://services1.arcgis.com/ES7cx6LtPPkx7Ap5/arcgis/rest/services/",
    dataType: ["LAD Boundaries", "Constituency Boundaries", "Ward Boundaries", "Geographic Codes"],
    updateFrequency: "Annually (boundary updates)",
    license: "Open Government Licence / Contains OS data © Crown copyright",
    coverage: "All UK administrative boundaries",
    usage: "Map visualization of council areas, constituency boundaries, ward-level detail for targeted campaigning."
  },
  {
    id: "gov-uk-council-tax",
    name: "GOV.UK - Council Tax Live Tables",
    description: "Official government statistics on council tax collections, rates by band and authority, precepts, and year-on-year changes. Published by DLUHC (now MHCLG).",
    url: "https://www.gov.uk/government/statistical-data-sets/live-tables-on-local-government-finance",
    dataType: ["Council Tax Rates by Band", "Collection Data", "Year-on-Year Changes", "Precept Data"],
    updateFrequency: "Annually (March/April)",
    license: "Open Government Licence v3.0",
    coverage: "All English local authorities",
    usage: "Track council tax rises, compare rates between authorities, identify excessive increases, monitor Band D averages."
  },
  {
    id: "mysociety-data",
    name: "mySociety Datasets",
    description: "Collection of datasets compiled by mySociety including FOI statistics, local authority data, map boundary data, and council transparency metrics.",
    url: "https://data.mysociety.org",
    apiEndpoint: "https://mapit.mysociety.org/",
    dataType: ["FOI Statistics", "Council FOI Responses", "MapIt Geocoding", "Authority Lookup"],
    updateFrequency: "Quarterly (statistics), Real-time (MapIt)",
    license: "Various (see individual datasets)",
    coverage: "All UK local authorities",
    usage: "FOI response time analysis, council transparency scoring, geographic lookup for postcode-to-council mapping."
  },
  {
    id: "lg-inform",
    name: "LG Inform (Local Government Association)",
    description: "Performance data and benchmarks for all English local authorities. Contains hundreds of metrics covering service delivery, finance, demographics, and outcomes.",
    url: "https://lginform.local.gov.uk",
    dataType: ["Service Performance", "Financial Benchmarks", "Demographics", "Outcome Measures"],
    updateFrequency: "Quarterly",
    license: "Open Government Licence v3.0",
    coverage: "All English local authorities",
    usage: "Benchmark council performance against peers, identify underperforming services, track improvement over time."
  },
  {
    id: "audit-commissions",
    name: "National Audit Office / Local Audit",
    description: "Independent audit reports of local authority accounts. Section 24 reports, Value for Money studies, and qualification of accounts where issues are found.",
    url: "https://www.nao.org.uk",
    dataType: ["Audit Reports", "Section 24 Notices", "Value for Money Studies", "Qualified Accounts"],
    updateFrequency: "Ongoing (as published)",
    license: "Open Government Licence v3.0",
    coverage: "All English local authorities",
    usage: "Identify councils with financial mismanagement, track audit qualifications, find evidence of waste or mismanagement."
  },
  {
    id: "parliament-petitions",
    name: "UK Parliament Petitions",
    description: "Official parliamentary petitions platform. Shows public concerns being raised nationally, can be filtered by topic to find council-related issues gaining traction.",
    url: "https://petition.parliament.uk",
    apiEndpoint: "https://petition.parliament.uk.json",
    dataType: ["Public Petitions", "Signatures", "Government Responses", "Debate Outcomes"],
    updateFrequency: "Real-time",
    license: "Open Parliament Licence",
    coverage: "UK-wide",
    usage: "Identify trending council-related concerns, gauge public sentiment, find petition templates for local campaigns."
  }
];

export const dataIntegrationPlan = `
## Data Integration Strategy

### Primary Data Pipeline
1. **Council Boundaries** → ONS Open Geography Portal (GeoJSON)
2. **Council Financials** → data.gov.uk + CivAccount API
3. **Council Tax** → GOV.UK Live Tables
4. **MP/Constituency** → TheyWorkForYou API + ONS boundaries
5. **FOI Data** → WhatDoTheyKnow API
6. **Performance Metrics** → LG Inform
7. **Audit Findings** → NAO reports

### Automated Update Schedule
- **Daily**: WhatDoTheyKnow new requests, Parliament petitions
- **Weekly**: Council spending transactions (data.gov.uk)
- **Monthly**: LG Inform metrics, MapIt boundary checks
- **Quarterly**: FOI statistics compilation
- **Annually**: Council tax rates, budget data, boundary updates

### Data Quality Assurance
- Cross-reference spending data with audit reports
- Validate council tax figures against GOV.UK official statistics
- Monitor FOI response times for data freshness
- Flag discrepancies between reported and actual spending
`;
