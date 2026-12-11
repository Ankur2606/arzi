// Generated from data/authorities.json - edit the JSON, then run: node scripts/build-kb.mjs
export const AUTHORITIES = [
  {
    "id": "electricity-bill",
    "title": {
      "en": "Wrong or inflated electricity bill",
      "hi": "बिजली का बिल गलत या ज़्यादा आना"
    },
    "authority": {
      "en": "Executive Engineer (O&M), Sub-Divisional Office of the distribution company",
      "hi": "कार्यपालक अभियंता (ओ एंड एम), वितरण कंपनी का उप-मंडलीय कार्यालय"
    },
    "legalBasis": [
      {
        "act": "Electricity Act, 2003",
        "section": "Section 42(5)",
        "note": "Every distribution licensee must have a forum for redressal of grievances of consumers.",
        "source": "https://www.indiacode.nic.in/handle/123456789/2058",
        "actHi": "विद्युत अधिनियम, 2003"
      }
    ],
    "escalation": {
      "en": "If the complaint is not resolved in 30 days, make a representation to the Ombudsman appointed by the State Electricity Regulatory Commission under Section 42(6).",
      "hi": "30 दिन में समाधान न होने पर राज्य विद्युत नियामक आयोग द्वारा नियुक्त ऑम्बुड्समैन के समक्ष धारा 42(6) के अंतर्गत प्रतिनिधित्व दें।"
    },
    "documents": {
      "en": [
        "Copy of the disputed bill",
        "Previous paid bills (last 3)",
        "Meter reading photograph if available",
        "Consumer number proof"
      ],
      "hi": [
        "विवादित बिल की प्रति",
        "पिछले तीन भुगतान किए गए बिल",
        "मीटर रीडिंग का फोटो (यदि हो)",
        "उपभोक्ता संख्या का प्रमाण"
      ]
    },
    "facts": [
      "consumer_number",
      "billing_month",
      "billed_amount",
      "expected_amount",
      "meter_reading",
      "complaint_date"
    ]
  },
  {
    "id": "police-complaint",
    "title": {
      "en": "Police station refusing to register a complaint",
      "hi": "पुलिस थाना शिकायत दर्ज नहीं कर रहा"
    },
    "authority": {
      "en": "Superintendent of Police / Deputy Commissioner of Police of the district",
      "hi": "जिले के पुलिस अधीक्षक / पुलिस उपायुक्त"
    },
    "legalBasis": [
      {
        "act": "Bharatiya Nagarik Suraksha Sanhita, 2023",
        "actHi": "भारतीय नागरिक सुरक्षा संहिता, 2023",
        "section": "Section 173(4)",
        "note": "If a police station refuses to record information about a cognizable offence, the aggrieved person may send the substance of it in writing to the Superintendent of Police, who must investigate or direct an investigation.",
        "source": "https://indiankanoon.org/doc/177044120/"
      }
    ],
    "escalation": {
      "en": "If the Superintendent of Police does not act, apply to the Magistrate under Section 175(3) BNSS.",
      "hi": "यदि पुलिस अधीक्षक कार्रवाई नहीं करते, तो बीएनएसएस की धारा 175(3) के अंतर्गत मजिस्ट्रेट के समक्ष आवेदन दें।"
    },
    "documents": {
      "en": [
        "Copy of the written complaint given to the police station",
        "Any receipt or diary number",
        "Identity proof",
        "Evidence: photos, messages, bills"
      ],
      "hi": [
        "थाने में दी गई लिखित शिकायत की प्रति",
        "रसीद या डायरी संख्या (यदि हो)",
        "पहचान पत्र",
        "साक्ष्य: फोटो, संदेश, बिल"
      ]
    },
    "facts": [
      "incident_date",
      "incident_place",
      "police_station",
      "complaint_date",
      "loss_amount"
    ]
  },
  {
    "id": "consumer-complaint",
    "title": {
      "en": "Defective product or denied refund",
      "hi": "खराब सामान या रिफंड से इनकार"
    },
    "authority": {
      "en": "President, District Consumer Disputes Redressal Commission",
      "hi": "अध्यक्ष, जिला उपभोक्ता विवाद प्रतितोष आयोग"
    },
    "legalBasis": [
      {
        "act": "Consumer Protection Act, 2019",
        "section": "Section 34 and Section 35",
        "note": "A consumer may file a complaint before the District Commission; filing can be done online through e-Daakhil.",
        "source": "https://consumerhelpline.gov.in/",
        "actHi": "उपभोक्ता संरक्षण अधिनियम, 2019"
      }
    ],
    "escalation": {
      "en": "File online at e-Daakhil (edaakhil.nic.in) if the seller ignores a written notice for 15 days.",
      "hi": "विक्रेता द्वारा 15 दिन में लिखित नोटिस का उत्तर न देने पर ई-दाखिल (edaakhil.nic.in) पर ऑनलाइन शिकायत करें।"
    },
    "documents": {
      "en": [
        "Purchase invoice",
        "Warranty or guarantee card",
        "Written complaint sent to the seller and its reply",
        "Payment proof"
      ],
      "hi": [
        "खरीद का बिल",
        "वारंटी या गारंटी कार्ड",
        "विक्रेता को भेजी गई लिखित शिकायत और उसका उत्तर",
        "भुगतान का प्रमाण"
      ]
    },
    "facts": [
      "product",
      "purchase_date",
      "invoice_number",
      "amount_paid",
      "seller_name",
      "defect_description"
    ]
  },
  {
    "id": "rti",
    "title": {
      "en": "Information request from a public office",
      "hi": "सार्वजनिक कार्यालय से जानकारी मांगना"
    },
    "authority": {
      "en": "Public Information Officer (PIO) of the concerned public authority",
      "hi": "संबंधित लोक प्राधिकरण के लोक सूचना अधिकारी (पीआईओ)"
    },
    "legalBasis": [
      {
        "act": "Right to Information Act, 2005",
        "section": "Section 6",
        "note": "A request may be made in writing or electronically with the prescribed fee; no reason needs to be given.",
        "source": "https://rti.gov.in/",
        "actHi": "सूचना का अधिकार अधिनियम, 2005"
      }
    ],
    "escalation": {
      "en": "If no reply in 30 days, file a first appeal under Section 19(1) with the appellate authority.",
      "hi": "30 दिन में उत्तर न मिलने पर धारा 19(1) के अंतर्गत प्रथम अपील अधिकारी को अपील करें।"
    },
    "documents": {
      "en": [
        "Fee receipt of Rs 10 (IPO, court fee stamp or online payment)",
        "Copy of identity proof",
        "Copy of the application"
      ],
      "hi": [
        "10 रुपये शुल्क की रसीद (आईपीओ, कोर्ट फीस स्टाम्प या ऑनलाइन भुगतान)",
        "पहचान पत्र की प्रति",
        "आवेदन की प्रति"
      ]
    },
    "facts": [
      "public_authority",
      "information_sought",
      "period_from",
      "period_to",
      "applicant_address"
    ]
  },
  {
    "id": "salary-unpaid",
    "title": {
      "en": "Salary or wages not paid by employer",
      "hi": "नियोक्ता द्वारा वेतन नहीं दिया जाना"
    },
    "authority": {
      "en": "Labour Commissioner / Assistant Labour Commissioner of the district",
      "hi": "जिले के श्रम आयुक्त / सहायक श्रम आयुक्त"
    },
    "legalBasis": [
      {
        "act": "Payment of Wages Act, 1936",
        "section": "Section 15",
        "note": "A worker may claim unpaid wages before the authority appointed under the Act.",
        "source": "https://labour.gov.in/",
        "actHi": "वेतन भुगतान अधिनियम, 1936"
      }
    ],
    "escalation": {
      "en": "If the employer still does not pay, the Labour Court can be approached through the Labour Commissioner's office.",
      "hi": "फिर भी भुगतान न होने पर श्रम आयुक्त कार्यालय के माध्यम से श्रम न्यायालय जाया जा सकता है।"
    },
    "documents": {
      "en": [
        "Appointment letter or contract",
        "Salary slips for the months claimed",
        "Bank statement showing non-payment",
        "Written demand sent to the employer"
      ],
      "hi": [
        "नियुक्ति पत्र या अनुबंध",
        "दावे के महीनों की सैलरी स्लिप",
        "बैंक स्टेटमेंट जिसमें भुगतान न होना दिखे",
        "नियोक्ता को भेजा गया लिखित मांग पत्र"
      ]
    },
    "facts": [
      "employer_name",
      "designation",
      "joining_date",
      "months_unpaid",
      "amount_due",
      "last_working_day"
    ]
  },
  {
    "id": "upi-bank-fraud",
    "title": {
      "en": "Money taken by mistake / unauthorised transaction",
      "hi": "गलत तरीके से पैसा कटना / अनधिकृत लेनदेन"
    },
    "authority": {
      "en": "Nodal Officer, Grievance Redressal of the bank, then the RBI Ombudsman",
      "hi": "बैंक के शिकायत निवारण नोडल अधिकारी, फिर आरबीआई ऑम्बुड्समैन"
    },
    "legalBasis": [
      {
        "act": "RBI circular on customer protection and limited liability in unauthorised electronic banking transactions, 2017",
        "actHi": "अनधिकृत इलेक्ट्रॉनिक बैंकिंग लेनदेन में ग्राहक संरक्षण और सीमित देयता पर आरबीआई परिपत्र, 2017",
        "section": "DBR.No.Leg.BC.78/09.07.005/2017-18",
        "note": "A customer who reports an unauthorised transaction within three working days has zero liability.",
        "source": "https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=17754"
      }
    ],
    "escalation": {
      "en": "If the bank does not resolve it within 30 days, complain to the RBI Ombudsman under the Reserve Bank - Integrated Ombudsman Scheme, 2021 at cms.rbi.org.in.",
      "hi": "30 दिन में समाधान न होने पर आरबीआई एकीकृत लोकपाल योजना, 2021 के अंतर्गत cms.rbi.org.in पर शिकायत करें।"
    },
    "documents": {
      "en": [
        "Bank statement for the period",
        "Transaction reference / UTR number",
        "Screenshot of the transaction",
        "Written complaint sent to the bank"
      ],
      "hi": [
        "अवधि का बैंक स्टेटमेंट",
        "लेनदेन संदर्भ / यूटीआर संख्या",
        "लेनदेन का स्क्रीनशॉट",
        "बैंक को भेजी गई लिखित शिकायत"
      ]
    },
    "facts": [
      "bank_name",
      "account_number",
      "transaction_date",
      "amount",
      "utr_number",
      "complaint_date"
    ]
  }
];
