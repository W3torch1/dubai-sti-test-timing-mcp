export const TESTS = [
 {
  "id": "hiv_rapid",
  "name": "HIV rapid antibody/antigen test",
  "infection": "HIV",
  "sample": "finger-prick blood",
  "earliest_days": 23,
  "conclusive_days": 90,
  "typical_turnaround": "15-30 minutes",
  "source": "https://www.cdc.gov/hiv/testing/index.html"
 },
 {
  "id": "hiv_4th_gen",
  "name": "HIV 4th generation Ag/Ab test",
  "infection": "HIV",
  "sample": "venous blood",
  "earliest_days": 18,
  "conclusive_days": 45,
  "typical_turnaround": "1-2 days",
  "source": "https://www.cdc.gov/hiv/testing/index.html"
 },
 {
  "id": "hiv_rna",
  "name": "HIV RNA PCR (nucleic acid test)",
  "infection": "HIV",
  "sample": "venous blood",
  "earliest_days": 10,
  "conclusive_days": 33,
  "typical_turnaround": "2-4 days",
  "source": "https://www.cdc.gov/hiv/testing/index.html"
 },
 {
  "id": "chlamydia",
  "name": "Chlamydia NAAT",
  "infection": "Chlamydia trachomatis",
  "sample": "first-catch urine or swab",
  "earliest_days": 7,
  "conclusive_days": 14,
  "typical_turnaround": "1-3 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/screening-recommendations.htm"
 },
 {
  "id": "gonorrhoea",
  "name": "Gonorrhoea NAAT",
  "infection": "Neisseria gonorrhoeae",
  "sample": "first-catch urine, throat or rectal swab",
  "earliest_days": 5,
  "conclusive_days": 14,
  "typical_turnaround": "1-3 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/screening-recommendations.htm"
 },
 {
  "id": "syphilis",
  "name": "Syphilis serology (treponemal and non-treponemal)",
  "infection": "Treponema pallidum",
  "sample": "venous blood",
  "earliest_days": 21,
  "conclusive_days": 90,
  "typical_turnaround": "1-3 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/default.htm"
 },
 {
  "id": "hepatitis_b",
  "name": "Hepatitis B surface antigen (HBsAg)",
  "infection": "Hepatitis B virus",
  "sample": "venous blood",
  "earliest_days": 30,
  "conclusive_days": 84,
  "typical_turnaround": "1-3 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/default.htm"
 },
 {
  "id": "hepatitis_c",
  "name": "Hepatitis C antibody with RNA if reactive",
  "infection": "Hepatitis C virus",
  "sample": "venous blood",
  "earliest_days": 56,
  "conclusive_days": 84,
  "typical_turnaround": "1-3 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/default.htm"
 },
 {
  "id": "trichomonas",
  "name": "Trichomonas vaginalis NAAT",
  "infection": "Trichomonas vaginalis",
  "sample": "first-catch urine or vaginal swab",
  "earliest_days": 5,
  "conclusive_days": 28,
  "typical_turnaround": "2-4 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/default.htm"
 },
 {
  "id": "mycoplasma_genitalium",
  "name": "Mycoplasma genitalium NAAT",
  "infection": "Mycoplasma genitalium",
  "sample": "first-catch urine or vaginal swab",
  "earliest_days": 14,
  "conclusive_days": 28,
  "typical_turnaround": "2-4 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/mycoplasmagenitalium.htm"
 },
 {
  "id": "herpes_swab",
  "name": "Herpes simplex PCR of a lesion",
  "infection": "HSV-1 / HSV-2",
  "sample": "swab of an active sore",
  "earliest_days": null,
  "conclusive_days": null,
  "typical_turnaround": "2-4 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/default.htm"
 },
 {
  "id": "herpes_igg",
  "name": "HSV type-specific IgG",
  "infection": "HSV-1 / HSV-2",
  "sample": "venous blood",
  "earliest_days": 21,
  "conclusive_days": 112,
  "typical_turnaround": "1-3 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/default.htm"
 },
 {
  "id": "hpv_cervical",
  "name": "High-risk HPV test (cervical)",
  "infection": "Human papillomavirus",
  "sample": "cervical swab",
  "earliest_days": null,
  "conclusive_days": null,
  "typical_turnaround": "3-7 days",
  "source": "https://www.cdc.gov/std/treatment-guidelines/hpv.htm"
 }
];
export const SYMPTOMS = [
 {
  "symptom": "burning when passing urine",
  "suggested_tests": [
   "chlamydia",
   "gonorrhoea",
   "trichomonas",
   "mycoplasma_genitalium"
  ]
 },
 {
  "symptom": "unusual discharge",
  "suggested_tests": [
   "chlamydia",
   "gonorrhoea",
   "trichomonas",
   "mycoplasma_genitalium"
  ]
 },
 {
  "symptom": "genital sore or ulcer",
  "suggested_tests": [
   "herpes_swab",
   "syphilis",
   "hiv_4th_gen"
  ]
 },
 {
  "symptom": "sore throat after oral sex",
  "suggested_tests": [
   "gonorrhoea"
  ]
 },
 {
  "symptom": "flu-like illness 2-4 weeks after exposure",
  "suggested_tests": [
   "hiv_rna",
   "hiv_4th_gen"
  ]
 },
 {
  "symptom": "no symptoms, routine screen",
  "suggested_tests": [
   "hiv_4th_gen",
   "syphilis",
   "chlamydia",
   "gonorrhoea",
   "hepatitis_b",
   "hepatitis_c"
  ]
 }
];
