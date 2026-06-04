// ════════════════════════════════════════════════════════════════════
//  MUNDIAL 2026 — datos reales + lógica pura (sin React, sin red)
//  Fuente del calendario: sorteo FIFA 5-dic-2025 + repechaje 31-mar-2026
// ════════════════════════════════════════════════════════════════════

// ── Selecciones (id → nombre, bandera, grupo, ranking FIFA, colores) ──
export const TEAMS = {
  mx:{name:"México",flag:"mx",group:"A",rank:15,c1:"#00A05A",c2:"#CE1126"},
  kr:{name:"Corea del Sur",flag:"kr",group:"A",rank:25,c1:"#2D6BD4",c2:"#C60C30"},
  cz:{name:"Chequia",flag:"cz",group:"A",rank:41,c1:"#3A6EC4",c2:"#D7141A"},
  za:{name:"Sudáfrica",flag:"za",group:"A",rank:60,c1:"#11A14B",c2:"#FFB915"},
  ch:{name:"Suiza",flag:"ch",group:"B",rank:19,c1:"#E63329",c2:"#F2F2F2"},
  ca:{name:"Canadá",flag:"ca",group:"B",rank:30,c1:"#E63329",c2:"#F2F2F2"},
  qa:{name:"Catar",flag:"qa",group:"B",rank:55,c1:"#A6285A",c2:"#F2F2F2"},
  ba:{name:"Bosnia y H.",flag:"ba",group:"B",rank:90,c1:"#FFD500",c2:"#0050A4"},
  br:{name:"Brasil",flag:"br",group:"C",rank:6,c1:"#FFDF00",c2:"#009C3B"},
  ma:{name:"Marruecos",flag:"ma",group:"C",rank:8,c1:"#E02835",c2:"#0E8A47"},
  sct:{name:"Escocia",flag:"gb-sct",group:"C",rank:43,c1:"#4C8FD1",c2:"#F2F2F2"},
  ht:{name:"Haití",flag:"ht",group:"C",rank:100,c1:"#2A50D4",c2:"#D21034"},
  us:{name:"Estados Unidos",flag:"us",group:"D",rank:16,c1:"#3C5BC4",c2:"#C8334A"},
  tr:{name:"Turquía",flag:"tr",group:"D",rank:22,c1:"#E63329",c2:"#F2F2F2"},
  au:{name:"Australia",flag:"au",group:"D",rank:27,c1:"#1AA653",c2:"#FFCD00"},
  py:{name:"Paraguay",flag:"py",group:"D",rank:40,c1:"#E02835",c2:"#2A50D4"},
  de:{name:"Alemania",flag:"de",group:"E",rank:10,c1:"#FFCE00",c2:"#DD0000"},
  ec:{name:"Ecuador",flag:"ec",group:"E",rank:23,c1:"#FFDD00",c2:"#0E4D9C"},
  ci:{name:"Costa de Marfil",flag:"ci",group:"E",rank:34,c1:"#FF8A1E",c2:"#0E9E60"},
  cw:{name:"Curazao",flag:"cw",group:"E",rank:82,c1:"#2A50D4",c2:"#F9D90F"},
  nl:{name:"Países Bajos",flag:"nl",group:"F",rank:7,c1:"#FF7A1A",c2:"#21468B"},
  jp:{name:"Japón",flag:"jp",group:"F",rank:18,c1:"#E0263C",c2:"#F2F2F2"},
  se:{name:"Suecia",flag:"se",group:"F",rank:38,c1:"#2D7DC4",c2:"#FECC00"},
  tn:{name:"Túnez",flag:"tn",group:"F",rank:44,c1:"#E63329",c2:"#F2F2F2"},
  be:{name:"Bélgica",flag:"be",group:"G",rank:9,c1:"#FAE042",c2:"#ED2939"},
  ir:{name:"Irán",flag:"ir",group:"G",rank:21,c1:"#1FA84A",c2:"#DA0000"},
  eg:{name:"Egipto",flag:"eg",group:"G",rank:29,c1:"#E0263C",c2:"#D4AF37"},
  nz:{name:"Nueva Zelanda",flag:"nz",group:"G",rank:85,c1:"#2A50D4",c2:"#CC142B"},
  es:{name:"España",flag:"es",group:"H",rank:2,c1:"#E02835",c2:"#FFC400"},
  uy:{name:"Uruguay",flag:"uy",group:"H",rank:17,c1:"#2A6BD4",c2:"#FCD116"},
  sa:{name:"Arabia Saudita",flag:"sa",group:"H",rank:61,c1:"#0E8A47",c2:"#F2F2F2"},
  cv:{name:"Cabo Verde",flag:"cv",group:"H",rank:69,c1:"#2A50D4",c2:"#E0263C"},
  fr:{name:"Francia",flag:"fr",group:"I",rank:1,c1:"#2A6BD4",c2:"#EF4135"},
  sn:{name:"Senegal",flag:"sn",group:"I",rank:14,c1:"#1AA653",c2:"#FDEF42"},
  no:{name:"Noruega",flag:"no",group:"I",rank:31,c1:"#E0263C",c2:"#2A50D4"},
  iq:{name:"Irak",flag:"iq",group:"I",rank:57,c1:"#E0263C",c2:"#0E8A47"},
  ar:{name:"Argentina",flag:"ar",group:"J",rank:3,c1:"#74ACDF",c2:"#F2F2F2"},
  at:{name:"Austria",flag:"at",group:"J",rank:24,c1:"#E63329",c2:"#F2F2F2"},
  dz:{name:"Argelia",flag:"dz",group:"J",rank:28,c1:"#1AA653",c2:"#E0263C"},
  jo:{name:"Jordania",flag:"jo",group:"J",rank:63,c1:"#E0263C",c2:"#0E8A47"},
  pt:{name:"Portugal",flag:"pt",group:"K",rank:5,c1:"#1AA653",c2:"#E0263C"},
  co:{name:"Colombia",flag:"co",group:"K",rank:13,c1:"#FCD116",c2:"#2A50D4"},
  cd:{name:"RD del Congo",flag:"cd",group:"K",rank:46,c1:"#2A8BE5",c2:"#F7D618"},
  uz:{name:"Uzbekistán",flag:"uz",group:"K",rank:50,c1:"#19A9C4",c2:"#1EB53A"},
  eng:{name:"Inglaterra",flag:"gb-eng",group:"L",rank:4,c1:"#E0263C",c2:"#F2F2F2"},
  hr:{name:"Croacia",flag:"hr",group:"L",rank:11,c1:"#E0263C",c2:"#2A50D4"},
  pa:{name:"Panamá",flag:"pa",group:"L",rank:33,c1:"#2A6BD4",c2:"#D21034"},
  gh:{name:"Ghana",flag:"gh",group:"L",rank:74,c1:"#FCD116",c2:"#CE1126"},
};

export const GROUP_LETTERS = ["A","B","C","D","E","F","G","H","I","J","K","L"];

// ── Sedes (offset UTC en jun/jul 2026; México sin horario de verano) ──
export const VENUES = {
  azteca:{name:"Estadio Azteca, Ciudad de México",utc:-6},
  akron:{name:"Estadio Akron, Guadalajara",utc:-6},
  bbva:{name:"Estadio BBVA, Monterrey",utc:-6},
  bmo:{name:"BMO Field, Toronto",utc:-4},
  sofi:{name:"SoFi Stadium, Los Ángeles",utc:-7},
  gillette:{name:"Gillette Stadium, Boston",utc:-4},
  bcplace:{name:"BC Place, Vancouver",utc:-7},
  metlife:{name:"MetLife Stadium, Nueva York/NJ",utc:-4},
  levis:{name:"Levi's Stadium, San Francisco",utc:-7},
  lincoln:{name:"Lincoln Financial Field, Filadelfia",utc:-4},
  nrg:{name:"NRG Stadium, Houston",utc:-5},
  att:{name:"AT&T Stadium, Dallas",utc:-5},
  hardrock:{name:"Hard Rock Stadium, Miami",utc:-4},
  mercedes:{name:"Mercedes-Benz Stadium, Atlanta",utc:-4},
  arrowhead:{name:"Arrowhead Stadium, Kansas City",utc:-5},
  lumen:{name:"Lumen Field, Seattle",utc:-7},
};

// ── 104 partidos. Grupos (1-72): equipos reales. Eliminatoria (73-104): etiquetas.
//    d = fecha, t = hora LOCAL del estadio, v = sede.
const G = (no,group,h,a,v,d,t)=>({no,stage:"group",group,h,a,v,d,t});
const K = (no,stage,hl,al,v,d,t)=>({no,stage,hl,al,v,d,t});

export const MATCHES = [
  G(1,"A","mx","za","azteca","2026-06-11","13:00"),  G(2,"A","kr","cz","akron","2026-06-11","20:00"),
  G(3,"B","ca","ba","bmo","2026-06-12","15:00"),     G(4,"D","us","py","sofi","2026-06-12","18:00"),
  G(5,"C","ht","sct","gillette","2026-06-13","21:00"),G(6,"D","au","tr","bcplace","2026-06-13","21:00"),
  G(7,"C","br","ma","metlife","2026-06-13","18:00"), G(8,"B","qa","ch","levis","2026-06-13","12:00"),
  G(9,"E","ci","ec","lincoln","2026-06-14","19:00"), G(10,"E","de","cw","nrg","2026-06-14","12:00"),
  G(11,"F","nl","jp","att","2026-06-14","15:00"),    G(12,"F","se","tn","bbva","2026-06-14","20:00"),
  G(13,"H","sa","uy","hardrock","2026-06-15","18:00"),G(14,"H","es","cv","mercedes","2026-06-15","12:00"),
  G(15,"G","ir","nz","sofi","2026-06-15","18:00"),   G(16,"G","be","eg","lumen","2026-06-15","12:00"),
  G(17,"I","fr","sn","metlife","2026-06-16","15:00"),G(18,"I","iq","no","gillette","2026-06-16","18:00"),
  G(19,"J","ar","dz","arrowhead","2026-06-16","20:00"),G(20,"J","at","jo","levis","2026-06-16","21:00"),
  G(21,"L","gh","pa","bmo","2026-06-17","19:00"),    G(22,"L","eng","hr","att","2026-06-17","15:00"),
  G(23,"K","pt","cd","nrg","2026-06-17","12:00"),    G(24,"K","uz","co","azteca","2026-06-17","20:00"),
  G(25,"A","cz","za","mercedes","2026-06-18","12:00"),G(26,"B","ch","ba","sofi","2026-06-18","12:00"),
  G(27,"B","ca","qa","bcplace","2026-06-18","15:00"),G(28,"A","mx","kr","akron","2026-06-18","19:00"),
  G(29,"C","br","ht","lincoln","2026-06-19","21:00"),G(30,"C","sct","ma","gillette","2026-06-19","18:00"),
  G(31,"D","tr","py","levis","2026-06-19","20:00"),  G(32,"D","us","au","lumen","2026-06-19","12:00"),
  G(33,"E","de","ci","bmo","2026-06-20","16:00"),    G(34,"E","ec","cw","arrowhead","2026-06-20","19:00"),
  G(35,"F","nl","se","nrg","2026-06-20","12:00"),    G(36,"F","tn","jp","bbva","2026-06-20","22:00"),
  G(37,"H","uy","cv","hardrock","2026-06-21","18:00"),G(38,"H","es","sa","mercedes","2026-06-21","12:00"),
  G(39,"G","be","ir","sofi","2026-06-21","12:00"),   G(40,"G","nz","eg","bcplace","2026-06-21","18:00"),
  G(41,"I","no","sn","metlife","2026-06-22","20:00"),G(42,"I","fr","iq","lincoln","2026-06-22","17:00"),
  G(43,"J","ar","at","att","2026-06-22","12:00"),    G(44,"J","jo","dz","levis","2026-06-22","20:00"),
  G(45,"L","eng","gh","gillette","2026-06-23","16:00"),G(46,"L","pa","hr","bmo","2026-06-23","19:00"),
  G(47,"K","pt","uz","nrg","2026-06-23","12:00"),    G(48,"K","co","cd","akron","2026-06-23","20:00"),
  G(49,"C","sct","br","hardrock","2026-06-24","18:00"),G(50,"C","ma","ht","mercedes","2026-06-24","18:00"),
  G(51,"B","ch","ca","bcplace","2026-06-24","12:00"),G(52,"B","ba","qa","lumen","2026-06-24","12:00"),
  G(53,"A","cz","mx","azteca","2026-06-24","19:00"), G(54,"A","za","kr","bbva","2026-06-24","19:00"),
  G(55,"E","cw","ci","lincoln","2026-06-25","16:00"),G(56,"E","ec","de","metlife","2026-06-25","16:00"),
  G(57,"F","jp","se","att","2026-06-25","18:00"),    G(58,"F","tn","nl","arrowhead","2026-06-25","18:00"),
  G(59,"D","tr","us","sofi","2026-06-25","19:00"),   G(60,"D","py","au","levis","2026-06-25","19:00"),
  G(61,"I","no","fr","gillette","2026-06-26","15:00"),G(62,"I","sn","iq","bmo","2026-06-26","15:00"),
  G(63,"G","eg","ir","lumen","2026-06-26","20:00"),  G(64,"G","nz","be","bcplace","2026-06-26","20:00"),
  G(65,"H","cv","sa","nrg","2026-06-26","19:00"),    G(66,"H","uy","es","akron","2026-06-26","18:00"),
  G(67,"L","pa","eng","metlife","2026-06-27","17:00"),G(68,"L","hr","gh","lincoln","2026-06-27","17:00"),
  G(69,"J","dz","at","arrowhead","2026-06-27","21:00"),G(70,"J","jo","ar","att","2026-06-27","21:00"),
  G(71,"K","co","pt","hardrock","2026-06-27","19:30"),G(72,"K","cd","uz","mercedes","2026-06-27","19:30"),
  // ── Ronda de 32 ──
  K(73,"r32","2º A","2º B","sofi","2026-06-28","12:00"),
  K(74,"r32","1º E","3º (A/B/C/D/F)","gillette","2026-06-29","16:30"),
  K(75,"r32","1º F","2º C","bbva","2026-06-29","19:00"),
  K(76,"r32","1º C","2º F","nrg","2026-06-29","12:00"),
  K(77,"r32","1º I","3º (C/D/F/G/H)","metlife","2026-06-30","17:00"),
  K(78,"r32","2º E","2º I","att","2026-06-30","12:00"),
  K(79,"r32","1º A","3º (C/E/F/H/I)","azteca","2026-06-30","19:00"),
  K(80,"r32","1º L","3º (E/H/I/J/K)","mercedes","2026-07-01","12:00"),
  K(81,"r32","1º D","3º (B/E/F/I/J)","levis","2026-07-01","17:00"),
  K(82,"r32","1º G","3º (A/E/H/I/J)","lumen","2026-07-01","13:00"),
  K(83,"r32","2º K","2º L","bmo","2026-07-02","19:00"),
  K(84,"r32","1º H","2º J","sofi","2026-07-02","12:00"),
  K(85,"r32","1º B","3º (E/F/G/I/J)","bcplace","2026-07-02","20:00"),
  K(86,"r32","1º J","2º H","hardrock","2026-07-03","18:00"),
  K(87,"r32","1º K","3º (D/E/I/J/L)","arrowhead","2026-07-03","20:30"),
  K(88,"r32","2º D","2º G","att","2026-07-03","13:00"),
  // ── Octavos ──
  K(89,"r16","Gan. M74","Gan. M77","lincoln","2026-07-04","17:00"),
  K(90,"r16","Gan. M73","Gan. M75","nrg","2026-07-04","12:00"),
  K(91,"r16","Gan. M76","Gan. M78","metlife","2026-07-05","16:00"),
  K(92,"r16","Gan. M79","Gan. M80","azteca","2026-07-05","18:00"),
  K(93,"r16","Gan. M83","Gan. M84","att","2026-07-06","14:00"),
  K(94,"r16","Gan. M81","Gan. M82","lumen","2026-07-06","17:00"),
  K(95,"r16","Gan. M86","Gan. M88","mercedes","2026-07-07","12:00"),
  K(96,"r16","Gan. M85","Gan. M87","bcplace","2026-07-07","13:00"),
  // ── Cuartos ──
  K(97,"qf","Gan. M89","Gan. M90","gillette","2026-07-09","16:00"),
  K(98,"qf","Gan. M93","Gan. M94","sofi","2026-07-10","12:00"),
  K(99,"qf","Gan. M91","Gan. M92","hardrock","2026-07-11","17:00"),
  K(100,"qf","Gan. M95","Gan. M96","arrowhead","2026-07-11","20:00"),
  // ── Semifinales ──
  K(101,"sf","Gan. M97","Gan. M98","att","2026-07-14","14:00"),
  K(102,"sf","Gan. M99","Gan. M100","mercedes","2026-07-15","15:00"),
  // ── 3er puesto y Final ──
  K(103,"third","Perd. M101","Perd. M102","hardrock","2026-07-18","17:00"),
  K(104,"final","Gan. M101","Gan. M102","metlife","2026-07-19","15:00"),
];
export const MATCH_BY_NO = Object.fromEntries(MATCHES.map(m=>[m.no,m]));

// ════════════════════ HORA (todo a Costa Rica, UTC-6 fijo) ════════════════════
const CR_OFFSET = -6;
export function kickoffUTCms(m){
  const v = VENUES[m.v];
  const [Y,Mo,D] = m.d.split("-").map(Number);
  const [h,mi]   = m.t.split(":").map(Number);
  return Date.UTC(Y, Mo-1, D, h - v.utc, mi); // UTC = horaLocal - offsetSede
}
const MES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
export function fmtCR(m){
  const d = new Date(kickoffUTCms(m) + CR_OFFSET*3600000); // pared CR
  const hh = String(d.getUTCHours()).padStart(2,"0");
  const mm = String(d.getUTCMinutes()).padStart(2,"0");
  return `${d.getUTCDate()} ${MES[d.getUTCMonth()]} · ${hh}:${mm}`;
}
export function fmtDayCR(m){
  const d = new Date(kickoffUTCms(m) + CR_OFFSET*3600000);
  return `${d.getUTCDate()} ${MES[d.getUTCMonth()]}`;
}
export const isLocked = (m, now=Date.now()) => now >= kickoffUTCms(m);

// ════════════════════ STANDINGS DE GRUPO ════════════════════
export const teamsOfGroup = g =>
  Object.keys(TEAMS).filter(id=>TEAMS[id].group===g).sort((a,b)=>TEAMS[a].rank-TEAMS[b].rank);
const groupMatches = g => MATCHES.filter(m=>m.stage==="group"&&m.group===g);

// results: { [matchNo]: {h,a,pen?} }
export function standingsFor(group, results){
  const ids = teamsOfGroup(group);
  const row = {};
  ids.forEach(id=>row[id]={id,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0});
  groupMatches(group).forEach(m=>{
    const s = results[m.no]; if(!s) return;
    const {h,a} = s;
    row[m.h].pj++; row[m.a].pj++;
    row[m.h].gf+=h; row[m.h].gc+=a; row[m.a].gf+=a; row[m.a].gc+=h;
    if(h>a){row[m.h].g++;row[m.a].p++;row[m.h].pts+=3;}
    else if(h<a){row[m.a].g++;row[m.h].p++;row[m.a].pts+=3;}
    else{row[m.h].e++;row[m.a].e++;row[m.h].pts++;row[m.a].pts++;}
  });
  return Object.values(row).sort((x,y)=>
    y.pts-x.pts || (y.gf-y.gc)-(x.gf-x.gc) || y.gf-x.gf ||
    TEAMS[x.id].name.localeCompare(TEAMS[y.id].name));
}

// ════════════════════ BRACKET (oficial 2026) ════════════════════
const TP_SLOTS = [
  {m:74,set:["A","B","C","D","F"]},{m:77,set:["C","D","F","G","H"]},
  {m:79,set:["C","E","F","H","I"]},{m:80,set:["E","H","I","J","K"]},
  {m:81,set:["B","E","F","I","J"]},{m:82,set:["A","E","H","I","J"]},
  {m:85,set:["E","F","G","I","J"]},{m:87,set:["D","E","I","J","L"]},
];
function assignThirds(qual){
  const res={},used={};
  const order=[...TP_SLOTS].sort((a,b)=>
    a.set.filter(g=>qual.includes(g)).length - b.set.filter(g=>qual.includes(g)).length);
  function bt(i){
    if(i===order.length) return true;
    for(const g of order[i].set){
      if(qual.includes(g)&&!used[g]){
        used[g]=true; res[order[i].m]=g;
        if(bt(i+1)) return true;
        used[g]=false; delete res[order[i].m];
      }
    }
    return false;
  }
  return bt(0)?res:null;
}
// Devuelve { P: {matchNo:[homeId,awayId]}, champion }
export function resolveBracket(results){
  const winners={},runners={},thirds={}; let allDone=true;
  GROUP_LETTERS.forEach(g=>{
    const done = groupMatches(g).every(m=>results[m.no]);
    const s = standingsFor(g,results);
    if(done){winners[g]=s[0].id;runners[g]=s[1].id;thirds[g]={...s[2],gr:g};}
    else allDone=false;
  });
  const tp={};
  if(allDone){
    const ranked = GROUP_LETTERS.map(g=>thirds[g]).sort((a,b)=>
      b.pts-a.pts || (b.gf-b.gc)-(a.gf-a.gc) || b.gf-a.gf || a.gr.localeCompare(b.gr));
    const qual = ranked.slice(0,8).map(t=>t.gr);
    const map = assignThirds(qual);
    if(map) Object.entries(map).forEach(([m,g])=>tp[m]=thirds[g].id);
  }
  const T=m=>tp[m]||null;
  const P={};
  P[73]=[runners.A,runners.B]; P[74]=[winners.E,T(74)]; P[75]=[winners.F,runners.C]; P[76]=[winners.C,runners.F];
  P[77]=[winners.I,T(77)]; P[78]=[runners.E,runners.I]; P[79]=[winners.A,T(79)]; P[80]=[winners.L,T(80)];
  P[81]=[winners.D,T(81)]; P[82]=[winners.G,T(82)]; P[83]=[runners.K,runners.L]; P[84]=[winners.H,runners.J];
  P[85]=[winners.B,T(85)]; P[86]=[winners.J,runners.H]; P[87]=[winners.K,T(87)]; P[88]=[runners.D,runners.G];
  const out=n=>{
    const p=P[n]; if(!p||!p[0]||!p[1]) return {w:null,l:null};
    const s=results[n]; if(!s) return {w:null,l:null};
    if(s.h>s.a) return {w:p[0],l:p[1]};
    if(s.a>s.h) return {w:p[1],l:p[0]};
    if(s.pen==="h") return {w:p[0],l:p[1]};
    if(s.pen==="a") return {w:p[1],l:p[0]};
    return {w:null,l:null};
  };
  const W=n=>out(n).w, L=n=>out(n).l;
  P[89]=[W(74),W(77)]; P[90]=[W(73),W(75)]; P[91]=[W(76),W(78)]; P[92]=[W(79),W(80)];
  P[93]=[W(83),W(84)]; P[94]=[W(81),W(82)]; P[95]=[W(86),W(88)]; P[96]=[W(85),W(87)];
  P[97]=[W(89),W(90)]; P[98]=[W(93),W(94)]; P[99]=[W(91),W(92)]; P[100]=[W(95),W(96)];
  P[101]=[W(97),W(98)]; P[102]=[W(99),W(100)]; P[103]=[L(101),L(102)]; P[104]=[W(101),W(102)];
  return {P, champion:W(104)};
}
export function koWinner(no, results, P){
  const p=P[no]; if(!p||!p[0]||!p[1]) return null;
  const s=results[no]; if(!s) return null;
  if(s.h>s.a) return p[0]; if(s.a>s.h) return p[1];
  if(s.pen==="h") return p[0]; if(s.pen==="a") return p[1];
  return null;
}

// ════════════════════ PUNTAJES DE LA QUINIELA ════════════════════
//  Ajusta libremente estos números.
export const SCORING = {
  groupExact: 3,   // marcador exacto
  groupResult: 1,  // acertar ganador/empate
  ko: { r32:2, r16:3, qf:5, sf:7, third:3, final:10 }, // final = bonus campeón incluido
};
// Puntos de un pronóstico de partido de grupo
export function pointsGroup(pred, real){
  if(!pred||!real) return 0;
  if(pred.h===real.h && pred.a===real.a) return SCORING.groupExact;
  const dp = Math.sign(pred.h-pred.a), dr = Math.sign(real.h-real.a);
  return dp===dr ? SCORING.groupResult : 0;
}
// Puntos de un pronóstico de eliminatoria (acertar quién avanza)
export function pointsKO(predWinnerId, realWinnerId, stage){
  if(!predWinnerId||!realWinnerId) return 0;
  return predWinnerId===realWinnerId ? (SCORING.ko[stage]||0) : 0;
}
// Total de un usuario: preds = {[no]:{h,a} | {winner}}, results global, P bracket real
export function totalPoints(preds, results, P){
  let pts=0;
  for(const m of MATCHES){
    const pr = preds[m.no]; if(!pr) continue;
    if(m.stage==="group"){
      pts += pointsGroup(pr, results[m.no]);
    } else {
      pts += pointsKO(pr.winner, koWinner(m.no, results, P), m.stage);
    }
  }
  return pts;
}

// ════════════════════ RECORDATORIO .ics ════════════════════
export function downloadICS(m, names, minutesBefore){
  const start=kickoffUTCms(m), end=start+2*3600000;
  const z=ms=>new Date(ms).toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
  const title = names ? `${names[0]} vs ${names[1]}` : `Partido M${m.no} · Mundial`;
  const ics=[
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Quiniela WC26//ES","CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",`UID:wc26-m${m.no}-${minutesBefore}@quiniela`,`DTSTAMP:${z(Date.now())}`,
    `DTSTART:${z(start)}`,`DTEND:${z(end)}`,`SUMMARY:${title}`,`LOCATION:${VENUES[m.v].name}`,
    "BEGIN:VALARM",`TRIGGER:-PT${minutesBefore}M`,"ACTION:DISPLAY",`DESCRIPTION:${title}`,"END:VALARM",
    "END:VEVENT","END:VCALENDAR",
  ].join("\r\n");
  const url=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));
  const a=document.createElement("a");
  a.href=url; a.download=`mundial-m${m.no}.ics`; document.body.appendChild(a); a.click();
  a.remove(); URL.revokeObjectURL(url);
}

// Etiquetas de un partido (resuelve equipos reales si ya se conocen)
export function matchTeams(m, P){
  if(m.stage==="group") return [m.h, m.a, null, null];
  const p = P?.[m.no] || [null,null];
  return [p[0], p[1], m.hl, m.al]; // id|null, id|null, etiqueta, etiqueta
}

// ════════════════════ PREMIOS GRACIOSOS ════════════════════
// Día calendario en Costa Rica (para agrupar la "jornada")
export function crDayKey(m){
  const d = new Date(kickoffUTCms(m) + (-6)*3600000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
}

// members: [{id,name,fav}]  ·  byUser: { uid: {no:{h,a}|{winner}} }
// Devuelve { day, totals, awards:[{key,emoji,title,sub,who,detail}] }
export function computeAwards(members, byUser, results, P){
  if(!members || !members.length) return { day:null, totals:[], daily:[], overall:[] };
  const totals = members.map(m=>({ ...m, pts: totalPoints(byUser[m.id]||{}, results, P) }));
  const sorted = [...totals].sort((a,b)=>b.pts-a.pts);
  const find = (id)=>totals.find(t=>t.id===id);
  const anyPlayed = Object.keys(results).length>0;
  const finished = MATCHES.filter(m=>results[m.no]);
  const finishedGroup = finished.filter(m=>m.stage==="group");

  // jornada más reciente con resultados (por día CR)
  let dayKey=null, dayLabel=null, dayMatches=[];
  if(finished.length){
    const keys = finished.map(crDayKey).sort();
    dayKey = keys[keys.length-1];
    dayMatches = MATCHES.filter(m=>results[m.no] && crDayKey(m)===dayKey);
    if(dayMatches.length) dayLabel = fmtDayCR(dayMatches[0]);
  }
  const dayStats = (uid)=>{ const pr=byUser[uid]||{}; let p=0,predicted=0,hit=0;
    dayMatches.forEach(m=>{ const has = pr[m.no]!=null; if(has) predicted++;
      const pt = m.stage==="group" ? pointsGroup(pr[m.no], results[m.no])
                                   : pointsKO(pr[m.no]?.winner, koWinner(m.no,results,P), m.stage);
      if(has && pt>0) hit++; p+=pt; });
    return { p, predicted, hit, all: predicted>0 && hit===predicted }; };
  // marcador exacto más raro dentro de un conjunto de partidos
  const rarestExact = (matchList)=>{ let best=null;
    matchList.filter(m=>m.stage==="group").forEach(m=>{ const real=results[m.no];
      const exact = members.filter(mm=>{ const v=(byUser[mm.id]||{})[m.no]; return v&&v.h===real.h&&v.a===real.a; });
      if(!exact.length) return;
      const rarity = 1/exact.length;
      if(!best || rarity>best.rarity) best={ id:exact[0].id, rarity, no:m.no, score:`${real.h}-${real.a}` };
    });
    return best; };

  /* ───── PREMIOS DEL DÍA ───── */
  const daily=[];
  if(dayMatches.length){
    const ds = members.map(m=>({ id:m.id, ...dayStats(m.id) }));
    const playedDay = ds.filter(x=>x.predicted>0);
    const bestDay = [...playedDay].sort((a,b)=>b.p-a.p)[0];
    if(bestDay && bestDay.p>0)
      daily.push({ key:"hachero", emoji:"🎯", title:"El más Hachero", sub:`Mejor del ${dayLabel}`, who:find(bestDay.id), detail:`${bestDay.p} pts${bestDay.all?" · día perfecto":""}` });
    const zero = playedDay.filter(x=>x.p===0);
    if(zero.length && playedDay.some(x=>x.p>0))
      daily.push({ key:"mamador", emoji:"🤡", title:"El Mamador del día", sub:`Pegó 0 el ${dayLabel}`, who:find(zero[0].id), detail:"0 pts" });
    const nd = rarestExact(dayMatches);
    if(nd && nd.rarity>=0.5 && members.length>1)
      daily.push({ key:"nostra_dia", emoji:"🔮", title:"Nostradamus", sub:`Clavó lo imposible el ${dayLabel}`, who:find(nd.id), detail:`M${nd.no}: ${nd.score}` });
  }

  /* ───── PREMIOS DEL TORNEO (acumulado) ───── */
  const overall=[];
  // 💩 El Cacas (último)
  if(members.length>1 && anyPlayed){ const last=sorted[sorted.length-1];
    overall.push({ key:"cacas", emoji:"💩", title:"El Cacas", sub:"Va de último", who:last, detail:`${last.pts} pts` }); }
  // 📌 El Clavador (más marcadores exactos en todo el Mundial)
  let clav=null;
  members.forEach(m=>{ const pr=byUser[m.id]||{};
    const ex = finishedGroup.filter(mm=>{ const v=pr[mm.no], r=results[mm.no]; return v&&v.h===r.h&&v.a===r.a; }).length;
    if(ex>0 && (!clav||ex>clav.ex)) clav={ id:m.id, ex };
  });
  if(clav && clav.ex>=2)
    overall.push({ key:"clavador", emoji:"📌", title:"El Clavador", sub:"Más marcadores exactos", who:find(clav.id), detail:`${clav.ex} exactos` });
  // 😒 La Recatada (la mayoría de sus marcadores 0-0 / 1-0; mín. 3)
  let rec=null;
  members.forEach(m=>{ const pr=byUser[m.id]||{};
    const gps = Object.keys(pr).filter(no=>MATCH_BY_NO[no]?.stage==="group" && pr[no] && pr[no].h!=null);
    if(gps.length<3) return;
    const low = gps.filter(no=>(pr[no].h+pr[no].a)<=1).length / gps.length;
    if(!rec || low>rec.ratio) rec={ id:m.id, ratio:low };
  });
  if(rec && rec.ratio>=0.5)
    overall.push({ key:"recatada", emoji:"😒", title:"La Recatada", sub:"Todo 0-0 y 1-0", who:find(rec.id), detail:`${Math.round(rec.ratio*100)}% pacatos` });
  // 🔮 Nostradamus del Mundial (el clavado más raro de todo el torneo)
  const nt = rarestExact(finished);
  if(nt && nt.rarity>=0.5 && members.length>1)
    overall.push({ key:"nostra", emoji:"🔮", title:"Nostradamus del Mundial", sub:"El clavado más imposible", who:find(nt.id), detail:`M${nt.no}: ${nt.score}` });

  return { day:dayLabel, totals, daily: daily.filter(a=>a.who), overall: overall.filter(a=>a.who) };
}
