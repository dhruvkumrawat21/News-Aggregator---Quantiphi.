// Curated realistic demo dataset (24 articles across 7 categories)
// Used automatically when external API keys (GNews / NewsAPI) are not configured or rate-limited.

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

const mockNews = [
  {
    id: 'demo-tech-01',
    title: 'Next-Gen Edge AI Chips Cut Data Center Inference Power by 62%',
    description:
      'Semiconductor startups and hyperscalers unveil specialized neuromorphic inference accelerators engineered to run billion-parameter models locally with minimal thermal footprint.',
    content:
      'A new wave of edge AI silicon announced at this week’s Global Compute Summit promises to reshape how enterprises deploy large language and multimodal models. Engineers demonstrated inference cards capable of running 14-billion-parameter quantized models at 95 tokens per second while drawing under 45 watts. Industry analysts note that moving routine inference tasks out of centralized GPU clusters reduces cloud latency by up to 70% and slashes recurring energy costs. Major cloud providers are already integrating these low-power accelerators into regional edge nodes to support real-time healthcare diagnostics, autonomous robotics, and privacy-first enterprise copilots.',
    url: 'https://example.com/news/edge-ai-chips-power-efficiency',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    source: 'TechCrunch Daily',
    author: 'Elena Vance',
    category: 'Technology',
    publishedAt: hoursAgo(1),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-tech-02',
    title: 'Open-Source Browser Engines Adopt Native WebGPU Compute Standards',
    description:
      'Web developers can now harness hardware-accelerated matrix operations directly inside browser tabs without installing external plugins or native binaries.',
    content:
      'The W3C WebGPU Working Group confirmed that all major desktop and mobile browser engines have shipped full compute shader support in their latest stable releases. This milestone enables browser-based video editors, CAD tools, and client-side AI summarization engines to execute parallel workloads at near-native speed. Early benchmarks show browser-based vector search and image segmentation running 8x faster than legacy WebGL implementations. Security researchers also praised the sandboxed memory model, which isolates GPU buffers across browser tabs while maintaining predictable frame rates.',
    url: 'https://example.com/news/webgpu-native-compute-standards',
    imageUrl: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80',
    source: 'Ars Technica',
    author: 'Marcus Chen',
    category: 'Technology',
    publishedAt: hoursAgo(3),
    readTime: '3 min read',
    isDemo: true,
  },
  {
    id: 'demo-tech-03',
    title: 'Post-Quantum Encryption Rollout Accelerates Across Cloud Banking APIs',
    description:
      'Financial infrastructure providers migrate TLS handshakes to NIST-standardized lattice cryptography ahead of regulatory compliance deadlines.',
    content:
      'Leading payment gateways and core banking platforms have begun rolling out hybrid post-quantum key encapsulation mechanisms across their production API gateways. Following final standardization of ML-KEM and ML-DSA algorithms, security teams are upgrading millions of microservices to defend against "harvest now, decrypt later" threats. Benchmarks shared by infrastructure architects show handshake overhead added less than 1.4 milliseconds on modern ARM server processors. Regulators across North America and Europe have urged critical infrastructure operators to complete cryptographic inventory audits before the end of next year.',
    url: 'https://example.com/news/post-quantum-cloud-banking',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
    source: 'Wired Security',
    author: 'Priya Nair',
    category: 'Technology',
    publishedAt: hoursAgo(6),
    readTime: '5 min read',
    isDemo: true,
  },
  {
    id: 'demo-tech-04',
    title: 'Autonomous Code Review Agents Reduce Production Regression Rates in Enterprise Teams',
    description:
      'Engineering organizations pairing static analysis with context-aware AI reviewers report faster pull request turnaround and fewer hotfixes.',
    content:
      'A six-month study across 140 software engineering organizations reveals that automated architectural review pipelines catch 41% more concurrency and state-management defects prior to merge. Rather than replacing senior code reviewers, the tools synthesize repository history, test coverage deltas, and API contract diffs into concise checklists. Teams adopting disciplined human-in-the-loop workflows reduced mean time to recovery by 33% while keeping developer onboarding cycles shorter. Engineering leaders caution, however, that rigorous integration test suites remain essential to prevent subtle business-logic drift.',
    url: 'https://example.com/news/autonomous-code-review-enterprise',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80',
    source: 'InfoQ Engineering',
    author: 'Daniel Park',
    category: 'Technology',
    publishedAt: hoursAgo(11),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-fin-01',
    title: 'Global Bond Yields Stabilize as Central Banks Signal Measured Rate Path',
    description:
      'Benchmark 10-year Treasury and Eurozone sovereign yields hold steady after policymakers emphasize data-dependent easing over aggressive cuts.',
    content:
      'Fixed-income markets traded within a narrow corridor Tuesday as central bank governors reiterated a cautious approach to monetary easing. Core services inflation has cooled gradually over the past two quarters, yet resilient labor participation keeps policymakers watchful against premature liquidity expansion. Institutional portfolio managers have responded by rotating into intermediate-duration investment-grade corporate debt, locking in attractive real yields. Currency strategists expect lower implied volatility across G10 pairs heading into next month’s quarterly policy reviews.',
    url: 'https://example.com/news/global-bond-yields-stabilize',
    imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
    source: 'Financial Times',
    author: 'Arthur Pendelton',
    category: 'Finance',
    publishedAt: hoursAgo(2),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-fin-02',
    title: 'Instant Cross-Border Settlement Networks Surpass $1.2 Trillion Quarterly Volume',
    description:
      'Interoperable real-time payment rails linking Asian and European clearing houses cut corporate FX settlement times from days to seconds.',
    content:
      'Treasury departments at multinational manufacturers are rapidly adopting bilateral instant settlement corridors launched by consortium banks this year. By replacing multi-hop correspondent messaging with atomic ISO 20022 liquidity bridges, enterprises have trimmed trapped working capital by an estimated 18%. Fintech analysts point out that transparent upfront foreign-exchange spreads have especially benefited mid-sized exporters operating thin margins. Central banks are now testing standardized API compliance hooks to streamline automated anti-money-laundering verification.',
    url: 'https://example.com/news/cross-border-instant-settlement',
    imageUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=900&q=80',
    source: 'Bloomberg Markets',
    author: 'Sophia Alverez',
    category: 'Finance',
    publishedAt: hoursAgo(5),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-fin-03',
    title: 'Green Infrastructure Bonds Attract Record Pension Fund Allocations',
    description:
      'Sovereign and utility issuers raise $84 billion in oversubscribed sustainability debt earmarked for grid storage and high-speed rail.',
    content:
      'Long-term institutional investors poured capital into certified green infrastructure bonds during the latest issuance cycle, pushing average bid-to-cover ratios above 3.4x. Pension trustees cite predictable inflation-linked cash flows and stricter third-party impact auditing as key drivers behind the surge. Grid modernization projects, including utility-scale lithium-iron-phosphate battery parks and subsea HVDC interconnectors, accounted for nearly half of all proceeds. Market observers expect standardized climate disclosure frameworks to further narrow borrowing spreads for clean-energy utilities.',
    url: 'https://example.com/news/green-infrastructure-bonds-record',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    source: 'Reuters Finance',
    author: 'Liam O’Connor',
    category: 'Finance',
    publishedAt: hoursAgo(9),
    readTime: '3 min read',
    isDemo: true,
  },
  {
    id: 'demo-biz-01',
    title: 'Supply Chain Digital Twins Help Retailers Trim Excess Inventory by 22%',
    description:
      'Major consumer brands combine real-time port telemetry with predictive demand modeling to prevent stockouts without over-ordering.',
    content:
      'Global retail groups are overhauling seasonal procurement with live digital twin simulations that mirror factory output, ocean freight bottlenecks, and regional weather shifts. Rather than relying on static 90-day spreadsheets, merchandising teams dynamically reroute shipments toward high-velocity fulfillment centers. One European apparel chain reported a 22% reduction in end-of-season markdowns while improving on-shelf availability during peak holidays. Logistics software vendors say mid-market adoption is accelerating thanks to turnkey ERP connectors.',
    url: 'https://example.com/news/supply-chain-digital-twins-retail',
    imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80',
    source: 'Harvard Business Review',
    author: 'claire_beaumont',
    category: 'Business',
    publishedAt: hoursAgo(4),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-biz-02',
    title: 'Industrial Robotics Leasing Surges Among Mid-Sized Manufacturers',
    description:
      'Robotics-as-a-Service contracts remove upfront capital barriers as factories automate palletizing, welding, and quality inspection.',
    content:
      'Mid-market precision manufacturers facing skilled labor shortages are increasingly turning to flexible monthly robotics subscriptions instead of multimillion-dollar capital expenditures. Under Robotics-as-a-Service agreements, automation vendors handle sensor calibration, software updates, and preventive maintenance while guaranteeing uptime SLAs. Plant directors report typical payback periods under seven months on repetitive packaging and optical inspection lines. Economists view the trend as a key catalyst behind recent manufacturing productivity gains across regional industrial corridors.',
    url: 'https://example.com/news/industrial-robotics-leasing-surge',
    imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',
    source: 'Forbes Business',
    author: 'Victor Ramirez',
    category: 'Business',
    publishedAt: hoursAgo(7),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-biz-03',
    title: 'Hybrid Work Hubs Reshape Commercial Real Estate in Tier-2 Cities',
    description:
      'Employers replace oversized downtown headquarters with distributed, transit-connected collaboration campuses closer to residential neighborhoods.',
    content:
      'Commercial real estate data from Q3 reveals rising occupancy in flexible suburban and Tier-2 city innovation districts even as legacy single-tenant office towers undergo residential conversions. Enterprise workplace teams are designing smaller, acoustic-engineered collaboration hubs outfitted with seamless video conferencing and bookable project studios. Surveys indicate employees commute more willingly when transit times drop below 25 minutes and surrounding neighborhoods offer walkable dining and childcare amenities. Municipal planners are partnering with developers to rezone underutilized business parks into mixed-use districts.',
    url: 'https://example.com/news/hybrid-work-hubs-commercial-real-estate',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    source: 'The Economist',
    author: 'Hannah Sterling',
    category: 'Business',
    publishedAt: hoursAgo(13),
    readTime: '5 min read',
    isDemo: true,
  },
  {
    id: 'demo-world-01',
    title: 'Mediterranean Nations Sign Joint Offshore Wind & Grid Interconnection Pact',
    description:
      'Eight coastal countries commit to sharing clean electricity reserves via deep-sea cables to bolster summer grid resilience.',
    content:
      'Energy ministers from eight Mediterranean nations gathered in Athens to ratify a landmark cross-border renewable transmission agreement. The pact establishes coordinated permitting for floating offshore wind arrays and funds three high-capacity subsea interconnectors linking Southern Europe with North African solar corridors. Grid operators estimate the shared reserve pool will prevent rolling peak-summer blackouts and reduce wholesale power price spikes by up to 19%. Construction on the first 2-gigawatt converter stations is scheduled to break ground early next year.',
    url: 'https://example.com/news/mediterranean-offshore-wind-pact',
    imageUrl: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=900&q=80',
    source: 'Associated Press',
    author: 'Nadia Mansour',
    category: 'World',
    publishedAt: hoursAgo(2.5),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-world-02',
    title: 'UN Maritime Council Approves Low-Emission Shipping Corridors in Pacific',
    description:
      'Port authorities from Singapore to Vancouver offer priority berthing and fee rebates for green-methanol and wind-assisted cargo vessels.',
    content:
      'A coalition of Pacific Rim port operators unveiled synchronized green maritime corridors designed to decarbonize transoceanic container routes. Participating carriers operating vessels powered by green methanol, ammonia, or rigid-sail wind propulsion will receive automated customs clearance and discounted harbor tariffs. Maritime logistics analysts note that bunker fuel cooperatives at six hub ports will guarantee predictable supply pricing over the next five years. Environmental agencies project the initiative could cut corridor shipping emissions by 4.5 million metric tons annually by 2030.',
    url: 'https://example.com/news/pacific-green-shipping-corridors',
    imageUrl: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=900&q=80',
    source: 'BBC World News',
    author: 'Kenji Takahashi',
    category: 'World',
    publishedAt: hoursAgo(8),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-world-03',
    title: 'High-Speed Rail Expansion Connects Three Regional Capitals in Record Time',
    description:
      'Electrified bullet train corridor cuts intercity travel to under two hours, shifting thousands of daily commuters away from short-haul flights.',
    content:
      'Thousands of passengers boarded inaugural runs today along a newly completed 480-kilometer high-speed rail corridor powered entirely by hydro and solar contracts. Operating at cruising speeds of 320 km/h, the line slashes door-to-door transit between three major commercial hubs from five hours by highway to 110 minutes. Regional airlines have already announced reductions in short-haul shuttle frequencies as business travelers migrate to rail cars equipped with satellite Wi-Fi. Urban economists forecast a surge in cross-city university partnerships and regional tourism.',
    url: 'https://example.com/news/high-speed-rail-expansion',
    imageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80',
    source: 'Global Dispatch',
    author: 'Mateo Silva',
    category: 'World',
    publishedAt: hoursAgo(15),
    readTime: '3 min read',
    isDemo: true,
  },
  {
    id: 'demo-world-04',
    title: 'Urban Forest Canopies Lower Peak Street Temperatures Across Megacities',
    description:
      'Satellite thermal mapping confirms neighborhood tree-planting drives cut afternoon asphalt heat by up to 6 degrees Celsius.',
    content:
      'A five-year urban climate study spanning twelve metropolitan regions has quantified the cooling impact of native street-tree corridors and permeable pavements. High-resolution thermal satellites showed shaded neighborhoods averaged 4.5 to 6.2 degrees Celsius cooler during July heatwaves compared to treeless concrete districts. City planners are pairing drought-tolerant species with smart soil-moisture sensors to maximize survival rates without straining municipal water supplies. Public health officials linked the cooler microclimates to a measurable drop in heat-related emergency calls.',
    url: 'https://example.com/news/urban-forests-lower-heat',
    imageUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=900&q=80',
    source: 'National Geographic',
    author: 'Amara Okafor',
    category: 'World',
    publishedAt: hoursAgo(19),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-sports-01',
    title: 'Champions League Tactical Shift: High-Press Midfields Dominate Quarterfinals',
    description:
      'Tracking data reveals top European clubs have boosted counter-pressing intensity by 14%, forcing record-high turnovers in the final third.',
    content:
      'Football analytics from this season’s Champions League knockout rounds highlight a decisive tactical evolution toward synchronized six-second counter-pressing traps. Clubs deploying inverted fullbacks and hybrid number-eights recovered possession inside the opponent’s half at the highest rate in tournament history. Managers credit sports-science load monitoring for allowing squads to sustain high-sprint volumes through the 85th minute without soft-tissue injuries. Neutral fans have been rewarded with higher expected-goals totals and dramatic late-game comebacks.',
    url: 'https://example.com/news/champions-league-high-press-tactics',
    imageUrl: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
    source: 'ESPN FC',
    author: 'Julian Wright',
    category: 'Sports',
    publishedAt: hoursAgo(3.5),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-sports-02',
    title: 'Automated Biomechanics Cameras Transform Cricket & Baseball Pitching Labs',
    description:
      'Markerless 3D motion capture helps fast bowlers and pitchers refine release mechanics while protecting shoulder ligaments.',
    content:
      'National academies and franchise teams are installing high-speed markerless biomechanics arrays that reconstruct skeletal kinematics at 500 frames per second. Unlike cumbersome reflective suits, athletes can bowl or pitch at full match intensity while algorithms measure trunk rotation, elbow extension, and ground-reaction forces in real time. Coaches use the longitudinal profiles to adjust workload before subtle fatigue alters mechanics and triggers stress fractures. Several rising pace bowlers credited the data-driven tweaks with adding 4 km/h to their stock deliveries.',
    url: 'https://example.com/news/biomechanics-cameras-sports-labs',
    imageUrl: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80',
    source: 'The Athletic',
    author: 'Rohan Kulkarni',
    category: 'Sports',
    publishedAt: hoursAgo(10),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-sports-03',
    title: 'Electric Endurance Racing Debuts 800-Volt Ultra-Fast Pit Charging',
    description:
      'Motorsport engineers demonstrate 600kW flash-boost pit stops that replenish 10% race energy in just 30 seconds.',
    content:
      'Motorsport history was written at Silverstone during a 6-hour electric endurance showcase featuring 800-volt silicon-carbide powertrains and liquid-cooled pit chargers. Teams executed 30-second pit stops delivering 600 kilowatts of burst energy safely into cell modules engineered for extreme thermal resilience. Race strategists say the rapid energy replenishment brings tactical undercuts and split-stint drama back to electric racing. Automotive manufacturers involved in the series plan to adapt the thermal management architecture for consumer fast-charging stations.',
    url: 'https://example.com/news/electric-endurance-fast-charging',
    imageUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=900&q=80',
    source: 'Autosport Weekly',
    author: 'Chloe Bennett',
    category: 'Sports',
    publishedAt: hoursAgo(16),
    readTime: '3 min read',
    isDemo: true,
  },
  {
    id: 'demo-health-01',
    title: 'Wearable Continuous Lactate & Hydration Sensors Clear Phase-3 Clinical Trials',
    description:
      'Painless microneedle patches track metabolic stress and electrolyte balance continuously, aiding both cardiac rehab patients and marathoners.',
    content:
      'Biomedical engineers announced successful multi-center clinical trials for a coin-sized skin patch that monitors interstitial lactate, sodium, and glucose without drawing blood. Designed initially for outpatient heart-failure rehabilitation, the sensor alerts clinicians early when tissue perfusion or hydration drops outside safe thresholds. Trial participants reported high comfort scores across 14-day wear periods, with sensor accuracy matching laboratory blood gas analyzers within 4%. Regulatory clearance is expected next quarter, opening the door to personalized preventive care dashboards.',
    url: 'https://example.com/news/wearable-lactate-sensors-trials',
    imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
    source: 'STAT Health',
    author: 'Dr. Maya Patel',
    category: 'Health',
    publishedAt: hoursAgo(4.5),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-health-02',
    title: 'Personalized mRNA Cancer Vaccine Combination Shows Durable Remission in Melanoma',
    description:
      'Five-year follow-up data confirms tailored neoantigen therapies paired with immunotherapy significantly cut recurrence risk.',
    content:
      'Oncologists presented encouraging five-year survival curves demonstrating that individualized mRNA vaccines customized to each patient’s tumor mutations sustain strong T-cell memory. By sequencing biopsy samples and synthesizing bespoke mRNA sequences within weeks, clinicians train the immune system to recognize dozens of tumor-specific neoantigens simultaneously. Patients receiving the combination regimen alongside checkpoint inhibitors experienced a 44% lower risk of distant metastasis compared to standard monotherapy. Larger global Phase-3 studies are now expanding into lung and pancreatic oncology.',
    url: 'https://example.com/news/mrna-cancer-vaccine-remission',
    imageUrl: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80',
    source: 'Nature Medicine News',
    author: 'Dr. Samuel Ross',
    category: 'Health',
    publishedAt: hoursAgo(12),
    readTime: '5 min read',
    isDemo: true,
  },
  {
    id: 'demo-health-03',
    title: 'Circadian Lighting Standards Adopted by Leading Pediatric Hospitals',
    description:
      'Tunable-spectrum ward illumination aligns patient melatonin cycles, cutting inpatient sleep disruptions and post-op delirium.',
    content:
      'Hospital architecture boards are updating inpatient lighting guidelines after clinical studies demonstrated measurable recovery benefits from dynamic circadian LED arrays. Wards shift smoothly from crisp blue-enriched daylight tones in the morning to warm amber hues after dusk, preserving natural melatonin secretion without impeding nurse monitoring. Pediatric units piloting the technology documented 38 extra minutes of uninterrupted sleep per night and lower sedative usage. Facilities directors noted that automated daylight harvesting also lowered annual lighting electricity bills by 28%.',
    url: 'https://example.com/news/circadian-lighting-hospitals',
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80',
    source: 'Lancet Digital',
    author: 'Claire Lin',
    category: 'Health',
    publishedAt: hoursAgo(20),
    readTime: '3 min read',
    isDemo: true,
  },
  {
    id: 'demo-sci-01',
    title: 'Webb Telescope Detects Complex Organic Aerosols on Temperate Exoplanet K2-18b',
    description:
      'Infrared spectroscopy reveals methane, carbon dioxide, and intriguing atmospheric hazes inside a sub-Neptune habitable-zone world.',
    content:
      'Astrophysicists analyzing deep-field transmission spectra from the James Webb Space Telescope have mapped the upper atmosphere of exoplanet K2-18b with unprecedented precision. Multiple independent observations confirmed abundant methane and carbon dioxide alongside a scarcity of ammonia, consistent with a hydrogen-rich atmosphere overlying a deep liquid ocean. Researchers also spotted spectral signatures suggestive of complex photochemical hydrocarbons drifting in high-altitude clouds. Upcoming observation cycles will refine atmospheric temperature profiles to determine whether surface pressures permit stable liquid water.',
    url: 'https://example.com/news/webb-exoplanet-organic-aerosols',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    source: 'Science Daily',
    author: 'Dr. Henrik Lindqvist',
    category: 'Science',
    publishedAt: hoursAgo(5.5),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-sci-02',
    title: 'Solid-State Sodium-Ion Batteries Achieve 92% Capacity Retention After 3,000 Cycles',
    description:
      'Abundant salt-derived cathodes combined with ceramic electrolytes eliminate cobalt dependence and thermal runaway risks.',
    content:
      'Materials chemists at a joint university-industry lab unveiled a solid-state sodium-ion cell architecture capable of surviving 3,000 fast-charge cycles at room temperature. By engineering a flexible sulfide-ceramic separator that suppresses metallic dendrite growth, the team overcame the longevity bottleneck that long plagued sodium chemistries. Because sodium carbonate is orders of magnitude more abundant than lithium or cobalt, manufacturers project cell pack costs could fall below $45 per kilowatt-hour at scale. Pilot production lines for stationary grid storage are slated for commissioning next spring.',
    url: 'https://example.com/news/solid-state-sodium-batteries',
    imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',
    source: 'MIT Technology Review',
    author: 'Grace Kim',
    category: 'Science',
    publishedAt: hoursAgo(14),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-sci-03',
    title: 'Deep-Ocean Autonomous Gliders Map Hydrothermal Biodiversity Along Mid-Atlantic Ridge',
    description:
      'Swarming underwater drones equipped with eDNA samplers catalog dozens of previously unknown extremophile species.',
    content:
      'Marine biologists deployed a fleet of six long-endurance autonomous underwater gliders across uncharted segments of the Mid-Atlantic Ridge, returning terabytes of sonar bathymetry and environmental DNA profiles. Operating at depths exceeding 3,500 meters without surface support vessels, the gliders detected chemical plumes from twelve active hydrothermal vent fields. Preliminary genetic sequencing identified 34 novel microbial and invertebrate lineages thriving on chemosynthesis rather than sunlight. Researchers say the open dataset will guide international conservation boundaries ahead of deep-sea mineral reviews.',
    url: 'https://example.com/news/deep-ocean-gliders-biodiversity',
    imageUrl: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=900&q=80',
    source: 'Scientific American',
    author: 'Oliver Brooks',
    category: 'Science',
    publishedAt: hoursAgo(22),
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'demo-tech-05',
    title: 'Open Standard for Verifiable AI Content Provenance Gains Camera Maker Support',
    description:
      'Hardware-signed C2PA cryptographic manifests let newsrooms and readers verify original photo capture and edit histories.',
    content:
      'Major camera manufacturers and news wire agencies announced unified adoption of the C2PA content provenance standard directly inside mirrorless camera firmware. Every photograph captured on supported bodies receives a tamper-evident cryptographic signature recording shutter time, sensor hash, and subsequent editorial crops. Publishers integrating verification badges into digital editions allow readers to inspect an image’s edit chain with a single click. Media literacy advocates hail the rollout as a practical defense against synthetic misinformation during breaking news cycles.',
    url: 'https://example.com/news/c2pa-content-provenance-cameras',
    imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80',
    source: 'The Verge',
    author: 'Tessa Morgan',
    category: 'Technology',
    publishedAt: hoursAgo(17),
    readTime: '4 min read',
    isDemo: true,
  },
];

module.exports = mockNews;
