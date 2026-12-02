// Two-position diagrams complement the written instructions and video.
const poses = {
 'movilidad-sentada': {label:'Hombros relajados y movimiento suave hacia atrás',action:'M78 59 Q69 48 78 39 M74 41 L78 38 L82 41'},
 'tobillos-sentada': {label:'Punta del pie hacia arriba y hacia abajo',leg:'M88 96 L111 104 L119 137 L136 126',action:'M142 129 Q148 141 140 151 M138 146 L140 151 L146 150'},
 'apertura-pecho': {label:'Brazos que se abren a los lados con el tronco erguido',arm:'M83 58 L62 74 L46 68 M83 58 L104 74 L120 68',action:'M57 56 L46 56 L50 52 M109 56 L120 56 L116 52'},
 'rodilla-sentada': {label:'Rodilla que se estira un poco y vuelve a flexionarse',leg:'M88 96 L111 104 L140 131 L152 131',action:'M127 139 Q140 145 146 136 M141 137 L146 135 L148 140'},
 'marcha-cadera': {label:'Una rodilla se eleva ligeramente y vuelve al suelo',leg:'M88 96 L114 88 L127 122 L140 122',action:'M122 91 L122 73 M118 78 L122 73 L126 78'},
 'talones-sentada': {label:'Talón elevado con la punta del pie apoyada',leg:'M88 96 L111 104 L119 136 L135 148',action:'M111 143 L111 132 M107 136 L111 131 L115 136'},
 'giro-sentado': {label:'El pecho gira suavemente y los pies quedan apoyados',action:'M61 69 Q83 89 106 69 M100 70 L107 68 L104 76'},
};

export default function SeatedMovementDiagram({movementId}) {
 const pose=poses[movementId];
 if(!pose)return null;
 return <svg viewBox="0 0 170 166" role="img" aria-label={pose.label} style={{display:'block',width:'100%',maxWidth:'15rem',margin:'0.75rem auto'}}>
  <rect x="1" y="1" width="168" height="164" rx="14" fill="#eaf7ed"/>
  <path d="M37 151 H152 M58 148 V102 H106 V148 M58 102 V56" fill="none" stroke="#698477" strokeWidth="4" strokeLinecap="round"/>
  <circle cx="83" cy="39" r="10" fill="#235440"/>
  <path d="M83 53 L88 96 M88 96 L108 105 L114 148 H132" fill="none" stroke="#235440" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
  <path d={pose.arm||'M83 58 L88 80 L105 92'} fill="none" stroke="#235440" strokeWidth="5" strokeLinecap="round"/>
  {pose.leg&&<path d={pose.leg} fill="none" stroke="#158058" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>}
  <path d={pose.action} fill="none" stroke="#a34816" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>;
}
