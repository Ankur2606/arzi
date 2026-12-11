export const FIELD_LABELS = {
  consumer_number: { en: "consumer number on the bill", hi: "बिल पर लिखा उपभोक्ता नंबर" },
  billing_month: { en: "which month's bill is wrong", hi: "किस महीने का बिल गलत है" },
  billed_amount: { en: "amount the bill asks for", hi: "बिल में मांगी गई राशि" },
  expected_amount: { en: "amount you think is correct", hi: "आपके हिसाब से सही राशि" },
  meter_reading: { en: "meter reading printed on the bill", hi: "बिल पर छपी मीटर रीडिंग" },
  complaint_date: { en: "date you complained or want to date the letter", hi: "शिकायत की तारीख या पत्र की तारीख" },
  incident_date: { en: "date of the incident", hi: "घटना की तारीख" },
  incident_place: { en: "place of the incident", hi: "घटना का स्थान" },
  police_station: { en: "police station where you went", hi: "जिस थाने में गए" },
  loss_amount: { en: "value of what you lost", hi: "नुकसान की राशि" },
  product: { en: "product you bought", hi: "खरीदा गया सामान" },
  purchase_date: { en: "date of purchase", hi: "खरीद की तारीख" },
  invoice_number: { en: "invoice or bill number", hi: "बिल या इनवॉइस संख्या" },
  amount_paid: { en: "amount you paid", hi: "भुगतान की गई राशि" },
  seller_name: { en: "shop or seller name", hi: "दुकान या विक्रेता का नाम" },
  defect_description: { en: "what is wrong with the product", hi: "सामान में क्या खराबी है" },
  public_authority: { en: "public office you are writing to", hi: "जिस सार्वजनिक कार्यालय को लिखना है" },
  information_sought: { en: "information you want", hi: "जो जानकारी चाहिए" },
  period_from: { en: "information from which date", hi: "किस तारीख से जानकारी" },
  period_to: { en: "information up to which date", hi: "किस तारीख तक जानकारी" },
  applicant_address: { en: "your address for the reply", hi: "उत्तर के लिए आपका पता" },
  employer_name: { en: "employer or company name", hi: "नियोक्ता या कंपनी का नाम" },
  designation: { en: "your job title", hi: "आपका पद" },
  joining_date: { en: "date you joined", hi: "नौकरी शुरू करने की तारीख" },
  months_unpaid: { en: "months for which salary is due", hi: "किन महीनों का वेतन बाकी है" },
  amount_due: { en: "total salary due", hi: "कुल बकाया वेतन" },
  last_working_day: { en: "last working day", hi: "अंतिम कार्य दिवस" },
  bank_name: { en: "bank name", hi: "बैंक का नाम" },
  account_number: { en: "account number (last 4 digits are enough)", hi: "खाता संख्या (अंतिम 4 अंक पर्याप्त हैं)" },
  transaction_date: { en: "date of the transaction", hi: "लेनदेन की तारीख" },
  amount: { en: "amount debited", hi: "कटी हुई राशि" },
  utr_number: { en: "UTR or transaction reference number", hi: "यूटीआर या लेनदेन संख्या" },
  applicant_name: { en: "your full name", hi: "आपका पूरा नाम" },
  applicant_place: { en: "your village, town or city", hi: "आपका गाँव, शहर या कस्बा" },
};

export const FIELD_HINTS = {
  billed_amount: "the amount the bill is demanding",
  expected_amount: "the amount the citizen says should be correct",
  amount: "the amount that was debited or lost",
  amount_paid: "the amount the citizen paid",
  amount_due: "total salary the citizen says is owed",
  complaint_date: "the date on the letter, if the citizen gave one",
};

export const COMMON_FIELDS = ["applicant_name", "applicant_place"];

export function label(field, lang = "en") {
  return FIELD_LABELS[field]?.[lang] || FIELD_LABELS[field]?.en || field.replace(/_/g, " ");
}
