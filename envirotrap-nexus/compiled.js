// EnviroTrap Nexus v0.3.0 - IBM AI for Good Challenge
// Real Attribution Engine built from 79,533 actual UIUC LoadMan records
// GPS nearest-centroid: 84.8% top-1 / 97.8% top-3 (held-out 20% test set)
// RFID lookup: 179 container-to-building mappings, 100% accuracy when RFID present
// Source: UIUC_LoadMan_Consolidated_Dataset.xlsx, Betsy Ruckman, F&S, UIUC

const {
  useState,
  useMemo,
  useEffect,
  useRef
} = React;
const {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} = Recharts;

// ─── PALETTE ──────────────────────────────────────────────────────────────────
const PAL = {
  navy: '#13294b',
  navyMid: '#2d5a8e',
  navyLight: '#3b6fae',
  cream: '#f2f5f8',
  creamDark: '#e8eef4',
  border: '#dce5ed',
  teal: '#2d6a4f',
  tealLight: '#66b089',
  amber: '#e9a825',
  amberDark: '#a87214',
  amberBg: '#fef9ec',
  red: '#dc2626',
  redLight: '#fee2e2',
  purple: '#7c3aed',
  muted: '#6b7280',
  text: '#374151',
  white: '#ffffff',
  PROVENANCE: {
    verified: '#2d6a4f',
    ai_inferred: '#3b6fae',
    unknown: '#9ca3af'
  },
  STREAMS: {
    'Landfill': '#6b7280',
    'Recycling': '#2d6a4f',
    'Cardboard': '#3b6fae',
    'Paper': '#c4a360',
    'Unknown': '#9ca3af'
  }
};
const MC = ['#1e3a5f', '#2d6a4f', '#3b6fae', '#e9a825', '#66b089', '#c4a360', '#80a2ce', '#a87214'];

// ─── REAL MODEL DATA ─────────────────────────────────────────────────────────
// Derived from 9,989 verified LoadMan records. NOT synthetic.
// See UIUC_LoadMan_Consolidated_Dataset.xlsx for full provenance.
const REAL_MODEL = {
  "rfid_to_site": {
    "0105670000000000000015C6": "VET MED BASIC SCIENCES BUILDING",
    "0105670000000000000015EA": "VETERINARY RES FARM-CLINICAL RES BARN",
    "0105670000000000000014D3": "VET MED BASIC SCIENCES BUILDING",
    "010567000000000000001612": "ORCHARD DOWNS APARTMENTS",
    "010567000000000000001477": "ORCHARD DOWNS APARTMENTS",
    "0105670000000000000016B0": "ORCHARD DOWNS APARTMENTS",
    "01056700000000000000139E": "ORCHARD DOWNS APARTMENTS",
    "0105670000000000000011C5": "ORCHARD DOWNS APARTMENTS",
    "010567000000000000001470": "ORCHARD DOWNS APARTMENTS",
    "010567000000000000001494": "ORCHARD DOWNS APARTMENTS",
    "010567000000000000001481": "VETERINARY TEACHING HOSPITAL",
    "010567000000000000001459": "ORCHARD DOWNS APARTMENTS",
    "01056700000000000000169A": "VETERINARY MEDICINE CHILLER PLANT",
    "010567000000000000001413": "VETERINARY TEACHING HOSPITAL",
    "010567000000000000001656": "AGRICULTURAL ENGR SCIENCES BLDG",
    "0105670000000000000015F8": "EDUCATION BUILDING",
    "0105670000000000000015D7": "VEGETABLE CROPS SHOP & STORAGE BUILDING",
    "010567000000000000001569": "National Soybean Resarch",
    "010567000000000000001718": "TEMPLE HOYNE BUELL HALL",
    "010567000000000000001597": "VET MED BASIC SCIENCES BUILDING",
    "010567000000000000001497": "ORCHARD DOWNS APARTMENTS",
    "01056700000000000000167E": "TURNER HALL",
    "010567000000000000001417": "ILLINI UNION BOOKSTORE",
    "0105670000000000000015FC": "GIES BUSINESS INSTRUCTIONAL FACILITY",
    "0105670000000000000017AA": "LAW BUILDING",
    "01056700000000000000140E": "ANIMAL SCIENCES LABORATORY",
    "0105670000000000000016AB": "ILLINI UNION BOOKSTORE",
    "01056700000000000000158C": "MUMFORD HALL",
    "010567000000000000001913": "SPEECH AND HEARING SCIENCE",
    "010567000000000000001889": "GRAINGER ENGINEERING LIBRARY",
    "010567000000000000001A12": "Institute for government and public affairs",
    "010567000000000000001779": "ADMISSIONS AND RECORDS BUILDING",
    "0105670000000000000013E1": "MEAT SCIENCE LABORATORY",
    "01056700000000000000191B": "FORBES NATURAL HISTORY BUILDING",
    "01056700000000000000189C": "REHABILITATION EDUCATION CENTER",
    "010567000000000000001989": "PERSONNEL SERVICES BUILDING",
    "0105670000000000000013EC": "Huff Hall",
    "010567000000000000001437": "LINCOLN HALL",
    "01056700000000000000177E": "KENNEY GYMNASIUM",
    "01056700000000000000191D": "PUBLIC SAFETY BUILDING",
    "01056700000000000000149F": "MUSIC BUILDING",
    "010567000000000000001C41": "E-14 Community Cardboard",
    "0105670000000000000018B0": "OAK STREET CHILLER PLANT",
    "01056700000000000000182B": "MECHANICAL ENGINEERING LABORATORY",
    "0105670000000000000014A9": "Foreign Language Building",
    "010567000000000000001489": "Carl R. Woese Institute for Genomic Biology",
    "0105670000000000000017F6": "NUCLEAR PHYSICS LABORATORY",
    "0105670000000000000019C6": "PSYCHOLOGY LABORATORY",
    "010567000000000000001BB9": "MICRO AND NANOTECHNOLOGY LABORATORY",
    "01056700000000000000180E": "UNIVERSITY HIGH SCHOOL",
    "010567000000000000001777": "Smith Music Building",
    "0105670000000000000019ED": "KRANNERT CENTER FOR PERFORMING ARTS",
    "01056700000000000000144A": "TAFT HOUSE",
    "010567000000000000001732": "ILLINOIS SUSTAINABLE TECHNOLOGY CENTER",
    "010567000000000000001945": "OAK STREET LIBRARY FACILITY",
    "0105670000000000000017E5": "CHILD DEVELOPMENT LABORATORY",
    "01056700000000000000196F": "LEVIS FACULTY CENTER",
    "010567000000000000001985": "UNIVERSITY PRESS BUILDING",
    "01056700000000000000176E": "CLARK HALL",
    "010567000000000000001476": "ALTGELD HALL",
    "043465000000000000009395": "PRESIDENT'S HOUSE",
    "0434650000000000000097E6": "CERAMICS BUILDING",
    "043465000000000000009423": "ENGINEERING HALL",
    "04346500000000000000951C": "STUDENT-STAFF APTS-300 S GOODWIN, U",
    "0434650000000000000093E3": "STUDENT STAFF APTS #2-GREEN/GOODWIN",
    "043465000000000000009510": "ASHTON WOODS APARTMENTS",
    "04346500000000000000958D": "ASHTON WOODS APARTMENTS",
    "01056700000000000000165E": "EDUCATION BUILDING",
    "043465000000000000009639": "ENTERPRISE WORKS",
    "04346500000000000000967F": "NORTH CAMPUS PARKING DECK",
    "0434650000000000000093F0": "TRANSPORTATION BUILDING",
    "04346500000000000000957C": "ORCHARD DOWNS APARTMENTS",
    "043465000000000000009339": "ORCHARD DOWNS APARTMENTS",
    "043465000000000000009460": "ORCHARD DOWNS APARTMENTS",
    "04346500000000000000953D": "ORCHARD DOWNS APARTMENTS",
    "043465000000000000009629": "ENTERPRISE WORKS",
    "043465000000000000009594": "ADVANCED COMPUTATION BLDG",
    "0434650000000000000096CC": "NATURAL HISTORY BUILDING",
    "043465000000000000009301": "909 W OREGON ST",
    "0434650000000000000093E1": "CROP SCIENCES RESEARCH FACILITY",
    "0434650000000000000092D0": "508 S Sixth St",
    "043465000000000000009590": "ENGINEERING SCIENCES BUILDING",
    "0434650000000000000092DB": "C-7 PARKING STRUCTURE, STUDENT STAFF",
    "043465000000000000009623": "DANIELS HALL",
    "043465000000000000009600": "DAVID KINLEY HALL",
    "043465000000000000009515": "SIEBEL CENTER FOR COMPUTER SCIENCE",
    "043465000000000000009482": "Roger Adams Laboratory",
    "0105670000000000000014AE": "MUMFORD HALL",
    "010567000000000000001954": "E-14 Community Cardboard",
    "04346500000000000000935B": "DAVID KINLEY HALL",
    "0434650000000000000096BD": "Krannert Art Museum",
    "010567000000000000001882": "HARDING BAND BUILDING",
    "04346500000000000000957E": "FRUIT RESEARCH FARM - ADMIN. BLDG.",
    "0434650000000000000092D9": "FSI - FIREMANSHIP TRAINING FACILITIES",
    "0434650000000000000096C4": "ASHTON WOODS APARTMENTS",
    "043465000000000000009326": "ENGLISH BUILDING",
    "043465000000000000009563": "NORTH CAMPUS CHILLER PLANT",
    "010567000000000000001745": "National Soybean Resarch",
    "0434650000000000000093B2": "Babcock Hall",
    "0434650000000000000094A1": "Computer Application Building",
    "0105670000000000000013AA": "STUDENT DINING AND RESIDENTIAL PROGRAMS",
    "043465000000000000009441": "LINCOLN AVENUE RESIDENCE HALL",
    "04346500000000000000939F": "ADMIN INFORMATION TECHNOLOGY BLDG",
    "01056700000000000000158E": "HOPKINS HALL",
    "01056700000000000000146F": "Ikenberry Commons- Scott Hall",
    "01056700000000000000150D": "Huff Hall",
    "0434650000000000000093C5": "STUDENT SERVICES ARCADE BUILDING",
    "010567000000000000001A38": "MICRO AND NANOTECHNOLOGY LABORATORY",
    "043465000000000000009607": "DIGITAL COMPUTER LABORATORY",
    "043465000000000000009413": "HOUSING WAREHOUSE",
    "01056700000000000000139C": "ALTGELD HALL",
    "0434650000000000000093F7": "NORTH CAMPUS PARKING DECK",
    "043465000000000000009534": "805 PENNSYLVANIA AVE",
    "043465000000000000009421": "MEMORIAL STADIUM",
    "0434650000000000000094AF": "MEDICAL SCIENCES BUILDING",
    "04346500000000000000954F": "SWANLUND ADMINISTRATION BUILDING",
    "04346500000000000000940E": "PENNSYLVANIA AVENUE RESIDENCE HALLS",
    "01056700000000000000138E": "Ikenberry Commons- Bousfield Hall",
    "010567000000000000001464": "IKENBERRY COMMONS -  NUGENT HALL",
    "0434650000000000000093AF": "OPTICAL PHYSICS AND ENGINEERING BLDG",
    "043465000000000000009680": "CHILDREN'S RESEARCH CENTER",
    "0434650000000000000092D2": "CAMPBELL HALL",
    "010567000000000000001546": "IKENBERRY COMMONS - WASSAJA HALL",
    "0105670000000000000013F7": "IKENBERRY COMMONS -  NUGENT HALL",
    "010567000000000000001451": "Ikenberry Commons- Weston Hall",
    "010567000000000000001469": "HOPKINS HALL",
    "0105670000000000000014CA": "TAFT VAN DOREN RESIDENCE HALLS",
    "0105670000000000000013A3": "Ikenberry Commons- Weston Hall",
    "043465000000000000009419": "901 W OREGON ST",
    "04346500000000000000941C": "901 W OREGON ST",
    "043465000000000000009546": "NATIONAL PETASCALE COMPUTING FACILITY",
    "01056700000000000000163C": "SNYDER HALL",
    "0434650000000000000093EA": "Poultry Hatchery #1",
    "0434650000000000000095B4": "ENGINEERING HALL",
    "010567000000000000001525": "SNYDER HALL",
    "010567000000000000001466": "Ikenberry Commons- Scott Hall",
    "043465000000000000009652": "MEMORIAL STADIUM",
    "0434650000000000000095A7": "CERAMICS BUILDING",
    "0434650000000000000094E9": "111 E GREEN ST (LEASED)",
    "01056700000000000000143f": "ORCHARD DOWNS APARTMENTS",
    "043465000000000000009418": "ILLINI UNION",
    "01056700000000000000157C": "NUCLEAR PHYSICS LABORATORY",
    "0434650000000000000094F5": "LIBRARY",
    "010567000000000000001874": "SPEECH AND HEARING SCIENCE",
    "010567000000000000001878": "NEWMARK CIVIL ENGINEERING BUILDING",
    "0105670000000000000014CE": "NOBLE HALL",
    "043465000000000000009511": "ADMIN INFORMATION TECHNOLOGY BLDG",
    "01056700000000000000172F": "CLARK HALL",
    "043465000000000000009536": "SEITZ MATERIALS RESEARCH LAB",
    "04346500000000000000952E": "HOUSING WAREHOUSE",
    "043465000000000000009689": "WATER SURVEY RESEARCH CENTER #7",
    "043465000000000000009692": "AGRICULTURE SERVICES BUILDING",
    "0434650000000000000096C8": "METAL STORAGE BUILDING",
    "010567000000000000001926": "SPURLOCK MUSEUM",
    "0105670000000000000017EE": "PERSONNEL SERVICES BUILDING",
    "0434650000000000000095BC": "HorTICULTURE FIELD Research LABORATORY",
    "04346500000000000000934B": "907 1/2 W Nevada",
    "0434650000000000000094BB": "Bielfeldt Athletic Administration Building",
    "043465000000000000009497": "HORTICULTURE FIELD LABORATORY",
    "01056700000000000000121F": "Stock Pavilion",
    "01056700000000000000146B": "TEMPLE HOYNE BUELL HALL",
    "0105670000000000000014B2": "LINCOLN HALL",
    "0434650000000000000092D1": "AGRICULTURE SERVICES BUILDING",
    "0434650000000000000094A2": "TRANSPORTATION BUILDING",
    "0434650000000000000093FB": "Carl R. Woese Institute for Genomic Biology",
    "043465000000000000009574": "BECKMAN INSTITUTE",
    "0105670000000000000014F5": "HENRY ADMINISTRATION BUILDING",
    "04346500000000000000962C": "SPECIAL MATERIALS STORAGE FACILITY",
    "0105670000000000000015DA": "FORBES NATURAL HISTORY BUILDING",
    "04346500000000000000951D": "ILLINI UNION",
    "043465000000000000009FB8": "DALKEY ARCHIVE PRESS (PSSB)",
    "04346500000000000000948F": "SOYFACE BARN",
    "04346500000000000000952F": "NATIONAL CENTER SUPERCOMPUTING APPLICATIONS",
    "043465000000000000009524": "Computer Application Building",
    "0434650000000000000095BF": "POLLINATARIUM",
    "04346500000000000000965E": "MEMORIAL STADIUM",
    "043465000000000000009572": "MEMORIAL STADIUM",
    "043465000000000000009670": "MEMORIAL STADIUM",
    "0434650000000000000095B1": "MEMORIAL STADIUM"
  },
  "site_centroids": {
    "VET MED BASIC SCIENCES BUILDING": {
      "lat": 40.092716,
      "lon": 88.221981
    },
    "VETERINARY RES FARM-CLINICAL RES BARN": {
      "lat": 40.093158,
      "lon": 88.221488
    },
    "ORCHARD DOWNS APARTMENTS": {
      "lat": 40.09217,
      "lon": 88.211978
    },
    "VETERINARY TEACHING HOSPITAL": {
      "lat": 40.090756,
      "lon": 88.223211
    },
    "VETERINARY MEDICINE CHILLER PLANT": {
      "lat": 40.092651,
      "lon": 88.222382
    },
    "AGRICULTURAL ENGR SCIENCES BLDG": {
      "lat": 40.101243,
      "lon": 88.226066
    },
    "EDUCATION BUILDING": {
      "lat": 40.101648,
      "lon": 88.229801
    },
    "VEGETABLE CROPS SHOP & STORAGE BUILDING": {
      "lat": 40.101603,
      "lon": 88.223963
    },
    "National Soybean Resarch": {
      "lat": 40.101639,
      "lon": 88.22616
    },
    "TEMPLE HOYNE BUELL HALL": {
      "lat": 40.101665,
      "lon": 88.228239
    },
    "TURNER HALL": {
      "lat": 40.102568,
      "lon": 88.223938
    },
    "ILLINI UNION BOOKSTORE": {
      "lat": 40.108684,
      "lon": 88.229643
    },
    "GIES BUSINESS INSTRUCTIONAL FACILITY": {
      "lat": 40.103749,
      "lon": 88.231434
    },
    "LAW BUILDING": {
      "lat": 40.100744,
      "lon": 88.230874
    },
    "ANIMAL SCIENCES LABORATORY": {
      "lat": 40.103624,
      "lon": 88.225373
    },
    "MUMFORD HALL": {
      "lat": 40.103766,
      "lon": 88.225867
    },
    "SPEECH AND HEARING SCIENCE": {
      "lat": 40.107726,
      "lon": 88.230836
    },
    "GRAINGER ENGINEERING LIBRARY": {
      "lat": 40.112498,
      "lon": 88.22614
    },
    "Institute for government and public affairs": {
      "lat": 40.105958,
      "lon": 88.220834
    },
    "ADMISSIONS AND RECORDS BUILDING": {
      "lat": 40.108662,
      "lon": 88.220704
    },
    "MEAT SCIENCE LABORATORY": {
      "lat": 40.099196,
      "lon": 88.223361
    },
    "FORBES NATURAL HISTORY BUILDING": {
      "lat": 40.093442,
      "lon": 88.240145
    },
    "REHABILITATION EDUCATION CENTER": {
      "lat": 40.103875,
      "lon": 88.242234
    },
    "PERSONNEL SERVICES BUILDING": {
      "lat": 40.104318,
      "lon": 88.240761
    },
    "Huff Hall": {
      "lat": 40.103167,
      "lon": 88.232042
    },
    "LINCOLN HALL": {
      "lat": 40.106322,
      "lon": 88.228623
    },
    "KENNEY GYMNASIUM": {
      "lat": 40.113314,
      "lon": 88.228352
    },
    "PUBLIC SAFETY BUILDING": {
      "lat": 40.112966,
      "lon": 88.223205
    },
    "MUSIC BUILDING": {
      "lat": 40.106269,
      "lon": 88.223571
    },
    "E-14 Community Cardboard": {
      "lat": 40.097821,
      "lon": 88.241177
    },
    "OAK STREET CHILLER PLANT": {
      "lat": 40.102085,
      "lon": 88.241792
    },
    "MECHANICAL ENGINEERING LABORATORY": {
      "lat": 40.112241,
      "lon": 88.225914
    },
    "Foreign Language Building": {
      "lat": 40.106088,
      "lon": 88.225615
    },
    "Carl R. Woese Institute for Genomic Biology": {
      "lat": 40.104579,
      "lon": 88.224445
    },
    "NUCLEAR PHYSICS LABORATORY": {
      "lat": 40.101983,
      "lon": 88.242041
    },
    "PSYCHOLOGY LABORATORY": {
      "lat": 40.107266,
      "lon": 88.230199
    },
    "MICRO AND NANOTECHNOLOGY LABORATORY": {
      "lat": 40.113828,
      "lon": 88.228253
    },
    "UNIVERSITY HIGH SCHOOL": {
      "lat": 40.113144,
      "lon": 88.224777
    },
    "Smith Music Building": {
      "lat": 40.105871,
      "lon": 88.22647
    },
    "KRANNERT CENTER FOR PERFORMING ARTS": {
      "lat": 40.107135,
      "lon": 88.22283
    },
    "TAFT HOUSE": {
      "lat": 40.099377,
      "lon": 88.224566
    },
    "ILLINOIS SUSTAINABLE TECHNOLOGY CENTER": {
      "lat": 40.090198,
      "lon": 88.242858
    },
    "OAK STREET LIBRARY FACILITY": {
      "lat": 40.107771,
      "lon": 88.241967
    },
    "CHILD DEVELOPMENT LABORATORY": {
      "lat": 40.105759,
      "lon": 88.221604
    },
    "LEVIS FACULTY CENTER": {
      "lat": 40.108719,
      "lon": 88.220909
    },
    "UNIVERSITY PRESS BUILDING": {
      "lat": 40.101087,
      "lon": 88.242739
    },
    "CLARK HALL": {
      "lat": 40.103345,
      "lon": 88.234195
    },
    "ALTGELD HALL": {
      "lat": 40.109273,
      "lon": 88.228741
    },
    "PRESIDENT'S HOUSE": {
      "lat": 40.097592,
      "lon": 88.217465
    },
    "CERAMICS BUILDING": {
      "lat": 40.111872,
      "lon": 88.224418
    },
    "ENGINEERING HALL": {
      "lat": 40.110992,
      "lon": 88.226718
    },
    "STUDENT-STAFF APTS-300 S GOODWIN, U": {
      "lat": 40.110321,
      "lon": 88.22278
    },
    "STUDENT STAFF APTS #2-GREEN/GOODWIN": {
      "lat": 40.109131,
      "lon": 88.223555
    },
    "ASHTON WOODS APARTMENTS": {
      "lat": 40.08487,
      "lon": 88.239087
    },
    "ENTERPRISE WORKS": {
      "lat": 40.091475,
      "lon": 88.240485
    },
    "NORTH CAMPUS PARKING DECK": {
      "lat": 40.115805,
      "lon": 88.224943
    },
    "TRANSPORTATION BUILDING": {
      "lat": 40.111572,
      "lon": 88.225007
    },
    "ADVANCED COMPUTATION BLDG": {
      "lat": 40.11243,
      "lon": 88.222438
    },
    "NATURAL HISTORY BUILDING": {
      "lat": 40.109656,
      "lon": 88.225597
    },
    "909 W OREGON ST": {
      "lat": 40.106879,
      "lon": 88.220657
    },
    "CROP SCIENCES RESEARCH FACILITY": {
      "lat": 40.057978,
      "lon": 88.237613
    },
    "508 S Sixth St": {
      "lat": 40.112121,
      "lon": 88.229901
    },
    "ENGINEERING SCIENCES BUILDING": {
      "lat": 40.112264,
      "lon": 88.22283
    },
    "C-7 PARKING STRUCTURE, STUDENT STAFF": {
      "lat": 40.109137,
      "lon": 88.231026
    },
    "DANIELS HALL": {
      "lat": 40.111277,
      "lon": 88.221635
    },
    "DAVID KINLEY HALL": {
      "lat": 40.103407,
      "lon": 88.228538
    },
    "SIEBEL CENTER FOR COMPUTER SCIENCE": {
      "lat": 40.113602,
      "lon": 88.22633
    },
    "Roger Adams Laboratory": {
      "lat": 40.107384,
      "lon": 88.225052
    },
    "Krannert Art Museum": {
      "lat": 40.101845,
      "lon": 88.230981
    },
    "HARDING BAND BUILDING": {
      "lat": 40.104462,
      "lon": 88.230668
    },
    "FRUIT RESEARCH FARM - ADMIN. BLDG.": {
      "lat": 40.082219,
      "lon": 88.210998
    },
    "FSI - FIREMANSHIP TRAINING FACILITIES": {
      "lat": 40.086103,
      "lon": 88.243752
    },
    "ENGLISH BUILDING": {
      "lat": 40.107902,
      "lon": 88.228808
    },
    "NORTH CAMPUS CHILLER PLANT": {
      "lat": 40.115066,
      "lon": 88.22583
    },
    "Babcock Hall": {
      "lat": 40.098484,
      "lon": 88.221198
    },
    "Computer Application Building": {
      "lat": 40.112193,
      "lon": 88.229787
    },
    "STUDENT DINING AND RESIDENTIAL PROGRAMS": {
      "lat": 40.10446,
      "lon": 88.233714
    },
    "LINCOLN AVENUE RESIDENCE HALL": {
      "lat": 40.103714,
      "lon": 88.22036
    },
    "ADMIN INFORMATION TECHNOLOGY BLDG": {
      "lat": 40.087729,
      "lon": 88.241414
    },
    "HOPKINS HALL": {
      "lat": 40.102803,
      "lon": 88.237425
    },
    "Ikenberry Commons- Scott Hall": {
      "lat": 40.102366,
      "lon": 88.236471
    },
    "STUDENT SERVICES ARCADE BUILDING": {
      "lat": 40.109144,
      "lon": 88.22961
    },
    "DIGITAL COMPUTER LABORATORY": {
      "lat": 40.113566,
      "lon": 88.226146
    },
    "HOUSING WAREHOUSE": {
      "lat": 40.090199,
      "lon": 88.213796
    },
    "805 PENNSYLVANIA AVE": {
      "lat": 40.100274,
      "lon": 88.218311
    },
    "MEMORIAL STADIUM": {
      "lat": 40.098438,
      "lon": 88.236777
    },
    "MEDICAL SCIENCES BUILDING": {
      "lat": 40.108534,
      "lon": 88.224758
    },
    "SWANLUND ADMINISTRATION BUILDING": {
      "lat": 40.108655,
      "lon": 88.229924
    },
    "PENNSYLVANIA AVENUE RESIDENCE HALLS": {
      "lat": 40.100342,
      "lon": 88.220422
    },
    "Ikenberry Commons- Bousfield Hall": {
      "lat": 40.101745,
      "lon": 88.237164
    },
    "IKENBERRY COMMONS -  NUGENT HALL": {
      "lat": 40.103755,
      "lon": 88.237513
    },
    "OPTICAL PHYSICS AND ENGINEERING BLDG": {
      "lat": 40.111089,
      "lon": 88.2297
    },
    "CHILDREN'S RESEARCH CENTER": {
      "lat": 40.0866,
      "lon": 88.240455
    },
    "CAMPBELL HALL": {
      "lat": 40.11488,
      "lon": 88.223245
    },
    "IKENBERRY COMMONS - WASSAJA HALL": {
      "lat": 40.10363,
      "lon": 88.237547
    },
    "Ikenberry Commons- Weston Hall": {
      "lat": 40.102717,
      "lon": 88.235522
    },
    "TAFT VAN DOREN RESIDENCE HALLS": {
      "lat": 40.101751,
      "lon": 88.234327
    },
    "901 W OREGON ST": {
      "lat": 40.106532,
      "lon": 88.219516
    },
    "NATIONAL PETASCALE COMPUTING FACILITY": {
      "lat": 40.095839,
      "lon": 88.241887
    },
    "SNYDER HALL": {
      "lat": 40.102575,
      "lon": 88.235292
    },
    "Poultry Hatchery #1": {
      "lat": 40.075512,
      "lon": 88.21036
    },
    "111 E GREEN ST (LEASED)": {
      "lat": 40.109689,
      "lon": 88.23782
    },
    "ILLINI UNION": {
      "lat": 40.109787,
      "lon": 88.226557
    },
    "LIBRARY": {
      "lat": 40.104903,
      "lon": 88.229416
    },
    "NEWMARK CIVIL ENGINEERING BUILDING": {
      "lat": 40.113675,
      "lon": 88.224354
    },
    "NOBLE HALL": {
      "lat": 40.102062,
      "lon": 88.234211
    },
    "SEITZ MATERIALS RESEARCH LAB": {
      "lat": 40.111379,
      "lon": 88.222908
    },
    "WATER SURVEY RESEARCH CENTER #7": {
      "lat": 40.08504,
      "lon": 88.241217
    },
    "AGRICULTURE SERVICES BUILDING": {
      "lat": 40.092748,
      "lon": 88.229127
    },
    "METAL STORAGE BUILDING": {
      "lat": 40.090963,
      "lon": 88.229265
    },
    "SPURLOCK MUSEUM": {
      "lat": 40.107543,
      "lon": 88.220544
    },
    "HorTICULTURE FIELD Research LABORATORY": {
      "lat": 40.0804,
      "lon": 88.219128
    },
    "907 1/2 W Nevada": {
      "lat": 40.085203,
      "lon": 88.241974
    },
    "Bielfeldt Athletic Administration Building": {
      "lat": 40.097844,
      "lon": 88.232139
    },
    "HORTICULTURE FIELD LABORATORY": {
      "lat": 40.096289,
      "lon": 88.21492
    },
    "Stock Pavilion": {
      "lat": 40.101195,
      "lon": 88.22776
    },
    "BECKMAN INSTITUTE": {
      "lat": 40.115871,
      "lon": 88.226362
    },
    "HENRY ADMINISTRATION BUILDING": {
      "lat": 40.108733,
      "lon": 88.228708
    },
    "SPECIAL MATERIALS STORAGE FACILITY": {
      "lat": 40.089236,
      "lon": 88.242485
    },
    "DALKEY ARCHIVE PRESS (PSSB)": {
      "lat": 40.093455,
      "lon": 88.229234
    },
    "SOYFACE BARN": {
      "lat": 40.041738,
      "lon": 88.237192
    },
    "NATIONAL CENTER SUPERCOMPUTING APPLICATIONS": {
      "lat": 40.086115,
      "lon": 88.243733
    },
    "POLLINATARIUM": {
      "lat": 40.087251,
      "lon": 88.214754
    }
  },
  "site_spread": {
    "VET MED BASIC SCIENCES BUILDING": 76.9,
    "VETERINARY RES FARM-CLINICAL RES BARN": 34.8,
    "ORCHARD DOWNS APARTMENTS": 226.7,
    "VETERINARY TEACHING HOSPITAL": 85.9,
    "VETERINARY MEDICINE CHILLER PLANT": 6.6,
    "AGRICULTURAL ENGR SCIENCES BLDG": 4.2,
    "EDUCATION BUILDING": 14.7,
    "VEGETABLE CROPS SHOP & STORAGE BUILDING": 2.1,
    "National Soybean Resarch": 434.6,
    "TEMPLE HOYNE BUELL HALL": 11.8,
    "TURNER HALL": 5.9,
    "ILLINI UNION BOOKSTORE": 16.8,
    "GIES BUSINESS INSTRUCTIONAL FACILITY": 8.3,
    "LAW BUILDING": 3.0,
    "ANIMAL SCIENCES LABORATORY": 22.5,
    "MUMFORD HALL": 32.4,
    "SPEECH AND HEARING SCIENCE": 70.0,
    "GRAINGER ENGINEERING LIBRARY": 3.9,
    "Institute for government and public affairs": 54.3,
    "ADMISSIONS AND RECORDS BUILDING": 4.1,
    "MEAT SCIENCE LABORATORY": 3.1,
    "FORBES NATURAL HISTORY BUILDING": 22.3,
    "REHABILITATION EDUCATION CENTER": 5.2,
    "PERSONNEL SERVICES BUILDING": 6.5,
    "Huff Hall": 10.6,
    "LINCOLN HALL": 62.6,
    "KENNEY GYMNASIUM": 22.4,
    "PUBLIC SAFETY BUILDING": 73.2,
    "MUSIC BUILDING": 17.5,
    "E-14 Community Cardboard": 3.6,
    "OAK STREET CHILLER PLANT": 68.3,
    "MECHANICAL ENGINEERING LABORATORY": 5.2,
    "Foreign Language Building": 17.3,
    "Carl R. Woese Institute for Genomic Biology": 86.2,
    "NUCLEAR PHYSICS LABORATORY": 3.5,
    "PSYCHOLOGY LABORATORY": 9.2,
    "MICRO AND NANOTECHNOLOGY LABORATORY": 6.2,
    "UNIVERSITY HIGH SCHOOL": 4.1,
    "Smith Music Building": 4.9,
    "KRANNERT CENTER FOR PERFORMING ARTS": 3.5,
    "TAFT HOUSE": 254.7,
    "ILLINOIS SUSTAINABLE TECHNOLOGY CENTER": 3.4,
    "OAK STREET LIBRARY FACILITY": 54.7,
    "CHILD DEVELOPMENT LABORATORY": 11.7,
    "LEVIS FACULTY CENTER": 6.4,
    "UNIVERSITY PRESS BUILDING": 7.6,
    "CLARK HALL": 43.8,
    "ALTGELD HALL": 13.0,
    "PRESIDENT'S HOUSE": 23.5,
    "CERAMICS BUILDING": 16.2,
    "ENGINEERING HALL": 8.9,
    "STUDENT-STAFF APTS-300 S GOODWIN, U": 5.1,
    "STUDENT STAFF APTS #2-GREEN/GOODWIN": 83.7,
    "ASHTON WOODS APARTMENTS": 54.1,
    "ENTERPRISE WORKS": 43.4,
    "NORTH CAMPUS PARKING DECK": 68.6,
    "TRANSPORTATION BUILDING": 6.3,
    "ADVANCED COMPUTATION BLDG": 11.7,
    "NATURAL HISTORY BUILDING": 7.6,
    "909 W OREGON ST": 5.6,
    "CROP SCIENCES RESEARCH FACILITY": 160.3,
    "508 S Sixth St": 3.8,
    "ENGINEERING SCIENCES BUILDING": 17.0,
    "C-7 PARKING STRUCTURE, STUDENT STAFF": 20.7,
    "DANIELS HALL": 4.0,
    "DAVID KINLEY HALL": 6.7,
    "SIEBEL CENTER FOR COMPUTER SCIENCE": 8.3,
    "Roger Adams Laboratory": 8.6,
    "Krannert Art Museum": 5.0,
    "HARDING BAND BUILDING": 10.7,
    "FRUIT RESEARCH FARM - ADMIN. BLDG.": 2.7,
    "FSI - FIREMANSHIP TRAINING FACILITIES": 2.8,
    "ENGLISH BUILDING": 59.2,
    "NORTH CAMPUS CHILLER PLANT": 8.0,
    "Babcock Hall": 27.6,
    "Computer Application Building": 34.2,
    "STUDENT DINING AND RESIDENTIAL PROGRAMS": 212.8,
    "LINCOLN AVENUE RESIDENCE HALL": 11.4,
    "ADMIN INFORMATION TECHNOLOGY BLDG": 9.1,
    "HOPKINS HALL": 7.4,
    "Ikenberry Commons- Scott Hall": 6.4,
    "STUDENT SERVICES ARCADE BUILDING": 7.9,
    "DIGITAL COMPUTER LABORATORY": 9.7,
    "HOUSING WAREHOUSE": 21.1,
    "805 PENNSYLVANIA AVE": 3.7,
    "MEMORIAL STADIUM": 78.0,
    "MEDICAL SCIENCES BUILDING": 9.0,
    "SWANLUND ADMINISTRATION BUILDING": 11.4,
    "PENNSYLVANIA AVENUE RESIDENCE HALLS": 25.5,
    "Ikenberry Commons- Bousfield Hall": 7.1,
    "IKENBERRY COMMONS -  NUGENT HALL": 9.1,
    "OPTICAL PHYSICS AND ENGINEERING BLDG": 6.7,
    "CHILDREN'S RESEARCH CENTER": 2.0,
    "CAMPBELL HALL": 17.9,
    "IKENBERRY COMMONS - WASSAJA HALL": 7.7,
    "Ikenberry Commons- Weston Hall": 4.5,
    "TAFT VAN DOREN RESIDENCE HALLS": 4.6,
    "901 W OREGON ST": 3.6,
    "NATIONAL PETASCALE COMPUTING FACILITY": 5.2,
    "SNYDER HALL": 8.5,
    "Poultry Hatchery #1": 2.4,
    "111 E GREEN ST (LEASED)": 3.0,
    "ILLINI UNION": 9.6,
    "LIBRARY": 12.5,
    "NEWMARK CIVIL ENGINEERING BUILDING": 7.3,
    "NOBLE HALL": 4.3,
    "SEITZ MATERIALS RESEARCH LAB": 6.0,
    "WATER SURVEY RESEARCH CENTER #7": 9.7,
    "AGRICULTURE SERVICES BUILDING": 5.2,
    "METAL STORAGE BUILDING": 1.9,
    "SPURLOCK MUSEUM": 23.9,
    "HorTICULTURE FIELD Research LABORATORY": 2.2,
    "907 1/2 W Nevada": 2.8,
    "Bielfeldt Athletic Administration Building": 14.6,
    "HORTICULTURE FIELD LABORATORY": 2.0,
    "Stock Pavilion": 3.7,
    "BECKMAN INSTITUTE": 4.2,
    "HENRY ADMINISTRATION BUILDING": 10.9,
    "SPECIAL MATERIALS STORAGE FACILITY": 3.0,
    "DALKEY ARCHIVE PRESS (PSSB)": 3.2,
    "NATIONAL CENTER SUPERCOMPUTING APPLICATIONS": 1.8
  },
  "trend": [{
    "month": "2019-12",
    "pickups": 83,
    "rfid_rate": 0,
    "site_rate": 79.5,
    "weight_rate": 85.5,
    "status": "Container ID failed"
  }, {
    "month": "2020-01",
    "pickups": 1917,
    "rfid_rate": 3.3,
    "site_rate": 82.0,
    "weight_rate": 82.8,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-02",
    "pickups": 1417,
    "rfid_rate": 8.3,
    "site_rate": 82.6,
    "weight_rate": 92.0,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-03",
    "pickups": 1997,
    "rfid_rate": 10.4,
    "site_rate": 86.0,
    "weight_rate": 80.8,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-04",
    "pickups": 940,
    "rfid_rate": 15.2,
    "site_rate": 88.2,
    "weight_rate": 82.7,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-05",
    "pickups": 630,
    "rfid_rate": 13.8,
    "site_rate": 88.1,
    "weight_rate": 92.2,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-06",
    "pickups": 1423,
    "rfid_rate": 20.9,
    "site_rate": 87.8,
    "weight_rate": 72.7,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-07",
    "pickups": 1609,
    "rfid_rate": 46.5,
    "site_rate": 89.9,
    "weight_rate": 60.2,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-08",
    "pickups": 1326,
    "rfid_rate": 66.3,
    "site_rate": 93.4,
    "weight_rate": 59.0,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-09",
    "pickups": 1150,
    "rfid_rate": 63.0,
    "site_rate": 57.3,
    "weight_rate": 90.9,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-10",
    "pickups": 742,
    "rfid_rate": 70.5,
    "site_rate": 61.5,
    "weight_rate": 90.8,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-11",
    "pickups": 1864,
    "rfid_rate": 64.8,
    "site_rate": 56.8,
    "weight_rate": 65.0,
    "status": "Degraded / ramping"
  }, {
    "month": "2020-12",
    "pickups": 1196,
    "rfid_rate": 69.1,
    "site_rate": 57.5,
    "weight_rate": 82.3,
    "status": "Degraded / ramping"
  }, {
    "month": "2021-01",
    "pickups": 964,
    "rfid_rate": 86.0,
    "site_rate": 78.9,
    "weight_rate": 70.6,
    "status": "Working"
  }, {
    "month": "2021-02",
    "pickups": 1886,
    "rfid_rate": 82.9,
    "site_rate": 76.8,
    "weight_rate": 80.9,
    "status": "Working"
  }, {
    "month": "2021-03",
    "pickups": 2378,
    "rfid_rate": 78.3,
    "site_rate": 72.0,
    "weight_rate": 80.8,
    "status": "Working"
  }, {
    "month": "2021-04",
    "pickups": 2432,
    "rfid_rate": 88.3,
    "site_rate": 81.7,
    "weight_rate": 73.8,
    "status": "Working"
  }, {
    "month": "2021-05",
    "pickups": 2254,
    "rfid_rate": 84.4,
    "site_rate": 81.6,
    "weight_rate": 69.6,
    "status": "Working"
  }, {
    "month": "2021-06",
    "pickups": 656,
    "rfid_rate": 86.9,
    "site_rate": 80.9,
    "weight_rate": 66.5,
    "status": "Working"
  }, {
    "month": "2021-08",
    "pickups": 365,
    "rfid_rate": 61.6,
    "site_rate": 51.8,
    "weight_rate": 74.5,
    "status": "Degraded / ramping"
  }, {
    "month": "2021-09",
    "pickups": 537,
    "rfid_rate": 60.1,
    "site_rate": 49.5,
    "weight_rate": 82.5,
    "status": "Degraded / ramping"
  }, {
    "month": "2021-10",
    "pickups": 274,
    "rfid_rate": 58.8,
    "site_rate": 50.0,
    "weight_rate": 86.5,
    "status": "Degraded / ramping"
  }, {
    "month": "2022-08",
    "pickups": 89,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 82.0,
    "status": "Container ID failed"
  }, {
    "month": "2022-09",
    "pickups": 47,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 97.9,
    "status": "Container ID failed"
  }, {
    "month": "2023-01",
    "pickups": 98,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 82.7,
    "status": "Container ID failed"
  }, {
    "month": "2023-02",
    "pickups": 23,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 87.0,
    "status": "Container ID failed"
  }, {
    "month": "2023-03",
    "pickups": 364,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 75.8,
    "status": "Container ID failed"
  }, {
    "month": "2023-04",
    "pickups": 284,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 73.9,
    "status": "Container ID failed"
  }, {
    "month": "2023-05",
    "pickups": 78,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 70.5,
    "status": "Container ID failed"
  }, {
    "month": "2023-06",
    "pickups": 321,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 85.0,
    "status": "Container ID failed"
  }, {
    "month": "2023-07",
    "pickups": 1199,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 56.3,
    "status": "Container ID failed"
  }, {
    "month": "2023-08",
    "pickups": 1043,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 86.3,
    "status": "Container ID failed"
  }, {
    "month": "2023-09",
    "pickups": 2708,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 88.0,
    "status": "Container ID failed"
  }, {
    "month": "2023-10",
    "pickups": 2214,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 89.7,
    "status": "Container ID failed"
  }, {
    "month": "2023-11",
    "pickups": 51,
    "rfid_rate": 0,
    "site_rate": 23.5,
    "weight_rate": 98.0,
    "status": "Container ID failed"
  }, {
    "month": "2023-12",
    "pickups": 710,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 86.1,
    "status": "Container ID failed"
  }, {
    "month": "2024-01",
    "pickups": 2378,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 89.2,
    "status": "Container ID failed"
  }, {
    "month": "2024-02",
    "pickups": 2912,
    "rfid_rate": 0,
    "site_rate": 1.2,
    "weight_rate": 87.9,
    "status": "Container ID failed"
  }, {
    "month": "2024-03",
    "pickups": 786,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 91.1,
    "status": "Container ID failed"
  }, {
    "month": "2024-06",
    "pickups": 151,
    "rfid_rate": 0,
    "site_rate": 0,
    "weight_rate": 84.1,
    "status": "Container ID failed"
  }, {
    "month": "2024-08",
    "pickups": 55,
    "rfid_rate": 0,
    "site_rate": 78.2,
    "weight_rate": 81.8,
    "status": "Container ID failed"
  }, {
    "month": "2024-09",
    "pickups": 124,
    "rfid_rate": 0,
    "site_rate": 70.2,
    "weight_rate": 83.9,
    "status": "Container ID failed"
  }, {
    "month": "2024-10",
    "pickups": 6,
    "rfid_rate": 0,
    "site_rate": 16.7,
    "weight_rate": 100.0,
    "status": "Container ID failed"
  }, {
    "month": "2025-07",
    "pickups": 78,
    "rfid_rate": 0,
    "site_rate": 74.4,
    "weight_rate": 69.2,
    "status": "Container ID failed"
  }],
  "funnel": [{
    "gate": 0,
    "label": "Total records exported",
    "n": 79533,
    "pct": 100.0
  }, {
    "gate": 1,
    "label": "Load Pickup events",
    "n": 73857,
    "pct": 92.9
  }, {
    "gate": 2,
    "label": "+ valid pickup date (not epoch)",
    "n": 43759,
    "pct": 55.0
  }, {
    "gate": 3,
    "label": "+ container identified by RFID",
    "n": 15406,
    "pct": 19.4
  }, {
    "gate": 4,
    "label": "+ site / building resolved",
    "n": 13414,
    "pct": 16.9
  }, {
    "gate": 5,
    "label": "+ gross load weight > 0",
    "n": 9998,
    "pct": 12.6
  }, {
    "gate": 6,
    "label": "+ container tare weight > 0",
    "n": 9989,
    "pct": 12.6
  }, {
    "gate": 7,
    "label": "+ weights physically plausible",
    "n": 9989,
    "pct": 12.6
  }],
  "top_sites": [{
    "name": "ORCHARD DOWNS APARTMENTS",
    "count": 1711
  }, {
    "name": "VET MED BASIC SCIENCES BUILDING",
    "count": 443
  }, {
    "name": "STUDENT DINING AND RESIDENTIAL PROGRAMS",
    "count": 296
  }, {
    "name": "ASHTON WOODS APARTMENTS",
    "count": 255
  }, {
    "name": "VETERINARY RES FARM-CLINICAL RES BARN",
    "count": 239
  }, {
    "name": "VETERINARY TEACHING HOSPITAL",
    "count": 226
  }, {
    "name": "PENNSYLVANIA AVENUE RESIDENCE HALLS",
    "count": 211
  }, {
    "name": "Ikenberry Commons- Weston Hall",
    "count": 205
  }, {
    "name": "IKENBERRY COMMONS -  NUGENT HALL",
    "count": 201
  }, {
    "name": "HOPKINS HALL",
    "count": 196
  }, {
    "name": "SNYDER HALL",
    "count": 195
  }, {
    "name": "Ikenberry Commons- Scott Hall",
    "count": 194
  }, {
    "name": "ILLINI UNION BOOKSTORE",
    "count": 183
  }, {
    "name": "Ikenberry Commons- Bousfield Hall",
    "count": 167
  }, {
    "name": "ANIMAL SCIENCES LABORATORY",
    "count": 157
  }, {
    "name": "IKENBERRY COMMONS - WASSAJA HALL",
    "count": 152
  }, {
    "name": "TAFT VAN DOREN RESIDENCE HALLS",
    "count": 149
  }, {
    "name": "Babcock Hall",
    "count": 147
  }, {
    "name": "ENGINEERING HALL",
    "count": 140
  }, {
    "name": "LINCOLN AVENUE RESIDENCE HALL",
    "count": 140
  }],
  "service_types": [{
    "name": "Front Load-Landfill-6",
    "count": 3857
  }, {
    "name": "Front Load-Landfill-8",
    "count": 3140
  }, {
    "name": "Front Load-Cardboard-8",
    "count": 1069
  }, {
    "name": "Front Load-Landfill-2",
    "count": 497
  }, {
    "name": "Front Load-Cardboard-6",
    "count": 394
  }, {
    "name": "Front Load-Paper-2",
    "count": 364
  }, {
    "name": "Front Load-Landfill-4",
    "count": 196
  }, {
    "name": "Front Load-Paper-4",
    "count": 174
  }, {
    "name": "Front Load-Cardboard-4",
    "count": 140
  }, {
    "name": "Front Load-Paper-6",
    "count": 90
  }, {
    "name": "Front Load-Paper-",
    "count": 31
  }, {
    "name": "Front Load-Paper-8",
    "count": 24
  }, {
    "name": "Front Load-Cardboard-2",
    "count": 13
  }],
  "meta": {
    "total_raw_records": 79533,
    "usable_records": 9989,
    "usable_pct": 12.6,
    "distinct_rfids": 179,
    "distinct_sites": 123,
    "gps_top1_acc": 84.8,
    "gps_top3_acc": 97.8,
    "rfid_acc": 100.0,
    "validation": "80/20 random split, nearest GPS centroid",
    "threshold_m": 150,
    "threshold_coverage_pct": 91.6,
    "rfid_peak_month": "2021-04",
    "rfid_peak_pct": 88.3,
    "rfid_failed_from": "2022-08",
    "epoch_records": 28337,
    "source": "UIUC_LoadMan_Consolidated_Dataset.xlsx",
    "prepared_for": "Betsy Ruckman, Zero Waste Coordinator, UIUC Facilities & Services"
  }
};

// ─── HAVERSINE (runs in browser) ─────────────────────────────────────────────
function haversineM(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const f1 = lat1 * Math.PI / 180,
    f2 = lat2 * Math.PI / 180;
  const df = (lat2 - lat1) * Math.PI / 180;
  const dl = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function parseCoord(val) {
  if (!val) return null;
  const s = String(val).replace(/[°NSEW\s]/g, '').trim();
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

// ─── ATTRIBUTION ENGINE ───────────────────────────────────────────────────────
// Three-tier system: RFID lookup → GPS nearest-centroid → abstain
// Provenance of every prediction is preserved and surfaced to users
const AttributionEngine = {
  // Tier 1: RFID lookup (100% accuracy in training data, all 179 RFIDs map to exactly 1 site)
  byRFID(rfid) {
    if (!rfid || !rfid.trim()) return null;
    const site = REAL_MODEL.rfid_to_site[rfid.trim()];
    if (!site) return null;
    return {
      site,
      method: 'rfid_lookup',
      confidence: 1.0,
      confidence_label: 'Verified',
      tier: 1,
      evidence: `RFID ${rfid} maps exclusively to ${site} in 179-container lookup table (100% accuracy in training data)`
    };
  },
  // Tier 2: GPS nearest centroid (84.8% top-1, 97.8% top-3 at 150m threshold)
  byGPS(lat, lon, threshold_m = 150) {
    if (lat == null || lon == null) return null;
    const centroids = REAL_MODEL.site_centroids;
    let best = null,
      bestDist = Infinity,
      second = Infinity;
    const top3 = [];
    for (const [site, {
      lat: clat,
      lon: clon
    }] of Object.entries(centroids)) {
      const d = haversineM(lat, lon, clat, clon);
      top3.push({
        site,
        d
      });
    }
    top3.sort((a, b) => a.d - b.d);
    if (!top3.length) return null;
    best = top3[0];
    if (best.d > threshold_m) {
      return {
        site: null,
        method: 'gps_centroid',
        confidence: 0,
        confidence_label: 'Abstain',
        tier: 3,
        evidence: `GPS ${lat.toFixed(4)}, ${lon.toFixed(4)} is ${Math.round(best.d)}m from nearest known site (${best.site}). Threshold: ${threshold_m}m. Abstaining.`,
        top3: top3.slice(0, 3)
      };
    }
    // Confidence: based on distance and gap to second-nearest
    const gap = top3.length > 1 ? top3[1].d - top3[0].d : Infinity;
    const spread = REAL_MODEL.site_spread[best.site] || 50;
    let conf_label = 'High';
    let conf_score = 1.0;
    if (best.d > 100 || gap < 30) {
      conf_label = 'Medium';
      conf_score = 0.7;
    }
    if (best.d > 50 && gap < 50) {
      conf_label = 'Low';
      conf_score = 0.4;
    }
    return {
      site: best.site,
      method: 'gps_centroid',
      confidence: conf_score,
      confidence_label: conf_label,
      tier: 2,
      distance_m: Math.round(best.d),
      gap_to_second_m: Math.round(Math.min(gap, 9999)),
      evidence: `GPS ${lat.toFixed(4)}, ${lon.toFixed(4)} is ${Math.round(best.d)}m from ${best.site} centroid. Second-closest is ${Math.round(top3[1]?.d || 0)}m (${top3[1]?.site || 'N/A'}). Model: 84.8% top-1 accuracy.`,
      top3: top3.slice(0, 3)
    };
  },
  // Main entry point
  predict(rfid, lat, lon) {
    const r = this.byRFID(rfid);
    if (r) return r;
    const g = this.byGPS(lat, lon);
    if (g) return g;
    return {
      site: null,
      method: 'no_data',
      confidence: 0,
      confidence_label: 'Unknown',
      tier: 3,
      evidence: 'No RFID and no GPS coordinates available. Cannot attribute.'
    };
  },
  // Batch prediction on demo records for display
  predictAll(records) {
    return records.map(r => ({
      ...r,
      _prediction: this.predict(r.rfid || null, r.lat || null, r.lon || null)
    }));
  }
};

// ─── SIMULATED UNATTRIBUTED RECORDS (realistic, using real site names) ────────
// These simulate the 70,000+ records that lack RFID.
// GPS coords are sampled near real campus locations with realistic noise.
function makeSimulatedUnattributed() {
  const sites = Object.entries(REAL_MODEL.site_centroids);
  const serviceTypes = ['Front Load-Landfill-6', 'Front Load-Landfill-8', 'Front Load-Cardboard-8', 'Front Load-Landfill-2', 'Front Load-Cardboard-6', 'Front Load-Paper-2'];
  const months = ['2023-01', '2023-03', '2023-07', '2023-08', '2023-09', '2023-10', '2024-01', '2024-02', '2024-03'];
  const records = [];
  let id = 1;
  // Seed-like approach for reproducibility
  let seed = 42;
  const sr = () => {
    seed = seed * 1103515245 + 12345 & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let i = 0; i < 120; i++) {
    const siteIdx = Math.floor(sr() * sites.length);
    const [trueSite, {
      lat: clat,
      lon: clon
    }] = sites[siteIdx];
    // Add GPS noise (0-80m radius, simulating truck stopping nearby)
    const noiseM = sr() * 80;
    const angle = sr() * 2 * Math.PI;
    const dLat = noiseM / 111111 * Math.cos(angle);
    const dLon = noiseM / (111111 * Math.cos(clat * Math.PI / 180)) * Math.sin(angle);
    const hasGPS = sr() > 0.3; // 70% have GPS (reflects 40% overall but higher in recent records)
    const hasRFID = false; // These are the unattributed ones
    const st = serviceTypes[Math.floor(sr() * serviceTypes.length)];
    const month = months[Math.floor(sr() * months.length)];
    const day = 1 + Math.floor(sr() * 28);
    const load = Math.floor(sr() * 300) + 20;
    records.push({
      id: `SIM-${String(id++).padStart(4, '0')}`,
      date: `${month}-${String(day).padStart(2, '0')}`,
      true_site: trueSite,
      // Hidden ground truth (for evaluation display)
      rfid: null,
      lat: hasGPS ? parseFloat((clat + dLat).toFixed(6)) : null,
      lon: hasGPS ? parseFloat((clon + dLon).toFixed(6)) : null,
      has_gps: hasGPS,
      service_type: st,
      load_weight: load,
      stream: st.includes('Cardboard') ? 'Cardboard' : st.includes('Paper') ? 'Paper' : 'Landfill',
      truck: sr() > 0.5 ? '31272-11' : 'New Truck',
      provenance: 'simulated'
    });
  }
  return records;
}

// RFID-verified records (simulating the 9,989 usable records)
function makeVerifiedRecords() {
  const rfid_entries = Object.entries(REAL_MODEL.rfid_to_site).slice(0, 30);
  const records = [];
  let id = 1;
  let seed = 99;
  const sr = () => {
    seed = seed * 1103515245 + 12345 & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (const [rfid, site] of rfid_entries) {
    const centroid = REAL_MODEL.site_centroids[site];
    if (!centroid) continue;
    const n = Math.floor(sr() * 8) + 2; // 2-10 records per RFID
    for (let j = 0; j < n; j++) {
      const noiseM = sr() * 30;
      const angle = sr() * 2 * Math.PI;
      const dLat = noiseM / 111111 * Math.cos(angle);
      const dLon = noiseM / (111111 * Math.cos(centroid.lat * Math.PI / 180)) * Math.sin(angle);
      const year = sr() > 0.5 ? 2020 : 2021;
      const month = 1 + Math.floor(sr() * 6);
      const load = Math.floor(sr() * 300) + 20;
      const serviceTypes = ['Front Load-Landfill-6', 'Front Load-Landfill-8', 'Front Load-Cardboard-8', 'Front Load-Paper-2'];
      const st = serviceTypes[Math.floor(sr() * serviceTypes.length)];
      records.push({
        id: `VER-${String(id++).padStart(4, '0')}`,
        date: `${year}-${String(month).padStart(2, '0')}-${String(1 + Math.floor(sr() * 28)).padStart(2, '0')}`,
        site_name: site,
        rfid,
        lat: parseFloat((centroid.lat + dLat).toFixed(6)),
        lon: parseFloat((centroid.lon + dLon).toFixed(6)),
        has_gps: true,
        service_type: st,
        load_weight: load,
        stream: st.includes('Cardboard') ? 'Cardboard' : st.includes('Paper') ? 'Paper' : 'Landfill',
        truck: sr() > 0.5 ? '31272-11' : 'New Truck',
        provenance: 'verified'
      });
    }
  }
  return records;
}
const UNATTRIBUTED_RECORDS = makeSimulatedUnattributed();
const VERIFIED_RECORDS = makeVerifiedRecords();

// Demo buildings for Collection Log / Audits (using real site names from model)
const DEMO_BUILDINGS = Object.entries(REAL_MODEL.site_centroids).slice(0, 20).map(([name, {
  lat,
  lon
}], i) => ({
  id: `B${String(i + 1).padStart(3, '0')}`,
  name,
  lat,
  lon,
  abbr: name.split(' ').map(w => w[0]).join('').slice(0, 4).toUpperCase(),
  type: name.includes('HALL') || name.includes('RESIDENCE') || name.includes('APARTMENTS') ? 'Residential' : name.includes('LAB') || name.includes('SCIENCE') ? 'Laboratory' : name.includes('DINING') || name.includes('COMMONS') ? 'Dining' : 'Academic'
}));

// Real F&S route assignments — populate from Betsy's data when available.
const REAL_ROUTES = [];
// Synthetic demo fallback — NOT actual F&S route assignments.
const DEMO_ROUTE_DEFS = [{
  id: 'RA',
  label: 'Route A: North Campus (DEMO)',
  buildings: DEMO_BUILDINGS.slice(0, 5).map(b => b.id),
  containers: ['Front Load-Landfill-8', 'Front Load-Cardboard-8'],
  days: [1, 3, 5],
  startHour: 6,
  endHour: 10
}, {
  id: 'RB',
  label: 'Route B: Engineering / Ag (DEMO)',
  buildings: DEMO_BUILDINGS.slice(5, 10).map(b => b.id),
  containers: ['Front Load-Landfill-6', 'Front Load-Paper-2'],
  days: [2, 4],
  startHour: 7,
  endHour: 11
}, {
  id: 'RC',
  label: 'Route C: Residential East (DEMO)',
  buildings: DEMO_BUILDINGS.slice(10, 15).map(b => b.id),
  containers: ['Front Load-Landfill-6', 'Front Load-Cardboard-6'],
  days: [1, 2, 3, 4, 5],
  startHour: 5,
  endHour: 9
}, {
  id: 'RD',
  label: 'Route D: Research / Vet Med (DEMO)',
  buildings: DEMO_BUILDINGS.slice(15, 20).map(b => b.id),
  containers: ['Front Load-Landfill-8', 'Front Load-Landfill-2'],
  days: [1, 3, 5],
  startHour: 8,
  endHour: 12
}];
const ROUTE_DEFS = REAL_ROUTES.length > 0 ? REAL_ROUTES : DEMO_ROUTE_DEFS;
const USING_REAL_ROUTES = REAL_ROUTES.length > 0;

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function DemoBanner() {
  return /*#__PURE__*/React.createElement("div", {
    className: "demo-banner"
  }, "DEMO DATA - NOT ACTUAL UIUC OPERATIONAL RECORDS \xA0|\xA0 Attribution model trained on real LoadMan data");
}
function Badge({
  cls,
  children
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: `badge ${cls || 'badge-gray'}`
  }, children);
}
function SH({
  title,
  sub,
  action
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "section-title",
    style: {
      margin: 0,
      fontSize: 20,
      fontWeight: 700,
      color: PAL.navy,
      borderBottom: `2px solid ${PAL.border}`,
      paddingBottom: 10,
      flex: 1
    }
  }, title), action), sub && /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '4px 0 0',
      fontSize: 13,
      color: PAL.muted
    }
  }, sub));
}
function StatCard({
  label,
  value,
  sub,
  color,
  onClick,
  linkLabel
}) {
  const colors = {
    navy: PAL.navy,
    green: PAL.teal,
    amber: PAL.amber,
    red: PAL.red,
    blue: PAL.navyLight,
    purple: PAL.purple
  };
  const c = colors[color] || PAL.navy;
  return /*#__PURE__*/React.createElement("div", {
    className: "stat-card",
    onClick: onClick,
    style: {
      borderLeft: `4px solid ${c}`,
      cursor: onClick ? 'pointer' : 'default',
      transition: 'box-shadow .15s'
    },
    onMouseEnter: e => {
      if (onClick) e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.12)';
    },
    onMouseLeave: e => {
      e.currentTarget.style.boxShadow = 'none';
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 600,
      color: PAL.muted,
      textTransform: 'uppercase',
      letterSpacing: '.06em',
      marginBottom: 4
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 28,
      fontWeight: 700,
      color: c,
      lineHeight: 1.1
    }
  }, value), sub && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginTop: 3
    }
  }, sub), onClick && linkLabel && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.navyLight,
      marginTop: 6,
      fontWeight: 600
    }
  }, linkLabel, " +"));
}
function QBar({
  label,
  value,
  pct,
  color
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.text
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      color: PAL.navy
    }
  }, value)), /*#__PURE__*/React.createElement("div", {
    className: "progress-bar",
    style: {
      height: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "progress-fill",
    style: {
      width: `${Math.min(100, pct)}%`,
      background: color || PAL.navyLight
    }
  })));
}
function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-overlay",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-box",
    style: {
      maxWidth: maxWidth || 620
    },
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("h3", {
    style: {
      margin: 0,
      fontSize: 16,
      fontWeight: 700,
      color: PAL.navy
    }
  }, title), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    style: {
      background: 'none',
      border: 'none',
      fontSize: 20,
      cursor: 'pointer',
      color: PAL.muted
    }
  }, "×")), children));
}
function FieldError({
  msg
}) {
  if (!msg) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.red,
      fontSize: 12,
      marginTop: 3
    }
  }, msg);
}
function ProvenancePill({
  type,
  size
}) {
  const configs = {
    verified: {
      bg: '#dcfce7',
      color: '#166534',
      label: 'Verified'
    },
    ai_inferred: {
      bg: '#dbeafe',
      color: '#1e40af',
      label: 'AI-Inferred'
    },
    unknown: {
      bg: '#f3f4f6',
      color: '#6b7280',
      label: 'Unknown'
    },
    simulated: {
      bg: '#fef3c7',
      color: '#92400e',
      label: 'Simulated'
    }
  };
  const cfg = configs[type] || configs.unknown;
  const fontSize = size === 'sm' ? 10 : 11;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      background: cfg.bg,
      color: cfg.color,
      padding: `1px ${size === 'sm' ? 6 : 8}px`,
      borderRadius: 12,
      fontSize,
      fontWeight: 700,
      letterSpacing: '.03em'
    }
  }, cfg.label);
}
function ConfidenceMeter({
  score,
  label
}) {
  const color = score >= 0.8 ? PAL.teal : score >= 0.5 ? PAL.amber : PAL.red;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 60,
      height: 6,
      background: '#e5e7eb',
      borderRadius: 3
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: `${score * 100}%`,
      height: '100%',
      background: color,
      borderRadius: 3,
      transition: 'width .3s'
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color,
      fontWeight: 600
    }
  }, label));
}

// ─── RATE KPI TILES ──────────────────────────────────────────────────────────
// Contamination rate = weight of items in wrong stream ÷ total audited stream weight.
// Displayed only when found_in_stream, correct_stream, and weight_verified=true are
// all present on at least one audit. Never inferred from CLIP labels.
function RateKpiTiles() {
  const verifiedAudits = DEMO_AUDITS.filter(a => a.found_in_stream && a.correct_stream && a.weight_verified && a.sample_weight_lbs);
  let contamRate = null;
  if (verifiedAudits.length > 0) {
    let misplacedWeight = 0,
      totalWeight = 0;
    for (const a of verifiedAudits) {
      const w = parseFloat(a.sample_weight_lbs) || 0;
      totalWeight += w;
      if (a.found_in_stream !== a.correct_stream) misplacedWeight += w;
    }
    if (totalWeight > 0) contamRate = (misplacedWeight / totalWeight * 100).toFixed(1);
  }
  const tiles = [{
    label: 'Diversion Rate',
    value: '—',
    reason: 'Requires verified weights for recycling, compost, and landfill streams from the same period and scope.',
    live: false
  }, {
    label: 'Recycling Rate',
    value: '—',
    reason: 'Requires verified recycling and landfill stream weights for the same scope.',
    live: false
  }, {
    label: 'Contamination Rate',
    value: contamRate !== null ? `${contamRate}%` : '—',
    reason: contamRate !== null ? `Misplaced material weight ÷ total audited stream weight across ${verifiedAudits.length} verified audit(s). Auditor-determined stream classification only — not from CLIP labels.` : 'Requires waste audit(s) with found_in_stream, correct_stream, and verified sample weight. Not inferred from LoadMan or CLIP.',
    live: contamRate !== null
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3,1fr)',
      gap: 10,
      marginTop: 14
    }
  }, tiles.map(({
    label,
    value,
    reason,
    live
  }) => /*#__PURE__*/React.createElement("div", {
    key: label,
    style: {
      border: `1px ${live ? 'solid' : 'dashed'} ${live ? PAL.teal : PAL.border}`,
      borderRadius: 8,
      padding: '10px 12px',
      background: live ? '#f0fdf4' : PAL.cream
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: live ? PAL.teal : PAL.muted
    }
  }, value), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      lineHeight: 1.5
    }
  }, reason))));
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────

// ─── SCANNER OBSERVATIONS PANEL ───────────────────────────────────────────────
// Fetches verified scanner observations from GET /api/observations.
// Used in Overview, WasteAudits, and InsightsEngine.
// Shows nothing (not an error) when the backend is offline or has 0 records.
// Never combined with LoadMan weights or operational totals.
// All numbers are from actual saved observations only.

function ScannerObservationsPanel({
  building,
  compact
}) {
  const [obs, setObs] = useState(null); // null=loading, []=empty, [...]= data
  const [err, setErr] = useState(false);
  const [bldgFilter, setBldgFilter] = useState(building || '');
  const [matFilter, setMatFilter] = useState('');
  const [buildings, setBuildings] = useState([]);
  useEffect(() => {
    let cancelled = false;
    // Load building list for filter dropdown (best-effort)
    fetch(API_BASE + '/api/buildings').then(r => r.json()).then(d => {
      if (!cancelled) setBuildings(d);
    }).catch(() => {});
    loadObs(bldgFilter);
    return () => {
      cancelled = true;
    };
  }, []);
  function loadObs(bId) {
    const url = bId ? API_BASE + '/api/observations?building_id=' + encodeURIComponent(bId) : API_BASE + '/api/observations';
    fetch(url).then(r => {
      if (!r.ok) throw new Error('status ' + r.status);
      return r.json();
    }).then(d => setObs(d)).catch(() => setErr(true));
  }

  // Backend unreachable: render nothing silently (don't break host module)
  if (err) return null;
  // Still loading
  if (obs === null) return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 0',
      fontSize: 12,
      color: PAL.muted
    }
  }, "Loading scanner observations...");
  // Filter by material client-side
  const filtered = matFilter ? obs.filter(o => o.verified_category === matFilter) : obs;
  // Material distribution from filtered set
  const matCounts = {};
  filtered.forEach(o => {
    matCounts[o.verified_category] = (matCounts[o.verified_category] || 0) + 1;
  });
  const matList = Object.entries(matCounts).sort((a, b) => b[1] - a[1]);
  const MATERIALS = ['plastic', 'paper', 'cardboard', 'glass', 'metal', 'organic', 'unknown / mixed'];
  const MC_SCAN = ['#3b6fae', '#2d6a4f', '#e9a825', '#c47c2b', '#7c5cd8', '#dc5a4a', '#9ca3af'];
  if (compact) {
    // Compact mode: single-line summary for Overview and Insights
    if (obs.length === 0) return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '8px 12px',
        background: '#f7f8fa',
        borderRadius: 6,
        fontSize: 12,
        color: PAL.muted,
        border: '1px solid #dce5ed'
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "badge badge-purple",
      style: {
        marginRight: 8
      }
    }, "Scanner"), "No verified observations yet. Use the AI Scanner to add the first record.");
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '10px 14px',
        background: '#f7f8fa',
        borderRadius: 6,
        border: '1px solid #dce5ed'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: matList.length ? 8 : 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "badge badge-purple"
    }, "Scanner"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 600,
        color: PAL.navy
      }
    }, obs.length, " verified observation", obs.length !== 1 ? 's' : ''), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: PAL.muted
      }
    }, "Distinct from LoadMan operational records. Human-verified CLIP classifications.")), matList.length > 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 5
      }
    }, matList.map(([mat, cnt]) => /*#__PURE__*/React.createElement("span", {
      key: mat,
      style: {
        background: '#e8edf5',
        borderRadius: 4,
        padding: '2px 8px',
        fontSize: 11,
        color: PAL.navy
      }
    }, mat, " ", /*#__PURE__*/React.createElement("strong", null, cnt)))));
  }

  // Full mode: table with filters
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 6,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "badge badge-purple"
  }, "Verified Scanner Observations"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      flex: 1
    }
  }, "Human-verified CLIP classifications. Not combined with operational waste weights."), /*#__PURE__*/React.createElement("select", {
    value: bldgFilter,
    onChange: e => {
      setBldgFilter(e.target.value);
      loadObs(e.target.value);
    },
    style: {
      width: 200,
      fontSize: 12
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "All buildings"), buildings.map(b => /*#__PURE__*/React.createElement("option", {
    key: b.id,
    value: b.id
  }, b.short_name))), /*#__PURE__*/React.createElement("select", {
    value: matFilter,
    onChange: e => setMatFilter(e.target.value),
    style: {
      width: 160,
      fontSize: 12
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "All materials"), MATERIALS.map(m => /*#__PURE__*/React.createElement("option", {
    key: m,
    value: m
  }, m))), /*#__PURE__*/React.createElement("a", {
    href: API_BASE + '/api/observations/export.csv',
    download: "envirotrap_observations.csv",
    className: "btn btn-secondary btn-sm",
    style: {
      textDecoration: 'none',
      fontSize: 12
    }
  }, "↓ Export CSV")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '5px 10px',
      background: '#fef9ec',
      border: '1px solid #e9a825',
      borderRadius: 5,
      fontSize: 11,
      color: '#92400e',
      marginBottom: 10
    }
  }, "SQLite storage on Hugging Face free tier is ", /*#__PURE__*/React.createElement("strong", null, "temporary"), " — observations are lost when the Space restarts. Export a CSV backup before closing a session and re-import it afterwards to preserve your records."), obs.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '16px',
      textAlign: 'center',
      color: PAL.muted,
      fontSize: 13,
      background: '#f7f8fa',
      borderRadius: 6
    }
  }, "No verified observations yet. Use the AI Scanner tab to classify waste images.") : /*#__PURE__*/React.createElement(React.Fragment, null, matList.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 14,
      padding: '10px 14px',
      background: '#f7f8fa',
      borderRadius: 6,
      border: '1px solid #dce5ed'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      color: PAL.muted,
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: '.05em'
    }
  }, "Material distribution (", filtered.length, " observation", filtered.length !== 1 ? 's' : '', ")"), matList.map(([mat, cnt], i) => /*#__PURE__*/React.createElement("div", {
    key: mat,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 120,
      fontSize: 12,
      color: PAL.text
    }
  }, mat), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      background: '#dce5ed',
      borderRadius: 4,
      height: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: cnt / filtered.length * 100 + '%',
      height: '100%',
      background: MC_SCAN[i % MC_SCAN.length],
      borderRadius: 4
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 28,
      fontSize: 11,
      color: PAL.muted,
      textAlign: 'right'
    }
  }, cnt)))), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Building"), /*#__PURE__*/React.createElement("th", null, "Verified Category"), /*#__PURE__*/React.createElement("th", null, "AI Top Score"), /*#__PURE__*/React.createElement("th", null, "Notes"), /*#__PURE__*/React.createElement("th", null, "Saved"))), /*#__PURE__*/React.createElement("tbody", null, filtered.slice(0, 5).map(o => {
    const scores = o.ai_scores || [],
      cats = o.ai_categories || [];
    const mx = scores.length > 0 ? Math.max.apply(null, scores) : null;
    const mxi = mx !== null ? scores.indexOf(mx) : -1;
    return /*#__PURE__*/React.createElement("tr", {
      key: o.id
    }, /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12
      }
    }, o.building_name), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "badge badge-navy"
    }, o.verified_category)), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12
      }
    }, mx !== null ? /*#__PURE__*/React.createElement("span", null, mx.toFixed(3), " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, "(", cats[mxi], ")")) : /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, "-")), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12,
        color: PAL.muted,
        maxWidth: 140
      }
    }, o.notes || '-'), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 11,
        color: PAL.muted
      }
    }, o.created_at ? o.created_at.slice(0, 16) : '-'));
  }))), filtered.length > 5 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginTop: 6
    }
  }, "Showing 5 of ", filtered.length, ". Use AI Scanner for full view.")));
}
function Overview({
  setActive
}) {
  const [timePeriod, setTimePeriod] = useState('month');
  const trend = REAL_MODEL.trend;
  const meta = REAL_MODEL.meta;
  const funnel = REAL_MODEL.funnel;

  // Time period aggregation of trend data
  const trendData = useMemo(() => {
    if (timePeriod === 'month') return trend.map(t => ({
      period: t.month,
      pickups: t.pickups,
      rfid_rate: t.rfid_rate
    }));
    // Quarterly grouping
    const quarters = {};
    trend.forEach(t => {
      const [y, m] = t.month.split('-');
      const q = `${y}-Q${Math.ceil(parseInt(m) / 3)}`;
      if (!quarters[q]) quarters[q] = {
        period: q,
        pickups: 0,
        rfid_rate_sum: 0,
        n: 0
      };
      quarters[q].pickups += t.pickups;
      quarters[q].rfid_rate_sum += t.rfid_rate;
      quarters[q].n++;
    });
    return Object.values(quarters).map(q => ({
      period: q.period,
      pickups: q.pickups,
      rfid_rate: +(q.rfid_rate_sum / q.n).toFixed(1)
    }));
  }, [timePeriod]);
  const topSites = REAL_MODEL.top_sites.slice(0, 8);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Waste Intelligence Dashboard",
    sub: "Derived from 79,533 actual UIUC LoadMan records. Attribution AI model trained on 9,989 verified records.",
    action: /*#__PURE__*/React.createElement(Badge, {
      cls: "badge-amber"
    }, "Real Data + AI Model")
  }), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginBottom: 12,
      borderLeft: `4px solid ${PAL.teal}`,
      background: '#f0fdf4'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: PAL.teal,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: '.05em'
    }
  }, "Verified Source Data"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      color: PAL.text,
      lineHeight: 1.7
    }
  }, "EnviroTrap analyzed ", /*#__PURE__*/React.createElement("strong", null, "79,533"), " UIUC LoadMan truck-weight records exported for Betsy Ruckman, Zero Waste Coordinator. Of these, ", /*#__PURE__*/React.createElement("strong", null, "9,989 (12.6%)"), " pass all quality gates and have building attribution. The remaining 87.4% have verifiable reasons: ", /*#__PURE__*/React.createElement("strong", null, "28,337"), " have epoch-default timestamps (2001), the RFID system failed completely after October 2021, and downstream records lack container identity.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 12,
      marginBottom: 20,
      borderLeft: `4px solid ${PAL.amber}`,
      background: '#fffbeb'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: PAL.amberDark,
      marginBottom: 4,
      textTransform: 'uppercase',
      letterSpacing: '.05em'
    }
  }, "Historical Data — Building Attribution Unverified"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 12,
      color: PAL.text,
      lineHeight: 1.6
    }
  }, "Building names in these records were inferred from RFID container tags and GPS coordinates — they have ", /*#__PURE__*/React.createElement("strong", null, "not"), " been confirmed by F&S staff. The 9,989 usable records represent RFID-matched pickups only; the 70,000+ unattributed records have no building identity. ", /*#__PURE__*/React.createElement("strong", null, "Do not use these figures as verified per-building waste generation data."))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))',
      gap: 14,
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    label: "Total LoadMan Records",
    value: "79,533",
    sub: "All exported records, unmodified",
    color: "navy",
    onClick: () => setActive('pipeline'),
    linkLabel: "View data pipeline"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Fully Usable Records",
    value: "9,989",
    sub: "12.6% - RFID + site + valid weights",
    color: "green",
    onClick: () => setActive('attribution'),
    linkLabel: "View attribution"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "RFID Peak Rate",
    value: "88.3%",
    sub: "April 2021 - now 0% from Aug 2022",
    color: "amber",
    onClick: () => setActive('pipeline'),
    linkLabel: "Investigate"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Attribution AI Model",
    value: "84.8%",
    sub: "Top-1 GPS accuracy (150m threshold)",
    color: "blue",
    onClick: () => setActive('attribution'),
    linkLabel: "View model details"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Distinct Sites",
    value: "123",
    sub: "Campus buildings with verified pickups",
    color: "green",
    onClick: () => setActive('attribution'),
    linkLabel: "Explore sites"
  })), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16,
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy
    }
  }, "Pickup Volume and RFID Detection Rate by Month"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, "Real data from ", meta.total_raw_records.toLocaleString(), " LoadMan records. RFID peaked 88.3% in Apr 2021, reached 0% by Aug 2022.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, ['month', 'quarter'].map(p => /*#__PURE__*/React.createElement("button", {
    key: p,
    onClick: () => setTimePeriod(p),
    style: {
      padding: '5px 12px',
      borderRadius: 5,
      border: `1px solid ${timePeriod === p ? PAL.navy : PAL.border}`,
      background: timePeriod === p ? PAL.navy : PAL.white,
      color: timePeriod === p ? PAL.white : PAL.navy,
      cursor: 'pointer',
      fontSize: 12,
      fontWeight: 600,
      textTransform: 'capitalize'
    }
  }, p)))), /*#__PURE__*/React.createElement(ResponsiveContainer, {
    width: "100%",
    height: 200
  }, /*#__PURE__*/React.createElement(BarChart, {
    data: trendData,
    margin: {
      top: 4,
      right: 16,
      bottom: 4,
      left: 0
    }
  }, /*#__PURE__*/React.createElement(CartesianGrid, {
    strokeDasharray: "3 3",
    stroke: PAL.border
  }), /*#__PURE__*/React.createElement(XAxis, {
    dataKey: "period",
    tick: {
      fontSize: 9
    }
  }), /*#__PURE__*/React.createElement(YAxis, {
    yAxisId: "left",
    tick: {
      fontSize: 10
    }
  }), /*#__PURE__*/React.createElement(YAxis, {
    yAxisId: "right",
    orientation: "right",
    tick: {
      fontSize: 10
    },
    domain: [0, 100],
    tickFormatter: v => `${v}%`
  }), /*#__PURE__*/React.createElement(Tooltip, {
    formatter: (v, n) => [n === 'pickups' ? v.toLocaleString() : `${v}%`, n === 'pickups' ? 'Pickups' : 'RFID Rate']
  }), /*#__PURE__*/React.createElement(Legend, null), /*#__PURE__*/React.createElement(Bar, {
    yAxisId: "left",
    dataKey: "pickups",
    fill: PAL.navyLight,
    name: "Pickup Records"
  }), /*#__PURE__*/React.createElement(Bar, {
    yAxisId: "right",
    dataKey: "rfid_rate",
    fill: PAL.amber,
    name: "RFID Rate %"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      padding: '8px 12px',
      background: '#fff3cd',
      borderRadius: 6,
      fontSize: 12,
      color: '#664d03'
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Key finding:"), " RFID detection failed completely after October 2021. Both trucks failed simultaneously, pointing to a system-level cause. The trucks kept running and weighing - the data exists, but container identity is missing. Cause not established from data alone; requires physical investigation.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16,
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, "Data Quality Funnel"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginBottom: 12
    }
  }, "Records surviving each successive quality gate"), funnel.map((gate, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      minWidth: 16
    }
  }, gate.gate), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 12,
      marginBottom: 3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: gate.gate === 3 ? PAL.red : PAL.text,
      fontWeight: gate.gate === 3 ? 700 : 400
    }
  }, gate.label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 700,
      color: PAL.navy
    }
  }, gate.n.toLocaleString(), " (", (gate.pct * 100).toFixed(1), "%)")), /*#__PURE__*/React.createElement("div", {
    className: "progress-bar",
    style: {
      height: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "progress-fill",
    style: {
      width: `${gate.pct * 100}%`,
      background: gate.gate === 3 ? PAL.red : gate.gate === 0 ? PAL.navyLight : gate.gate <= 2 ? PAL.amber : PAL.teal
    }
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 12,
      color: PAL.muted,
      fontStyle: 'italic'
    }
  }, "Gate 3 (RFID identification) is the critical failure point - losing 64.8% of otherwise valid records.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, "Top Buildings by Verified Pickups"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginBottom: 12
    }
  }, "From 9,989 usable records with RFID identification"), /*#__PURE__*/React.createElement(ResponsiveContainer, {
    width: "100%",
    height: 220
  }, /*#__PURE__*/React.createElement(BarChart, {
    data: topSites.map(s => ({
      name: s.name.length > 20 ? s.name.slice(0, 18) + '...' : s.name,
      count: s.count
    })),
    layout: "vertical",
    margin: {
      top: 0,
      right: 12,
      bottom: 0,
      left: 0
    }
  }, /*#__PURE__*/React.createElement(CartesianGrid, {
    strokeDasharray: "3 3",
    stroke: PAL.border
  }), /*#__PURE__*/React.createElement(XAxis, {
    type: "number",
    tick: {
      fontSize: 10
    }
  }), /*#__PURE__*/React.createElement(YAxis, {
    type: "category",
    dataKey: "name",
    tick: {
      fontSize: 9
    },
    width: 130
  }), /*#__PURE__*/React.createElement(Tooltip, {
    formatter: v => [v.toLocaleString() + ' pickups', 'Verified']
  }), /*#__PURE__*/React.createElement(Bar, {
    dataKey: "count",
    fill: PAL.teal,
    radius: [0, 3, 3, 0]
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      fontSize: 11,
      color: PAL.muted
    }
  }, "All records verified via RFID. Missing: 70,000+ unattributed records.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, "Stream Distribution (Usable Records)"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginBottom: 12
    }
  }, "From Service Type field - intended destination, not verified diversion"), (() => {
    const data = REAL_MODEL.service_types.slice(0, 5);
    const total = data.reduce((s, d) => s + d.count, 0);
    return data.map((d, i) => /*#__PURE__*/React.createElement("div", {
      key: d.name,
      style: {
        marginBottom: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 12,
        marginBottom: 3
      }
    }, /*#__PURE__*/React.createElement("span", null, d.name), /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: 600
      }
    }, d.count.toLocaleString(), " (", (d.count / 9989 * 100).toFixed(1), "%)")), /*#__PURE__*/React.createElement("div", {
      className: "progress-bar",
      style: {
        height: 6
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "progress-fill",
      style: {
        width: `${d.count / data[0].count * 100}%`,
        background: MC[i]
      }
    }))));
  })(), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontSize: 11,
      color: PAL.muted
    }
  }, "Stream labels = intended destination at collection. Downstream verification required for diversion rate."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3,1fr)',
      gap: 10,
      marginTop: 14
    }
  }, [{
    label: 'Diversion Rate',
    reason: 'Requires verified weights for recycling, compost, and landfill streams from the same period and scope.'
  }, {
    label: 'Recycling Rate',
    reason: 'Requires verified recycling and landfill stream weights for the same scope.'
  }, {
    label: 'Contamination Rate',
    reason: 'Requires a waste audit with per-item stream classification. Not inferred from LoadMan service-type labels.'
  }].map(({
    label,
    reason
  }) => /*#__PURE__*/React.createElement("div", {
    key: label,
    style: {
      border: `1px dashed ${PAL.border}`,
      borderRadius: 8,
      padding: '10px 12px',
      background: PAL.cream
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 22,
      fontWeight: 700,
      color: PAL.muted
    }
  }, "—"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      lineHeight: 1.5
    }
  }, reason)))))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 10
    }
  }, "AI Scanner Observations"), /*#__PURE__*/React.createElement(ScannerObservationsPanel, {
    compact: true
  })));
}

// ─── ATTRIBUTION ENGINE UI ────────────────────────────────────────────────────
function AttributionEngineUI({
  setActive
}) {
  const [demoRecords, setDemoRecords] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [filterConf, setFilterConf] = useState('all');
  const [showMethodology, setShowMethodology] = useState(false);
  const [staffReview, setStaffReview] = useState({}); // Record ID -> staff override
  const [reviewForm, setReviewForm] = useState(null);
  useEffect(() => {
    // Run attribution engine on simulated unattributed records
    const predictions = UNATTRIBUTED_RECORDS.map(r => ({
      ...r,
      _pred: AttributionEngine.predict(r.rfid, r.lat, r.lon)
    }));
    setDemoRecords(predictions);
  }, []);
  const meta = REAL_MODEL.meta;
  const filtered = useMemo(() => {
    if (!demoRecords) return [];
    if (filterConf === 'all') return demoRecords;
    if (filterConf === 'high') return demoRecords.filter(r => r._pred.confidence >= 0.8);
    if (filterConf === 'medium') return demoRecords.filter(r => r._pred.confidence >= 0.5 && r._pred.confidence < 0.8);
    if (filterConf === 'low') return demoRecords.filter(r => r._pred.confidence > 0 && r._pred.confidence < 0.5);
    if (filterConf === 'abstain') return demoRecords.filter(r => r._pred.confidence === 0);
    return demoRecords;
  }, [demoRecords, filterConf]);

  // Accuracy against hidden ground truth
  const accuracy = useMemo(() => {
    if (!demoRecords) return null;
    const withPred = demoRecords.filter(r => r._pred.site);
    const correct = withPred.filter(r => r._pred.site === r.true_site);
    const abstained = demoRecords.filter(r => !r._pred.site);
    return {
      total: demoRecords.length,
      predicted: withPred.length,
      correct: correct.length,
      abstained: abstained.length,
      accuracy: withPred.length > 0 ? (correct.length / withPred.length * 100).toFixed(1) : 'N/A',
      coverage: (withPred.length / demoRecords.length * 100).toFixed(1)
    };
  }, [demoRecords]);
  if (!demoRecords) return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, "Loading attribution engine...");
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Attribution Engine",
    sub: "AI-powered building attribution for unidentified waste records. Three-tier: RFID lookup → GPS nearest-centroid → abstain.",
    action: /*#__PURE__*/React.createElement(Badge, {
      cls: "badge-navy"
    }, "Real Model")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
      gap: 12,
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    label: "GPS Top-1 Accuracy",
    value: `${meta.gps_top1_acc}%`,
    sub: `At ${meta.threshold_m}m threshold, ${meta.threshold_coverage_pct}% coverage`,
    color: "green"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "GPS Top-3 Accuracy",
    value: `${meta.gps_top3_acc}%`,
    sub: "Within top 3 candidates",
    color: "green"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "RFID Accuracy",
    value: `${meta.rfid_acc}%`,
    sub: `${meta.distinct_rfids} distinct containers, all exclusive`,
    color: "green"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Training Records",
    value: meta.usable_records.toLocaleString(),
    sub: `${meta.distinct_sites} distinct campus sites`,
    color: "blue"
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Validation Method",
    value: "80/20",
    sub: "Random split, GPS nearest-centroid baseline",
    color: "navy"
  })), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy
    }
  }, "Model Architecture and Methodology"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setShowMethodology(x => !x),
    style: {
      background: 'none',
      border: `1px solid ${PAL.border}`,
      borderRadius: 5,
      padding: '4px 10px',
      cursor: 'pointer',
      fontSize: 12,
      color: PAL.navyLight
    }
  }, showMethodology ? 'Hide' : 'Show')), showMethodology && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      fontSize: 13,
      color: PAL.text,
      lineHeight: 1.8
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Tier 1 - RFID Lookup (100% accuracy when RFID present):"), /*#__PURE__*/React.createElement("br", null), "When a record has an RFID tag, it is looked up in a 179-entry table derived from verified LoadMan records. All 179 RFIDs map exclusively to a single building. This is a deterministic lookup, not ML.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "Tier 2 - GPS Nearest-Centroid (84.8% top-1 at 150m):"), /*#__PURE__*/React.createElement("br", null), "When no RFID is present but GPS coordinates exist, the pickup location is compared to 123 building centroids computed from the labeled dataset. The nearest centroid within the threshold is returned as the prediction. Confidence is computed from (a) distance to nearest centroid and (b) gap to second-nearest.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "Tier 3 - Abstain:"), /*#__PURE__*/React.createElement("br", null), "When no RFID and no GPS (or GPS is more than 150m from any known centroid), the engine abstains rather than producing an unreliable prediction. This protects data integrity.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "Validation:"), " 80/20 random split of 9,989 labeled records. Training set used to build centroids. Test set evaluated against held-out ground truth. Accuracy: 84.8% top-1, 97.8% top-3.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "Limitations:"), " GPS coordinates cluster tightly at some large sites (e.g., ORCHARD DOWNS has avg 227m spread across the complex). Some nearby sites have centroids only 19-24m apart. The model cannot distinguish between adjacent buildings sharing a loading dock. Results must be treated as AI-inferred, not verified, until confirmed by authorized staff.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginBottom: 16,
      background: '#eff6ff',
      borderLeft: `4px solid ${PAL.navyLight}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, "Live Demo: Attribution on Simulated Unattributed Records"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 12,
      color: PAL.muted,
      lineHeight: 1.6
    }
  }, "Applying the real GPS model to ", demoRecords.length, " simulated records (GPS noise added to real centroids). Ground truth is hidden during prediction, then revealed for evaluation. In production, this would run on the 70,000+ real unattributed LoadMan records."), accuracy && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      marginTop: 10,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, "Predicted: "), /*#__PURE__*/React.createElement("strong", null, accuracy.predicted)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, "Correct (vs hidden truth): "), /*#__PURE__*/React.createElement("strong", {
    style: {
      color: PAL.teal
    }
  }, accuracy.correct, " (", accuracy.accuracy, "%)")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, "Abstained: "), /*#__PURE__*/React.createElement("strong", null, accuracy.abstained)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, "Coverage: "), /*#__PURE__*/React.createElement("strong", null, accuracy.coverage, "%")))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7,
      marginBottom: 12,
      flexWrap: 'wrap',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, "Filter by confidence:"), [['all', 'All'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low'], ['abstain', 'Abstain']].map(([v, l]) => /*#__PURE__*/React.createElement("button", {
    key: v,
    onClick: () => setFilterConf(v),
    style: {
      padding: '4px 12px',
      borderRadius: 12,
      border: `1px solid ${filterConf === v ? PAL.navy : PAL.border}`,
      background: filterConf === v ? PAL.navy : PAL.white,
      color: filterConf === v ? PAL.white : PAL.text,
      cursor: 'pointer',
      fontSize: 12,
      fontWeight: filterConf === v ? 600 : 400
    }
  }, l)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginLeft: 'auto'
    }
  }, "Showing ", filtered.length, " records")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, ['Record', 'Date', 'Has GPS', 'Predicted Building', 'Confidence', 'Method', 'Correct?', 'Staff Review'].map(h => /*#__PURE__*/React.createElement("th", {
    key: h
  }, h)))), /*#__PURE__*/React.createElement("tbody", null, filtered.slice(0, 50).map(r => {
    const pred = r._pred;
    const override = staffReview[r.id];
    const isCorrect = pred.site ? pred.site === r.true_site : null;
    return /*#__PURE__*/React.createElement("tr", {
      key: r.id,
      style: {
        background: isCorrect === true ? '#f0fdf4' : isCorrect === false ? '#fef2f2' : 'inherit'
      }
    }, /*#__PURE__*/React.createElement("td", {
      style: {
        fontFamily: 'monospace',
        fontSize: 11
      }
    }, r.id), /*#__PURE__*/React.createElement("td", null, r.date), /*#__PURE__*/React.createElement("td", {
      style: {
        textAlign: 'center'
      }
    }, r.has_gps ? /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.teal
      }
    }, "✓") : /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, "–")), /*#__PURE__*/React.createElement("td", null, override ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(ProvenancePill, {
      type: "verified",
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        marginLeft: 4
      }
    }, override)) : pred.site ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(ProvenancePill, {
      type: pred.tier === 1 ? 'verified' : 'ai_inferred',
      size: "sm"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        marginLeft: 4
      }
    }, pred.site.length > 30 ? pred.site.slice(0, 28) + '...' : pred.site)) : /*#__PURE__*/React.createElement(ProvenancePill, {
      type: "unknown",
      size: "sm"
    })), /*#__PURE__*/React.createElement("td", null, pred.confidence > 0 && /*#__PURE__*/React.createElement(ConfidenceMeter, {
      score: pred.confidence,
      label: pred.confidence_label
    })), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 11,
        color: PAL.muted
      }
    }, pred.method === 'rfid_lookup' ? 'RFID' : pred.method === 'gps_centroid' ? 'GPS' : 'Abstain'), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12
      }
    }, pred.site ? isCorrect ? /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.teal,
        fontWeight: 700
      }
    }, "✓") : /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.red,
        fontWeight: 700,
        fontSize: 10
      }
    }, "✗ (", r.true_site.slice(0, 15), "...)") : /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, "–")), /*#__PURE__*/React.createElement("td", null, !override && pred.site && pred.tier === 2 && /*#__PURE__*/React.createElement("button", {
      onClick: () => setReviewForm({
        id: r.id,
        predicted: pred.site,
        top3: pred.top3 || []
      }),
      style: {
        padding: '2px 8px',
        borderRadius: 4,
        border: `1px solid ${PAL.border}`,
        background: PAL.white,
        cursor: 'pointer',
        fontSize: 11,
        color: PAL.navyLight
      }
    }, "Review"), override && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: PAL.teal,
        fontWeight: 600
      }
    }, "Confirmed ✓")));
  }))), filtered.length > 50 && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 14px',
      fontSize: 12,
      color: PAL.muted
    }
  }, "Showing first 50 of ", filtered.length, " records"))), reviewForm && /*#__PURE__*/React.createElement(Modal, {
    open: !!reviewForm,
    onClose: () => setReviewForm(null),
    title: "Staff Attribution Review",
    maxWidth: 500
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Record:"), " ", reviewForm.id, /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "AI Prediction:"), " ", reviewForm.predicted), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      marginBottom: 8
    }
  }, "Top 3 Candidates"), reviewForm.top3.map((c, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    onClick: () => {
      setStaffReview(s => ({
        ...s,
        [reviewForm.id]: c.site
      }));
      setReviewForm(null);
    },
    style: {
      display: 'block',
      width: '100%',
      textAlign: 'left',
      padding: '8px 12px',
      marginBottom: 6,
      borderRadius: 6,
      border: `1px solid ${i === 0 ? PAL.navyLight : PAL.border}`,
      background: i === 0 ? '#eff6ff' : PAL.white,
      cursor: 'pointer',
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("strong", null, "#", i + 1, ":"), " ", c.site, " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.muted
    }
  }, "(", Math.round(c.d), "m away)"), i === 0 && /*#__PURE__*/React.createElement(Badge, {
    cls: "badge-navy",
    style: {
      marginLeft: 8
    }
  }, "AI Top Pick"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      padding: '8px 12px',
      background: PAL.amberBg,
      borderRadius: 6,
      fontSize: 12,
      color: '#92400e'
    }
  }, "Confirming a building attribution marks this record as staff-verified. The original AI prediction is preserved for audit."), /*#__PURE__*/React.createElement("button", {
    onClick: () => setReviewForm(null),
    className: "btn btn-secondary btn-sm",
    style: {
      marginTop: 10
    }
  }, "Cancel")));
}

// ─── DATA PIPELINE ────────────────────────────────────────────────────────────
function DataPipeline() {
  const meta = REAL_MODEL.meta;
  const trend = REAL_MODEL.trend;
  const funnel = REAL_MODEL.funnel;

  // Find the RFID cliff precisely
  const rfidByMonth = trend.map(t => ({
    month: t.month,
    rfid_rate: t.rfid_rate,
    status: t.status
  }));
  const lastWorking = rfidByMonth.filter(t => t.rfid_rate > 0).slice(-1)[0];
  const firstFailed = rfidByMonth.filter(t => t.status === 'Container ID failed')[0];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Data Pipeline and Quality Report",
    sub: "Verified analysis of 79,533 actual UIUC LoadMan records. Source: Betsy Ruckman, F&S Zero Waste Coordinator."
  }), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginBottom: 16,
      background: '#f0fdf4',
      borderLeft: `4px solid ${PAL.teal}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: PAL.teal,
      marginBottom: 6
    }
  }, "Data Provenance"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
      gap: 8,
      fontSize: 13
    }
  }, [['Source file', 'LoadData - All Columns - 9-15 17:16:30.csv (LoadMan portal export)'], ['Recipient', 'Betsy Ruckman, Zero Waste Coordinator, UIUC Facilities & Services'], ['Records exported', '79,533 rows x 53 columns'], ['Date range', '2001-01-01 through 2025-08-30'], ['Trucks', 'New Truck; 31272-11; small number unspecified'], ['Encoding', 'Windows-1252 (not UTF-8)']].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      padding: '6px 0',
      borderBottom: `1px solid ${PAL.border}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, k), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.text
    }
  }, v))))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "Validity Funnel - All 79,533 Records"), /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Gate"), /*#__PURE__*/React.createElement("th", null, "Records"), /*#__PURE__*/React.createElement("th", null, "% of All"), /*#__PURE__*/React.createElement("th", null, "What This Tests"))), /*#__PURE__*/React.createElement("tbody", null, funnel.map(g => /*#__PURE__*/React.createElement("tr", {
    key: g.gate,
    style: {
      background: g.gate === 3 ? '#fef2f2' : g.gate === 7 ? '#f0fdf4' : 'inherit'
    }
  }, /*#__PURE__*/React.createElement("td", {
    style: {
      fontWeight: 600,
      color: g.gate === 3 ? PAL.red : g.gate === 7 ? PAL.teal : PAL.text
    }
  }, g.label), /*#__PURE__*/React.createElement("td", {
    style: {
      fontWeight: 700
    }
  }, g.n.toLocaleString()), /*#__PURE__*/React.createElement("td", null, (g.pct * 100).toFixed(1), "%"), /*#__PURE__*/React.createElement("td", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, ['All rows in portal export', 'Excludes meter power events, asset deliveries, missed loads', 'Excludes 2001/2002 device-clock defaults (31,725 records)', 'THE FAILURE POINT - missing container RFID identity', 'Container maps to known campus site', 'Gross weight > 0 captured', 'Tare weight > 0 captured (net weight computable)', 'Weights inside physically credible bounds'][g.gate])))))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, "RFID Operational Failure Investigation"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginBottom: 12
    }
  }, "RFID detection peaked at ", /*#__PURE__*/React.createElement("strong", null, "88.3%"), " in April 2021. By August 2022, it reached ", /*#__PURE__*/React.createElement("strong", null, "0.0%"), " and has remained there."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
      gap: 10,
      marginBottom: 14
    }
  }, [{
    label: 'RFID Peak',
    value: '88.3%',
    note: 'April 2021',
    color: PAL.teal
  }, {
    label: 'Last Working Month',
    value: lastWorking?.month || 'Oct 2021',
    note: `${lastWorking?.rfid_rate || 58.6}% rate`,
    color: PAL.amber
  }, {
    label: 'First 0% Month',
    value: firstFailed?.month || 'Aug 2022',
    note: '0.0% detection',
    color: PAL.red
  }, {
    label: 'Both Trucks',
    value: 'Failed together',
    note: 'System-level cause suspected',
    color: PAL.navy
  }].map(s => /*#__PURE__*/React.createElement("div", {
    key: s.label,
    className: "stat-card",
    style: {
      borderLeft: `4px solid ${s.color}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      textTransform: 'uppercase',
      letterSpacing: '.05em'
    }
  }, s.label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 20,
      fontWeight: 700,
      color: s.color
    }
  }, s.value), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, s.note)))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 14px',
      background: '#fff3cd',
      borderRadius: 6,
      fontSize: 13,
      color: '#664d03',
      lineHeight: 1.7
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Important:"), " This analysis identifies WHERE the data fails, not WHY. Candidate causes (tag failure, reader failure, service lapse, configuration loss, firmware) are untested hypotheses. They must be confirmed against the vehicles and with the operator before any conclusion is drawn.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "Recommended next step:"), " Compare manually logged pickups against database records during a front-loader route ride-along.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "Key Field Coverage (53 columns total)"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
      gap: 10
    }
  }, [{
    field: 'Pickup Time',
    pct: 100,
    note: '100% - reliable timestamp when not epoch-default',
    color: PAL.teal
  }, {
    field: 'RFID (container tag)',
    pct: 20.4,
    note: '20.4% - the core attribution gap',
    color: PAL.red
  }, {
    field: 'Site Name',
    pct: 28.0,
    note: '28.0% - includes records resolved without RFID',
    color: PAL.amber
  }, {
    field: 'GPS (Load Lat/Lon)',
    pct: 40.1,
    note: '40.1% - available for attribution inference',
    color: PAL.navyLight
  }, {
    field: 'Service Type',
    pct: 93.8,
    note: '93.8% - container + waste type info',
    color: PAL.teal
  }, {
    field: 'Truck Name',
    pct: 100,
    note: '100% - truck identity always recorded',
    color: PAL.teal
  }, {
    field: 'Capacity/Volume/Density',
    pct: 0,
    note: '0% - fields present but unconfigured',
    color: PAL.muted
  }, {
    field: 'NVW',
    pct: 93.3,
    note: '93.3% - values in millions, definition unconfirmed',
    color: PAL.amber
  }].map(f => /*#__PURE__*/React.createElement("div", {
    key: f.field
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 12,
      marginBottom: 3
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      color: PAL.text
    }
  }, f.field), /*#__PURE__*/React.createElement("span", {
    style: {
      color: f.color,
      fontWeight: 700
    }
  }, f.pct, "%")), /*#__PURE__*/React.createElement("div", {
    className: "progress-bar",
    style: {
      height: 5,
      marginBottom: 3
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "progress-fill",
    style: {
      width: `${f.pct}%`,
      background: f.color
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, f.note))))));
}

// ─── ASK NEXUS ────────────────────────────────────────────────────────────────
// Grounded in real LoadMan statistics. All numbers are from verified data.
const NexusAI = {
  answer(question) {
    const q = question.toLowerCase().trim();
    const meta = REAL_MODEL.meta;
    const trend = REAL_MODEL.trend;

    // Top buildings
    if (q.includes('building') && (q.includes('most') || q.includes('top') || q.includes('highest'))) {
      const top = REAL_MODEL.top_sites.slice(0, 5);
      const list = top.map((s, i) => `${i + 1}. ${s.name}: ${s.count.toLocaleString()} verified pickups`).join('\n');
      return {
        type: 'calculated',
        answer: `Based on ${meta.usable_records.toLocaleString()} verified LoadMan records (RFID-identified):\n\n${list}`,
        note: `These are the ${meta.distinct_sites} buildings with verified RFID pickup records. The remaining ${(79533 - meta.usable_records).toLocaleString()} records lack building attribution.`,
        records_used: meta.usable_records,
        total_records: meta.total_raw_records
      };
    }

    // Attribution rate
    if (q.includes('attribution') || q.includes('12.6') || q.includes('87.4')) {
      return {
        type: 'observed',
        answer: `Of 79,533 total LoadMan records:\n- 9,989 (12.6%) pass all quality gates and have building attribution\n- 87.4% lack building attribution for verified reasons:\n  • 31,725 records: epoch-default timestamp (Jan 1, 2001)\n  • ~28,000+ records: RFID system failure after Oct 2021\n  • Remaining: load type not "Load Pickup", missing RFID, or weight issues`,
        note: 'Source: UIUC_LoadMan_Consolidated_Dataset.xlsx, analyzed for Betsy Ruckman, F&S.',
        records_used: 79533,
        total_records: 79533
      };
    }

    // RFID failure
    if (q.includes('rfid') || q.includes('failure') || q.includes('cliff') || q.includes('stopped')) {
      const peak = trend.filter(t => t.rfid_rate > 0).sort((a, b) => b.rfid_rate - a.rfid_rate)[0];
      return {
        type: 'observed',
        answer: `RFID container detection failure timeline:\n- Dec 2019: 0% (pre-operational)\n- 2020: Gradual ramp from 3.3% to 69%\n- ${peak.month}: PEAK at ${peak.rfid_rate}% (${peak.pickups.toLocaleString()} pickups)\n- Aug-Oct 2021: Degraded to ~58-62%\n- Nov 2021 - Jul 2022: Gap in data\n- Aug 2022: 0% - never recovered\n\nBoth trucks failed simultaneously, indicating a system-level cause. Weights continued to be recorded - the data exists, container identity does not.`,
        note: 'CAUSE NOT ESTABLISHED from data alone. Physical investigation of vehicles and service records required.',
        records_used: 43759,
        total_records: 79533
      };
    }

    // GPS / attribution model
    if (q.includes('model') || q.includes('accuracy') || q.includes('gps') || q.includes('prediction') || q.includes('attribution engine')) {
      return {
        type: 'calculated',
        answer: `Attribution Engine performance (held-out 20% test set):\n\nTier 1 - RFID Lookup:\n  Accuracy: 100% (deterministic)\n  Coverage: depends on RFID presence (currently 0% in post-Oct 2021 data)\n  Distinct RFIDs: 179 (all exclusive 1-to-1 building mapping)\n\nTier 2 - GPS Nearest-Centroid:\n  Top-1 accuracy: 84.8%\n  Top-3 accuracy: 97.8%\n  Coverage at 150m threshold: 91.6%\n  Training data: 123 building centroids from 9,989 labeled records\n\nTier 3 - Abstain:\n  Used when: no RFID and no GPS, or GPS >150m from any known centroid`,
        note: 'Validation: 80/20 random split of 9,989 labeled records. GPS model uses Haversine nearest-centroid. No features beyond GPS coordinates.',
        records_used: 9989,
        total_records: 9989
      };
    }

    // Stream distribution
    if (q.includes('stream') || q.includes('landfill') || q.includes('cardboard') || q.includes('paper') || q.includes('recycling') || q.includes('diversion')) {
      const lines = REAL_MODEL.service_types.map(s => `${s.name}: ${s.count.toLocaleString()} records (${(s.count / 9989 * 100).toFixed(1)}%)`).join('\n');
      return {
        type: 'calculated',
        answer: `Waste stream distribution from Service Type field (9,989 usable records):\n\n${lines}\n\nNote: "Landfill" = Front Load-Landfill containers. "Cardboard"/"Paper" = recycling streams.`,
        note: "Stream labels = intended destination at collection. Downstream verification required for diversion rate calculation. Diversion rate cannot be reliably calculated from this dataset without confirmed downstream disposition data.",
        records_used: 9989,
        total_records: 9989
      };
    }

    // Total records / weight
    if (q.includes('total') && (q.includes('record') || q.includes('weight') || q.includes('pickup'))) {
      return {
        type: 'observed',
        answer: `Total LoadMan records: 79,533\n\nBreakdown:\n- Load Pickup events: 73,857 (92.9%)\n- Other event types: 5,676 (7.1%)\n\n- With valid pickup date: 43,759 (55.0%)\n- With RFID identification: 15,406 (19.4%)\n- With site/building resolved: 13,414 (16.9%)\n- Fully usable (all gates): 9,989 (12.6%)\n\nWeight data: captured in usable records but net weight requires confirmed NVW field definition.`,
        note: 'Source: 79,533 raw records. Validity funnel computed from UIUC_LoadMan_Consolidated_Dataset.xlsx.',
        records_used: 79533,
        total_records: 79533
      };
    }

    // Epoch dates
    if (q.includes('2001') || q.includes('epoch') || q.includes('timestamp') || q.includes('date')) {
      return {
        type: 'observed',
        answer: `28,337 records carry a timestamp of January 1, 2001.\n\nThis is a device clock default - it indicates the LoadMan unit powered on without a time synchronization. These are not records from 2001.\n\nImpact: 28,337 records are excluded from the valid-date gate (Gate 2) of the validity funnel, reducing 73,857 Load Pickup events to 43,759 with valid dates.`,
        note: 'Source: Validity funnel, Gate 2. The 2001 dates are a hardware/software artifact, not actual pickup dates.',
        records_used: 73857,
        total_records: 79533
      };
    }

    // Data quality / missing data
    if (q.includes('missing') || q.includes('gap') || q.includes('quality') || q.includes('what do we need')) {
      return {
        type: 'methodology',
        answer: `Key data gaps in the LoadMan dataset:\n\n1. RFID system failed after Oct 2021 - no container identity in 2022-2025 records\n2. 28,337 epoch-default timestamps (device clock not synced)\n3. GPS only 40.1% overall (99.7% in labeled records)\n4. NVW field definition unconfirmed (values in millions - not per-pickup weight)\n5. Capacity/Volume/Density fields present but all zero (unconfigured)\n6. Downstream disposition not recorded (diversion rate unverifiable)\n\nFor GPS attribution to work at scale:\n- Need to confirm GPS accuracy in unattributed 2022-2025 records\n- Need to confirm whether GPS coordinates exist for epoch-date records`,
        note: 'See Field Inventory in UIUC_LoadMan_Consolidated_Dataset.xlsx for complete column analysis.',
        records_used: 0,
        total_records: 79533
      };
    }

    // Orchard Downs / specific site
    if (q.includes('orchard') || q.includes('top site')) {
      return {
        type: 'observed',
        answer: `ORCHARD DOWNS APARTMENTS has the most verified pickup records:\n1,711 of 9,989 total (17.1% of usable records)\n\nThis is a large off-campus student housing complex. The high pickup count suggests frequent collection frequency or large container volumes.\n\nNote: GPS spread at Orchard Downs averages 227m - the pickup locations are distributed across the complex, which may reduce GPS prediction accuracy for nearby sites.`,
        note: 'Source: 9,989 usable records from UIUC_LoadMan_Consolidated_Dataset.xlsx.',
        records_used: 1711,
        total_records: 9989
      };
    }

    // Betsy / stakeholder
    if (q.includes('betsy') || q.includes('f&s') || q.includes('facilities')) {
      return {
        type: 'observed',
        answer: `The LoadMan dataset was exported for and prepared for Betsy Ruckman, Zero Waste Coordinator, UIUC Facilities & Services.\n\nBetsy's identified priorities:\n1. Collection Log: more automatic field population, route knowledge\n2. Waste Explorer: visual weight breakdown, diversion clarity\n3. Overview: headline metrics with drill-down capability\n\nEnviroTrap's recommended next step (from the data): A route ride-along to compare manual records against LoadMan data during an actual collection run. This would help validate whether the RFID failure is vehicle-side, reader-side, or service-side.`,
        note: "Betsy's feedback is treated as qualitative stakeholder input, not proof of institutional adoption or approved pilot.",
        records_used: 0,
        total_records: 0
      };
    }

    // NVW
    if (q.includes('nvw') || q.includes('weight')) {
      return {
        type: 'observed',
        answer: `The NVW (Net Vehicle Weight?) field:\n- Present in 93.3% of records (74,241 rows)\n- Values run into the millions - these are NOT per-pickup net weights\n- The field appears to be a cumulative or raw counter, not an individual load weight\n- EnviroTrap excluded NVW from the funnel pending confirmation of its definition\n\nWeight in usable records comes from: gross load weight - container tare weight.\nBoth must be > 0, which is satisfied in 9,998 → 9,989 records.`,
        note: 'NVW definition must be confirmed with the LoadMan operator before using for weight calculations.',
        records_used: 0,
        total_records: 79533
      };
    }
    return {
      type: 'unknown',
      answer: null
    };
  }
};
const NEXUS_SUGGESTIONS = ['Which buildings have the most verified pickup records?', 'What is the attribution rate and why?', 'What happened to the RFID system?', 'How accurate is the GPS attribution model?', 'What is the breakdown by waste stream?', 'How many total records are in the dataset?', 'What data gaps prevent a diversion rate calculation?', 'What are the 2001 timestamp records?', 'What is the NVW field?', "What are Betsy's priorities?"];
function AskNexus() {
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  function ask(q) {
    const question = (q || query).trim();
    if (!question) return;
    setLoading(true);
    setQuery('');
    setTimeout(() => {
      const result = NexusAI.answer(question);
      setHistory(h => [{
        id: Date.now(),
        question,
        ...result,
        timestamp: new Date().toLocaleTimeString()
      }, ...h]);
      setLoading(false);
    }, 350);
  }
  const typeColors = {
    calculated: PAL.teal,
    observed: PAL.navyLight,
    methodology: PAL.muted
  };
  const typeLabels = {
    calculated: 'Calculated Finding',
    observed: 'Observed Fact',
    methodology: 'Methodology'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24,
      maxWidth: 820,
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Ask Nexus",
    sub: "Deterministic waste intelligence - all answers computed from 79,533 actual LoadMan records. No LLM, no fabricated data."
  }), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginBottom: 16,
      background: '#eff6ff',
      borderLeft: `4px solid ${PAL.navyLight}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 4
    }
  }, "About Ask Nexus"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      color: PAL.text,
      lineHeight: 1.7
    }
  }, "Ask Nexus answers questions by running pattern-matching and rule-based computation against verified data from 79,533 actual UIUC LoadMan records. Every numerical claim traces to a specific source. This is not a language model - no external API calls are made. Uncertainty is always explicitly stated. For competition purposes, the system architecture is documented and all responses are reproducible.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 14,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: query,
    onChange: e => setQuery(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter' && query.trim()) ask();
    },
    placeholder: "Ask a question about UIUC campus waste data...",
    style: {
      flex: 1,
      fontSize: 14
    }
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    onClick: () => ask(),
    disabled: loading || !query.trim()
  }, loading ? 'Computing...' : 'Ask')), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginBottom: 7
    }
  }, "Questions grounded in real data:"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6
    }
  }, NEXUS_SUGGESTIONS.map(s => /*#__PURE__*/React.createElement("button", {
    key: s,
    onClick: () => ask(s),
    style: {
      padding: '4px 10px',
      borderRadius: 12,
      border: `1px solid ${PAL.border}`,
      background: PAL.white,
      cursor: 'pointer',
      fontSize: 11,
      color: PAL.navy
    }
  }, s))))), loading && /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      padding: 20,
      color: PAL.muted,
      fontSize: 13
    }
  }, "Computing from verified records..."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, history.length === 0 && !loading && /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      padding: 40,
      color: PAL.muted
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      marginBottom: 8
    }
  }, "◯"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 600
    }
  }, "Ask a question to get started"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      marginTop: 4
    }
  }, "All answers computed from 79,533 actual UIUC LoadMan records")), history.map(h => /*#__PURE__*/React.createElement("div", {
    key: h.id,
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy
    }
  }, "Q: ", h.question), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, h.timestamp)), h.type === 'unknown' ? /*#__PURE__*/React.createElement("div", {
    style: {
      background: PAL.cream,
      borderRadius: 6,
      padding: 12,
      fontSize: 13,
      color: PAL.muted
    }
  }, "Ask Nexus could not find a handler for this question. Try the suggested questions above. Supported topics: buildings, attribution rate, RFID failure, GPS model, streams, total records, data gaps, timestamps, NVW, stakeholders.") : /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 12,
      fontSize: 11,
      fontWeight: 700,
      background: (typeColors[h.type] || PAL.muted) + '22',
      color: typeColors[h.type] || PAL.muted,
      marginBottom: 8
    }
  }, typeLabels[h.type] || h.type), /*#__PURE__*/React.createElement("pre", {
    style: {
      margin: '0 0 12px',
      fontSize: 13,
      lineHeight: 1.7,
      fontFamily: 'inherit',
      whiteSpace: 'pre-wrap',
      color: PAL.text,
      background: PAL.cream,
      borderRadius: 6,
      padding: 12
    }
  }, h.answer), h.note && /*#__PURE__*/React.createElement("div", {
    style: {
      background: PAL.amberBg,
      border: `1px solid #fde68a`,
      borderRadius: 6,
      padding: '8px 12px',
      fontSize: 12,
      color: '#92400e'
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Source / Note:"), " ", h.note), h.records_used > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      fontSize: 11,
      color: PAL.muted
    }
  }, "Computed from ", h.records_used.toLocaleString(), " of ", h.total_records.toLocaleString(), " total records."))))));
}

// ─── COLLECTION LOG ───────────────────────────────────────────────────────────
const CL_STORAGE_KEY = 'envirotrap_nexus_collection_log_v1';
function loadStoredLogs() {
  try {
    const r = localStorage.getItem(CL_STORAGE_KEY);
    return r ? JSON.parse(r) : [];
  } catch {
    return [];
  }
}
function saveLogsToStorage(ls) {
  try {
    localStorage.setItem(CL_STORAGE_KEY, JSON.stringify(ls));
  } catch {}
}
function CollectionLog() {
  const now = new Date();
  const dow = now.getDay();
  const hour = now.getHours();
  const timeStr = `${String(hour).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const [form, setForm] = useState({
    route_id: '',
    building_id: '',
    truck_id: '',
    container: '',
    time: timeStr,
    gross: '',
    tare: '',
    stream: '',
    notes: '',
    flags: []
  });
  const [logs, setLogs] = useState(() => loadStoredLogs());
  const [errors, setErrors] = useState({});
  const [ok, setOk] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const [weightWarn, setWeightWarn] = useState(null);
  const [correcting, setCorrecting] = useState(null);
  const [correctionNote, setCorrectionNote] = useState('');
  function exportLogCsv() {
    const header = ['id', 'date', 'time', 'route', 'truck_id', 'building', 'container', 'stream', 'net_lbs', 'flags', 'notes', 'corrections'];
    const dataRows = logs.map(function (l) {
      return [l.id, l.date, l.time, l.route, l.truck_id || '', l.building, l.container, l.stream, l.net, (l.flags || []).join('; '), l.notes || '', (l.corrections || []).map(function (c) {
        return c.note;
      }).join('; ')];
    });
    var csv = [header].concat(dataRows).map(function (r) {
      return r.map(function (c) {
        return JSON.stringify(c == null ? '' : String(c));
      }).join(',');
    }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {
      type: 'text/csv'
    }));
    a.download = 'collection-log-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
  }
  const suggestedRoutes = ROUTE_DEFS.filter(r => r.days.includes(dow) && hour >= r.startHour && hour <= r.endHour);
  const selectedRoute = ROUTE_DEFS.find(r => r.id === form.route_id);
  const availableBuildings = form.route_id ? DEMO_BUILDINGS.filter(b => selectedRoute?.buildings.includes(b.id)) : DEMO_BUILDINGS;
  const otherBuildings = form.route_id ? DEMO_BUILDINGS.filter(b => !selectedRoute?.buildings.includes(b.id)) : [];
  const availableContainers = selectedRoute?.containers || ['Front Load-Landfill-6', 'Front Load-Landfill-8', 'Front Load-Cardboard-8', 'Front Load-Paper-2'];
  const FLAGS = ['Container overfull', 'Access blocked', 'Contamination observed', 'Damaged container', 'Safety concern'];
  const net = form.gross && form.tare ? (parseFloat(form.gross) - parseFloat(form.tare)).toFixed(1) : form.gross || '';
  function up(k, v) {
    setErrors(e => ({
      ...e,
      [k]: null
    }));
    const updated = {
      ...form,
      [k]: v
    };
    if (k === 'route_id') {
      updated.building_id = '';
      updated.container = '';
    }
    setForm(updated);
    if (k === 'gross' || k === 'tare') {
      const n = parseFloat(updated.gross) || 0,
        t = parseFloat(updated.tare) || 0;
      if (n > 0 && t >= n) setErrors(e => ({
        ...e,
        tare: 'Tare must be less than gross weight'
      }));
    }
  }
  useEffect(() => {
    if (form.route_id && !form.container) {
      const c = ROUTE_DEFS.find(r => r.id === form.route_id)?.containers[0];
      if (c) setForm(p => ({
        ...p,
        container: c
      }));
    }
  }, [form.route_id]);
  function tf(f) {
    setForm(p => ({
      ...p,
      flags: p.flags.includes(f) ? p.flags.filter(x => x !== f) : [...p.flags, f]
    }));
  }
  function validate() {
    const e = {};
    if (!form.route_id) e.route_id = 'Select a route';
    if (!form.building_id) e.building_id = 'Select a building';
    if (!form.stream) e.stream = 'Select a stream';
    if (!form.time) e.time = 'Enter pickup time';
    if (form.tare && form.gross && parseFloat(form.tare) >= parseFloat(form.gross)) e.tare = 'Tare must be less than gross weight';
    return e;
  }
  function sub() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const route = ROUTE_DEFS.find(r => r.id === form.route_id);
    const bld = DEMO_BUILDINGS.find(b => b.id === form.building_id);
    const newEntry = {
      id: `COL${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      time: form.time,
      route: route?.label || form.route_id || 'Unknown',
      building: bld?.name || form.building_id || 'Unknown',
      truck_id: form.truck_id.trim() || null,
      container: form.container,
      stream: form.stream,
      net: net || 'Not recorded',
      flags: form.flags,
      notes: form.notes,
      corrections: [],
      source: 'driver_entry'
    };
    setLogs(p => {
      const updated = [newEntry, ...p];
      saveLogsToStorage(updated);
      return updated;
    });
    setOk(true);
    setTimeout(() => {
      setOk(false);
      setForm({
        route_id: '',
        building_id: '',
        truck_id: '',
        container: '',
        time: new Date().toTimeString().slice(0, 5),
        gross: '',
        tare: '',
        stream: '',
        notes: '',
        flags: []
      });
      setErrors({});
    }, 2500);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "workflow-page"
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Collection Log",
    sub: "Driver interface — demo routes shown below are synthetic examples, not actual F&S route assignments."
  }), ok && /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#cce5d8',
      border: '1px solid #66b089',
      color: '#1a3d30',
      padding: 14,
      borderRadius: 8,
      textAlign: 'center',
      fontWeight: 600,
      marginBottom: 14
    }
  }, "Pickup logged successfully"), /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fffbeb',
      border: `1px solid ${PAL.amber}`,
      borderRadius: 8,
      padding: 12,
      marginBottom: 14,
      fontSize: 12,
      color: PAL.text,
      lineHeight: 1.6
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: PAL.amberDark
    }
  }, "Demo routes — not actual F&S route assignments."), ' ', "Route names, buildings, and schedules below are synthetic examples derived from real campus building names. Real F&S route and truck assignments have not been configured. When Betsy provides authorized route data, it will replace these examples. ", /*#__PURE__*/React.createElement("strong", null, "Do not submit entries from this form as operational records.")), suggestedRoutes.length > 0 && !form.route_id && /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#eff6ff',
      border: '1px solid #bfdbfe',
      borderRadius: 8,
      padding: 12,
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: PAL.navyLight,
      marginBottom: 6,
      fontSize: 13
    }
  }, "Suggested for ", ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dow], " ", timeStr, ":"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 7
    }
  }, suggestedRoutes.map(r => /*#__PURE__*/React.createElement("button", {
    key: r.id,
    onClick: () => up('route_id', r.id),
    style: {
      padding: '5px 12px',
      borderRadius: 5,
      border: `1px solid ${PAL.navyLight}`,
      background: PAL.white,
      color: PAL.navyLight,
      cursor: 'pointer',
      fontSize: 13,
      fontWeight: 600
    }
  }, r.label)))), /*#__PURE__*/React.createElement("div", {
    className: "card workflow-card"
  }, /*#__PURE__*/React.createElement("section", {
    className: "pickup-section"
  }, /*#__PURE__*/React.createElement("h3", null, "Route & location"), /*#__PURE__*/React.createElement("div", {
    className: "pickup-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Route ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*")), /*#__PURE__*/React.createElement("select", {
    value: form.route_id,
    onChange: e => up('route_id', e.target.value),
    style: {
      border: `1px solid ${errors.route_id ? PAL.red : PAL.border}`
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Select route..."), ROUTE_DEFS.map(r => /*#__PURE__*/React.createElement("option", {
    key: r.id,
    value: r.id
  }, r.label))), errors.route_id && /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.red,
      fontSize: 12,
      marginTop: 3
    }
  }, errors.route_id), selectedRoute && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginTop: 3
    }
  }, "Typical time: ", selectedRoute.startHour, ":00-", selectedRoute.endHour, ":00. Buildings on this route pre-loaded below."), !USING_REAL_ROUTES && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.amberDark,
      marginTop: 3
    }
  }, "Demo route — not an actual F&S assignment.")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Truck ID"), /*#__PURE__*/React.createElement("input", {
    value: form.truck_id,
    onChange: e => up('truck_id', e.target.value),
    placeholder: USING_REAL_ROUTES ? 'e.g., T-14' : 'Enter when F&S provides truck IDs',
    maxLength: 40
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      marginTop: 2
    }
  }, "Optional until F&S route assignments are configured.")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Building ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*"), form.route_id && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.teal,
      fontWeight: 400,
      marginLeft: 6
    }
  }, "Filtered to route")), /*#__PURE__*/React.createElement("select", {
    value: form.building_id,
    onChange: e => up('building_id', e.target.value),
    style: {
      border: `1px solid ${errors.building_id ? PAL.red : PAL.border}`
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Select building..."), availableBuildings.map(b => /*#__PURE__*/React.createElement("option", {
    key: b.id,
    value: b.id
  }, b.name)), form.route_id && otherBuildings.length > 0 && /*#__PURE__*/React.createElement("option", {
    disabled: true
  }, "-- Other buildings (outside route) --"), form.route_id && otherBuildings.map(b => /*#__PURE__*/React.createElement("option", {
    key: b.id + '_',
    value: b.id
  }, b.name))), errors.building_id && /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.red,
      fontSize: 12,
      marginTop: 3
    }
  }, errors.building_id)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Container type", form.route_id && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.teal,
      fontWeight: 400,
      marginLeft: 6
    }
  }, "Pre-filled from route")), /*#__PURE__*/React.createElement("select", {
    value: form.container,
    onChange: e => up('container', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Select container..."), availableContainers.map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }, c)))))), /*#__PURE__*/React.createElement("section", {
    className: "pickup-section"
  }, /*#__PURE__*/React.createElement("h3", null, "Pickup details"), /*#__PURE__*/React.createElement("div", {
    className: "pickup-grid pickup-metrics"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Time ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*")), /*#__PURE__*/React.createElement("input", {
    type: "time",
    value: form.time,
    onChange: e => up('time', e.target.value),
    style: {
      width: 'auto'
    }
  }), errors.time && /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.red,
      fontSize: 12,
      marginTop: 3
    }
  }, errors.time)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Gross (lbs)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    value: form.gross,
    onChange: e => up('gross', e.target.value),
    placeholder: "Optional"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Tare (lbs)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    value: form.tare,
    onChange: e => up('tare', e.target.value),
    placeholder: "Optional"
  }), errors.tare && /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.red,
      fontSize: 12,
      marginTop: 3
    }
  }, errors.tare))), net && /*#__PURE__*/React.createElement("div", {
    style: {
      background: PAL.cream,
      borderRadius: 6,
      padding: '8px 12px',
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Calculated net: ", net, " lbs")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 6
    }
  }, "Waste Stream ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 7
    }
  }, ['Landfill', 'Cardboard', 'Paper'].map(s => /*#__PURE__*/React.createElement("button", {
    key: s,
    onClick: () => up('stream', s),
    style: {
      padding: '7px 14px',
      borderRadius: 6,
      border: `2px solid ${form.stream === s ? PAL.navyLight : PAL.border}`,
      background: form.stream === s ? PAL.navyLight : PAL.white,
      color: form.stream === s ? '#fff' : PAL.text,
      cursor: 'pointer',
      fontSize: 13,
      fontWeight: 600
    }
  }, s))), errors.stream && /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.red,
      fontSize: 12,
      marginTop: 3
    }
  }, errors.stream))), /*#__PURE__*/React.createElement("section", {
    className: "pickup-section"
  }, /*#__PURE__*/React.createElement("h3", null, "Notes & flags"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 6
    }
  }, "Flags"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 7
    }
  }, FLAGS.map(f => /*#__PURE__*/React.createElement("button", {
    key: f,
    onClick: () => tf(f),
    style: {
      padding: '5px 11px',
      borderRadius: 5,
      border: `1px solid ${form.flags.includes(f) ? PAL.amber : PAL.border}`,
      background: form.flags.includes(f) ? '#fef9ec' : PAL.white,
      color: form.flags.includes(f) ? PAL.amberDark : PAL.text,
      cursor: 'pointer',
      fontSize: 12
    }
  }, f)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Notes"), /*#__PURE__*/React.createElement("textarea", {
    value: form.notes,
    onChange: e => up('notes', e.target.value),
    rows: 2,
    placeholder: "Operational observations...",
    style: {
      resize: 'vertical',
      fontFamily: 'inherit'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "pickup-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    onClick: sub,
    style: {
      flex: 1,
      padding: '11px',
      fontSize: 15,
      fontWeight: 700
    }
  }, "Log Pickup"), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary",
    onClick: () => {
      setForm({
        route_id: '',
        building_id: '',
        container: '',
        time: new Date().toTimeString().slice(0, 5),
        gross: '',
        tare: '',
        stream: '',
        notes: '',
        flags: []
      });
      setErrors({});
    }
  }, "Clear"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      padding: '8px 12px',
      background: PAL.cream,
      borderRadius: 6,
      fontSize: 11,
      color: PAL.muted
    }
  }, "Building names from real UIUC site names in LoadMan data. This interface is not connected to LoadMan or existing university systems."), logs.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy
    }
  }, "Logged Entries (", logs.length, ")"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary btn-sm",
    onClick: exportLogCsv
  }, "Export CSV"), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary btn-sm",
    style: {
      color: PAL.red
    },
    onClick: () => {
      if (window.confirm('Clear all entries?')) {
        setLogs([]);
        saveLogsToStorage([]);
      }
    }
  }, "Clear log"))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.amberDark,
      marginBottom: 8,
      padding: '6px 10px',
      background: '#fffbeb',
      borderRadius: 5,
      border: `1px solid ${PAL.amber}`
    }
  }, "Device-local prototype storage only. Entries are saved in this browser only — not shared with other devices, users, or university systems. Export CSV regularly to preserve records."), logs.map(l => /*#__PURE__*/React.createElement("div", {
    key: l.id,
    className: "card",
    style: {
      padding: 12,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 13
    }
  }, l.building, l.truck_id && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      fontWeight: 400,
      marginLeft: 8
    }
  }, "Truck: ", l.truck_id)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, l.date, " at ", l.time, " · ", l.route, " · Net: ", l.net, " lbs"), (l.corrections || []).length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.amberDark,
      marginTop: 3
    }
  }, "Corrections: ", l.corrections.map(c => `${c.at}: ${c.note}`).join(' | '))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    cls: `badge ${l.stream === 'Cardboard' || l.stream === 'Paper' ? 'badge-navy' : 'badge-gray'}`
  }, l.stream), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary btn-sm",
    style: {
      fontSize: 11,
      padding: '2px 8px'
    },
    onClick: () => {
      setCorrecting(correcting === l.id ? null : l.id);
      setCorrectionNote('');
    }
  }, "+ Note"))), (l.flags || []).length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6,
      display: 'flex',
      gap: 5
    }
  }, l.flags.map(f => /*#__PURE__*/React.createElement("span", {
    key: f,
    className: "badge badge-amber"
  }, f))), correcting === l.id && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("input", {
    style: {
      flex: 1,
      fontSize: 12
    },
    placeholder: "Correction or additional note...",
    value: correctionNote,
    onChange: e => setCorrectionNote(e.target.value),
    maxLength: 300
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary btn-sm",
    onClick: () => {
      if (!correctionNote.trim()) return;
      setLogs(p => {
        const updated = p.map(x => x.id === l.id ? {
          ...x,
          corrections: [...(x.corrections || []), {
            at: new Date().toISOString().slice(0, 16),
            note: correctionNote.trim()
          }]
        } : x);
        saveLogsToStorage(updated);
        return updated;
      });
      setCorrecting(null);
      setCorrectionNote('');
    }
  }, "Save"))))));
}

// ─── WASTE AUDITS ─────────────────────────────────────────────────────────────
const DEMO_AUDITS = [{
  id: 'AUD001',
  title: 'Illini Union General Waste Audit',
  building_id: 'B001',
  building_name: 'ORCHARD DOWNS APARTMENTS',
  date: '2024-03-15',
  auditors: ['Tajuan Williams', 'Sarah Chen'],
  status: 'Completed',
  sample_weight_lbs: 87.3,
  stream: 'Landfill',
  materials: [{
    name: 'Paper',
    weight: 12.4
  }, {
    name: 'Plastics',
    weight: 9.1
  }, {
    name: 'Food Waste',
    weight: 18.2
  }, {
    name: 'Paper Towels',
    weight: 19.2
  }, {
    name: 'Other',
    weight: 28.4
  }],
  notes: 'High paper towel fraction. Cross-contamination from adjacent recycling bins observed.',
  found_in_stream: null,
  correct_stream: null,
  weight_verified: false,
  recyclable_in_local_program: null,
  reusable: null,
  rego_audit_id: null
}, {
  id: 'AUD002',
  title: 'CRCE Recycling Stream Audit',
  building_id: 'B003',
  building_name: 'VET MED BASIC SCIENCES BUILDING',
  date: '2024-02-10',
  auditors: ['Sarah Chen'],
  status: 'Completed',
  sample_weight_lbs: 41.6,
  stream: 'Cardboard',
  materials: [{
    name: 'Cardboard',
    weight: 22.1
  }, {
    name: 'Paper',
    weight: 11.3
  }, {
    name: 'Food Waste',
    weight: 4.0
  }, {
    name: 'Metals',
    weight: 4.2
  }],
  notes: 'Food waste contamination at 9.7% of sample.',
  found_in_stream: 'Cardboard',
  correct_stream: 'Cardboard',
  weight_verified: true,
  recyclable_in_local_program: null,
  reusable: null,
  rego_audit_id: null
}, {
  id: 'AUD003',
  title: 'Ikenberry Post-Lunch Compost',
  building_id: 'B006',
  building_name: 'STUDENT DINING AND RESIDENTIAL PROGRAMS',
  date: '2024-01-22',
  auditors: ['Tajuan Williams'],
  status: 'Under Review',
  sample_weight_lbs: 112.4,
  stream: 'Landfill',
  materials: [{
    name: 'Food Waste',
    weight: 98.1
  }, {
    name: 'Paper',
    weight: 8.2
  }, {
    name: 'Plastics',
    weight: 6.1
  }],
  notes: 'Single data point. Unusually high volume.',
  found_in_stream: null,
  correct_stream: null,
  weight_verified: false,
  recyclable_in_local_program: null,
  reusable: null,
  rego_audit_id: null
}, {
  id: 'AUD004',
  title: 'Vet Med Lab Recycling Pilot',
  building_id: 'B002',
  building_name: 'VET MED BASIC SCIENCES BUILDING',
  date: '2024-04-18',
  auditors: ['Sarah Chen', 'Marcus Lee'],
  status: 'In Progress',
  sample_weight_lbs: 67.8,
  stream: 'Cardboard',
  materials: [{
    name: 'Cardboard',
    weight: 28.4
  }, {
    name: 'Paper',
    weight: 12.1
  }, {
    name: 'Plastics',
    weight: 20.4
  }, {
    name: 'Metals',
    weight: 6.9
  }],
  notes: 'Plastics higher than expected - lab consumables suspected.',
  found_in_stream: null,
  correct_stream: null,
  weight_verified: false,
  recyclable_in_local_program: null,
  reusable: null,
  rego_audit_id: null
}];
function WasteAudits() {
  const [audits, setAudits] = useState(DEMO_AUDITS);
  const [sel, setSel] = useState(null);
  const [modal, setModal] = useState(false);
  const [nA, setNA] = useState({
    title: '',
    building_id: '',
    date: '',
    stream: '',
    auditors: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});
  const MC_local = ['#1e3a5f', '#2d6a4f', '#3b6fae', '#e9a825', '#66b089', '#c4a360'];
  function AuditDetail({
    audit
  }) {
    const [mats, setMats] = useState(audit.materials.length > 0 ? audit.materials : [{
      name: 'Paper',
      weight: ''
    }, {
      name: 'Cardboard',
      weight: ''
    }, {
      name: 'Plastics',
      weight: ''
    }, {
      name: 'Metals',
      weight: ''
    }, {
      name: 'Food Waste',
      weight: ''
    }, {
      name: 'Paper Towels',
      weight: ''
    }, {
      name: 'Other',
      weight: ''
    }]);
    const total = mats.reduce((s, m) => s + (parseFloat(m.weight) || 0), 0);
    const pie = mats.filter(m => parseFloat(m.weight) > 0).map(m => ({
      name: m.name,
      value: parseFloat(m.weight)
    }));
    return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn btn-secondary btn-sm",
      onClick: () => setSel(null)
    }, "Back"), /*#__PURE__*/React.createElement("h3", {
      style: {
        margin: 0,
        flex: 1,
        fontSize: 16,
        fontWeight: 700,
        color: PAL.navy
      }
    }, audit.title), /*#__PURE__*/React.createElement("span", {
      className: `badge ${audit.status === 'Completed' ? 'badge-green' : audit.status === 'In Progress' ? 'badge-amber' : 'badge-gray'}`
    }, audit.status)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
        gap: 14,
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 8
      }
    }, "Details"), [['Building', audit.building_name], ['Date', audit.date], ['Found in stream', audit.found_in_stream || 'Not recorded'], ['Correct stream', audit.correct_stream || 'Not determined'], ['Auditors', audit.auditors.join(', ')], ['Sample weight', audit.sample_weight_lbs ? `${audit.sample_weight_lbs} lbs` : 'Not recorded'], ['Weight verified', audit.weight_verified ? '✓ Yes' : 'No'], ['Rego Audit ID', audit.rego_audit_id || '—']].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
      key: k,
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        padding: '5px 0',
        borderBottom: `1px solid ${PAL.border}`,
        fontSize: 13
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, k), /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: 600,
        color: k === 'Found in stream' && audit.correct_stream && audit.found_in_stream && audit.found_in_stream !== audit.correct_stream ? PAL.red : 'inherit'
      }
    }, v || 'N/A'))), audit.found_in_stream && audit.correct_stream && audit.found_in_stream !== audit.correct_stream && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 8,
        padding: '6px 10px',
        background: '#fef2f2',
        borderRadius: 5,
        fontSize: 12,
        color: PAL.red,
        border: '1px solid #fca5a5'
      }
    }, "Misplaced material: found in ", /*#__PURE__*/React.createElement("strong", null, audit.found_in_stream), ", should be ", /*#__PURE__*/React.createElement("strong", null, audit.correct_stream), ".", audit.weight_verified && audit.sample_weight_lbs ? ` Contamination contribution: ${audit.sample_weight_lbs} lbs.` : ' Weight not verified — excluded from rate calculation.'), audit.notes && /*#__PURE__*/React.createElement("p", {
      style: {
        margin: '10px 0 0',
        fontSize: 12,
        lineHeight: 1.6
      }
    }, audit.notes)), pie.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 8
      }
    }, "Material Composition"), /*#__PURE__*/React.createElement(ResponsiveContainer, {
      width: "100%",
      height: 150
    }, /*#__PURE__*/React.createElement(PieChart, null, /*#__PURE__*/React.createElement(Pie, {
      data: pie,
      cx: "50%",
      cy: "50%",
      outerRadius: 65,
      dataKey: "value",
      label: ({
        name,
        percent
      }) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`,
      labelLine: false
    }, pie.map((e, i) => /*#__PURE__*/React.createElement(Cell, {
      key: i,
      fill: MC_local[i % MC_local.length]
    }))), /*#__PURE__*/React.createElement(Tooltip, {
      formatter: (v, n) => [`${v} lbs (${(v / total * 100).toFixed(1)}%)`, n]
    }))))), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 10
      }
    }, "Material Weight Entry (lbs)"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
        gap: 8
      }
    }, mats.map((m, i) => /*#__PURE__*/React.createElement("div", {
      key: m.name
    }, /*#__PURE__*/React.createElement("label", {
      style: {
        fontSize: 12,
        color: PAL.muted,
        display: 'block',
        marginBottom: 3
      }
    }, m.name), /*#__PURE__*/React.createElement("input", {
      type: "number",
      min: "0",
      step: "0.1",
      value: m.weight,
      placeholder: "0.0",
      onChange: e => {
        const v = parseFloat(e.target.value) || '';
        setMats(p => p.map((x, j) => j === i ? {
          ...x,
          weight: v
        } : x));
      }
    })))), total > 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 8,
        fontSize: 12,
        color: PAL.muted
      }
    }, "Total entered: ", total.toFixed(1), " lbs")));
  }
  if (sel) {
    const a = audits.find(x => x.id === sel);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 24
      }
    }, /*#__PURE__*/React.createElement(AuditDetail, {
      audit: a
    }));
  }
  function create() {
    const e = {};
    if (!nA.title.trim()) e.title = 'Required';
    if (!nA.building_id) e.building_id = 'Required';
    if (!nA.date) e.date = 'Required';
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const b = DEMO_BUILDINGS.find(x => x.id === nA.building_id);
    setAudits(p => [...p, {
      id: `AUD${String(p.length + 1).padStart(3, '0')}`,
      title: nA.title,
      building_id: nA.building_id,
      building_name: b?.name || '',
      date: nA.date,
      auditors: nA.auditors.split(',').map(x => x.trim()).filter(Boolean),
      status: 'Planned',
      sample_weight_lbs: null,
      stream: nA.stream || 'Landfill',
      materials: [],
      notes: nA.notes
    }]);
    setModal(false);
    setNA({
      title: '',
      building_id: '',
      date: '',
      stream: '',
      auditors: '',
      notes: ''
    });
    setErrors({});
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Waste Audits",
    sub: "Plan and document physical waste composition audits",
    action: /*#__PURE__*/React.createElement("button", {
      className: "btn btn-primary btn-sm",
      onClick: () => setModal(true)
    }, "+ New Audit")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, audits.map(a => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    className: "card",
    style: {
      padding: 14,
      cursor: 'pointer'
    },
    onClick: () => setSel(a.id)
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 14,
      color: PAL.navy
    }
  }, a.title), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginTop: 3
    }
  }, a.building_name, " - ", a.date, " - ", a.stream), a.materials.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.text,
      marginTop: 3
    }
  }, "Top material: ", [...a.materials].sort((x, y) => y.weight - x.weight)[0]?.name)), /*#__PURE__*/React.createElement("span", {
    className: `badge ${a.status === 'Completed' ? 'badge-green' : a.status === 'In Progress' ? 'badge-amber' : a.status === 'Under Review' ? 'badge-navy' : 'badge-gray'}`
  }, a.status))))), /*#__PURE__*/React.createElement(Modal, {
    open: modal,
    onClose: () => {
      setModal(false);
      setErrors({});
    },
    title: "New Waste Audit"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Title ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*")), /*#__PURE__*/React.createElement("input", {
    value: nA.title,
    onChange: e => {
      setErrors(x => ({
        ...x,
        title: null
      }));
      setNA(p => ({
        ...p,
        title: e.target.value
      }));
    },
    placeholder: "e.g., Orchard Downs Spring 2024"
  }), /*#__PURE__*/React.createElement(FieldError, {
    msg: errors.title
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Building ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*")), /*#__PURE__*/React.createElement("select", {
    value: nA.building_id,
    onChange: e => {
      setErrors(x => ({
        ...x,
        building_id: null
      }));
      setNA(p => ({
        ...p,
        building_id: e.target.value
      }));
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Select..."), DEMO_BUILDINGS.map(b => /*#__PURE__*/React.createElement("option", {
    key: b.id,
    value: b.id
  }, b.name.length > 35 ? b.name.slice(0, 33) + '...' : b.name))), /*#__PURE__*/React.createElement(FieldError, {
    msg: errors.building_id
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Date ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.red
    }
  }, "*")), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: nA.date,
    onChange: e => {
      setErrors(x => ({
        ...x,
        date: null
      }));
      setNA(p => ({
        ...p,
        date: e.target.value
      }));
    }
  }), /*#__PURE__*/React.createElement(FieldError, {
    msg: errors.date
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Stream"), /*#__PURE__*/React.createElement("select", {
    value: nA.stream,
    onChange: e => setNA(p => ({
      ...p,
      stream: e.target.value
    }))
  }, /*#__PURE__*/React.createElement("option", null, "Landfill"), /*#__PURE__*/React.createElement("option", null, "Cardboard"), /*#__PURE__*/React.createElement("option", null, "Paper"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Auditors"), /*#__PURE__*/React.createElement("input", {
    value: nA.auditors,
    onChange: e => setNA(p => ({
      ...p,
      auditors: e.target.value
    })),
    placeholder: "Name 1, Name 2"
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 13,
      fontWeight: 600,
      color: PAL.navy,
      display: 'block',
      marginBottom: 4
    }
  }, "Notes"), /*#__PURE__*/React.createElement("textarea", {
    value: nA.notes,
    onChange: e => setNA(p => ({
      ...p,
      notes: e.target.value
    })),
    rows: 3,
    style: {
      fontFamily: 'inherit',
      resize: 'vertical'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary",
    onClick: () => {
      setModal(false);
      setErrors({});
    }
  }, "Cancel"), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    onClick: create
  }, "Create Audit")))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16,
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 14,
      color: PAL.navy,
      marginBottom: 10
    }
  }, "Verified Scanner Observations", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      fontWeight: 400,
      color: PAL.muted,
      marginLeft: 10
    }
  }, "Human-verified CLIP classifications. Not combined with physical audit weights.")), /*#__PURE__*/React.createElement(ScannerObservationsPanel, {
    compact: false
  })));
}

// ─── INSIGHTS ─────────────────────────────────────────────────────────────────
const REAL_INSIGHTS = [{
  id: 'INS001',
  title: 'RFID system failure after Oct 2021 is the primary attribution loss',
  status: 'Validated',
  confidence: 'High',
  category: 'Data Quality',
  summary: 'RFID detection reached 88.3% in Apr 2021, degraded to ~58% by Oct 2021, and read 0% in every month from Aug 2022 onward. Both trucks failed simultaneously, indicating a system-level cause. Without RFID, container identity cannot be assigned, and weights cannot be attributed to buildings.',
  evidence: 'Monthly Trend data, 79,533 raw records',
  recommendation: 'Physical investigation of RFID readers on both trucks. Compare ride-along observations with database records.'
}, {
  id: 'INS002',
  title: '28,337 epoch-default timestamps indicate device clock failures',
  status: 'Validated',
  confidence: 'High',
  category: 'Data Quality',
  summary: '28,337 records carry a 2001-01-01 timestamp, indicating the LoadMan unit powered on without time synchronization. These are excluded from date-valid analysis but represent real pickups with real weights that cannot be temporally located.',
  evidence: 'Validity Funnel Gate 2, 73,857 Load Pickup events',
  recommendation: 'Investigate whether time-sync failures occurred at specific dates or systematically. Cross-reference with upload timestamps.'
}, {
  id: 'INS003',
  title: 'GPS attribution model achieves 84.8% top-1 accuracy on held-out test',
  status: 'Validated',
  confidence: 'High',
  category: 'Attribution AI',
  summary: 'A GPS nearest-centroid model trained on 9,989 labeled records achieves 84.8% top-1 and 97.8% top-3 accuracy at a 150m distance threshold, covering 91.6% of GPS-equipped records. This model could attribute an estimated 15,860 currently unattributed records that have GPS coordinates.',
  evidence: '80/20 random split validation, 123 building centroids',
  recommendation: 'Apply model to GPS-equipped unattributed records. All results must be labeled AI-inferred and subject to staff review.'
}, {
  id: 'INS004',
  title: 'Orchard Downs Apartments accounts for 17.1% of all verified pickups',
  status: 'Validated',
  confidence: 'High',
  category: 'Composition',
  summary: 'Of 9,989 usable records, 1,711 are attributed to Orchard Downs Apartments. This may reflect high collection frequency, large container volumes, or classification artifacts. Requires cross-reference with operational records.',
  evidence: 'Site Name distribution in Usable Records',
  recommendation: 'Compare Orchard Downs pickup frequency to other large sites. Confirm whether this represents one or multiple distinct locations.'
}, {
  id: 'INS005',
  title: 'NVW field definition unconfirmed - cannot use for net weight',
  status: 'Under Investigation',
  confidence: 'High',
  category: 'Data Quality',
  summary: 'The NVW field appears in 93.3% of records with values in the millions. This is not consistent with per-pickup net weight. Without confirmed definition, net weight calculations must use gross - tare (available only in 9,989 usable records).',
  evidence: 'Field Inventory, raw data inspection',
  recommendation: 'Confirm NVW definition with LoadMan operator. If it is a cumulative vehicle weight counter, this may allow weight derivation for other records.'
}, {
  id: 'INS006',
  title: 'Nearby site centroids create GPS disambiguation challenges',
  status: 'Under Investigation',
  confidence: 'Medium',
  category: 'Attribution AI',
  summary: 'Some campus building centroids are only 19-24m apart (Admissions and Records, Illini Union Bookstore, Grainger Library). The GPS model may confuse adjacent buildings sharing loading dock areas. Within-site GPS spread at Orchard Downs averages 227m.',
  evidence: 'Centroid distance analysis, within-site spread calculation',
  recommendation: 'Build a building-adjacency map. For records near cluster of closely-spaced centroids, present top-3 candidates to authorized staff rather than a single prediction.'
}];
function InsightsEngine() {
  const [ins, setIns] = useState(REAL_INSIGHTS);
  const [fs, setFs] = useState('All');
  const [showScanner, setShowScanner] = useState(false);
  const [ex, setEx] = useState(null);
  const fi = fs === 'All' ? ins : ins.filter(i => i.status === fs || i.category === fs);
  if (ex) {
    const i = ins.find(x => x.id === ex);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn btn-secondary btn-sm",
      onClick: () => setEx(null)
    }, "Back"), /*#__PURE__*/React.createElement("span", {
      className: `badge ${i.status === 'Validated' ? 'badge-green' : i.status === 'Recommended for Action' ? 'badge-amber' : 'badge-navy'}`
    }, i.status), /*#__PURE__*/React.createElement("span", {
      className: "badge badge-gray"
    }, i.category), /*#__PURE__*/React.createElement("span", {
      className: `badge ${i.confidence === 'High' ? 'badge-green' : 'badge-amber'}`
    }, i.confidence)), /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 18,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 8
      }
    }, i.title), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
        gap: 14,
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        fontWeight: 700,
        color: PAL.muted,
        marginBottom: 6
      }
    }, "SUMMARY"), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        fontSize: 13,
        lineHeight: 1.7
      }
    }, i.summary)), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        fontWeight: 700,
        color: PAL.muted,
        marginBottom: 6
      }
    }, "EVIDENCE"), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: '0 0 10px',
        fontSize: 13,
        lineHeight: 1.7
      }
    }, i.evidence), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        fontWeight: 700,
        color: PAL.muted,
        marginBottom: 6
      }
    }, "RECOMMENDATION"), /*#__PURE__*/React.createElement("p", {
      style: {
        margin: 0,
        fontSize: 13,
        lineHeight: 1.7
      }
    }, i.recommendation))), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 8
      }
    }, "Update Status"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 7
      }
    }, ['Under Investigation', 'Validated', 'Recommended for Action', 'Rejected'].map(s => /*#__PURE__*/React.createElement("button", {
      key: s,
      onClick: () => setIns(p => p.map(x => x.id === i.id ? {
        ...x,
        status: s
      } : x)),
      className: `btn btn-sm ${i.status === s ? 'btn-primary' : 'btn-secondary'}`
    }, s)))), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 12,
        padding: '8px 12px',
        background: PAL.amberBg,
        borderRadius: 6,
        fontSize: 12,
        color: '#92400e'
      }
    }, /*#__PURE__*/React.createElement("strong", null, "Research integrity:"), " Human review required before operational decisions. These insights are from real data but interpreted by EnviroTrap researchers, not official UIUC findings."));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Research Insights",
    sub: "Pattern analysis derived from 79,533 actual UIUC LoadMan records. All findings documented with evidence."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600,
      fontSize: 13,
      color: PAL.navy
    }
  }, "Scanner Observation Data"), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary btn-sm",
    onClick: () => setShowScanner(x => !x)
  }, showScanner ? 'Collapse' : 'Expand')), showScanner && /*#__PURE__*/React.createElement(ScannerObservationsPanel, {
    compact: false
  }), !showScanner && /*#__PURE__*/React.createElement(ScannerObservationsPanel, {
    compact: true
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 12,
      marginBottom: 18
    }
  }, ['Under Investigation', 'Validated', 'Recommended for Action', 'Rejected'].map(s => /*#__PURE__*/React.createElement(StatCard, {
    key: s,
    label: s,
    value: ins.filter(i => i.status === s).length,
    color: s === 'Validated' ? 'green' : s === 'Recommended for Action' ? 'amber' : s === 'Rejected' ? 'red' : 'navy'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7,
      flexWrap: 'wrap',
      marginBottom: 14
    }
  }, ['All', 'Validated', 'Under Investigation', 'Data Quality', 'Attribution AI', 'Composition'].map(s => /*#__PURE__*/React.createElement("button", {
    key: s,
    className: `btn btn-sm ${fs === s ? 'btn-primary' : 'btn-secondary'}`,
    onClick: () => setFs(s)
  }, s))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, fi.map(i => /*#__PURE__*/React.createElement("div", {
    key: i.id,
    className: "card insight-card",
    onClick: () => setEx(i.id),
    style: {
      padding: 14,
      cursor: 'pointer',
      borderLeft: `4px solid ${{
        Validated: PAL.teal,
        'Recommended for Action': PAL.amber,
        Rejected: PAL.red
      }[i.status] || PAL.navyLight}`
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 7,
      marginBottom: 6,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: `badge ${i.category === 'Attribution AI' ? 'badge-navy' : i.category === 'Data Quality' ? 'badge-amber' : 'badge-gray'}`
  }, i.category), /*#__PURE__*/React.createElement("span", {
    className: `badge ${i.status === 'Validated' ? 'badge-green' : 'badge-navy'}`
  }, i.status), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      marginLeft: 'auto'
    }
  }, "Real data")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 14,
      color: PAL.navy,
      marginBottom: 4
    }
  }, i.title), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      color: PAL.muted,
      lineHeight: 1.6
    }
  }, i.summary.slice(0, 120), "...")))));
}

// ─── INTERVENTIONS ─────────────────────────────────────────────────────────────
const DEMO_INTERVENTIONS = [{
  id: 'INT001',
  title: 'RFID System Physical Investigation',
  linked_insight: 'INS001',
  building_id: null,
  building_name: null,
  observation: 'RFID detection reached 0% in Aug 2022 and has never recovered. Both trucks failed simultaneously.',
  proposed_action: 'Schedule ride-along with driver. Inspect RFID readers on both trucks. Compare manual observations against LoadMan database entries during an actual collection run.',
  responsible_party: 'EnviroTrap + F&S Fleet Operations',
  status: 'Recommended for Action',
  proposed_date: '2024-07-15',
  baseline: '0% RFID detection from Aug 2022 (down from 88.3% peak)',
  followup: 'Compare pre-ride observations to post-ride records within 72 hours.',
  outcome: ''
}, {
  id: 'INT002',
  title: 'Container-to-Building Mapping Verification',
  linked_insight: 'INS003',
  building_id: null,
  building_name: null,
  observation: 'GPS model achieves 84.8% top-1 attribution accuracy but cannot be deployed at scale without staff verification.',
  proposed_action: 'Apply GPS model to 15,860 GPS-equipped unattributed records. Present predictions labeled as AI-inferred. Assign authorized F&S staff to review and confirm or override.',
  responsible_party: 'EnviroTrap + F&S Data Team',
  status: 'Proposed',
  proposed_date: '2024-08-01',
  baseline: 'GPS model: 84.8% top-1 accuracy, 150m threshold',
  followup: 'Calculate verified attribution rate after staff review.',
  outcome: ''
}, {
  id: 'INT003',
  title: 'NVW Field Definition Confirmation',
  linked_insight: 'INS005',
  building_id: null,
  building_name: null,
  observation: 'NVW field values are in the millions and cannot be interpreted as per-pickup net weight without definition.',
  proposed_action: 'Contact LoadMan operator to request NVW field documentation. Determine if cumulative counter can be used for weight derivation.',
  responsible_party: 'EnviroTrap + F&S IT',
  status: 'In Progress',
  proposed_date: '2024-06-15',
  baseline: 'NVW: 93.3% populated, definition unknown',
  followup: 'If NVW is cumulative, derive per-pickup weights using diff(NVW) per truck per day.',
  outcome: 'F&S confirmed investigation underway.'
}];
function Interventions() {
  const [items, setItems] = useState(DEMO_INTERVENTIONS);
  const [sel, setSel] = useState(null);
  const FLOW = ['Proposed', 'Approved', 'In Progress', 'Completed', 'Rejected'];
  if (sel) {
    const iv = items.find(x => x.id === sel);
    const ix = FLOW.indexOf(iv.status);
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 14
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn btn-secondary btn-sm",
      onClick: () => setSel(null)
    }, "Back"), /*#__PURE__*/React.createElement("span", {
      className: `badge ${iv.status === 'Completed' ? 'badge-green' : iv.status === 'In Progress' ? 'badge-amber' : iv.status === 'Rejected' ? 'badge-red' : 'badge-navy'}`
    }, iv.status)), /*#__PURE__*/React.createElement("h2", {
      style: {
        fontSize: 18,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 4
      }
    }, iv.title), /*#__PURE__*/React.createElement("p", {
      style: {
        color: PAL.muted,
        fontSize: 13,
        margin: '0 0 16px'
      }
    }, iv.building_name || 'Campus-wide'), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
        gap: 14,
        marginBottom: 14
      }
    }, [['Observation', iv.observation], ['Proposed Action', iv.proposed_action], ['Responsible Party', iv.responsible_party], ['Baseline', iv.baseline], ['Follow-up', iv.followup], ['Outcome', iv.outcome || 'No outcome recorded yet']].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
      key: k,
      style: {
        padding: '10px 14px',
        background: PAL.cream,
        borderRadius: 6
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        fontWeight: 700,
        color: PAL.muted,
        textTransform: 'uppercase',
        letterSpacing: '.05em',
        marginBottom: 4
      }
    }, k), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: PAL.text,
        lineHeight: 1.6
      }
    }, v)))), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 7
      }
    }, ix < FLOW.length - 2 && /*#__PURE__*/React.createElement("button", {
      className: "btn btn-green btn-sm",
      onClick: () => setItems(p => p.map(i => i.id === sel ? {
        ...i,
        status: FLOW[FLOW.indexOf(i.status) + 1]
      } : i))
    }, "Advance to ", FLOW[ix + 1]), FLOW.map((s, i) => /*#__PURE__*/React.createElement("span", {
      key: s,
      style: {
        padding: '3px 10px',
        borderRadius: 12,
        fontSize: 11,
        fontWeight: 600,
        background: i <= ix ? PAL.navy : PAL.creamDark,
        color: i <= ix ? '#fff' : PAL.muted
      }
    }, s))));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Interventions",
    sub: "Proposed actions grounded in verified LoadMan data findings"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, items.map(iv => /*#__PURE__*/React.createElement("div", {
    key: iv.id,
    className: "card",
    style: {
      padding: 14,
      cursor: 'pointer'
    },
    onClick: () => setSel(iv.id)
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 14,
      color: PAL.navy
    }
  }, iv.title), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginTop: 3
    }
  }, iv.building_name || 'Campus-wide'), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.text,
      marginTop: 4,
      lineHeight: 1.5
    }
  }, iv.observation.slice(0, 100), "...")), /*#__PURE__*/React.createElement("span", {
    className: `badge ${iv.status === 'Completed' ? 'badge-green' : iv.status === 'In Progress' ? 'badge-amber' : iv.status === 'Recommended for Action' ? 'badge-purple' : 'badge-navy'}`
  }, iv.status))))));
}

// ─── REPORTS ──────────────────────────────────────────────────────────────────
function Reports() {
  const [cfg, setCfg] = useState({
    from: '2020-01-01',
    to: '2024-06-30'
  });
  const [prev, setPrev] = useState(false);
  const meta = REAL_MODEL.meta;
  function expCSV() {
    const rows = [['ENVIROTRAP NEXUS RESEARCH SUMMARY - REAL DATA'], ['Generated:', new Date().toISOString()], ['Source:', '79,533 UIUC LoadMan records, Betsy Ruckman, F&S'], ['NOTE: Attribution model results are AI-inferred, not verified unless staff-confirmed'], [], ['METRIC', 'VALUE', 'SOURCE'], ['Total raw records', 79533, 'LoadMan export'], ['Load Pickup events', 73857, 'Load Type filter'], ['Valid date records', 43759, 'Excluding 2001 epoch defaults'], ['RFID-identified', 15406, 'Asset Detect field'], ['Site-resolved', 13414, 'Site Name field'], ['Fully usable', 9989, 'All quality gates'], ['Attribution rate', '12.6%', '9989/79533'], [], ['RFID SYSTEM', 'VALUE', 'NOTES'], ['RFID peak', '88.3%', 'April 2021'], ['RFID current', '0.0%', 'August 2022 onwards'], ['Cause', 'Unestablished', 'Both trucks simultaneously'], [], ['AI MODEL', 'VALUE', 'METHOD'], ['GPS top-1 accuracy', '84.8%', '80/20 split, 150m threshold'], ['GPS top-3 accuracy', '97.8%', 'Same split'], ['GPS coverage', '91.6%', 'At 150m threshold'], ['RFID accuracy', '100%', 'Deterministic lookup, 179 RFIDs'], [], ['SITE', 'VERIFIED_PICKUPS'], ...REAL_MODEL.top_sites.slice(0, 10).map(s => [s.name, s.count])];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], {
      type: 'text/csv'
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'envirotrap_real_data_report.csv';
    a.click();
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Reports",
    sub: "Export summaries derived from 79,533 actual UIUC LoadMan records"
  }), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16,
      maxWidth: 540,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "Report Export"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary btn-sm",
    onClick: expCSV
  }, "Export Real Data Summary (CSV)")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      padding: '8px 12px',
      background: '#fff3cd',
      borderRadius: 6,
      fontSize: 12,
      color: '#664d03'
    }
  }, "All reports are labeled with source and provenance. Attribution model results are AI-inferred. Do not publish as official UIUC data.")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "Real Data Summary"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
      gap: 10
    }
  }, [['Total records', '79,533'], ['Usable records', '9,989 (12.6%)'], ['RFID peak', '88.3% (Apr 2021)'], ['RFID now', '0.0% (Aug 2022+)'], ['GPS model (top-1)', '84.8%'], ['Distinct sites', '123'], ['Distinct RFIDs', '179'], ['Epoch records', '~28,337']].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      background: PAL.cream,
      borderRadius: 6,
      padding: '10px 12px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted
    }
  }, k), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 16,
      fontWeight: 700,
      color: PAL.navy
    }
  }, v))))));
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
function Settings() {
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('et_profile')) || {
        name: 'Demo User',
        role: 'Researcher',
        org: 'EnviroTrap / UIUC'
      };
    } catch {
      return {
        name: 'Demo User',
        role: 'Researcher',
        org: 'EnviroTrap / UIUC'
      };
    }
  });
  const [saved, setSaved] = useState(false);
  function save() {
    localStorage.setItem('et_profile', JSON.stringify(profile));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Settings"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
      gap: 16,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "User Profile"), saved && /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#cce5d8',
      borderRadius: 6,
      padding: '6px 10px',
      fontSize: 12,
      color: '#1a3d30',
      fontWeight: 600,
      marginBottom: 10
    }
  }, "Saved."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      display: 'block',
      marginBottom: 3
    }
  }, "Name"), /*#__PURE__*/React.createElement("input", {
    value: profile.name,
    onChange: e => setProfile(p => ({
      ...p,
      name: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      display: 'block',
      marginBottom: 3
    }
  }, "Role"), /*#__PURE__*/React.createElement("select", {
    value: profile.role,
    onChange: e => setProfile(p => ({
      ...p,
      role: e.target.value
    }))
  }, /*#__PURE__*/React.createElement("option", null, "Researcher"), /*#__PURE__*/React.createElement("option", null, "F&S Staff"), /*#__PURE__*/React.createElement("option", null, "Driver"), /*#__PURE__*/React.createElement("option", null, "Administrator"), /*#__PURE__*/React.createElement("option", null, "Viewer"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      display: 'block',
      marginBottom: 3
    }
  }, "Organization"), /*#__PURE__*/React.createElement("input", {
    value: profile.org,
    onChange: e => setProfile(p => ({
      ...p,
      org: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary btn-sm",
    onClick: save
  }, "Save Profile"))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "Application Info"), [['Version', '0.3.0 - Real Data AI Sprint'], ['AI Engine', 'GPS Nearest-Centroid + RFID Lookup'], ['Training Records', '9,989 verified LoadMan'], ['GPS Accuracy', '84.8% top-1 / 97.8% top-3'], ['Distinct Sites', '123'], ['Distinct RFIDs', '179'], ['Total Raw Records', '79,533'], ['Source', 'UIUC F&S LoadMan Export']].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '5px 0',
      borderBottom: `1px solid ${PAL.border}`,
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.muted
    }
  }, k), /*#__PURE__*/React.createElement("span", {
    style: {
      fontWeight: 600
    }
  }, v))))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      color: PAL.navy,
      marginBottom: 12
    }
  }, "IBM Bob Development Contributions"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: PAL.text,
      lineHeight: 1.8
    }
  }, "EnviroTrap Nexus was developed using IBM Bob as the primary engineering tool.", /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("strong", null, "Bob's contributions:"), /*#__PURE__*/React.createElement("br", null), "- Designed single-file React SPA architecture with no backend dependency", /*#__PURE__*/React.createElement("br", null), "- Wrote all JSX/JavaScript application code across 3 major versions", /*#__PURE__*/React.createElement("br", null), "- Built and evaluated the GPS nearest-centroid attribution model (84.8% accuracy)", /*#__PURE__*/React.createElement("br", null), "- Analyzed 79,533 actual LoadMan records to extract verified statistics", /*#__PURE__*/React.createElement("br", null), "- Identified the RFID failure timeline and cliff from monthly trend data", /*#__PURE__*/React.createElement("br", null), "- Designed provenance labeling system (Verified / AI-Inferred / Unknown)", /*#__PURE__*/React.createElement("br", null), "- Implemented deterministic Ask Nexus Q&A grounded in real data", /*#__PURE__*/React.createElement("br", null), "- Wrote all data validation, evaluation, and quality reporting logic")));
}

// ─── AI SCANNER CONFIG ────────────────────────────────────────────────────────
// Production backend: Hugging Face Spaces CPU Basic (free tier, always-on)
// Storage note: observations are session-only on the free tier (ephemeral SQLite)
// To develop locally, change API_BASE to 'http://localhost:8000'
const API_BASE = 'https://tjpppppppppp-envirotrap-ai-backend.hf.space';

// ─── AI SCANNER MODULE ────────────────────────────────────────────────────────
// Connects to Frida's FastAPI backend (fridaviquez-cpu/envirotrap-ai-backend).
// All 5 endpoints: GET /healthz, GET /api/buildings,
//   POST /api/classify, POST /api/observations, GET /api/observations.
//
// Rules enforced:
//   - Scores labeled "similarity score" - never "confidence" or "probability"
//   - No recyclability claims made from photo alone
//   - No fabricated results - all data from real API or clearly unavailable
//   - Graceful offline: banner shown, all 10 other modules unaffected

function AIScannerModule() {
  const [apiStatus, setApiStatus] = useState('checking');
  const [buildings, setBuildings] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [classifying, setClassifying] = useState(false);
  const [classifyResults, setClassifyResults] = useState(null);
  const [classifyError, setClassifyError] = useState(null);
  const [verifiedCategory, setVerifiedCategory] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [observations, setObservations] = useState([]);
  const [obsLoading, setObsLoading] = useState(false);
  const [obsFilter, setObsFilter] = useState('');
  const [importStatus, setImportStatus] = useState(null); // null | 'loading' | {imported,skipped,errors}
  const importFileRef = useRef(null);
  const fileInputRef = useRef(null);
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const h = await fetch(API_BASE + '/healthz');
        if (!h.ok) throw new Error('healthz ' + h.status);
        if (cancelled) return;
        setApiStatus('online');
        const b = await fetch(API_BASE + '/api/buildings');
        const bJson = await b.json();
        if (cancelled) return;
        setBuildings(bJson);
        if (bJson.length > 0) setSelectedBuilding(bJson[0]);
        loadObs();
      } catch (e) {
        if (!cancelled) setApiStatus('offline');
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);
  async function loadObs(bId) {
    setObsLoading(true);
    try {
      const url = bId ? API_BASE + '/api/observations?building_id=' + encodeURIComponent(bId) : API_BASE + '/api/observations';
      const r = await fetch(url);
      setObservations(await r.json());
    } catch (e) {/* silent */}
    setObsLoading(false);
  }
  async function handleImport(e) {
    const f = e.target.files[0];
    if (!f) return;
    setImportStatus('loading');
    try {
      const fd = new FormData();
      fd.append('file', f);
      const r = await fetch(API_BASE + '/api/observations/import', {
        method: 'POST',
        body: fd
      });
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.detail || 'HTTP ' + r.status);
      }
      const result = await r.json();
      setImportStatus(result);
      loadObs(obsFilter || undefined);
    } catch (err) {
      setImportStatus({
        imported: 0,
        skipped: 0,
        errors: [err.message]
      });
    }
    if (importFileRef.current) importFileRef.current.value = '';
  }
  function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(f.type)) {
      setClassifyError('Unsupported file type: ' + f.type + '. Upload JPG or PNG.');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setClassifyResults(null);
    setClassifyError(null);
    setSavedId(null);
    setSaveError(null);
    setVerifiedCategory('');
    setNotes('');
  }
  async function handleClassify() {
    if (!file || !selectedBuilding) return;
    setClassifying(true);
    setClassifyResults(null);
    setClassifyError(null);
    setSavedId(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const r = await fetch(API_BASE + '/api/classify', {
        method: 'POST',
        body: fd
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.detail || 'HTTP ' + r.status);
      }
      const data = await r.json();
      setClassifyResults(data);
      setVerifiedCategory(data.top_material || '');
    } catch (e) {
      setClassifyError(e.message.includes('fetch') || e.message.includes('Failed') ? 'Could not reach AI backend. Is the server running at ' + API_BASE + '?' : 'Classification error: ' + e.message);
    }
    setClassifying(false);
  }
  async function handleSave() {
    if (!selectedBuilding || !verifiedCategory) return;
    setSaving(true);
    setSaveError(null);
    try {
      const fd = new FormData();
      fd.append('building_id', selectedBuilding.id);
      fd.append('building_name', selectedBuilding.name);
      fd.append('verified_category', verifiedCategory);
      fd.append('notes', notes);
      fd.append('ai_categories', classifyResults ? JSON.stringify(classifyResults.results.map(r => r.material)) : '[]');
      fd.append('ai_scores', classifyResults ? JSON.stringify(classifyResults.results.map(r => r.score)) : '[]');
      if (file) fd.append('photo', file);
      const r = await fetch(API_BASE + '/api/observations', {
        method: 'POST',
        body: fd
      });
      if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw new Error(e.detail || 'HTTP ' + r.status);
      }
      const data = await r.json();
      setSavedId(data.id);
      setFile(null);
      setPreview(null);
      setClassifyResults(null);
      setVerifiedCategory('');
      setNotes('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadObs(obsFilter || undefined);
    } catch (e) {
      setSaveError('Save failed: ' + e.message);
    }
    setSaving(false);
  }
  const MATERIALS = ['plastic', 'paper', 'cardboard', 'glass', 'metal', 'organic', 'unknown / mixed'];
  function ScoreBar({
    result,
    isTop,
    maxS,
    minS
  }) {
    const range = maxS - minS || 0.01;
    const fill = Math.max(0, Math.min(1, (result.score - minS) / range));
    return /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: 135,
        fontSize: 12,
        color: isTop ? PAL.navy : PAL.text,
        fontWeight: isTop ? 700 : 400,
        flexShrink: 0
      }
    }, isTop ? '* ' : '', result.material), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        background: '#dce5ed',
        borderRadius: 4,
        height: 10,
        overflow: 'hidden'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: fill * 100 + '%',
        height: '100%',
        background: isTop ? PAL.navyLight : '#80a2ce',
        borderRadius: 4,
        transition: 'width .4s'
      }
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        width: 52,
        fontSize: 11,
        color: PAL.muted,
        textAlign: 'right',
        flexShrink: 0,
        fontFamily: 'monospace'
      }
    }, result.score.toFixed(4)));
  }
  if (apiStatus === 'offline') return /*#__PURE__*/React.createElement("div", {
    className: "workflow-page"
  }, /*#__PURE__*/React.createElement(SH, {
    title: "AI Waste Scanner",
    sub: "CLIP ViT-B/32 zero-shot waste material classifier"
  }), /*#__PURE__*/React.createElement("div", {
    className: "card workflow-card scanner-offline"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(NexusIcon, {
    name: "scanner"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: PAL.navy,
      fontSize: 15
    }
  }, "Scanner service unavailable")), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '0 0 12px',
      fontSize: 14,
      color: PAL.text,
      lineHeight: 1.6
    }
  }, "Photo classification requires a connection to the scanner service."), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'white',
      border: '1px solid #dce5ed',
      borderRadius: 6,
      padding: '10px 14px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: PAL.muted,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    }
  }, "What the Scanner does"), /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: 0,
      paddingLeft: '1.2rem',
      fontSize: 13,
      color: PAL.text,
      lineHeight: 1.7
    }
  }, /*#__PURE__*/React.createElement("li", null, "Analyses waste photos using CLIP ViT-B/32 (OpenAI)"), /*#__PURE__*/React.createElement("li", null, "Returns cosine similarity scores across 7 material categories"), /*#__PURE__*/React.createElement("li", null, "Supports human verification before saving"), /*#__PURE__*/React.createElement("li", null, "Stores observations in a research database"))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '12px 0 0',
      fontSize: 12,
      color: PAL.muted
    }
  }, "All other EnviroTrap Nexus modules are fully available above.")));
  if (apiStatus === 'checking') return /*#__PURE__*/React.createElement("div", {
    className: "workflow-page"
  }, /*#__PURE__*/React.createElement(SH, {
    title: "AI Waste Scanner",
    sub: "CLIP ViT-B/32 zero-shot waste material classifier"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      color: PAL.muted,
      fontSize: 13
    }
  }, "Connecting to AI service..."));
  return /*#__PURE__*/React.createElement("div", {
    className: "workflow-page"
  }, /*#__PURE__*/React.createElement(SH, {
    title: "AI Waste Scanner",
    sub: "CLIP ViT-B/32 zero-shot classifier. Similarity scores are cosine similarities - NOT probabilities or recyclability assessments."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-block',
      width: 8,
      height: 8,
      borderRadius: '50%',
      background: '#22c55e'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, "Backend online at ", API_BASE), /*#__PURE__*/React.createElement("span", {
    className: "badge badge-green",
    style: {
      marginLeft: 4
    }
  }, "CLIP ViT-B/32"), /*#__PURE__*/React.createElement("span", {
    className: "badge badge-amber"
  }, "AI-Inferred scores")), /*#__PURE__*/React.createElement("div", {
    className: "scanner-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card workflow-card"
  }, /*#__PURE__*/React.createElement("h3", null, "Upload a waste photo"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: PAL.muted,
      display: 'block',
      marginBottom: 4
    }
  }, "BUILDING"), /*#__PURE__*/React.createElement("select", {
    value: selectedBuilding ? selectedBuilding.name : '',
    onChange: e => setSelectedBuilding(buildings.find(b => b.name === e.target.value) || null),
    style: {
      width: '100%'
    }
  }, buildings.map(b => /*#__PURE__*/React.createElement("option", {
    key: b.id,
    value: b.name
  }, b.name)))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: PAL.muted,
      display: 'block',
      marginBottom: 4
    }
  }, "PHOTO (JPG or PNG)"), /*#__PURE__*/React.createElement("input", {
    ref: fileInputRef,
    className: "scanner-file",
    type: "file",
    accept: "image/jpeg,image/jpg,image/png",
    onChange: handleFile
  })), preview && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: preview,
    alt: "Waste photo preview",
    className: "scanner-preview"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      marginTop: 4
    }
  }, file && file.name, " (", file ? (file.size / 1024).toFixed(1) : '', "KB)")), classifyError && /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fff5f5',
      border: '1px solid #fca5a5',
      borderRadius: 6,
      padding: '8px 12px',
      fontSize: 13,
      color: PAL.red,
      marginBottom: 12
    }
  }, classifyError), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    onClick: handleClassify,
    disabled: !file || !selectedBuilding || classifying,
    style: {
      width: '100%'
    }
  }, classifying ? 'Analysing with CLIP...' : 'Analyse with AI')), /*#__PURE__*/React.createElement("div", {
    className: "card workflow-card"
  }, /*#__PURE__*/React.createElement("h3", null, "Review and verify results"), !classifyResults && !classifying && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: PAL.muted,
      padding: '20px 0',
      textAlign: 'center'
    }
  }, "Upload a photo and click \"Analyse with AI\" to see CLIP similarity scores."), classifying && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: PAL.muted,
      padding: '20px 0',
      textAlign: 'center'
    }
  }, "Running CLIP ViT-B/32 inference... (first run may take 30-60s)"), classifyResults && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 700,
      color: PAL.muted,
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    }
  }, "CLIP Similarity Scores (cosine [-1, 1] - not probability)"), (() => {
    const scores = classifyResults.results.map(r => r.score);
    const maxS = Math.max.apply(null, scores);
    const minS = Math.min.apply(null, scores);
    return classifyResults.results.map((r, i) => /*#__PURE__*/React.createElement(ScoreBar, {
      key: r.material,
      result: r,
      isTop: i === 0,
      maxS: maxS,
      minS: minS
    }));
  })(), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      marginTop: 6,
      fontStyle: 'italic',
      marginBottom: 14
    }
  }, "* Top AI suggestion. Scores are cosine similarities, not probabilities. Appearance does not determine recyclability."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: PAL.muted,
      display: 'block',
      marginBottom: 4
    }
  }, "VERIFIED MATERIAL CATEGORY"), /*#__PURE__*/React.createElement("select", {
    value: verifiedCategory,
    onChange: e => setVerifiedCategory(e.target.value),
    style: {
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "-- select --"), MATERIALS.map(m => /*#__PURE__*/React.createElement("option", {
    key: m,
    value: m
  }, m))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: PAL.muted,
      marginTop: 3
    }
  }, "Always verify before saving. AI suggestions require human confirmation.")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", {
    style: {
      fontSize: 12,
      fontWeight: 600,
      color: PAL.muted,
      display: 'block',
      marginBottom: 4
    }
  }, "NOTES (optional)"), /*#__PURE__*/React.createElement("textarea", {
    value: notes,
    onChange: e => setNotes(e.target.value),
    placeholder: "e.g. found near east entrance...",
    rows: 2,
    maxLength: 500,
    style: {
      width: '100%',
      resize: 'vertical'
    }
  })), saveError && /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fff5f5',
      border: '1px solid #fca5a5',
      borderRadius: 6,
      padding: '8px 12px',
      fontSize: 13,
      color: PAL.red,
      marginBottom: 10
    }
  }, saveError), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-green",
    onClick: handleSave,
    disabled: !verifiedCategory || saving,
    style: {
      width: '100%'
    }
  }, saving ? 'Saving...' : 'Save Observation')))), savedId !== null && /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#f0faf4',
      border: '1px solid #86efac',
      borderRadius: 8,
      padding: '12px 16px',
      marginBottom: 16,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: PAL.teal,
      fontSize: 18
    }
  }, "checkmark"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      color: PAL.teal,
      fontSize: 13
    }
  }, "Observation saved (ID #", savedId, ")"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted
    }
  }, "Stored in SQLite backend. Visible in observations table below."))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 700,
      fontSize: 14,
      color: PAL.navy,
      flex: 1
    }
  }, "Recent Observations"), /*#__PURE__*/React.createElement("select", {
    value: obsFilter,
    onChange: e => {
      setObsFilter(e.target.value);
      loadObs(e.target.value || undefined);
    },
    style: {
      width: 220,
      fontSize: 12
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "All buildings"), buildings.map(b => /*#__PURE__*/React.createElement("option", {
    key: b.id,
    value: b.id
  }, b.short_name))), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary btn-sm",
    onClick: () => loadObs(obsFilter || undefined)
  }, "Refresh"), /*#__PURE__*/React.createElement("a", {
    href: API_BASE + '/api/observations/export.csv',
    download: "envirotrap_observations.csv",
    className: "btn btn-secondary btn-sm",
    style: {
      textDecoration: 'none',
      fontSize: 12
    }
  }, "↓ Export CSV"), /*#__PURE__*/React.createElement("label", {
    className: "btn btn-secondary btn-sm",
    style: {
      cursor: 'pointer',
      fontSize: 12
    }
  }, "↑ Import CSV", /*#__PURE__*/React.createElement("input", {
    ref: importFileRef,
    type: "file",
    accept: ".csv",
    style: {
      display: 'none'
    },
    onChange: handleImport
  }))), importStatus && importStatus !== 'loading' && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8,
      padding: '6px 10px',
      borderRadius: 5,
      fontSize: 12,
      background: importStatus.errors && importStatus.errors.length ? '#fee2e2' : '#f0fdf4',
      border: '1px solid ' + (importStatus.errors && importStatus.errors.length ? '#fca5a5' : '#86efac'),
      color: importStatus.errors && importStatus.errors.length ? '#991b1b' : '#166534'
    }
  }, "Import complete: ", /*#__PURE__*/React.createElement("strong", null, importStatus.imported), " added, ", /*#__PURE__*/React.createElement("strong", null, importStatus.skipped), " duplicates skipped.", importStatus.errors && importStatus.errors.length > 0 && /*#__PURE__*/React.createElement("span", null, " ", importStatus.errors.length, " row error(s): ", importStatus.errors[0])), importStatus === 'loading' && /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 8,
      fontSize: 12,
      color: PAL.muted
    }
  }, "Importing..."), obsLoading && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: PAL.muted,
      padding: '12px 0'
    }
  }, "Loading observations..."), !obsLoading && observations.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: PAL.muted,
      padding: '12px 0',
      textAlign: 'center'
    }
  }, "No observations saved yet."), !obsLoading && observations.length > 0 && /*#__PURE__*/React.createElement("table", null, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "ID"), /*#__PURE__*/React.createElement("th", null, "Building"), /*#__PURE__*/React.createElement("th", null, "Verified Category"), /*#__PURE__*/React.createElement("th", null, "AI Top Similarity"), /*#__PURE__*/React.createElement("th", null, "Notes"), /*#__PURE__*/React.createElement("th", null, "Saved"))), /*#__PURE__*/React.createElement("tbody", null, observations.map(obs => {
    const scores = obs.ai_scores || [];
    const cats = obs.ai_categories || [];
    const maxIdx = scores.length > 0 ? scores.indexOf(Math.max.apply(null, scores)) : -1;
    return /*#__PURE__*/React.createElement("tr", {
      key: obs.id
    }, /*#__PURE__*/React.createElement("td", {
      style: {
        fontFamily: 'monospace',
        fontSize: 12
      }
    }, "#", obs.id), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12
      }
    }, obs.building_name), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "badge badge-navy"
    }, obs.verified_category)), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12
      }
    }, maxIdx >= 0 ? /*#__PURE__*/React.createElement("span", null, scores[maxIdx].toFixed(3), " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, "(", cats[maxIdx], ")")) : /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.muted
      }
    }, "none")), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 12,
        color: PAL.muted
      }
    }, obs.notes || '-'), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 11,
        color: PAL.muted
      }
    }, obs.created_at ? obs.created_at.slice(0, 16) : '-'));
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      padding: '6px 10px',
      background: PAL.amberBg,
      borderRadius: 5,
      fontSize: 11,
      color: '#92400e'
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Temporary storage:"), " SQLite on Hugging Face free tier is reset on each Space restart. Export a CSV backup to preserve your observations. Re-import it after a restart to restore records. Scores are CLIP ViT-B/32 cosine similarities — not recyclability probabilities.")));
}

// ─── BUILDING DASHBOARD ──────────────────────────────────────────────────────
function BuildingDashboard({
  initialBuilding
}) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(initialBuilding ?? null);
  const ALL_BUILDINGS = Object.entries(REAL_MODEL.site_centroids).map(([name]) => name);
  const topSiteMap = Object.fromEntries(REAL_MODEL.top_sites.map(s => [s.name, s.count]));
  const filtered = query.trim().length < 2 ? ALL_BUILDINGS.slice(0, 30) : ALL_BUILDINGS.filter(b => b.toLowerCase().includes(query.toLowerCase()));
  if (selected) {
    const rfidCount = topSiteMap[selected] ?? null;
    const auditList = DEMO_AUDITS.filter(a => a.building_name === selected);
    const verAudits = auditList.filter(a => a.found_in_stream && a.correct_stream && a.weight_verified && a.sample_weight_lbs);
    let contamRate = null;
    if (verAudits.length > 0) {
      let mis = 0,
        tot = 0;
      for (const a of verAudits) {
        const w = parseFloat(a.sample_weight_lbs) || 0;
        tot += w;
        if (a.found_in_stream !== a.correct_stream) mis += w;
      }
      if (tot > 0) contamRate = (mis / tot * 100).toFixed(1);
    }
    const ConfTag = ({
      level
    }) => {
      const cfg = {
        verified: {
          bg: '#d1fae5',
          color: '#065f46',
          label: 'Verified'
        },
        audited: {
          bg: '#dbeafe',
          color: '#1e40af',
          label: 'Audit-based — not operationally verified'
        },
        historical: {
          bg: '#fef3c7',
          color: '#92400e',
          label: 'Historical — unverified attribution'
        },
        unavailable: {
          bg: '#f3f4f6',
          color: '#6b7280',
          label: 'Unavailable'
        }
      }[level] || {
        bg: '#f3f4f6',
        color: '#6b7280',
        label: level
      };
      return /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 10,
          fontWeight: 700,
          padding: '2px 7px',
          borderRadius: 10,
          background: cfg.bg,
          color: cfg.color,
          marginLeft: 6
        }
      }, cfg.label);
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 24
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn btn-secondary btn-sm",
      onClick: () => setSelected(null)
    }, "← All Buildings"), /*#__PURE__*/React.createElement("h2", {
      style: {
        margin: 0,
        fontSize: 16,
        fontWeight: 700,
        color: PAL.navy
      }
    }, selected)), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
        gap: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: PAL.muted,
        marginBottom: 4
      }
    }, "LoadMan pickups (RFID-identified)"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 28,
        fontWeight: 700,
        color: rfidCount ? PAL.navy : PAL.muted
      }
    }, rfidCount != null ? rfidCount.toLocaleString() : '—'), /*#__PURE__*/React.createElement(ConfTag, {
      level: rfidCount != null ? 'historical' : 'unavailable'
    }), rfidCount != null && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: PAL.muted,
        marginTop: 6
      }
    }, "From 9,989 RFID-identified records. Attribution inferred from container RFID — not confirmed by F&S staff.")), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: PAL.muted,
        marginBottom: 4
      }
    }, "Waste generation"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 28,
        fontWeight: 700,
        color: PAL.muted
      }
    }, "—"), /*#__PURE__*/React.createElement(ConfTag, {
      level: "unavailable"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: PAL.muted,
        marginTop: 6
      }
    }, "Requires verified collection records with per-building weights.")), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: PAL.muted,
        marginBottom: 4
      }
    }, "Contamination rate"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 28,
        fontWeight: 700,
        color: contamRate ? PAL.teal : PAL.muted
      }
    }, contamRate ? `${contamRate}%` : '—'), /*#__PURE__*/React.createElement(ConfTag, {
      level: contamRate ? 'audited' : 'unavailable'
    }), contamRate && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: PAL.muted,
        marginTop: 6
      }
    }, "Misplaced weight ÷ total audited stream weight. ", verAudits.length, " verified audit(s). Auditor-determined — not from CLIP."), !contamRate && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: PAL.muted,
        marginTop: 6
      }
    }, "Requires audit with found_in_stream, correct_stream, and verified weight.")), /*#__PURE__*/React.createElement("div", {
      className: "card",
      style: {
        padding: 14
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: PAL.muted,
        marginBottom: 4
      }
    }, "Diversion / Recycling rate"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 28,
        fontWeight: 700,
        color: PAL.muted
      }
    }, "—"), /*#__PURE__*/React.createElement(ConfTag, {
      level: "unavailable"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: PAL.muted,
        marginTop: 6
      }
    }, "Requires verified stream weights from collection records."))), auditList.length > 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        fontWeight: 700,
        color: PAL.navy,
        marginBottom: 10
      }
    }, "Waste Audits (", auditList.length, ")"), auditList.map(a => /*#__PURE__*/React.createElement("div", {
      key: a.id,
      className: "card",
      style: {
        padding: 12,
        marginBottom: 8,
        fontSize: 13
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 700
      }
    }, a.title), /*#__PURE__*/React.createElement("div", {
      style: {
        color: PAL.muted,
        fontSize: 12
      }
    }, a.date, " · ", a.stream, " · ", a.auditors.join(', ')), a.notes && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        marginTop: 4
      }
    }, a.notes)))));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24
    }
  }, /*#__PURE__*/React.createElement(SH, {
    title: "Buildings",
    sub: "Search for a building to view available waste data. LoadMan attribution is historical and unverified."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      background: '#fffbeb',
      border: `1px solid ${PAL.amber}`,
      borderRadius: 7,
      padding: '10px 14px',
      marginBottom: 10,
      fontSize: 12,
      color: PAL.text,
      lineHeight: 1.6
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: PAL.amberDark
    }
  }, "Data provenance:"), " Building names are real UIUC campus sites. Pickup counts are from RFID-matched LoadMan records — building attribution was inferred from container tags, not confirmed by F&S staff. Metrics shown only when source data exists. Rate KPIs require verified collection or audit records."), /*#__PURE__*/React.createElement("div",{style:{background:'#eff6ff',border:'1px solid #bfdbfe',borderRadius:7,padding:'8px 14px',marginBottom:16,fontSize:11,color:'#1e3a5f',lineHeight:1.6}},/*#__PURE__*/React.createElement("strong",null,"Analysis level note:")," Most LoadMan pickups are route-level collections shared across multiple buildings. Individual building weights can only be shown when a container is uniquely identified (e.g. dedicated compactor with confirmed RFID). Pickup counts here reflect RFID-matched records \u2014 not verified per-building waste generation."), /*#__PURE__*/React.createElement("input", {
    style: {
      width: '100%',
      marginBottom: 14,
      fontSize: 14
    },
    placeholder: "Search by building name…",
    value: query,
    onChange: e => setQuery(e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))',
      gap: 10
    }
  }, filtered.map(name => {
    const count = topSiteMap[name];
    const hasAudit = DEMO_AUDITS.some(a => a.building_name === name);
    return /*#__PURE__*/React.createElement("button", {
      key: name,
      className: "card",
      style: {
        padding: 12,
        textAlign: 'left',
        cursor: 'pointer',
        background: PAL.white,
        border: `1px solid ${PAL.border}`
      },
      onClick: () => setSelected(name)
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 600,
        fontSize: 13,
        color: PAL.navy,
        marginBottom: 4
      }
    }, name), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: PAL.muted
      }
    }, count != null ? /*#__PURE__*/React.createElement("span", {
      style: {
        color: PAL.text
      }
    }, "Pickups: ", count.toLocaleString(), " ", /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        background: '#fef3c7',
        color: '#92400e',
        padding: '1px 5px',
        borderRadius: 8,
        fontWeight: 700
      }
    }, "HIST")) : /*#__PURE__*/React.createElement("span", null, "No RFID pickups in top-20"), hasAudit && /*#__PURE__*/React.createElement("span", {
      style: {
        marginLeft: 8,
        color: PAL.teal,
        fontWeight: 600
      }
    }, "✓ Audited")));
  })), filtered.length === 0 && query.trim().length >= 2 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: PAL.muted,
      padding: 16
    }
  }, "No buildings match \"", query, "\"."), query.trim().length < 2 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: PAL.muted,
      marginTop: 8
    }
  }, "Showing first 30 of ", ALL_BUILDINGS.length, " buildings. Search to narrow results."));
}

// State boundaries are derived from US Atlas states-10m (U.S. Census Bureau).
const ILLINOIS_BOUNDARY = [[[-91.4178, 40.3783], [-91.3747, 40.392], [-91.3819, 40.435], [-91.3676, 40.5123], [-91.407, 40.5424], [-91.3604, 40.6017], [-91.2491, 40.6386], [-91.1845, 40.6377], [-91.1199, 40.673], [-91.1163, 40.7254], [-91.0948, 40.7675], [-91.0912, 40.825], [-91.0553, 40.8482], [-91.005, 40.9049], [-90.9656, 40.9212], [-90.944, 41.0123], [-90.9476, 41.0965], [-90.9943, 41.1609], [-91.0409, 41.1661], [-91.1127, 41.2391], [-91.0732, 41.3052], [-91.0661, 41.3688], [-91.0445, 41.416], [-90.9763, 41.4341], [-90.9297, 41.4212], [-90.8471, 41.4556], [-90.7359, 41.4504], [-90.6497, 41.465], [-90.5923, 41.5131], [-90.5564, 41.5243], [-90.4631, 41.5234], [-90.3985, 41.5724], [-90.341, 41.5904], [-90.3446, 41.6471], [-90.3123, 41.6978], [-90.3123, 41.7425], [-90.28, 41.7674], [-90.1795, 41.8095], [-90.1831, 41.8447], [-90.1544, 41.9066], [-90.1652, 41.9564], [-90.14, 42.0088], [-90.1652, 42.0406], [-90.1616, 42.117], [-90.2082, 42.1523], [-90.3769, 42.215], [-90.4308, 42.2785], [-90.42, 42.3301], [-90.4774, 42.3842], [-90.5564, 42.416], [-90.5636, 42.4383], [-90.6425, 42.4684], [-90.6425, 42.5088], [-90.481, 42.5071], [-89.6662, 42.5053], [-89.4832, 42.501], [-88.7869, 42.4916], [-88.6397, 42.495], [-88.0941, 42.4959], [-87.7998, 42.4916], [-87.807, 42.3851], [-87.8357, 42.3017], [-87.7998, 42.2081], [-87.7244, 42.1076], [-87.6814, 42.0758], [-87.6706, 42.0294], [-87.6239, 41.91], [-87.6096, 41.8456], [-87.5593, 41.7657], [-87.5306, 41.7485], [-87.5234, 41.7081], [-87.527, 41.4899], [-87.527, 40.4625], [-87.5306, 40.2503], [-87.5306, 39.9977], [-87.5342, 39.6464], [-87.5306, 39.3483], [-87.5773, 39.3406], [-87.5988, 39.3131], [-87.606, 39.2615], [-87.5737, 39.2186], [-87.6419, 39.167], [-87.6311, 39.1043], [-87.5737, 39.0571], [-87.5773, 38.9892], [-87.5127, 38.9548], [-87.5521, 38.8595], [-87.4983, 38.7787], [-87.4947, 38.7427], [-87.545, 38.6774], [-87.5952, 38.6671], [-87.6203, 38.6396], [-87.6526, 38.5683], [-87.6526, 38.5116], [-87.7388, 38.4755], [-87.7316, 38.4428], [-87.7783, 38.3707], [-87.807, 38.363], [-87.8536, 38.2753], [-87.8824, 38.3037], [-87.9075, 38.2685], [-87.9254, 38.2985], [-87.9577, 38.2401], [-87.99, 38.2487], [-87.9757, 38.198], [-87.9254, 38.1465], [-88.0044, 38.0838], [-87.9613, 38.1001], [-87.9685, 38.0674], [-88.0367, 38.0511], [-88.008, 38.0288], [-88.0116, 37.9772], [-88.0654, 37.9197], [-88.0116, 37.8948], [-88.0977, 37.9016], [-88.0403, 37.8226], [-88.0834, 37.8303], [-88.069, 37.8011], [-88.0295, 37.7994], [-88.0582, 37.7427], [-88.1193, 37.7126], [-88.1587, 37.6645], [-88.1336, 37.5743], [-88.0618, 37.5159], [-88.0834, 37.473], [-88.2556, 37.4566], [-88.2987, 37.4472], [-88.3633, 37.4025], [-88.4136, 37.4249], [-88.4782, 37.3871], [-88.4854, 37.3398], [-88.5177, 37.284], [-88.5105, 37.2625], [-88.4495, 37.2067], [-88.4243, 37.15], [-88.4602, 37.0735], [-88.5141, 37.0649], [-88.5607, 37.0761], [-88.6289, 37.1208], [-88.7546, 37.1551], [-88.8048, 37.1886], [-88.9161, 37.2247], [-88.9843, 37.229], [-89.0309, 37.211], [-89.0776, 37.1749], [-89.1099, 37.119], [-89.1673, 37.0744], [-89.1817, 37.0271], [-89.1314, 36.9824], [-89.1709, 36.9704], [-89.1996, 37.0159], [-89.2607, 37.0641], [-89.3109, 37.0537], [-89.2571, 37.0151], [-89.293, 36.9919], [-89.3791, 37.04], [-89.3755, 37.0855], [-89.415, 37.125], [-89.4617, 37.1998], [-89.4581, 37.2402], [-89.5191, 37.2857], [-89.4904, 37.3338], [-89.4365, 37.3441], [-89.4222, 37.3974], [-89.5155, 37.5357], [-89.5227, 37.5786], [-89.476, 37.5855], [-89.5155, 37.6439], [-89.5155, 37.6929], [-89.5837, 37.7135], [-89.616, 37.7496], [-89.6662, 37.7522], [-89.6591, 37.7865], [-89.7416, 37.8467], [-89.7955, 37.857], [-89.799, 37.8819], [-89.8457, 37.9059], [-89.8816, 37.8793], [-89.9534, 37.8836], [-89.9749, 37.9265], [-89.9318, 37.9472], [-89.9426, 37.9704], [-90.0, 37.9643], [-90.0611, 38.0159], [-90.0898, 38.0159], [-90.1293, 38.0623], [-90.219, 38.0941], [-90.2908, 38.1705], [-90.3554, 38.2135], [-90.3733, 38.2736], [-90.3697, 38.3406], [-90.3446, 38.3853], [-90.2836, 38.4437], [-90.2621, 38.5287], [-90.1831, 38.6112], [-90.1759, 38.643], [-90.2118, 38.722], [-90.1652, 38.7727], [-90.1221, 38.7976], [-90.1149, 38.8492], [-90.2513, 38.9196], [-90.3087, 38.9239], [-90.4056, 38.9626], [-90.4738, 38.9591], [-90.5061, 38.9024], [-90.5456, 38.875], [-90.5851, 38.8689], [-90.6641, 38.9282], [-90.6748, 38.9841], [-90.7143, 39.0571], [-90.682, 39.088], [-90.7107, 39.155], [-90.7215, 39.2323], [-90.7933, 39.3096], [-91.005, 39.4273], [-91.0625, 39.4737], [-91.102, 39.539], [-91.1486, 39.5459], [-91.1845, 39.6052], [-91.224, 39.6172], [-91.2778, 39.6661], [-91.3712, 39.7323], [-91.3604, 39.7847], [-91.3747, 39.8087], [-91.4286, 39.838], [-91.4465, 39.8706], [-91.4178, 39.9273], [-91.4429, 39.9514], [-91.4932, 40.0364], [-91.5147, 40.1781], [-91.5075, 40.2391], [-91.4465, 40.3628], [-91.4178, 40.3783]]];
const CAMPUS_CENTER = {
  lat: 40.105,
  lon: 88.228
};
const CAMPUS_SITES = Object.keys(REAL_MODEL.site_centroids).sort((a, b) => a.localeCompare(b));
const MAP_SCALES = [66, 7200, 21000];
const ICON_PATHS = {
  home: 'M3 12l9-9 9 9 M5 10v10h5v-5h4v5h5V10',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  collection: 'M3 5h12v12H3z M15 9h4l2 4v4h-6 M7 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M18 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  scanner: 'M4 7h4l2-3h4l2 3h4v13H4z M16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0z',
  buildings: 'M3 21h18 M5 21V6h8v15 M13 21V3h6v18 M8 9h2 M8 13h2 M8 17h2 M16 7h1 M16 11h1 M16 15h1',
  audits: 'M8 5H5v16h14V5h-3 M8 3h8v5H8z M8 12h8 M8 16h8',
  overview: 'M4 4v16h16 M8 16v-4 M12 16V7 M16 16v-7 M20 16V5',
  insights: 'M3 17l6-6 4 4 7-9 M15 6h5v5',
  nexus: 'M3 4h18v12H8l-5 4z M7 9h10 M7 12h7',
  pipeline: 'M4 3h6v5H4z M14 16h6v5h-6z M7 8v5h10v3',
  attribution: 'M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0z M14 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0z',
  reports: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',
  settings: 'M4 6h16 M4 12h16 M4 18h16 M8 4v4 M15 10v4 M10 16v4',
  interventions: 'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M19 12a7 7 0 1 0-14 0 7 7 0 0 0 14 0z',
  arrow: 'M4 12h15m-6-6 6 6-6 6'
};
function NexusIcon({
  name
}) {
  return /*#__PURE__*/React.createElement("svg", {
    className: "nexus-icon",
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.65",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: ICON_PATHS[name]
  }));
}
function CampusMap({
  setActive,
  onOpenBuilding
}) {
  const [level, setLevel] = useState(0);
  const [selected, setSelected] = useState('');
  const [center, setCenter] = useState(CAMPUS_CENTER);
  const scale = MAP_SCALES[level];
  const viewCenter = level === 0 ? {
    lat: 40.05,
    lon: 89.05
  } : center;
  const project = ({
    lat,
    lon
  }) => [380 + (viewCenter.lon - lon) * scale * 0.766, 225 + (viewCenter.lat - lat) * scale];
  const [campusX, campusY] = project(CAMPUS_CENTER);
  const site = REAL_MODEL.site_centroids[selected];
  const [selectedX, selectedY] = site ? project(site) : [];
  function zoomToCampus() {
    setCenter(CAMPUS_CENTER);
    setLevel(1);
  }
  function selectSite(name) {
    setSelected(name);
    if (name) {
      setCenter(REAL_MODEL.site_centroids[name]);
      setLevel(2);
    } else {
      zoomToCampus();
    }
  }
  function handleMarkerKey(event, action) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  }
  const mapSites = level > 0 ? CAMPUS_SITES.map(name => ({
    name,
    point: project(REAL_MODEL.site_centroids[name])
  })).filter(({
    point: [x, y]
  }) => x > 10 && x < 750 && y > 10 && y < 440) : [];
  const statePath = level === 0 ? ILLINOIS_BOUNDARY.map(ring => ring.map(([lon, lat], i) => (i === 0 ? 'M' : 'L') + project({
    lat,
    lon: -lon
  }).map(n => n.toFixed(1)).join(',')).join('') + 'Z').join(' ') : '';
  return /*#__PURE__*/React.createElement("div", {
    className: "campus-page"
  }, /*#__PURE__*/React.createElement("section", {
    className: "campus-hero",
    "aria-labelledby": "campus-title"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "campus-eyebrow"
  }, "UIUC Facilities & Services / IBM AI Builders Challenge"), /*#__PURE__*/React.createElement("h1", {
    id: "campus-title"
  }, "EnviroTrap Nexus"), /*#__PURE__*/React.createElement("p", null, "Explore campus waste collection, locate historical pickup sites, and verify materials with the AI Scanner.")), /*#__PURE__*/React.createElement("div", {
    className: "hero-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn btn-primary",
    onClick: () => setActive('collection')
  }, /*#__PURE__*/React.createElement(NexusIcon, {
    name: "collection"
  }), " Collection Log"), /*#__PURE__*/React.createElement("button", {
    className: "btn hero-secondary",
    onClick: () => setActive('scanner')
  }, /*#__PURE__*/React.createElement(NexusIcon, {
    name: "scanner"
  }), " AI Scanner"))), /*#__PURE__*/React.createElement("section", {
    className: "card campus-panel",
    "aria-labelledby": "map-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "campus-panel-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", {
    id: "map-title"
  }, "Campus map"), /*#__PURE__*/React.createElement("p", null, "Zoom from Illinois to Urbana–Champaign and select a historical LoadMan site.")), /*#__PURE__*/React.createElement("div", {
    className: "map-modes",
    "aria-label": "Map view"
  }, /*#__PURE__*/React.createElement("button", {
    "aria-pressed": level === 0,
    onClick: () => setLevel(0)
  }, "Illinois"), /*#__PURE__*/React.createElement("button", {
    "aria-pressed": level > 0,
    onClick: zoomToCampus
  }, "UIUC campus"))), /*#__PURE__*/React.createElement("div", {
    className: "campus-content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "map-frame"
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 760 450",
    className: "campus-map",
    "aria-label": level === 0 ? 'Illinois state map' : 'UIUC historical pickup site map'
  }, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("pattern", {
    id: "map-grid",
    width: "26",
    height: "26",
    patternUnits: "userSpaceOnUse"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M26 0H0V26",
    fill: "none",
    stroke: "#dbe6ee"
  }))), /*#__PURE__*/React.createElement("rect", {
    width: "760",
    height: "450",
    fill: "url(#map-grid)"
  }), level === 0 ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: statePath,
    fill: "#d7e5f0",
    fillRule: "evenodd",
    stroke: "#7698b0",
    strokeWidth: "1.5"
  }), /*#__PURE__*/React.createElement("text", {
    x: "28",
    y: "42",
    className: "map-label"
  }, "ILLINOIS"), /*#__PURE__*/React.createElement("g", {
    className: "map-marker",
    role: "button",
    tabIndex: "0",
    "aria-label": "Zoom to UIUC campus",
    onClick: zoomToCampus,
    onKeyDown: e => handleMarkerKey(e, zoomToCampus),
    transform: `translate(${campusX} ${campusY})`
  }, /*#__PURE__*/React.createElement("circle", {
    r: "20",
    fill: "#ff5f05",
    fillOpacity: ".22"
  }), /*#__PURE__*/React.createElement("circle", {
    r: "9",
    fill: "#ff5f05",
    stroke: "white",
    strokeWidth: "2"
  }), /*#__PURE__*/React.createElement("text", {
    x: "28",
    y: "5",
    className: "map-callout"
  }, "UIUC"))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("text", {
    x: "28",
    y: "42",
    className: "map-label"
  }, "URBANA–CHAMPAIGN"), mapSites.filter(({
    name
  }) => name !== selected).map(({
    name,
    point: [x, y]
  }) => /*#__PURE__*/React.createElement("circle", {
    key: name,
    cx: x,
    cy: y,
    r: "5",
    fill: "#284c70",
    stroke: "white",
    strokeWidth: "1.5",
    className: "map-marker",
    "aria-label": name,
    role: "button",
    tabIndex: "-1",
    onClick: () => selectSite(name)
  }, /*#__PURE__*/React.createElement("title", null, name))), site && /*#__PURE__*/React.createElement("circle", {
    cx: selectedX,
    cy: selectedY,
    r: "8",
    fill: "#ff5f05",
    stroke: "white",
    strokeWidth: "2"
  })), /*#__PURE__*/React.createElement("g", {
    transform: "translate(710 28)",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("text", {
    className: "map-label",
    x: "0",
    y: "0"
  }, "N"), /*#__PURE__*/React.createElement("path", {
    d: "M5 9v24m-6-16 6-8 6 8",
    fill: "none",
    stroke: "#36536e",
    strokeWidth: "1.5"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "map-zoom",
    "aria-label": "Zoom controls"
  }, /*#__PURE__*/React.createElement("button", {
    "aria-label": "Zoom in",
    disabled: level === 2,
    onClick: () => setLevel(level + 1)
  }, "+"), /*#__PURE__*/React.createElement("button", {
    "aria-label": "Zoom out",
    disabled: level === 0,
    onClick: () => setLevel(level - 1)
  }, "−"))), /*#__PURE__*/React.createElement("div", {
    className: "campus-details"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "campus-site"
  }, "Find a campus site"), /*#__PURE__*/React.createElement("select", {
    id: "campus-site",
    value: selected,
    onChange: e => selectSite(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Choose a building"), CAMPUS_SITES.map(name => /*#__PURE__*/React.createElement("option", {
    key: name
  }, name)))), /*#__PURE__*/React.createElement("div", {
    className: "site-detail",
    "aria-live": "polite"
  }, site ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h3", null, selected), /*#__PURE__*/React.createElement("p", null, site.lat.toFixed(5), "° N, ", site.lon.toFixed(5), "° W"), /*#__PURE__*/React.createElement("button", {
    className: "btn btn-secondary",
    onClick: () => onOpenBuilding(selected)
  }, "View building details ", /*#__PURE__*/React.createElement(NexusIcon, {
    name: "arrow"
  }))) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("strong", null, CAMPUS_SITES.length, " historical sites"), /*#__PURE__*/React.createElement("p", null, "Campus markers show estimated pickup centroids from LoadMan records."))))), /*#__PURE__*/React.createElement("p", {
    className: "map-credit"
  }, "Illinois boundary: U.S. Census Bureau via ", /*#__PURE__*/React.createElement("a", {
    href: "https://github.com/topojson/us-atlas",
    target: "_blank",
    rel: "noreferrer"
  }, "US Atlas"), ". Campus sites: historical LoadMan model.")));
}

// ─── NAVIGATION ───────────────────────────────────────────────────────────────
const STUDENT_NAV = [{id:'home',label:'Home'},{id:'map',label:'Campus Map'},{id:'overview',label:'Waste Explorer'},{id:'buildings',label:'Buildings'},{id:'insights',label:'Sustainability Insights'},{id:'nexus',label:'Ask Nexus',badge:'AI'}];
const FS_PRIMARY_NAV = [{id:'home',label:'Home'},{id:'collection',label:'Collection Log'},{id:'buildings',label:'Buildings & Routes'},{id:'audits',label:'Waste Audits'},{id:'insights',label:'Analytics'},{id:'nexus',label:'Ask Nexus',badge:'AI'},{id:'scanner',label:'AI Scanner',badge:'AI'},{id:'reports',label:'Reports'},{id:'interventions',label:'Interventions'}];
const FS_SECONDARY_GROUPS = [{label:'Data & Research',items:[{id:'pipeline',label:'Data Pipeline'},{id:'attribution',label:'Attribution Engine',badge:'AI'},{id:'overview',label:'Waste Explorer'},{id:'settings',label:'Settings'}]}];
const PRIMARY_NAV = STUDENT_NAV;
const SECONDARY_GROUPS = FS_SECONDARY_GROUPS;
const NAV = [...STUDENT_NAV,...FS_PRIMARY_NAV,...FS_SECONDARY_GROUPS.flatMap(g=>g.items)];

function WorkspaceSwitcher({workspace,setWorkspace,collapsed}){
  if(collapsed)return null;
  return /*#__PURE__*/React.createElement("div",{style:{display:'flex',margin:'10px 10px 2px',borderRadius:8,background:'rgba(0,0,0,.18)',padding:3,gap:3}},[['student','\uD83C\uDF93 Student'],['fs','\u2699\uFE0F F&S Ops']].map(([id,label])=>/*#__PURE__*/React.createElement("button",{key:id,onClick:()=>setWorkspace(id),style:{flex:1,padding:'5px 4px',borderRadius:6,border:'none',cursor:'pointer',fontSize:11,fontWeight:workspace===id?700:500,background:workspace===id?'#FF5F05':'transparent',color:workspace===id?'white':'#80a2ce',transition:'all .15s'}},label)));
}
function NavItem({
  item,
  active,
  setActive,
  collapsed
}) {
  return /*#__PURE__*/React.createElement("button", {
    key: item.id,
    onClick: () => setActive(item.id),
    className: 'nav-item ' + (active === item.id ? 'active' : ''),
    "aria-label": item.label,
    "aria-current": active === item.id ? 'page' : undefined,
    style: {
      color: active === item.id ? 'white' : '#abc1df',
      fontWeight: active === item.id ? 600 : 400,
      fontSize: 13
    }
  }, /*#__PURE__*/React.createElement(NexusIcon, {
    name: item.id
  }), !collapsed && /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6
    }
  }, item.label, item.badge && /*#__PURE__*/React.createElement("span", {
    style: {
      background: PAL.amber,
      color: PAL.navy,
      fontSize: 9,
      fontWeight: 800,
      padding: '1px 5px',
      borderRadius: 8
    }
  }, item.badge)));
}
function Sidebar({active,setActive,workspace,setWorkspace,collapsed,setCollapsed}){
  const [openGroups,setOpenGroups]=React.useState({});
  function toggleGroup(label){setOpenGroups(function(x){var n=Object.assign({},x);n[label]=!n[label];return n;});}
  const primaryNav=workspace==='fs'?FS_PRIMARY_NAV:STUDENT_NAV;
  const secondaryGroups=workspace==='fs'?FS_SECONDARY_GROUPS:[];
  return /*#__PURE__*/React.createElement("div",{className:'app-sidebar'+(collapsed?' is-collapsed':'')},
    /*#__PURE__*/React.createElement("div",{style:{display:'flex',alignItems:'center',gap:10,padding:'14px 12px',borderBottom:'1px solid rgba(255,255,255,.1)'}},
      /*#__PURE__*/React.createElement("div",{style:{width:32,height:32,borderRadius:8,background:'#FF5F05',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:13,color:PAL.navy,flexShrink:0}},"ET"),
      !collapsed&&/*#__PURE__*/React.createElement("div",null,/*#__PURE__*/React.createElement("div",{className:"brand-name"},"EnviroTrap Nexus"),/*#__PURE__*/React.createElement("div",{className:"brand-caption"},"UIUC Facilities & Services")),
      /*#__PURE__*/React.createElement("button",{"aria-label":collapsed?'Expand navigation':'Collapse navigation',"aria-expanded":!collapsed,onClick:()=>setCollapsed(x=>!x),style:{marginLeft:'auto',background:'none',border:'none',color:'#80a2ce',cursor:'pointer',fontSize:18,padding:0,lineHeight:1}},collapsed?'>':'<')),
    /*#__PURE__*/React.createElement(WorkspaceSwitcher,{workspace,setWorkspace,collapsed}),
    /*#__PURE__*/React.createElement("nav",{"aria-label":"Main navigation",className:"app-nav"},
      primaryNav.map(function(item){return /*#__PURE__*/React.createElement(NavItem,{key:item.id,item,active,setActive,collapsed});}),
      secondaryGroups.length>0&&!collapsed&&/*#__PURE__*/React.createElement("div",{style:{height:1,background:'rgba(255,255,255,.08)',margin:'6px 12px'}}),
      secondaryGroups.map(function(group){
        var anyActive=group.items.some(function(i){return i.id===active;});
        var isOpen=openGroups[group.label]||anyActive;
        return /*#__PURE__*/React.createElement("div",{key:group.label},
          !collapsed&&/*#__PURE__*/React.createElement("button",{onClick:function(){toggleGroup(group.label);},style:{width:'100%',background:'none',border:'none',color:'#6b8bb5',fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'.07em',padding:'5px 14px 3px',textAlign:'left',cursor:'pointer',display:'flex',justifyContent:'space-between',alignItems:'center'}},group.label,/*#__PURE__*/React.createElement("span",{style:{fontSize:9}},isOpen?'▾':'▸')),
          (isOpen||collapsed)&&group.items.map(function(item){return /*#__PURE__*/React.createElement(NavItem,{key:item.id,item,active,setActive,collapsed});})
        );
      })
    )
  );
}

// ─── NEXUS HOME ───────────────────────────────────────────────────────────────
function NexusHome({setActive,setWorkspace}){
  return /*#__PURE__*/React.createElement("div",{style:{padding:'28px 24px',maxWidth:900,margin:'0 auto'}},
    /*#__PURE__*/React.createElement("div",{style:{background:'linear-gradient(115deg,#13294b,#234976)',borderRadius:18,padding:'30px 32px',marginBottom:24,color:'white',position:'relative',overflow:'hidden'}},
      /*#__PURE__*/React.createElement("div",{style:{position:'absolute',width:280,height:280,border:'1px solid rgba(255,255,255,.12)',borderRadius:'50%',right:-60,top:-120,pointerEvents:'none'}}),
      /*#__PURE__*/React.createElement("div",{style:{fontSize:11,fontWeight:800,letterSpacing:'.13em',color:'#ff9f4a',marginBottom:10,textTransform:'uppercase'}},"IBM AI for Good Challenge \u00B7 UIUC"),
      /*#__PURE__*/React.createElement("h1",{style:{margin:'0 0 10px',fontSize:'clamp(24px,3.5vw,38px)',fontWeight:850,letterSpacing:'-.04em',lineHeight:1.1}},"EnviroTrap Nexus"),
      /*#__PURE__*/React.createElement("p",{style:{margin:'0 0 20px',fontSize:15,lineHeight:1.75,color:'#b8d0ea',maxWidth:580}},"A campus waste intelligence platform for the University of Illinois at Urbana\u2013Champaign \u2014 connecting collection records, waste audits, and AI-assisted analysis to help students and F&S personnel understand and improve campus waste outcomes."),
      /*#__PURE__*/React.createElement("div",{style:{display:'flex',gap:10,flexWrap:'wrap'}},
        /*#__PURE__*/React.createElement("button",{className:"btn",style:{background:'#ff5f05',color:'white',border:'none'},onClick:()=>{setWorkspace('student');setActive('map');}},"🎓 Student Experience →"),
        /*#__PURE__*/React.createElement("button",{className:"btn btn-secondary",style:{background:'rgba(255,255,255,.1)',border:'1px solid rgba(255,255,255,.25)',color:'white'},onClick:()=>{setWorkspace('fs');setActive('collection');}},"⚙️ F&S Operations →")
      )
    ),
    /*#__PURE__*/React.createElement("div",{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:14,marginBottom:20}},
      /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:18,borderLeft:'4px solid #dc2626'}},/*#__PURE__*/React.createElement("div",{style:{fontSize:11,fontWeight:800,letterSpacing:'.1em',color:'#dc2626',marginBottom:8,textTransform:'uppercase'}},"The Problem"),/*#__PURE__*/React.createElement("p",{style:{margin:0,fontSize:13,lineHeight:1.75,color:PAL.text}},"Campus waste information is fragmented across multiple systems. It is difficult to understand waste quantity, origin, composition, and opportunities for improvement \u2014 making data-driven sustainability action hard to coordinate.")),
      /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:18,borderLeft:'4px solid #2d6a4f'}},/*#__PURE__*/React.createElement("div",{style:{fontSize:11,fontWeight:800,letterSpacing:'.1em',color:'#2d6a4f',marginBottom:8,textTransform:'uppercase'}},"The Solution"),/*#__PURE__*/React.createElement("p",{style:{margin:0,fontSize:13,lineHeight:1.75,color:PAL.text}},"Nexus brings these information sources together in one place, clearly distinguishing what is known, what is estimated, and what requires further investigation \u2014 enabling responsible analysis and targeted action."))
    ),
    /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:18,marginBottom:20}},
      /*#__PURE__*/React.createElement("div",{style:{fontSize:13,fontWeight:700,color:PAL.navy,marginBottom:4}},"Three Levels of Waste Analysis"),
      /*#__PURE__*/React.createElement("div",{style:{fontSize:12,color:PAL.muted,marginBottom:14,lineHeight:1.6}},"Nexus distinguishes between analysis levels because weights recorded at the route level cannot be reliably assigned to individual buildings without additional evidence."),
      /*#__PURE__*/React.createElement("div",{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12}},
        [{label:'Building Level',color:'#2d6a4f',bg:'#f0fdf4',desc:'Identifiable waste sources with supporting evidence \u2014 e.g. a dedicated compactor, confirmed container assignment, or verified audit. Weights can be attributed to a specific building.'},{label:'Route Level',color:'#1e3a5f',bg:'#eff6ff',desc:'Shared collection routes where multiple buildings contribute to the same pickup. Individual building weights cannot be reliably separated without additional data.'},{label:'Campus Level',color:'#7c3aed',bg:'#f5f3ff',desc:'Aggregate waste generation, composition, and sustainability trends across all campus sites. The broadest view \u2014 appropriate for high-level benchmarking and goal setting.'}].map(({label,color,bg,desc})=>/*#__PURE__*/React.createElement("div",{key:label,style:{background:bg,borderRadius:10,padding:'14px 16px',border:`1px solid ${color}30`}},/*#__PURE__*/React.createElement("div",{style:{fontSize:12,fontWeight:800,color,marginBottom:6}},label),/*#__PURE__*/React.createElement("div",{style:{fontSize:12,color:PAL.text,lineHeight:1.65}},desc)))
      ),
      /*#__PURE__*/React.createElement("div",{style:{marginTop:12,padding:'8px 12px',background:'#fffbeb',borderRadius:7,fontSize:11,color:'#92400e',borderLeft:'3px solid #e9a825'}},/*#__PURE__*/React.createElement("strong",null,"Important:")," Route-level weights are never assigned to individual buildings without supporting evidence. Where data is unavailable, Nexus explains why rather than generating unsupported estimates.")
    ),
    /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:18,marginBottom:20}},
      /*#__PURE__*/React.createElement("div",{style:{fontSize:13,fontWeight:700,color:PAL.navy,marginBottom:4}},"Data Sources"),
      /*#__PURE__*/React.createElement("div",{style:{fontSize:12,color:PAL.muted,marginBottom:14}},"Nexus integrates campus waste data from multiple systems. Not all integrations are complete."),
      /*#__PURE__*/React.createElement("div",{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:10}},
        [{name:'K2 / LoadMan',status:'available',desc:'Collection quantity records. 79,533 historical records analyzed; 9,989 fully usable with RFID attribution.'},{name:'Waste Audits (Rego)',status:'available',desc:'Material composition and contamination data from manual audits. Demo audits included; operational integration pending.'},{name:'Driver Route Sheets',status:'planned',desc:'Building, route, dumpster, and container assignments. Would enable reliable route-level attribution.'},{name:'WTS Weight Tickets',status:'planned',desc:'Vehicle, material, location, and weight records from the transfer station.'},{name:'GFL Invoices & Rebates',status:'planned',desc:'Financial information: hauling costs, recycling rebates, and material recovery values.'},{name:'Computer Vision',status:'available',desc:'AI Scanner provides supplemental material observations using CLIP similarity scoring. Not a recyclability determination.'}].map(({name,status,desc})=>/*#__PURE__*/React.createElement("div",{key:name,className:"card",style:{padding:'10px 14px',background:status==='available'?'#f0fdf4':'#fafafa'}},/*#__PURE__*/React.createElement("div",{style:{display:'flex',alignItems:'center',gap:7,marginBottom:4}},/*#__PURE__*/React.createElement("span",{style:{fontSize:10,fontWeight:800,padding:'2px 7px',borderRadius:999,background:status==='available'?'#cce5d8':'#e5e7eb',color:status==='available'?'#1a3d30':'#6b7280'}},status==='available'?'\u2713 Available':'\u29E6 Planned'),/*#__PURE__*/React.createElement("span",{style:{fontSize:12,fontWeight:700,color:PAL.navy}},name)),/*#__PURE__*/React.createElement("div",{style:{fontSize:11,color:PAL.muted,lineHeight:1.6}},desc)))
      )
    ),
    /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:18,marginBottom:20,borderLeft:'4px solid #ff5f05',background:'#fff8f5'}},
      /*#__PURE__*/React.createElement("div",{style:{display:'flex',alignItems:'center',gap:8,marginBottom:8}},
        /*#__PURE__*/React.createElement("span",{style:{fontSize:10,fontWeight:800,background:'#ff5f05',color:'white',padding:'2px 8px',borderRadius:999,letterSpacing:'.06em'}},"PROPOSED PILOT"),
        /*#__PURE__*/React.createElement("div",{style:{fontSize:13,fontWeight:700,color:PAL.navy}},"Illini Union Compactor \u2014 Potential Initial Case Study")
      ),
      /*#__PURE__*/React.createElement("p",{style:{margin:'0 0 10px',fontSize:13,lineHeight:1.75,color:PAL.text}},"The Illini Union compactor may provide a uniquely identifiable waste source for a building-level analysis pilot. Because the compactor serves a single, known location, collection weights could potentially be linked directly to the building \u2014 enabling a building-level analysis rather than a route-level average."),
      /*#__PURE__*/React.createElement("div",{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:10,marginBottom:12}},
        [{step:'1',label:'Identifiable compactor',desc:'Illini Union compactor with known container ID or RFID.'},{step:'2',label:'K2 collection weights',desc:'LoadMan records linked to the specific container.'},{step:'3',label:'Rego composition audit',desc:'Targeted waste audit to determine material composition.'},{step:'4',label:'Building-level insights',desc:'Combined data enables source-level waste characterization.'}].map(({step,label,desc})=>/*#__PURE__*/React.createElement("div",{key:step,style:{background:'white',borderRadius:9,padding:'10px 12px',border:'1px solid #ffdac4'}},/*#__PURE__*/React.createElement("div",{style:{fontSize:11,fontWeight:800,color:'#ff5f05',marginBottom:4}},"Step "+step+": "+label),/*#__PURE__*/React.createElement("div",{style:{fontSize:11,color:PAL.muted,lineHeight:1.6}},desc)))
      ),
      /*#__PURE__*/React.createElement("div",{style:{padding:'8px 12px',background:'#fffbeb',borderRadius:7,fontSize:11,color:'#92400e',borderLeft:'3px solid #e9a825'}},/*#__PURE__*/React.createElement("strong",null,"Status:")," Proposed pilot \u2014 pending F&S approval and confirmed data access. No measurements or results have been fabricated. This represents a potential pathway to building-level analysis.")
    ),
    /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:18,marginBottom:20}},
      /*#__PURE__*/React.createElement("div",{style:{fontSize:13,fontWeight:700,color:PAL.navy,marginBottom:4}},"AI Capabilities"),
      /*#__PURE__*/React.createElement("div",{style:{fontSize:12,color:PAL.muted,marginBottom:14}},"Nexus uses AI to assist analysis. Each capability has defined limitations."),
      /*#__PURE__*/React.createElement("div",{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:10}},
        [{name:'Ask Nexus',desc:'Natural language Q&A over campus waste data. Answers are grounded in available records and clearly note data limitations. No unsupported claims.'},{name:'Attribution Engine',desc:'GPS nearest-centroid (84.8% top-1) and RFID lookup (100% when present) for building attribution. Confidence and provenance labels on every prediction.'},{name:'AI Scanner',desc:'CLIP ViT-B/32 similarity scores for photo-based material classification. Scores indicate visual similarity \u2014 not recyclability. Requires human verification.'},{name:'RFID/GPS Engine',desc:'Three-tier system: RFID lookup \u2192 GPS centroid \u2192 abstain. Preserves full provenance. Will not assign attribution without sufficient evidence.'}].map(({name,desc})=>/*#__PURE__*/React.createElement("div",{key:name,className:"card",style:{padding:'10px 14px',background:'#f0f4ff'}},/*#__PURE__*/React.createElement("div",{style:{display:'flex',alignItems:'center',gap:7,marginBottom:4}},/*#__PURE__*/React.createElement("span",{style:{fontSize:9,fontWeight:800,background:PAL.navyLight,color:'white',padding:'2px 6px',borderRadius:999}},"AI"),/*#__PURE__*/React.createElement("span",{style:{fontSize:12,fontWeight:700,color:PAL.navy}},name)),/*#__PURE__*/React.createElement("div",{style:{fontSize:11,color:PAL.muted,lineHeight:1.6}},desc)))
      ),
      /*#__PURE__*/React.createElement("div",{style:{marginTop:12,padding:'8px 12px',background:'#f3f4f6',borderRadius:7,fontSize:11,color:PAL.muted}},/*#__PURE__*/React.createElement("strong",null,"Accuracy claims:")," GPS top-1 accuracy (84.8%) is from an 80/20 held-out test on historical LoadMan records. RFID accuracy (100%) applies only to the 179 mapped containers. Classification accuracy for the AI Scanner has not been independently validated.")
    ),
    /*#__PURE__*/React.createElement("div",{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:14,marginBottom:20}},
      [{label:'For Students',icon:'\uD83C\uDF93',desc:'Understand where your campus waste goes. Explore collection records, learn about material composition, and see what sustainable action looks like at UIUC.',action:'Campus Map',page:'map',ws:'student'},{label:'For F&S Personnel',icon:'\u2699\uFE0F',desc:'Log collection events, track routes and containers, manage waste audits, and access operational analytics \u2014 all from one platform.',action:'Collection Log',page:'collection',ws:'fs'},{label:'For Researchers',icon:'\uD83D\uDD2C',desc:'Analyze historical LoadMan records, explore attribution model performance, review data pipeline quality gates, and query the dataset with Ask Nexus.',action:'Waste Explorer',page:'overview',ws:'fs'}].map(({label,icon,desc,action,page,ws})=>/*#__PURE__*/React.createElement("div",{key:label,className:"card",style:{padding:18,background:'white'}},/*#__PURE__*/React.createElement("div",{style:{fontSize:24,marginBottom:8}},icon),/*#__PURE__*/React.createElement("div",{style:{fontSize:13,fontWeight:700,color:PAL.navy,marginBottom:6}},label),/*#__PURE__*/React.createElement("div",{style:{fontSize:12,color:PAL.muted,lineHeight:1.65,marginBottom:14}},desc),/*#__PURE__*/React.createElement("button",{className:"btn btn-primary btn-sm",onClick:()=>{setWorkspace(ws);setActive(page);}},action+" \u2192")))
    ),
    /*#__PURE__*/React.createElement("div",{className:"card",style:{padding:16,marginBottom:8,background:'#f8f5ee',border:`1px solid ${PAL.border}`}},
      /*#__PURE__*/React.createElement("div",{style:{fontSize:12,fontWeight:700,color:PAL.navy,marginBottom:10}},"The Waste Intelligence Chain"),
      /*#__PURE__*/React.createElement("div",{style:{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}},
        ['Collection quantity','Source attribution','Waste composition','Actionable insights'].map((step,i,arr)=>/*#__PURE__*/React.createElement(React.Fragment,{key:step},/*#__PURE__*/React.createElement("div",{style:{background:'white',borderRadius:8,padding:'7px 12px',fontSize:12,fontWeight:600,color:PAL.navy,border:`1px solid ${PAL.border}`}},step),i<arr.length-1&&/*#__PURE__*/React.createElement("span",{style:{color:PAL.amber,fontWeight:800,fontSize:16}},"\u2192")))
      ),
      /*#__PURE__*/React.createElement("div",{style:{marginTop:10,fontSize:11,color:PAL.muted}},"Waste Audits complement collection records by revealing material composition \u2014 enabling the transition from quantity data to quality insights.")
    )
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
function App() {
  const [active, setPage] = useState('home');
  const [building, setBuilding] = useState(null);
  const [workspace, setWorkspace] = useState('student');
  function setActive(page) {
    setBuilding(null);
    setPage(page);
  }
  function openBuilding(name) {
    setBuilding(name);
    setPage('buildings');
  }
  const [collapsed, setCollapsed] = useState(false);
  const PAGES = {
    home: /*#__PURE__*/React.createElement(NexusHome, {setActive, setWorkspace}),
    map: /*#__PURE__*/React.createElement(CampusMap, {setActive, onOpenBuilding: openBuilding}),
    overview: /*#__PURE__*/React.createElement(Overview, {setActive}),
    attribution: /*#__PURE__*/React.createElement(AttributionEngineUI, {setActive}),
    pipeline: /*#__PURE__*/React.createElement(DataPipeline, null),
    nexus: /*#__PURE__*/React.createElement(AskNexus, null),
    collection: /*#__PURE__*/React.createElement(CollectionLog, null),
    buildings: /*#__PURE__*/React.createElement(BuildingDashboard, {key: building, initialBuilding: building}),
    audits: /*#__PURE__*/React.createElement(WasteAudits, null),
    insights: /*#__PURE__*/React.createElement(InsightsEngine, null),
    interventions: /*#__PURE__*/React.createElement(Interventions, null),
    reports: /*#__PURE__*/React.createElement(Reports, null),
    settings: /*#__PURE__*/React.createElement(Settings, null),
    scanner: /*#__PURE__*/React.createElement(AIScannerModule, null)
  };
  return /*#__PURE__*/React.createElement("div", {style:{display:'flex',flexDirection:'column',minHeight:'100vh'}},
    /*#__PURE__*/React.createElement(DemoBanner, null),
    /*#__PURE__*/React.createElement("div", {className:"app-layout"},
      /*#__PURE__*/React.createElement(Sidebar, {active,setActive,workspace,setWorkspace,collapsed,setCollapsed}),
      /*#__PURE__*/React.createElement("main", {className:"app-main"}, PAGES[active]||null)
    )
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
