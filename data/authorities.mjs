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
    ],
    "escalationPlan": [
      {
        "day": 0,
        "statutory": true,
        "basis": "Electricity Act 2003, s.42(5)",
        "en": "File the written complaint with the distribution company and keep the receipt or diary number.",
        "hi": "वितरण कंपनी में लिखित शिकायत दर्ज करें और रसीद या डायरी संख्या अवश्य लें।"
      },
      {
        "day": 30,
        "statutory": false,
        "basis": "Follow up, then the state CGRF",
        "en": "If nothing has happened, follow up in writing and then take it to the Consumer Grievance Redressal Forum of your distribution company. The exact window is set by your state regulator, so check the CGRF rules for your state.",
        "hi": "यदि कोई कार्रवाई न हुई हो तो लिखित पैरवी करें और फिर अपनी वितरण कंपनी के उपभोक्ता शिकायत निवारण फोरम में आवेदन दें। समय सीमा आपके राज्य नियामक तय करता है, इसलिए अपने राज्य के सीजीआरएफ नियम देखें।"
      },
      {
        "day": 45,
        "statutory": true,
        "basis": "Electricity Act 2003, s.42(6)",
        "en": "If the forum does not decide, you may make a representation to the Electricity Ombudsman appointed by the State Commission.",
        "hi": "यदि फोरम निर्णय नहीं देता, तो राज्य आयोग द्वारा नियुक्त विद्युत लोकपाल के समक्ष प्रतिनिधित्व कर सकते हैं।"
      }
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
    ],
    "escalationPlan": [
      {
        "day": 0,
        "statutory": true,
        "basis": "BNSS 2023, s.173(1)",
        "en": "Give the complaint in writing at the police station and ask for a copy with the station diary number.",
        "hi": "थाने में लिखित शिकायत दें और थाना डायरी संख्या सहित प्रति मांगें।"
      },
      {
        "day": 3,
        "statutory": true,
        "basis": "BNSS 2023, s.173(4)",
        "en": "If the station refuses to record it, send the substance of the complaint in writing by post to the Superintendent of Police.",
        "hi": "यदि थाना शिकायत दर्ज नहीं करता, तो शिकायत का सार लिखित रूप में डाक से पुलिस अधीक्षक को भेजें।"
      },
      {
        "day": 15,
        "statutory": true,
        "basis": "BNSS 2023, s.175(3)",
        "en": "If the Superintendent of Police does not act, apply to the Judicial Magistrate, who may direct an investigation.",
        "hi": "यदि पुलिस अधीक्षक कार्रवाई नहीं करते, तो न्यायिक मजिस्ट्रेट के समक्ष आवेदन दें, जो जाँच का आदेश दे सकते हैं।"
      }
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
    ],
    "escalationPlan": [
      {
        "day": 0,
        "statutory": false,
        "basis": "Good practice before filing",
        "en": "Send a written complaint to the seller and keep proof of sending.",
        "hi": "विक्रेता को लिखित शिकायत भेजें और भेजने का प्रमाण रखें।"
      },
      {
        "day": 15,
        "statutory": true,
        "basis": "Consumer Protection Act 2019, s.35",
        "en": "If there is no reply, file a complaint before the District Consumer Disputes Redressal Commission, online through e-Daakhil.",
        "hi": "उत्तर न मिलने पर जिला उपभोक्ता विवाद प्रतितोष आयोग में ई-दाखिल के माध्यम से ऑनलाइन शिकायत दर्ज करें।"
      },
      {
        "day": 730,
        "statutory": true,
        "basis": "Consumer Protection Act 2019, s.69",
        "en": "A consumer complaint must be filed within two years of the cause of action, so do not let it sit.",
        "hi": "उपभोक्ता शिकायत कारण उत्पन्न होने के दो वर्ष के भीतर दर्ज करनी होती है, इसलिए देर न करें।"
      }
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
    ],
    "escalationPlan": [
      {
        "day": 0,
        "statutory": true,
        "basis": "RTI Act 2005, s.6",
        "en": "File the application with the Public Information Officer with the ten rupee fee and keep the receipt.",
        "hi": "लोक सूचना अधिकारी को दस रुपये शुल्क के साथ आवेदन दें और रसीद रखें।"
      },
      {
        "day": 30,
        "statutory": true,
        "basis": "RTI Act 2005, s.7(1)",
        "en": "The information is due within thirty days. If it does not come, file a first appeal.",
        "hi": "जानकारी तीस दिन में मिलनी चाहिए। न मिलने पर प्रथम अपील दर्ज करें।"
      },
      {
        "day": 30,
        "statutory": true,
        "basis": "RTI Act 2005, s.19(1)",
        "en": "File the first appeal with the appellate authority in the same office, without any fee.",
        "hi": "उसी कार्यालय के अपीलीय अधिकारी के पास बिना शुल्क प्रथम अपील दर्ज करें।"
      },
      {
        "day": 60,
        "statutory": true,
        "basis": "RTI Act 2005, s.19(6)",
        "en": "The first appeal should be decided within thirty days of filing it. If it is not, a second appeal lies to the Information Commission.",
        "hi": "प्रथम अपील दाखिल होने के तीस दिन में निपटाई जानी चाहिए। न होने पर सूचना आयोग में द्वितीय अपील की जा सकती है।"
      }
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
    ],
    "escalationPlan": [
      {
        "day": 0,
        "statutory": false,
        "basis": "Good practice before filing",
        "en": "Send a written demand to the employer, by email and by registered post, and keep both proofs.",
        "hi": "नियोक्ता को ईमेल और रजिस्टर्ड डाक से लिखित मांग भेजें और दोनों के प्रमाण रखें।"
      },
      {
        "day": 15,
        "statutory": true,
        "basis": "Payment of Wages Act 1936, s.15",
        "en": "If nothing is paid, file a claim before the authority appointed under the Payment of Wages Act, through the district Labour Commissioner's office.",
        "hi": "भुगतान न होने पर जिला श्रम आयुक्त कार्यालय के माध्यम से वेतन भुगतान अधिनियम के अंतर्गत गठित प्राधिकारी के समक्ष दावा दायर करें।"
      }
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
    ],
    "escalationPlan": [
      {
        "day": 0,
        "statutory": true,
        "basis": "RBI circular DBR.No.Leg.BC.78/09.07.005/2017-18",
        "en": "Report the transaction to your bank at once, in writing, and keep the complaint reference number.",
        "hi": "लेनदेन की सूचना तुरंत लिखित रूप में बैंक को दें और शिकायत संख्या रखें।"
      },
      {
        "day": 3,
        "statutory": true,
        "basis": "RBI circular, zero liability window",
        "en": "Reporting within three working days keeps your liability at zero under the RBI circular. After that it can rise.",
        "hi": "आरबीआई परिपत्र के अनुसार तीन कार्य दिवस में सूचना देने पर आपकी देयता शून्य रहती है। उसके बाद बढ़ सकती है।"
      },
      {
        "day": 30,
        "statutory": true,
        "basis": "RBI Integrated Ombudsman Scheme 2021",
        "en": "If the bank has not resolved it in thirty days, complain to the RBI Ombudsman at cms.rbi.org.in.",
        "hi": "तीस दिन में समाधान न होने पर cms.rbi.org.in पर आरबीआई लोकपाल के पास शिकायत करें।"
      }
    ]
  }
];
