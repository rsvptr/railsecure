export const navItems = [
  { href: "/", label: "Overview" },
  { href: "/phishing", label: "Phishing" },
  { href: "/passwords", label: "Passwords" },
  { href: "/incident-lab", label: "Incidents" },
  { href: "/playbooks", label: "Playbooks" },
  { href: "/quiz", label: "Quiz" },
  { href: "/compliance", label: "Compliance" },
  { href: "/vulnerabilities", label: "CVE Feed" },
  { href: "/references", label: "References" },
  { href: "/awareness", label: "Awareness" },
] as const;

export const homeStats = [
  {
    value: "09",
    label: "Training modules",
    detail: "Practice, guidance, references, and live risk context in one workspace.",
  },
  {
    value: "Live",
    label: "NVD CVE feed",
    detail: "Filtered vulnerability monitoring with KEV-aware workflows.",
  },
  {
    value: "Claude",
    label: "AI assistance",
    detail: "Purpose-built flows for drills, triage, and plain-English explainers.",
  },
  {
    value: "Local",
    label: "Password tools",
    detail: "Generation and strength checks that stay in the browser.",
  },
] as const;

export const modules = [
  {
    code: "01",
    href: "/phishing",
    title: "Phishing Lab",
    tagline: "Simulate, score, triage",
    description:
      "Generate rail-specific phishing simulations, score analyst reads against hidden red flags, and triage pasted emails.",
  },
  {
    code: "02",
    href: "/passwords",
    title: "Password Studio",
    tagline: "Local-first utility",
    description:
      "Generate and score passwords entirely in the browser, so secrets never leave the device.",
  },
  {
    code: "03",
    href: "/incident-lab",
    title: "Incident Lab",
    tagline: "Pressure testing",
    description:
      "Run realistic IT and OT incident narratives, then benchmark your first-response strategy against sector practice.",
  },
  {
    code: "04",
    href: "/playbooks",
    title: "Playbooks",
    tagline: "Response design",
    description:
      "Build six-phase response playbooks for specific scenarios and compare them against your own drafts.",
  },
  {
    code: "05",
    href: "/quiz",
    title: "Knowledge Quiz",
    tagline: "Awareness checks",
    description:
      "Fresh multiple-choice checks on hygiene, regulation, and OT awareness with instant scoring and coaching.",
  },
  {
    code: "06",
    href: "/compliance",
    title: "Compliance Hub",
    tagline: "Regulation to operations",
    description:
      "Connect NIS2, GDPR, CER, ISO 27001, and IEC 62443 to concrete controls, tooling, and awareness planning.",
  },
  {
    code: "07",
    href: "/vulnerabilities",
    title: "Vulnerability Feed",
    tagline: "Live NVD intelligence",
    description:
      "Search and filter live CVEs by severity, window, and KEV status, with plain-English AI explainers.",
  },
  {
    code: "08",
    href: "/references",
    title: "Reference Library",
    tagline: "Official anchors",
    description:
      "A curated standards and guidance library, plus a scoped explainer for the parts people get stuck on.",
  },
  {
    code: "09",
    href: "/awareness",
    title: "Awareness Wall",
    tagline: "Why this matters",
    description:
      "Real transport-sector incidents, the patterns that repeat across them, and prompts for tabletop discussion.",
  },
] as const;

export const phishingTypes = [
  "Urgent IT security alert",
  "HR payroll issue",
  "Supplier invoice notification",
  "Internal system access request",
  "Exclusive staff offer",
  "Fake SharePoint or OneDrive link",
] as const;

export const scenarioCategories = [
  "Ransomware attack on the corporate network",
  "Signalling system compromise (OT)",
  "Customer data breach with GDPR implications",
  "Credential theft after phishing campaign",
  "DDoS attack on ticketing systems",
  "Insider threat activity",
  "Supply chain compromise via third-party software",
  "Legacy system exploitation",
] as const;

export const playbookCategories = [
  "Ransomware attack on critical systems",
  "Major data breach involving customer or employee data",
  "Targeted attack on rail signalling or OT systems",
  "Compromise of cloud services such as ticketing platforms",
  "Widespread phishing causing multiple account breaches",
  "Insider-led data exfiltration",
  "Denial-of-service attack affecting operations",
] as const;

export const complianceTools = [
  {
    title: "SIEM and SOC visibility",
    description:
      "Aggregate IT and OT telemetry, detect abnormal behavior early, and support evidential timelines for NIS2-grade incident handling.",
  },
  {
    title: "SOAR and case orchestration",
    description:
      "Coordinate repeatable response steps, triage queues, and notification workflows so the first 24 to 72 hours are less chaotic.",
  },
  {
    title: "GRC and control mapping",
    description:
      "Link legal obligations to actual controls, audit evidence, and named owners instead of treating compliance as a separate reporting exercise.",
  },
  {
    title: "Vulnerability management",
    description:
      "Track exposure across legacy IT, supplier software, and rail-adjacent OT dependencies with remediation context, not just scanner output.",
  },
  {
    title: "IAM, PAM, and MFA",
    description:
      "Reduce lateral movement risk, contain privileged misuse, and back up both GDPR data protection duties and essential-service resilience.",
  },
  {
    title: "OT-specific monitoring",
    description:
      "Bring signalling, control, and other operational networks into the detection picture while respecting safety and uptime constraints.",
  },
] as const;

export const programmeBlueprint = [
  {
    title: "Foundational awareness for all staff",
    points: [
      "Phishing and social engineering recognition",
      "Password hygiene, MFA, and password-manager adoption",
      "Incident reporting behavior and escalation timing",
      "Safe handling of customer and operational data",
    ],
  },
  {
    title: "Role-based depth",
    points: [
      "IT and OT teams need advanced detection, containment, and secure change practice",
      "Managers need decision-making, legal awareness, and crisis communication fluency",
      "Data-heavy teams need sharper GDPR-specific handling patterns",
    ],
  },
  {
    title: "Continuous reinforcement",
    points: [
      "Short refreshers instead of one annual event",
      "Live simulations and tabletop exercises",
      "Lessons learned captured from transport-sector incidents",
      "Clear metrics tied to reporting quality and reduction in risky behavior",
    ],
  },
] as const;

export const responseFramework = [
  {
    phase: "Preparation",
    description:
      "Define ownership, evidence handling, communications, backups, and OT safety boundaries before an incident happens.",
  },
  {
    phase: "Identification",
    description:
      "Verify the incident, scope affected systems, establish severity, and preserve the signals needed for decision-making.",
  },
  {
    phase: "Containment",
    description:
      "Limit spread fast while balancing service continuity and safety for rail operations and dependent systems.",
  },
  {
    phase: "Eradication",
    description:
      "Remove malicious access, close the exploited weakness, and confirm the environment is no longer hostile.",
  },
  {
    phase: "Recovery",
    description:
      "Restore services in controlled phases, validate clean state, and monitor closely for recurrence or hidden impact.",
  },
  {
    phase: "Lessons learned",
    description:
      "Capture what worked, where friction appeared, and which policy, tooling, or training gaps need to change.",
  },
] as const;

export const reportingTimeline = [
  {
    window: "24h",
    title: "NIS2 early warning",
    detail: "For a significant incident, send the early warning within 24 hours of becoming aware so the CSIRT or competent authority gets an early signal.",
  },
  {
    window: "72h",
    title: "NIS2 detailed notification",
    detail: "Follow with the incident notification within 72 hours, including severity, impact, and any indicators of compromise available at that stage.",
  },
  {
    window: "72h",
    title: "GDPR breach notification",
    detail: "If a personal data breach is likely to create risk for individuals, notify the DPC without undue delay and, where feasible, within 72 hours of awareness.",
  },
  {
    window: "1mo",
    title: "Final reporting and learning",
    detail: "Under NIS2, expect a final report within one month after the incident notification, then feed the lessons back into controls, comms, and exercises.",
  },
] as const;

export const referenceGroups = [
  {
    heading: "EU directives and regulation",
    links: [
      {
        title: "NIS2 Directive overview",
        url: "https://digital-strategy.ec.europa.eu/en/policies/nis2-directive",
        note: "Primary EU cybersecurity directive for essential and important entities.",
      },
      {
        title: "Critical Entities Resilience Directive",
        url: "https://www.consilium.europa.eu/en/policies/critical-entities-resilience/",
        note: "Operational resilience companion to cyber-focused obligations.",
      },
      {
        title: "ENISA transport cybersecurity",
        url: "https://www.enisa.europa.eu/topics/cybersecurity-of-critical-sectors/transport",
        note: "Sector guidance relevant to transport and rail operators.",
      },
      {
        title: "NIS2 Directive FAQ",
        url: "https://digital-strategy.ec.europa.eu/en/faqs/directive-measures-high-common-level-cybersecurity-across-union-nis2-directive-faqs",
        note: "Useful practical summary of scope, timelines, and reporting expectations.",
      },
    ],
  },
  {
    heading: "Irish guidance and law",
    links: [
      {
        title: "NCSC Ireland",
        url: "https://www.ncsc.gov.ie/",
        note: "National cyber guidance, alerts, and supporting resources.",
      },
      {
        title: "Irish Data Protection Act 2018",
        url: "https://www.irishstatutebook.ie/eli/2018/act/7/enacted/en/html",
        note: "Irish legal implementation detail around GDPR obligations.",
      },
      {
        title: "Data Protection Commission obligations",
        url: "https://www.dataprotection.ie/en/organisations/know-your-obligations",
        note: "Practical compliance guidance for organisations operating in Ireland.",
      },
      {
        title: "DPC breach notification guide",
        url: "https://www.dataprotection.ie/en/faqs/responsibilities-data-controllers/what-do-i-do-if-there-security-breach",
        note: "Plain-language guidance on when to notify the DPC and affected individuals.",
      },
    ],
  },
  {
    heading: "Standards and practice",
    links: [
      {
        title: "ISO/IEC 27001",
        url: "https://www.iso.org/isoiec-27001-information-security.html",
        note: "Information security management system baseline.",
      },
      {
        title: "IEC 62443",
        url: "https://www.isa.org/standards-and-publications/isa-standards/isa-iec-62443-series-of-standards",
        note: "OT and industrial control system security standard series.",
      },
      {
        title: "NIST Cybersecurity Framework",
        url: "https://www.nist.gov/cyberframework",
        note: "Widely adopted structure for identifying, protecting, detecting, responding, and recovering.",
      },
      {
        title: "ENISA railway cyber risk management",
        url: "https://www.enisa.europa.eu/publications/railway-cybersecurity-good-practices-in-cyber-risk-management",
        note: "Rail-specific good practices for railway undertakings and infrastructure managers.",
      },
    ],
  },
] as const;

export const awarenessPatterns = [
  "Third-party and supplier dependencies keep showing up in real transport incidents.",
  "Passenger-facing systems may not be safety-critical, but they still create disruption, reputational damage, and operational workload.",
  "Legacy radio and OT environments can stay exposed for years when authentication and segmentation lag behind.",
  "Teams with credible manual fallback processes usually absorb impact better.",
] as const;

export const awarenessQuestions = [
  "Which services would we have to run manually for the first 24 hours if core systems were unavailable?",
  "Which suppliers or support tools could interrupt operations even if our own network stayed intact?",
  "How would we separate customer-information disruption from genuinely safety-critical degradation?",
  "Who needs to be told first when an incident affects service delivery, customer data, and public confidence at the same time?",
] as const;

export const awarenessIncidents = [
  {
    title: "NotPetya at Maersk",
    year: "2017",
    category: "Shipping and logistics",
    impact: "Port and cargo operations were disrupted globally, and Maersk later said the incident could cost $250 million to $300 million.",
    takeaway: "A destructive IT event can become a transport operations crisis quickly, even when attackers never touch safety systems directly.",
    url: "https://fortune.com/2017/06/28/petya-ransomware-cyber-attack-maersk-delays/",
    source: "Reuters / Fortune",
  },
  {
    title: "Belarusian Railway disruption",
    year: "2022",
    category: "Rail IT systems",
    impact: "Ticketing and internal railway systems were disrupted after activists said they had breached and encrypted systems to slow Russian troop movement.",
    takeaway: "Rail systems can become direct targets in broader geopolitical conflict, and customer-facing disruption may only be one part of the impact.",
    url: "https://www.railway-technology.com/news/belarusian-railway-cyber-breach/",
    source: "Railway Technology",
  },
  {
    title: "DSB supply-chain outage",
    year: "2022",
    category: "Third-party compromise",
    impact: "A compromise at subcontractor Supeo led to several hours of train standstill in Denmark because drivers could not access a key support application.",
    takeaway: "A supplier issue can still stop the railway, even when core infrastructure is not the direct target.",
    url: "https://www.euronews.com/next/2022/11/03/denmark-cybersecurity",
    source: "Reuters / Euronews",
  },
  {
    title: "PKP radio stop-signal hack",
    year: "2023",
    category: "Legacy rail communications",
    impact: "More than 20 trains were halted in Poland after attackers abused an unauthenticated emergency radio-stop command.",
    takeaway: "Old signalling and radio assumptions can leave safety-adjacent systems exposed long after the weakness is publicly known.",
    url: "https://www.wired.com/story/poland-train-radio-stop-attack/",
    source: "WIRED",
  },
  {
    title: "Transport for London cyber incident",
    year: "2024",
    category: "Urban transport platform",
    impact: "TfL detected a cyber incident on 1 September 2024 and only restored some customer functions, such as journey histories and refund features, in December.",
    takeaway: "Even when services keep running, recovery for customer systems, data handling, and public confidence can be long and resource-heavy.",
    url: "https://tfl.gov.uk/corporate/transparency/freedom-of-information/foi-request-detail?referenceId=FOI-0058-2526",
    source: "Transport for London",
  },
  {
    title: "Network Rail station Wi-Fi incident",
    year: "2024",
    category: "Passenger-facing systems",
    impact: "Wi-Fi at 19 major UK stations was suspended after an unauthorised change to a landing page pushed extremist content to passengers.",
    takeaway: "Systems that look peripheral can still create public alarm, reputational damage, and immediate operational overhead.",
    url: "https://www.theguardian.com/uk-news/2024/sep/26/wifi-suspended-big-uk-train-stations-cybersecurity-incident",
    source: "The Guardian / Network Rail statement",
  },
  {
    title: "Ukrzaliznytsia cyberattack",
    year: "2025",
    category: "National rail IT services",
    impact: "Ukraine's state railway said a targeted cyberattack hit passenger and freight systems, forcing ticket sales back to stations and trains until services were partially restored.",
    takeaway: "Manual fallback, staffed counters, and resilient offline processes are not old-fashioned. They are part of continuity.",
    url: "https://wsau.com/2025/03/27/ukraine-state-railway-says-online-services-partially-restored-after-cyber-attack/",
    source: "Reuters",
  },
] as const;
