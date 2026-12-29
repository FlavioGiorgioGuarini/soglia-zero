// Stage directions, in seconds from the original AAC transport. The three
// backing parts share the line being sung, never a delayed echo of the lead.
export type Entry=readonly [number,number,string,string,string]
export const choir:Record<number,readonly Entry[]>={
  1:[
    [74.44,94.6,'manager','edo','band'],
    [149.9,169.8,'manager','edo','band'],
    [174.52,200.14,'manager','edo','band']
  ],
  2:[
    [84.56,93.46,'idea','frog','yanuhk'],
    [158.6,182.06,'idea','frog','yanuhk']
  ],
  3:[
    [95.44,128.6,'idea','frog','band'],
    [188.48,192.16,'idea','frog','band'],
    [196.26,199.8,'idea','frog','band'],
    [203.85,250.08,'idea','frog','band'],
    [253,282.94,'idea','frog','band']
  ],
  4:[
    [81.22,102.68,'frog','idea','pettinati'],
    [146.8,168.56,'frog','idea','pettinati'],
    [212.24,235.62,'frog','idea','pettinati']
  ],
  5:[
    [57.44,78.76,'silvano','vanessa','idea'],
    [117.54,138.72,'silvano','vanessa','idea'],
    [177.5,179,'silvano','vanessa','idea'],
    [187.56,219.02,'silvano','vanessa','idea']
  ],
  6:[
    [33.55,92.76,'captain','frog','idea'],
    [118.65,148.04,'captain','frog','idea'],
    [195.92,225.96,'captain','frog','idea']
  ],
  7:[
    [21.18,41.22,'soldier','idea','frog'],
    [82.48,102.4,'soldier','idea','frog'],
    [153.68,175.12,'smalltar','idea','frog'],
    [195.56,196.64,'smalltar','idea','frog'],
    [205.72,206.76,'smalltar','idea','frog'],
    [215.94,217.1,'smalltar','idea','frog']
  ],
  8:[
    [75.76,108.3,'carlo','friend','idea'],
    [164.18,215.08,'yanuhk','frog','idea'],
    [264.42,290.82,'yanuhk','frog','idea']
  ],
  9:[
    [0,21.32,'yanuhk','idea','frog'],
    [60.16,81.68,'yanuhk','idea','frog'],
    [140.16,175.8,'yanuhk','idea','frog'],
    [190.56,192.36,'yanuhk','idea','frog'],
    [200.36,204.56,'yanuhk','idea','frog'],
    [215.16,226.1,'yanuhk','idea','frog']
  ],
  10:[
    [72.72,98.56,'smalltar','idea','frog'],
    [179.4,205.24,'smalltar','idea','frog'],
    [214.96,245.06,'smalltar','idea','tadpole']
  ],
  11:[
    [107.9,128.1,'runner','guideorb','debut'],
    [134.44,141,'runner','guideorb','debut'],
    [172.44,223.86,'ward','guideorb','debut']
  ],
  12:[
    [61.64,104.6,'edo','idea','smalltar'],
    [144.6,185.9,'edo','idea','smalltar'],
    [268.44,288.8,'edo','idea','smalltar']
  ],
  13:[
    [107.6,196.68,'castaway','idea','tadpole'],
    [210.16,242.34,'castaway','idea','tadpole'],
    [271.8,288.8,'castaway','idea','tadpole']
  ],
  14:[
    [68,76.9,'empedocle','band','responder'],
    [79.14,95.3,'empedocle','band','responder'],
    [146.3,166.02,'empedocle','band','publisher'],
    [167.8,210.08,'empedocle','band','publisher'],
    [210.08,254.9,'yanuhk','household','empedocle']
  ]
}
export const players:Record<string,string>={
  capa:'Caparezza',manager:'Responsabile del backstage',edo:'Edo',band:'Musicista della band',
  frog:'Magmarana',idea:'Idea',yanuhk:'Yanùhk',darktar:'Darktar',pettinati:'Giacomo Pettinati',
  silvano:'Silvano',vanessa:'Vanessa',captain:'Capitan Fumetto',president:'Presidente',soldier:'Soldato matita',
  smalltar:'Piccolo Darktar',fan:'Lettore nella cella',carlo:'Carlo',friend:'Amica di Carlo',adept:'Adepto',
  pater:'Pater',blond:'Il Biondo',crew:'Tecnico del palco',tadpole:'Magmarana girino',
  infant:'Michele bambino',runner:'Michele ragazzo',debut:'Michele agli esordi',ward:'Medico da campo',
  guideorb:'Luce guida',ozmoroth:'Ozmoroth',responder:'Dottoressa del festival',castaway:'Naufrago',
  empedocle:'Empedocle (Edo)',publisher:'Editore',household:'Compagna di Yanùhk e figlio'
}
export const realId=(id:string)=>id==='magmarana'?'frog':id==='terra'?'capa':id
export const lineups=(n:number,t:number)=>choir[n]?.find(([start,end])=>t>=start&&t<end)
