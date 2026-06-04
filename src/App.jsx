import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  CalendarDays, Users, BarChart3, User, Plus, Minus, X, Search, Trophy,
  Bell, Share2, LogOut, Check, ShieldCheck, ChevronLeft, ChevronRight, MessageCircle, Send, Award,
} from "lucide-react";
import { supabase } from "./supabaseClient";
import {
  TEAMS, GROUP_LETTERS, VENUES, MATCHES, MATCH_BY_NO,
  teamsOfGroup, standingsFor, resolveBracket, koWinner, matchTeams,
  fmtCR, fmtDayCR, isLocked, pointsGroup, pointsKO, totalPoints,
  downloadICS, SCORING, computeAwards,
} from "./worldcup";

const STAGES = [
  { key: "group", label: "Grupos" }, { key: "r32", label: "32avos" },
  { key: "r16", label: "Octavos" }, { key: "qf", label: "Cuartos" },
  { key: "sf", label: "Semis" }, { key: "final", label: "Final" },
];
const stageLabel = (s) => ({ r32:"32avos", r16:"Octavos", qf:"Cuartos", sf:"Semis", third:"3er puesto", final:"Final" }[s] || s);
const codeGen = () => "WC-" + Math.random().toString(36).slice(2, 7).toUpperCase();

/* ───────── UI helpers ───────── */
const Flag = ({ code, size = 26, style }) =>
  <img src={`https://flagcdn.com/${code}.svg`} alt="" width={size} height={Math.round(size*0.7)}
    style={{ width:size, height:Math.round(size*0.7), objectFit:"cover", borderRadius:3,
      boxShadow:"0 0 0 1px rgba(255,255,255,.12)", ...style }} />;

const _lum = (hex) => { const x=(hex||"#000").replace("#",""); const r=parseInt(x.slice(0,2),16)||0, g=parseInt(x.slice(2,4),16)||0, b=parseInt(x.slice(4,6),16)||0; return (0.299*r+0.587*g+0.114*b)/255; };
const Jersey = ({ team, number, size = 40 }) => {
  const c1 = team?.c1 || "#2a2a31", c2 = team?.c2 || "#43434c";
  const tcol = _lum(c1) > 0.6 ? "#0d0d0f" : "#ECEAE4";
  const n = (number===0 || number) ? String(number) : "";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{display:"block"}}>
      <polygon points="30,24 12,36 22,52 31,44" fill={c2}/>
      <polygon points="70,24 88,36 78,52 69,44" fill={c2}/>
      <polygon points="30,24 40,25 50,34 60,25 70,24 70,86 30,86" fill={c1}/>
      <polygon points="41,24 50,33 59,24 50,28" fill={c2}/>
      {n && <text x="50" y="60" textAnchor="middle" dominantBaseline="central" fontFamily="Anton, sans-serif" fontSize="36" fill={tcol}>{n}</text>}
    </svg>
  );
};
const MARK = { win:["G","#1AA653","#06140c"], draw:["E","#4a4a52","#ECEAE4"], lose:["P","#7a3a3a","#ECEAE4"] };
const Mark = ({ kind }) => { if(!kind) return null; const [t,bg,fg]=MARK[kind];
  return <span style={{background:bg,color:fg,fontFamily:"Space Mono,monospace"}} className="text-[10px] font-bold rounded px-1 leading-[14px] inline-block">{t}</span>; };
function sideKind(s, side){ if(!s) return null;
  const {h,a,pen}=s;
  if(h===a){ if(pen) return side==="h" ? (pen==="h"?"win":"lose") : (pen==="a"?"win":"lose"); return "draw"; }
  return side==="h" ? (h>a?"win":"lose") : (a>h?"win":"lose");
}
const Stepper = ({ value, onChange }) => (
  <div className="flex items-center gap-2">
    <button onClick={()=>onChange(Math.max(0,value-1))} className="w-9 h-9 grid place-items-center rounded-full active:scale-90 transition" style={{background:"#26262c",color:"#ECEAE4"}}><Minus size={16}/></button>
    <span className="w-8 text-center text-2xl" style={{fontFamily:"Space Mono,monospace"}}>{value}</span>
    <button onClick={()=>onChange(value+1)} className="w-9 h-9 grid place-items-center rounded-full active:scale-90 transition" style={{background:"var(--accent)",color:"#0d0d0f"}}><Plus size={16}/></button>
  </div>
);

/* ════════════════════ APP ════════════════════ */
export default function App() {
  const [session, setSession] = useState(undefined); // undefined=cargando, null=fuera
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState({});   // {no:{h,a,pen}}
  const [preds, setPreds] = useState({});        // {no:{h,a}|{winner}}
  const [leagues, setLeagues] = useState([]);
  const [tab, setTab] = useState("partidos");
  const [stage, setStage] = useState("group");
  const [editing, setEditing] = useState(null);  // pronóstico de grupo
  const [adminEdit, setAdminEdit] = useState(null);
  const [bellFor, setBellFor] = useState(null);
  const [joinCode, setJoinCode] = useState(new URLSearchParams(location.search).get("code") || "");

  const uid = session?.user?.id;
  const bracket = useMemo(() => resolveBracket(results), [results]);
  const theme = profile?.favorite_team ? TEAMS[profile.favorite_team] : null;
  const accent = theme ? theme.c1 : "#E8B04B";
  const accent2 = theme ? theme.c2 : "#C8472E";

  /* sesión */
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadLeagues = useCallback(async (id) => {
    const { data } = await supabase.from("league_members").select("leagues(*)").eq("user_id", id);
    setLeagues((data || []).map((r) => r.leagues).filter(Boolean));
  }, []);

  /* perfil + datos */
  useEffect(() => {
    if (!session) { setProfile(null); return; }
    (async () => {
      const id = session.user.id;
      let { data: prof } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
      if (!prof) {
        const name = session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "Jugador";
        await supabase.from("profiles").insert({ id, display_name: name });
        ({ data: prof } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle());
      }
      setProfile(prof);
      const { data: res } = await supabase.from("results").select("*");
      const rm = {}; (res || []).forEach((r) => rm[r.match_no] = { h:r.real_h, a:r.real_a, pen:r.real_pen }); setResults(rm);
      const { data: pr } = await supabase.from("predictions").select("*").eq("user_id", id);
      const pm = {}; (pr || []).forEach((p) => pm[p.match_no] = p.pred_winner ? { winner:p.pred_winner } : { h:p.pred_h, a:p.pred_a }); setPreds(pm);
      loadLeagues(id);
    })();
  }, [session, loadLeagues]);

  const savePred = async (no, payload) => {
    setPreds((p) => ({ ...p, [no]: payload }));
    await supabase.from("predictions").upsert(
      { user_id: uid, match_no: no, pred_h: payload.h ?? null, pred_a: payload.a ?? null, pred_winner: payload.winner ?? null },
      { onConflict: "user_id,match_no" });
  };
  const saveResult = async (no, payload) => {
    setResults((r) => ({ ...r, [no]: payload }));
    await supabase.from("results").upsert(
      { match_no: no, real_h: payload.h, real_a: payload.a, real_pen: payload.pen ?? null },
      { onConflict: "match_no" });
  };

  /* ───── pantallas de sesión ───── */
  if (session === undefined)
    return <Screen><div style={{fontFamily:"Anton"}} className="opacity-60 text-2xl">CARGANDO…</div></Screen>;
  if (session === null)
    return <Login />;
  if (!profile)
    return <Screen><div className="opacity-60">Preparando tu perfil…</div></Screen>;
  if (!profile.favorite_team)
    return <Onboarding profile={profile} uid={uid} onDone={(patch)=>setProfile((p)=>({ ...p, ...patch }))}/>;

  return (
    <div style={{ "--accent":accent, "--accent2":accent2, background:"#0d0d0f", color:"#ECEAE4",
      minHeight:"100vh", fontFamily:"'Hanken Grotesk',system-ui,sans-serif" }}>
      <Fonts />
      <div style={{ maxWidth:480, margin:"0 auto", paddingBottom:"calc(88px + env(safe-area-inset-bottom))",
        backgroundImage:`radial-gradient(120% 60% at 50% -10%, ${accent}22, transparent 60%)` }}>
        <header className="px-5 pb-3 flex items-center justify-between" style={{paddingTop:"calc(env(safe-area-inset-top) + 28px)"}}>
          <div>
            <div style={{fontFamily:"Space Mono,monospace",color:"var(--accent)"}} className="text-[11px] tracking-[0.3em] uppercase">Quiniela · hora CR</div>
            <h1 style={{fontFamily:"Anton",letterSpacing:.5,lineHeight:.95}} className="text-4xl mt-1">MUNDIAL <span style={{color:"var(--accent)"}}>2026</span></h1>
          </div>
          <button onClick={()=>setTab("perfil")} className="flex items-center gap-2.5">
            <div className="text-right min-w-0">
              <div className="text-[10px] uppercase tracking-widest opacity-50">Jugador</div>
              <div className="font-bold leading-tight truncate" style={{maxWidth:110}}>{profile.display_name}</div>
            </div>
            <div style={{background:"#15151a",borderRadius:14,padding:6,border:`1px solid var(--accent)55`}}>
              <Jersey team={theme} number={profile.jersey_number} size={32}/>
            </div>
          </button>
        </header>

        {tab==="partidos" && <Partidos {...{stage,setStage,preds,results,bracket,profile,onPredictGroup:setEditing,onPredictKO:savePred,onBell:setBellFor}}/>}
        {tab==="quiniela" && <Quiniela {...{uid,profile,leagues,joinCode,setJoinCode,results,bracket,reload:()=>loadLeagues(uid)}}/>}
        {tab==="tabla" && <Tabla {...{results,bracket,fav:profile.favorite_team}}/>}
        {tab==="perfil" && <Perfil {...{profile,setProfile,uid,onAdmin:profile.is_super_admin?()=>setTab("admin"):null}}/>}
        {tab==="admin" && profile.is_super_admin && <Admin {...{results,bracket,onEdit:setAdminEdit,back:()=>setTab("perfil")}}/>}
      </div>

      <Nav tab={tab} setTab={setTab} isAdmin={profile.is_super_admin}/>

      {editing && <GroupPredictModal m={editing} pred={preds[editing.no]} onClose={()=>setEditing(null)}
        onSave={(h,a)=>{ savePred(editing.no,{h,a}); setEditing(null); }}/>}
      {adminEdit && <ResultModal m={adminEdit} bracket={bracket} current={results[adminEdit.no]} onClose={()=>setAdminEdit(null)}
        onSave={(h,a,pen)=>{ saveResult(adminEdit.no,{h,a,pen}); setAdminEdit(null); }}/>}
      {bellFor && <BellModal m={bellFor} bracket={bracket} onClose={()=>setBellFor(null)}/>}
    </div>
  );
}

/* ───────── envoltorios ───────── */
const Fonts = () => <style>{`
  @import url('https://fonts.googleapis.com/css2?family=Anton&family=Hanken+Grotesk:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');
  @keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}} .rise{animation:rise .35s cubic-bezier(.2,.7,.2,1) both}
  ::-webkit-scrollbar{width:0;height:0} *{-webkit-tap-highlight-color:transparent}
`}</style>;
const Screen = ({ children }) => (
  <div style={{background:"#0d0d0f",color:"#ECEAE4",minHeight:"100vh",fontFamily:"'Hanken Grotesk',sans-serif"}} className="grid place-items-center p-6 text-center">
    <Fonts/>{children}
  </div>
);

function Login() {
  return (
    <div style={{background:"#0d0d0f",color:"#ECEAE4",minHeight:"100vh"}} className="grid place-items-center p-6">
      <Fonts/>
      <div className="text-center max-w-xs">
        <div style={{fontFamily:"Space Mono,monospace",color:"#E8B04B"}} className="text-[11px] tracking-[0.3em] uppercase mb-1">Quiniela entre amigos</div>
        <h1 style={{fontFamily:"Anton",lineHeight:.95}} className="text-5xl mb-3">MUNDIAL <span style={{color:"#E8B04B"}}>2026</span></h1>
        <p className="opacity-60 text-sm mb-8">Pronostica los 104 partidos, compite con tus amigos y sigue las eliminatorias en vivo. Hora de Costa Rica.</p>
        <button onClick={()=>supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}})}
          className="w-full py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2" style={{background:"#E8B04B",color:"#0d0d0f"}}>
          Entrar con Google
        </button>
      </div>
    </div>
  );
}

/* ── Onboarding inicial: username + número + equipo ── */
function Onboarding({ profile, uid, onDone }) {
  const [name, setName] = useState(profile.display_name || "");
  const [num, setNum] = useState(profile.jersey_number ?? "");
  const [team, setTeam] = useState(profile.favorite_team || null);
  const [picker, setPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const t = team ? TEAMS[team] : null;
  const accent = t ? t.c1 : "#E8B04B";
  const ok = name.trim().length >= 2 && !!team;

  const save = async () => {
    if(!ok || saving) return; setSaving(true);
    const n = num==="" ? null : Math.max(0, Math.min(99, parseInt(num,10) || 0));
    const patch = { display_name:name.trim(), jersey_number:n, favorite_team:team };
    const { error } = await supabase.from("profiles").update(patch).eq("id", uid);
    setSaving(false);
    if(!error) onDone(patch);
  };

  return (
    <div style={{background:"#0d0d0f",color:"#ECEAE4",minHeight:"100vh",backgroundImage:`radial-gradient(120% 55% at 50% -10%, ${accent}33, transparent 60%)`}} className="flex flex-col">
      <Fonts/>
      <div className="flex-1 overflow-y-auto px-6 pt-10 pb-28" style={{maxWidth:480,margin:"0 auto",width:"100%"}}>
        <div style={{fontFamily:"Space Mono,monospace",color:accent}} className="text-[11px] tracking-[0.3em] uppercase mb-1">Bienvenido</div>
        <h1 style={{fontFamily:"Anton",lineHeight:.95}} className="text-4xl mb-1">ARMA TU PERFIL</h1>
        <p className="opacity-55 text-sm mb-6">Así te verán en la quiniela y la app se pinta con tu equipo.</p>

        <div className="flex justify-center mb-6">
          <div style={{background:"#15151a",borderRadius:24,padding:18,border:`1px solid ${accent}55`}}>
            <Jersey team={t} number={num} size={132}/>
          </div>
        </div>

        <label className="text-[11px] uppercase tracking-widest opacity-50">Tu nombre de jugador</label>
        <input value={name} onChange={(e)=>setName(e.target.value)} maxLength={20} placeholder="Ej. Mau, El Tigre, Mae…"
          className="w-full bg-[#15151a] rounded-2xl p-3 mt-2 mb-4 outline-none" style={{color:"#ECEAE4",border:"1px solid #ffffff0d"}}/>

        <label className="text-[11px] uppercase tracking-widest opacity-50">Número de camiseta</label>
        <input value={num} onChange={(e)=>setNum(e.target.value.replace(/\D/g,"").slice(0,2))} inputMode="numeric" placeholder="10"
          className="w-full bg-[#15151a] rounded-2xl p-3 mt-2 mb-4 outline-none" style={{color:"#ECEAE4",border:"1px solid #ffffff0d",fontFamily:"Space Mono,monospace"}}/>

        <label className="text-[11px] uppercase tracking-widest opacity-50">Tu selección</label>
        <button onClick={()=>setPicker(true)} className="w-full bg-[#15151a] rounded-2xl p-4 mt-2 flex items-center gap-3" style={{border:`1px solid ${t?accent:"#ffffff0d"}`}}>
          {t ? <><Flag code={t.flag} size={30}/><span className="font-semibold flex-1 text-left">{t.name}</span><span className="text-xs opacity-50">cambiar</span></>
             : <span className="opacity-60">Elegir mi selección favorita</span>}
        </button>
      </div>

      <div style={{position:"fixed",bottom:0,left:0,right:0,maxWidth:480,margin:"0 auto",background:"linear-gradient(to top,#0d0d0f 70%,transparent)"}} className="px-6 pb-7 pt-4">
        <button onClick={save} disabled={!ok||saving} style={{background:ok?accent:"#26262c",color:ok?"#0d0d0f":"#6b6862",fontFamily:"Anton"}} className="w-full py-3.5 rounded-2xl text-lg">
          {saving ? "GUARDANDO…" : "EMPEZAR A JUGAR"}
        </button>
      </div>

      {picker && <TeamPicker current={team} onPick={(id)=>{ setTeam(id); setPicker(false); }} onClose={()=>setPicker(false)}/>}
    </div>
  );
}

function Nav({ tab, setTab, isAdmin }) {
  const items = [
    { id:"partidos", label:"Partidos", icon:CalendarDays },
    { id:"quiniela", label:"Quiniela", icon:Users },
    { id:"tabla", label:"Mundial", icon:BarChart3 },
    { id: isAdmin && tab==="admin" ? "admin" : "perfil", label: isAdmin && tab==="admin"?"Admin":"Perfil", icon: isAdmin && tab==="admin"?ShieldCheck:User },
  ];
  return (
    <nav style={{position:"fixed",bottom:0,left:0,right:0,maxWidth:480,margin:"0 auto",background:"rgba(13,13,15,.92)",backdropFilter:"blur(12px)",borderTop:"1px solid #ffffff14",paddingBottom:"env(safe-area-inset-bottom)"}} className="flex">
      {items.map((t)=>{ const on=tab===t.id||(t.id==="perfil"&&tab==="admin"); const Icon=t.icon;
        return <button key={t.id} onClick={()=>setTab(t.id==="admin"?"admin":t.id)} className="flex-1 py-2.5 flex flex-col items-center gap-1">
          <Icon size={21} style={{color:on?"var(--accent)":"#6b6862"}}/>
          <span className="text-[10px]" style={{color:on?"var(--accent)":"#6b6862"}}>{t.label}</span>
        </button>; })}
    </nav>
  );
}

/* ════════════════════ PARTIDOS ════════════════════ */
function MatchRow({ m, bracket, preds, results, onPredictGroup, onPredictKO, onBell, profile }) {
  const [hId, aId, hLabel, aLabel] = matchTeams(m, bracket.P);
  const ready = !!hId && !!aId;
  const locked = isLocked(m);
  const real = results[m.no];
  const pred = preds[m.no];
  const isGroup = m.stage === "group";
  const kh = real ? sideKind(real,"h") : null, ka = real ? sideKind(real,"a") : null;
  const pts = real ? (isGroup ? pointsGroup(pred, real) : pointsKO(pred?.winner, koWinner(m.no,results,bracket.P), m.stage)) : null;
  const mine = profile.favorite_team && (hId===profile.favorite_team||aId===profile.favorite_team);

  const TeamSide = ({ id, label, kind, right, picked }) => (
    <div className={`flex items-center gap-1.5 flex-1 min-w-0 ${right?"flex-row-reverse":""}`}>
      {id ? <Flag code={TEAMS[id].flag} size={24}/> : <span className="w-6 h-4 rounded-sm bg-[#26262c]"/>}
      <span className={`text-sm truncate ${right?"text-right":""}`} style={{opacity:kind==="lose"?.45:1, fontWeight:(kind==="win"||picked)?700:500, color:picked?"var(--accent)":undefined}}>
        {id?TEAMS[id].name:label}
      </span>
      <Mark kind={kind}/>
    </div>
  );

  const clickable = !locked && ready;
  const onClick = () => { if(!clickable) return; if(isGroup) onPredictGroup(m); };

  return (
    <div className="bg-[#15151a] rounded-2xl p-3.5" style={{border: mine?`1px solid var(--accent)55`:"1px solid #ffffff0d"}}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] opacity-50" style={{fontFamily:"Space Mono,monospace"}}>{fmtCR(m)} · {VENUES[m.v].name.split(",")[1]?.trim()}</span>
        <div className="flex items-center gap-2">
          {pts!=null && <span className="text-[10px] font-bold rounded px-1.5 py-0.5" style={{background:"var(--accent)",color:"#0d0d0f"}}>+{pts}</span>}
          {!locked && <button onClick={()=>onBell(m)} className="opacity-60"><Bell size={15}/></button>}
        </div>
      </div>
      <div onClick={onClick} className={clickable&&isGroup?"cursor-pointer":""}>
        <div className="flex items-center">
          <TeamSide id={hId} label={hLabel} kind={kh} picked={!isGroup&&pred?.winner===hId}/>
          <div className="px-2.5 mx-1 rounded-lg text-center" style={{minWidth:54,fontFamily:"Space Mono,monospace",
            background:real?"var(--accent)":"#26262c", color:real?"#0d0d0f":"#7a766e"}}>
            {real ? <span className="text-lg font-bold">{real.h}–{real.a}</span> : <span className="text-xs">{ready?"vs":"—"}</span>}
          </div>
          <TeamSide id={aId} label={aLabel} kind={ka} right picked={!isGroup&&pred?.winner===aId}/>
        </div>
      </div>
      {real?.pen && <div className="text-[10px] text-center mt-1 opacity-60">Penales: avanza {TEAMS[real.pen==="h"?hId:aId]?.name}</div>}

      {/* zona de pronóstico */}
      <div className="mt-2.5 pt-2.5 border-t border-white/5">
        {!ready ? <p className="text-[11px] opacity-40 text-center">Se define al avanzar el torneo</p>
        : locked ? <p className="text-[11px] opacity-40 text-center">
            {isGroup ? (pred ? `Tu pronóstico: ${pred.h}–${pred.a}` : "Sin pronóstico") : (pred ? `Elegiste: ${TEAMS[pred.winner]?.name}` : "Sin pronóstico")} · cerrado
          </p>
        : isGroup ? (
          <button onClick={()=>onPredictGroup(m)} className="w-full text-center text-[13px] py-1 rounded-lg" style={{color:"var(--accent)"}}>
            {pred ? `Tu pronóstico: ${pred.h}–${pred.a} · editar` : "Tocar para pronosticar"}
          </button>
        ) : (
          <div className="flex gap-2">
            {[hId,aId].map((id)=>(
              <button key={id} onClick={()=>onPredictKO(m.no,{winner:id})}
                className="flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1"
                style={{background: pred?.winner===id?"var(--accent)":"#26262c", color: pred?.winner===id?"#0d0d0f":"#ECEAE4"}}>
                <Flag code={TEAMS[id].flag} size={16}/> {TEAMS[id].name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Partidos({ stage, setStage, preds, results, bracket, profile, onPredictGroup, onPredictKO, onBell }) {
  const list = MATCHES.filter((m)=> stage==="group" ? m.stage==="group" : (stage==="final" ? (m.stage==="final"||m.stage==="third") : m.stage===stage));
  // agrupa por día
  const days = [];
  list.forEach((m)=>{ const d=fmtDayCR(m); const last=days[days.length-1];
    if(last&&last.d===d) last.items.push(m); else days.push({d, items:[m]}); });
  return (
    <section className="px-5 rise" key={stage}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-1 px-1 mb-3">
        {STAGES.map((s)=>(
          <button key={s.key} onClick={()=>setStage(s.key)} style={{background:stage===s.key?"var(--accent)":"#1a1a1f",color:stage===s.key?"#0d0d0f":"#9a978f"}}
            className="px-3 h-9 rounded-xl text-sm font-semibold shrink-0">{s.label}</button>
        ))}
      </div>
      <div className="space-y-5">
        {days.map(({d,items})=>(
          <div key={d}>
            <div className="text-[11px] uppercase tracking-widest opacity-50 mb-2" style={{fontFamily:"Space Mono,monospace"}}>{d}</div>
            <div className="space-y-2">
              {items.map((m)=><MatchRow key={m.no} {...{m,bracket,preds,results,onPredictGroup,onPredictKO,onBell,profile}}/>)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ════════════════════ QUINIELA (ligas) ════════════════════ */
function Quiniela({ uid, profile, leagues, joinCode, setJoinCode, results, bracket, reload }) {
  const [view, setView] = useState(joinCode ? "join" : "list");
  const [name, setName] = useState("");
  const [openLeague, setOpenLeague] = useState(null);
  const [msg, setMsg] = useState("");

  const create = async () => {
    if(!name.trim()) return;
    const code = codeGen();
    const { data: lg, error } = await supabase.from("leagues").insert({ name:name.trim(), code, owner:uid }).select().single();
    if(error){ setMsg("Error: "+error.message); return; }
    await supabase.from("league_members").insert({ league_id:lg.id, user_id:uid });
    setName(""); setView("list"); reload();
  };
  const join = async () => {
    const code = joinCode.trim().toUpperCase();
    const { data: lg } = await supabase.from("leagues").select("*").eq("code", code).maybeSingle();
    if(!lg){ setMsg("No existe una quiniela con ese código."); return; }
    await supabase.from("league_members").upsert({ league_id:lg.id, user_id:uid }, { onConflict:"league_id,user_id" });
    setJoinCode(""); setMsg(""); setView("list"); reload();
  };
  const invite = (lg) => {
    const url = location.origin+location.pathname+"?code="+lg.code;
    const text = `Te invito a mi quiniela del Mundial 2026 ⚽\n${lg.name}\nCódigo: ${lg.code}\n${url}`;
    if(navigator.share) navigator.share({ title:"Quiniela Mundial 2026", text }).catch(()=>{});
    else window.open("https://wa.me/?text="+encodeURIComponent(text), "_blank");
  };

  if(openLeague) return <LeagueDetail league={openLeague} uid={uid} profile={profile} results={results} bracket={bracket} onInvite={()=>invite(openLeague)} back={()=>setOpenLeague(null)}/>;

  return (
    <section className="px-5 rise">
      <div className="flex gap-1.5 mb-4 bg-[#15151a] p-1 rounded-2xl">
        {[["list","Mis quinielas"],["create","Crear"],["join","Unirme"]].map(([id,l])=>(
          <button key={id} onClick={()=>{setView(id);setMsg("");}} style={{background:view===id?"var(--accent)":"transparent",color:view===id?"#0d0d0f":"#9a978f"}} className="flex-1 py-2 rounded-xl text-[13px] font-semibold">{l}</button>
        ))}
      </div>

      {view==="list" && (leagues.length ? (
        <div className="space-y-2">
          {leagues.map((lg)=>(
            <button key={lg.id} onClick={()=>setOpenLeague(lg)} className="w-full bg-[#15151a] rounded-2xl p-4 flex items-center justify-between active:scale-[.99] transition text-left">
              <div><div className="font-semibold">{lg.name}</div><div className="text-[11px] opacity-50" style={{fontFamily:"Space Mono,monospace"}}>{lg.code}</div></div>
              <Users size={18} style={{color:"var(--accent)"}}/>
            </button>
          ))}
        </div>
      ) : (
        <div className="text-center mt-8">
          <div className="text-4xl mb-3">⚽</div>
          <p className="opacity-70 text-sm mb-5">Aún no estás en ninguna quiniela.<br/>Únete con un código o crea la tuya.</p>
          <div className="flex gap-2">
            <button onClick={()=>setView("join")} className="flex-1 py-2.5 rounded-xl font-semibold text-sm" style={{background:"var(--accent)",color:"#0d0d0f"}}>Unirme con código</button>
            <button onClick={()=>setView("create")} className="flex-1 py-2.5 rounded-xl font-semibold text-sm" style={{background:"#26262c",color:"#ECEAE4"}}>Crear una</button>
          </div>
        </div>
      ))}

      {view==="create" && (
        <div>
          <label className="text-[11px] uppercase tracking-widest opacity-50">Nombre de la quiniela</label>
          <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Ej. Los del barrio"
            className="w-full bg-[#15151a] rounded-2xl p-3 mt-2 mb-4 outline-none" style={{color:"#ECEAE4",border:"1px solid #ffffff0d"}}/>
          <button onClick={create} className="w-full py-3 rounded-2xl font-bold" style={{background:"var(--accent)",color:"#0d0d0f"}}>Crear quiniela</button>
          <p className="text-[11px] opacity-50 mt-3">Tú serás el creador. Te dará un código para invitar por WhatsApp.</p>
        </div>
      )}

      {view==="join" && (
        <div>
          <label className="text-[11px] uppercase tracking-widest opacity-50">Código de acceso</label>
          <input value={joinCode} onChange={(e)=>setJoinCode(e.target.value)} placeholder="WC-XXXXX"
            className="w-full bg-[#15151a] rounded-2xl p-3 mt-2 mb-4 outline-none uppercase" style={{color:"#ECEAE4",border:"1px solid #ffffff0d",fontFamily:"Space Mono,monospace"}}/>
          <button onClick={join} className="w-full py-3 rounded-2xl font-bold" style={{background:"var(--accent)",color:"#0d0d0f"}}>Unirme</button>
        </div>
      )}
      {msg && <p className="text-[12px] text-center mt-3" style={{color:"#E0263C"}}>{msg}</p>}
    </section>
  );
}

/* ── Detalle de quiniela: Tabla · Chat · Premios ── */
function LeagueDetail({ league, uid, profile, results, bracket, onInvite, back }) {
  const [sub, setSub] = useState("tabla");
  const subs = [["tabla","Tabla",Trophy],["chat","Chat",MessageCircle],["premios","Premios",Award]];
  return (
    <section className="px-5 rise" key={league.id}>
      <button onClick={back} className="flex items-center gap-1 text-sm mb-3 opacity-70"><ChevronLeft size={18}/> Mis quinielas</button>
      <div className="flex items-center justify-between mb-4">
        <div><div style={{fontFamily:"Anton"}} className="text-2xl leading-none">{league.name}</div>
          <div className="text-[11px] opacity-50" style={{fontFamily:"Space Mono,monospace"}}>Código: {league.code}</div></div>
        <button onClick={onInvite} className="px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5" style={{background:"var(--accent)",color:"#0d0d0f"}}><Share2 size={15}/> Invitar</button>
      </div>
      <div className="flex gap-1.5 mb-4 bg-[#15151a] p-1 rounded-2xl">
        {subs.map(([id,l,Icon])=>(
          <button key={id} onClick={()=>setSub(id)} style={{background:sub===id?"var(--accent)":"transparent",color:sub===id?"#0d0d0f":"#9a978f"}} className="flex-1 py-2 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5"><Icon size={15}/> {l}</button>
        ))}
      </div>
      {sub==="tabla" && <TablaLiga league={league} uid={uid} results={results} bracket={bracket}/>}
      {sub==="chat" && <Chat league={league} uid={uid} profile={profile}/>}
      {sub==="premios" && <Premios league={league} results={results} bracket={bracket}/>}
    </section>
  );
}

function TablaLiga({ league, uid, results, bracket }) {
  const [rows, setRows] = useState(null);
  const [openPlayer, setOpenPlayer] = useState(null);
  useEffect(() => {
    (async () => {
      const { data: mem } = await supabase.from("league_members").select("user_id, profiles(display_name, favorite_team, jersey_number)").eq("league_id", league.id);
      const ids = (mem||[]).map((m)=>m.user_id);
      const { data: allPr } = await supabase.from("predictions").select("*").in("user_id", ids.length?ids:["_"]);
      const byUser = {}; (allPr||[]).forEach((p)=>{ (byUser[p.user_id] ||= {})[p.match_no] = p.pred_winner ? {winner:p.pred_winner} : {h:p.pred_h,a:p.pred_a}; });
      const r = (mem||[]).map((m)=>({
        id:m.user_id, name:m.profiles?.display_name||"Jugador", fav:m.profiles?.favorite_team, num:m.profiles?.jersey_number,
        pts: totalPoints(byUser[m.user_id]||{}, results, bracket.P),
      })).sort((a,b)=>b.pts-a.pts);
      setRows(r);
    })();
  }, [league, results, bracket]);

  if(openPlayer) return <PlayerHistory player={openPlayer} me={openPlayer.id===uid} results={results} bracket={bracket} back={()=>setOpenPlayer(null)}/>;
  if(!rows) return <p className="opacity-50 text-sm">Calculando…</p>;
  return (
    <div>
      <div className="space-y-2">
        {rows.map((r,i)=>(
          <button key={r.id} onClick={()=>setOpenPlayer(r)} className="w-full flex items-center gap-3 bg-[#15151a] rounded-2xl p-3 active:scale-[.99] transition text-left" style={{border: r.id===uid?`1px solid var(--accent)`:"1px solid transparent"}}>
            <span style={{fontFamily:"Anton",color:i<3?"var(--accent)":"#6b6862",width:22}} className="text-xl text-center">{i+1}</span>
            {r.fav ? <Jersey team={TEAMS[r.fav]} number={r.num} size={30}/> : <span className="w-7 h-7 rounded bg-[#26262c]"/>}
            <span className="flex-1 truncate text-sm font-semibold">{i===0 && <span className="mr-1">👑</span>}{r.name}{r.id===uid?" (tú)":""}</span>
            <span style={{fontFamily:"Space Mono,monospace",color:"var(--accent)"}} className="text-lg font-bold">{r.pts}</span>
            <ChevronRight size={16} className="opacity-30"/>
          </button>
        ))}
      </div>
      <p className="text-[11px] opacity-40 mt-4">Tocá un jugador para ver su boleta (solo partidos ya iniciados). Puntos: {SCORING.groupExact} exacto · {SCORING.groupResult} resultado · eliminatoria escalada.</p>
    </div>
  );
}

/* ── Historial/boleta de un jugador (solo partidos ya iniciados) ── */
function PlayerHistory({ player, me, results, bracket, back }) {
  const [preds, setPreds] = useState(null);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("predictions").select("*").eq("user_id", player.id);
      const pm = {}; (data||[]).forEach((p)=>{ pm[p.match_no] = p.pred_winner ? {winner:p.pred_winner} : {h:p.pred_h,a:p.pred_a}; });
      setPreds(pm);
    })();
  }, [player.id]);

  const items = useMemo(() => {
    if(!preds) return [];
    return MATCHES.filter((m)=> isLocked(m) && preds[m.no]!=null).map((m)=>{
      const [hId,aId] = matchTeams(m, bracket.P);
      const real = results[m.no];
      const pr = preds[m.no];
      let pts = null, status = "pend";
      if(real){
        if(m.stage==="group"){ pts = pointsGroup(pr, real); }
        else { pts = pointsKO(pr.winner, koWinner(m.no,results,bracket.P), m.stage); }
        status = pts>0 ? (pts>=SCORING.groupExact||m.stage!=="group" ? "hit" : "ok") : "miss";
      }
      return { m, hId, aId, real, pr, pts, status };
    }).reverse(); // más recientes arriba
  }, [preds, results, bracket]);

  const played = items.filter(x=>x.real);
  const hits = played.filter(x=>x.pts>0).length;
  const totalPts = played.reduce((s,x)=>s+(x.pts||0),0);

  return (
    <div className="rise">
      <button onClick={back} className="flex items-center gap-1 text-sm mb-3 opacity-70"><ChevronLeft size={18}/> Tabla</button>
      <div className="flex items-center gap-3 mb-4">
        <div style={{background:"#0d0d0f",borderRadius:14,padding:6,border:`1px solid var(--accent)55`}}><Jersey team={player.fav?TEAMS[player.fav]:null} number={player.num} size={40}/></div>
        <div className="min-w-0">
          <div style={{fontFamily:"Anton"}} className="text-2xl leading-none truncate">{player.name}{me?" (tú)":""}</div>
          <div className="text-[12px] opacity-60">{totalPts} pts · {hits}/{played.length} aciertos</div>
        </div>
      </div>

      {!preds ? <p className="opacity-50 text-sm">Cargando boleta…</p>
      : items.length===0 ? <p className="opacity-60 text-sm text-center mt-8">Todavía no hay partidos iniciados con su pronóstico.<br/>Las boletas se revelan cuando arranca cada partido. 🔒</p>
      : (
        <div className="space-y-2">
          {items.map(({m,hId,aId,real,pr,pts,status})=>{
            const col = status==="hit" ? "#1AA653" : status==="ok" ? "#E8B04B" : status==="miss" ? "#E0263C" : "#6b6862";
            const isGroup = m.stage==="group";
            return (
              <div key={m.no} className="bg-[#15151a] rounded-2xl p-3" style={{border:"1px solid #ffffff0d", borderLeft:`3px solid ${col}`}}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest opacity-40">{isGroup?`Grupo ${m.group}`:stageLabel(m.stage)} · {fmtCR(m)}</span>
                  {pts!=null ? <span className="text-[10px] font-bold rounded px-1.5 py-0.5" style={{background:col,color:"#0d0d0f"}}>{pts>0?`+${pts}`:"0"} pts</span>
                            : <span className="text-[10px] opacity-40">en juego…</span>}
                </div>
                <div className="flex items-center gap-1.5 mb-2">
                  {hId?<Flag code={TEAMS[hId].flag} size={18}/>:null}<span className="text-xs truncate flex-1">{hId?TEAMS[hId].name:m.hl}</span>
                  <span className="text-xs opacity-40 px-1">vs</span>
                  <span className="text-xs truncate flex-1 text-right">{aId?TEAMS[aId].name:m.al}</span>{aId?<Flag code={TEAMS[aId].flag} size={18}/>:null}
                </div>
                <div className="flex items-center gap-3 text-[12px]" style={{fontFamily:"Space Mono,monospace"}}>
                  <span className="opacity-60">Pronóstico:</span>
                  <span className="font-bold">{isGroup ? `${pr.h}–${pr.a}` : (pr.winner?TEAMS[pr.winner]?.name:"—")}</span>
                  {real && <><span className="opacity-30">·</span><span className="opacity-60">Real:</span>
                    <span className="font-bold" style={{color:"var(--accent)"}}>{isGroup ? `${real.h}–${real.a}` : (koWinner(m.no,results,bracket.P)?TEAMS[koWinner(m.no,results,bracket.P)]?.name:"—")}</span></>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Chat interno por quiniela (tiempo real) ── */
function Chat({ league, uid, profile }) {
  const [msgs, setMsgs] = useState(null);
  const [text, setText] = useState("");
  const boxRef = useRef(null);
  const scrollDown = () => requestAnimationFrame(() => { if(boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight; });

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase.from("messages")
        .select("id,user_id,body,created_at,profiles(display_name,favorite_team,jersey_number)")
        .eq("league_id", league.id).order("created_at", { ascending:true }).limit(300);
      if(active){ setMsgs(data||[]); scrollDown(); }
    })();
    const ch = supabase.channel("chat:"+league.id)
      .on("postgres_changes", { event:"INSERT", schema:"public", table:"messages", filter:"league_id=eq."+league.id },
        async (payload) => {
          const m = payload.new;
          const { data: prof } = await supabase.from("profiles").select("display_name,favorite_team,jersey_number").eq("id", m.user_id).maybeSingle();
          setMsgs((prev)=> (prev||[]).some(x=>x.id===m.id) ? prev : [ ...(prev||[]), { ...m, profiles:prof } ]);
          scrollDown();
        }).subscribe();
    return () => { active=false; supabase.removeChannel(ch); };
  }, [league.id]);

  const send = async () => {
    const body = text.trim(); if(!body) return;
    setText("");
    await supabase.from("messages").insert({ league_id:league.id, user_id:uid, body });
  };

  return (
    <div>
      <div ref={boxRef} className="space-y-2.5 overflow-y-auto mb-3" style={{maxHeight:"calc(100vh - 320px)", minHeight:200}}>
        {!msgs ? <p className="opacity-50 text-sm">Cargando chat…</p>
        : msgs.length===0 ? <p className="opacity-50 text-sm text-center mt-8">Sé el primero en escribir. 👀</p>
        : msgs.map((m)=>{ const mine = m.user_id===uid; const fav=m.profiles?.favorite_team;
          return (
            <div key={m.id} className={`flex gap-2 ${mine?"flex-row-reverse":""}`}>
              <div style={{marginTop:2,flexShrink:0}}>{fav ? <Jersey team={TEAMS[fav]} number={m.profiles?.jersey_number} size={26}/> : <span className="block w-[26px] h-[26px] rounded bg-[#26262c]"/>}</div>
              <div className={`max-w-[78%] rounded-2xl px-3 py-2 ${mine?"rounded-tr-sm":"rounded-tl-sm"}`} style={{background: mine?"var(--accent)":"#1c1c22", color: mine?"#0d0d0f":"#ECEAE4"}}>
                {!mine && <div className="text-[11px] font-bold mb-0.5" style={{color:"var(--accent)"}}>{m.profiles?.display_name||"Jugador"}</div>}
                <div className="text-sm break-words" style={{whiteSpace:"pre-wrap"}}>{m.body}</div>
              </div>
            </div>
          ); })}
      </div>
      <div className="flex gap-2 items-center">
        <input value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={(e)=>{ if(e.key==="Enter") send(); }}
          placeholder="Escribe algo…" maxLength={1000}
          className="flex-1 bg-[#15151a] rounded-2xl px-4 py-3 outline-none text-sm" style={{color:"#ECEAE4",border:"1px solid #ffffff0d"}}/>
        <button onClick={send} className="w-12 h-12 grid place-items-center rounded-2xl shrink-0" style={{background:"var(--accent)",color:"#0d0d0f"}}><Send size={18}/></button>
      </div>
    </div>
  );
}

/* ── Premios graciosos + compartir ── */
function Premios({ league, results, bracket }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    (async () => {
      const { data: mem } = await supabase.from("league_members").select("user_id, profiles(display_name, favorite_team, jersey_number)").eq("league_id", league.id);
      const members = (mem||[]).map((m)=>({ id:m.user_id, name:m.profiles?.display_name||"Jugador", fav:m.profiles?.favorite_team, num:m.profiles?.jersey_number }));
      const ids = members.map((m)=>m.id);
      const { data: allPr } = await supabase.from("predictions").select("*").in("user_id", ids.length?ids:["_"]);
      const byUser = {}; (allPr||[]).forEach((p)=>{ (byUser[p.user_id] ||= {})[p.match_no] = p.pred_winner ? {winner:p.pred_winner} : {h:p.pred_h,a:p.pred_a}; });
      setData(computeAwards(members, byUser, results, bracket.P));
    })();
  }, [league, results, bracket]);

  const share = (a, scope) => {
    const text = `${a.emoji} *${a.title}* ${scope} de "${league.name}"\n${a.who.name} — ${a.detail}\n_${a.sub}_\n\n¡Métete a la quiniela del Mundial 2026! ⚽\nCódigo: ${league.code}`;
    if(navigator.share) navigator.share({ text }).catch(()=>{});
    else window.open("https://wa.me/?text="+encodeURIComponent(text), "_blank");
  };
  const Card = ({ a, scope }) => (
    <div className="bg-[#15151a] rounded-2xl p-3.5 flex items-center gap-3" style={{border:"1px solid #ffffff0d"}}>
      <span className="text-2xl shrink-0">{a.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm" style={{color:"var(--accent)"}}>{a.title}</div>
        <div className="text-[13px] truncate flex items-center gap-1.5">
          <Jersey team={a.who.fav?TEAMS[a.who.fav]:null} number={a.who.num} size={18}/>
          <span className="truncate">{a.who.name}</span> <span className="opacity-60 shrink-0">· {a.detail}</span>
        </div>
        <div className="text-[11px] opacity-40">{a.sub}</div>
      </div>
      <button onClick={()=>share(a, scope)} className="opacity-70 p-2 shrink-0" title="Compartir"><Share2 size={16}/></button>
    </div>
  );

  if(!data) return <p className="opacity-50 text-sm">Calculando premios…</p>;
  if(!data.daily.length && !data.overall.length)
    return <p className="opacity-60 text-sm text-center mt-6">Los premios aparecen cuando empiecen a jugarse partidos y haya pronósticos. 🍿</p>;
  return (
    <div className="space-y-4">
      {data.daily.length>0 && (
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-widest" style={{color:"var(--accent)"}}>🔥 Del día {data.day?`· ${data.day}`:""}</p>
          {data.daily.map((a)=><Card key={a.key} a={a} scope="del día"/>)}
        </div>
      )}
      {data.overall.length>0 && (
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-widest opacity-60">🏆 De todo el Mundial</p>
          {data.overall.map((a)=><Card key={a.key} a={a} scope="del Mundial"/>)}
        </div>
      )}
      <p className="text-[11px] opacity-40">Tocá el ícono de compartir para mandar la tarjeta al grupo de WhatsApp. 😈</p>
    </div>
  );
}

/* ════════════════════ TABLA (grupos + bracket real) ════════════════════ */
function Tabla({ results, bracket, fav }) {
  const [view, setView] = useState("grupos");
  return (
    <section className="px-5 rise">
      <div className="flex gap-1.5 mb-4 bg-[#15151a] p-1 rounded-2xl">
        {[["grupos","Grupos"],["bracket","Llaves"]].map(([id,l])=>(
          <button key={id} onClick={()=>setView(id)} style={{background:view===id?"var(--accent)":"transparent",color:view===id?"#0d0d0f":"#9a978f"}} className="flex-1 py-2 rounded-xl text-[13px] font-semibold">{l}</button>
        ))}
      </div>
      {view==="grupos" ? (
        <div className="space-y-6">
          {GROUP_LETTERS.map((g)=>{ const rows=standingsFor(g,results);
            return <div key={g}>
              <div style={{fontFamily:"Anton"}} className="text-xl mb-2">Grupo <span style={{color:"var(--accent)"}}>{g}</span></div>
              <div className="bg-[#15151a] rounded-2xl overflow-hidden">
                {rows.map((r,i)=>(
                  <div key={r.id} className="grid items-center px-3 py-2.5 text-sm" style={{gridTemplateColumns:"18px 1fr 26px 26px 30px",borderLeft:`3px solid ${i<2?"#1AA653":i===2?"#E8B04B":"transparent"}`,background:r.id===fav?"var(--accent)18":"transparent",fontFamily:"Space Mono,monospace"}}>
                    <span className="opacity-50">{i+1}</span>
                    <span className="flex items-center gap-2 min-w-0" style={{fontFamily:"'Hanken Grotesk',sans-serif"}}><Flag code={TEAMS[r.id].flag} size={20}/><span className="truncate">{TEAMS[r.id].name}</span></span>
                    <span className="text-center opacity-70">{r.pj}</span>
                    <span className="text-center opacity-70">{r.gf-r.gc>0?"+":""}{r.gf-r.gc}</span>
                    <span className="text-right font-bold" style={{color:"var(--accent)"}}>{r.pts}</span>
                  </div>
                ))}
              </div>
            </div>; })}
        </div>
      ) : <BracketView results={results} bracket={bracket}/>}
    </section>
  );
}
function BracketView({ results, bracket }) {
  const [round,setRound]=useState("r32");
  const rounds=[["r32","32avos"],["r16","Octavos"],["qf","Cuartos"],["sf","Semis"],["final","Final"]];
  const ms=MATCHES.filter((m)=> round==="final" ? (m.stage==="final"||m.stage==="third") : m.stage===round);
  const ch=bracket.champion;
  return (
    <div>
      {ch && <div className="rounded-2xl p-4 mb-4 flex items-center gap-3" style={{background:`linear-gradient(120deg,${TEAMS[ch].c1},${TEAMS[ch].c2})`,color:"#0d0d0f"}}>
        <Trophy size={26}/><div><div className="text-[11px] uppercase tracking-widest font-bold">Campeón</div><div style={{fontFamily:"Anton"}} className="text-2xl leading-none">{TEAMS[ch].name}</div></div>
        <Flag code={TEAMS[ch].flag} size={38} style={{marginLeft:"auto"}}/></div>}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3">
        {rounds.map(([k,l])=>(<button key={k} onClick={()=>setRound(k)} style={{background:round===k?"var(--accent)":"#1a1a1f",color:round===k?"#0d0d0f":"#9a978f"}} className="px-3 h-9 rounded-xl text-sm font-semibold shrink-0">{l}</button>))}
      </div>
      <div className="space-y-2">
        {ms.map((m)=>{ const [hId,aId]=matchTeams(m,bracket.P); const real=results[m.no];
          const kh=real?sideKind(real,"h"):null, ka=real?sideKind(real,"a"):null;
          return <div key={m.no} className="bg-[#15151a] rounded-2xl p-3.5" style={{border:"1px solid #ffffff0d"}}>
            <div className="text-[10px] uppercase tracking-widest opacity-50 mb-1.5">{m.stage==="third"?"🥉 3er puesto":m.stage==="final"?"🏆 Final":stageLabel(m.stage)} · {fmtCR(m)}</div>
            <div className="flex items-center">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">{hId?<Flag code={TEAMS[hId].flag} size={22}/>:<span className="w-6 h-4 rounded-sm bg-[#26262c]"/>}<span className="text-sm truncate" style={{opacity:kh==="lose"?.45:1,fontWeight:kh==="win"?700:500}}>{hId?TEAMS[hId].name:m.hl}</span><Mark kind={kh}/></div>
              <div className="px-2.5 mx-1 rounded-lg text-center" style={{minWidth:50,fontFamily:"Space Mono,monospace",background:real?"var(--accent)":"#26262c",color:real?"#0d0d0f":"#7a766e"}}>{real?<b>{real.h}–{real.a}</b>:<span className="text-xs">vs</span>}</div>
              <div className="flex items-center gap-1.5 flex-1 min-w-0 flex-row-reverse">{aId?<Flag code={TEAMS[aId].flag} size={22}/>:<span className="w-6 h-4 rounded-sm bg-[#26262c]"/>}<span className="text-sm truncate text-right" style={{opacity:ka==="lose"?.45:1,fontWeight:ka==="win"?700:500}}>{aId?TEAMS[aId].name:m.al}</span><Mark kind={ka}/></div>
            </div>
          </div>; })}
      </div>
    </div>
  );
}

/* ════════════════════ PERFIL ════════════════════ */
function Perfil({ profile, setProfile, uid, onAdmin }) {
  const [picker, setPicker] = useState(false);
  const [name, setName] = useState(profile.display_name || "");
  const [num, setNum] = useState(profile.jersey_number ?? "");
  const t = profile.favorite_team ? TEAMS[profile.favorite_team] : null;

  const dirty = name.trim() !== (profile.display_name||"") || String(num) !== String(profile.jersey_number ?? "");
  const setFav = async (id) => {
    setProfile((p)=>({ ...p, favorite_team:id })); setPicker(false);
    await supabase.from("profiles").update({ favorite_team:id }).eq("id", uid);
  };
  const saveInfo = async () => {
    if(name.trim().length < 2) return;
    const n = num==="" ? null : Math.max(0, Math.min(99, parseInt(num,10) || 0));
    const patch = { display_name:name.trim(), jersey_number:n };
    setProfile((p)=>({ ...p, ...patch }));
    await supabase.from("profiles").update(patch).eq("id", uid);
  };

  return (
    <section className="px-5 rise">
      <div className="bg-[#15151a] rounded-2xl p-5 mb-4 flex items-center gap-4">
        <div style={{background:"#0d0d0f",borderRadius:16,padding:8,border:`1px solid var(--accent)55`}}><Jersey team={t} number={profile.jersey_number} size={56}/></div>
        <div className="min-w-0">
          <div className="font-bold text-lg truncate">{profile.display_name}</div>
          {t && <div className="text-[12px] opacity-60 flex items-center gap-1.5"><Flag code={t.flag} size={16}/> {t.name}</div>}
          {profile.is_super_admin && <div className="text-[11px] mt-0.5" style={{color:"var(--accent)"}}>Admin de resultados</div>}
        </div>
      </div>

      <div className="text-[11px] uppercase tracking-widest opacity-50 mb-2">Nombre de jugador</div>
      <input value={name} onChange={(e)=>setName(e.target.value)} maxLength={20}
        className="w-full bg-[#15151a] rounded-2xl p-3 mb-3 outline-none" style={{color:"#ECEAE4",border:"1px solid #ffffff0d"}}/>
      <div className="text-[11px] uppercase tracking-widest opacity-50 mb-2">Número de camiseta</div>
      <input value={num} onChange={(e)=>setNum(e.target.value.replace(/\D/g,"").slice(0,2))} inputMode="numeric"
        className="w-full bg-[#15151a] rounded-2xl p-3 mb-3 outline-none" style={{color:"#ECEAE4",border:"1px solid #ffffff0d",fontFamily:"Space Mono,monospace"}}/>
      {dirty && <button onClick={saveInfo} className="w-full py-2.5 rounded-2xl font-bold mb-4" style={{background:"var(--accent)",color:"#0d0d0f"}}>Guardar cambios</button>}

      <div className="text-[11px] uppercase tracking-widest opacity-50 mb-2 mt-1">Mi selección (pinta la app)</div>
      <button onClick={()=>setPicker(true)} className="w-full bg-[#15151a] rounded-2xl p-4 flex items-center gap-3 mb-4">
        {t ? <><Flag code={t.flag} size={30}/><span className="font-semibold flex-1 text-left">{t.name}</span><span className="text-xs opacity-50">cambiar</span></>
           : <span className="opacity-60">Elegir mi selección favorita</span>}
      </button>

      {onAdmin && <button onClick={onAdmin} className="w-full bg-[#15151a] rounded-2xl p-4 flex items-center gap-3 mb-4"><ShieldCheck size={18} style={{color:"var(--accent)"}}/><span className="font-semibold">Meter resultados reales</span></button>}

      <button onClick={()=>supabase.auth.signOut()} className="w-full bg-[#15151a] rounded-2xl p-4 flex items-center gap-3 opacity-80"><LogOut size={18}/><span>Cerrar sesión</span></button>

      {picker && <TeamPicker current={profile.favorite_team} onPick={setFav} onClose={()=>setPicker(false)}/>}
    </section>
  );
}
function TeamPicker({ current, onPick, onClose }) {
  const [q,setQ]=useState("");
  const list=Object.keys(TEAMS).filter((id)=>TEAMS[id].name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>TEAMS[a].rank-TEAMS[b].rank);
  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{background:"#0d0d0f"}}>
      <div className="p-5 flex items-center gap-3" style={{maxWidth:480,margin:"0 auto",width:"100%"}}>
        <button onClick={onClose}><X size={22}/></button>
        <div className="flex items-center gap-2 bg-[#15151a] rounded-xl px-3 py-2.5 flex-1"><Search size={16} className="opacity-50"/><input autoFocus value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Buscar selección…" className="bg-transparent outline-none text-sm flex-1" style={{color:"#ECEAE4"}}/></div>
      </div>
      <div className="overflow-y-auto px-5 pb-8" style={{maxWidth:480,margin:"0 auto",width:"100%"}}>
        <div className="grid grid-cols-2 gap-2">
          {list.map((id)=>(<button key={id} onClick={()=>onPick(id)} className="flex items-center gap-2.5 rounded-xl p-3 text-left" style={{background:current===id?TEAMS[id].c1:"#15151a",color:current===id?"#0d0d0f":"#ECEAE4",borderLeft:`3px solid ${TEAMS[id].c1}`}}>
            <Flag code={TEAMS[id].flag} size={30}/><div className="min-w-0"><div className="text-sm font-semibold truncate">{TEAMS[id].name}</div><div className="text-[11px] opacity-50" style={{fontFamily:"Space Mono,monospace"}}>FIFA #{TEAMS[id].rank}</div></div>
          </button>))}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════ ADMIN (resultados reales) ════════════════════ */
function Admin({ results, bracket, onEdit, back }) {
  const [stage,setStage]=useState("group");
  const list=MATCHES.filter((m)=> stage==="group"?m.stage==="group":(stage==="final"?(m.stage==="final"||m.stage==="third"):m.stage===stage));
  return (
    <section className="px-5 rise">
      <button onClick={back} className="flex items-center gap-1 text-sm mb-3 opacity-70"><ChevronLeft size={18}/> Perfil</button>
      <div style={{fontFamily:"Anton"}} className="text-2xl mb-1">Resultados reales</div>
      <p className="text-[11px] opacity-50 mb-3">Lo que metas aquí califica a todas las quinielas y llena las llaves.</p>
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3">
        {STAGES.map((s)=>(<button key={s.key} onClick={()=>setStage(s.key)} style={{background:stage===s.key?"var(--accent)":"#1a1a1f",color:stage===s.key?"#0d0d0f":"#9a978f"}} className="px-3 h-9 rounded-xl text-sm font-semibold shrink-0">{s.label}</button>))}
      </div>
      <div className="space-y-2">
        {list.map((m)=>{ const [hId,aId]=matchTeams(m,bracket.P); const ready=hId&&aId; const r=results[m.no];
          return <button key={m.no} disabled={!ready} onClick={()=>ready&&onEdit(m)} className="w-full bg-[#15151a] rounded-2xl p-3 flex items-center gap-2" style={{opacity:ready?1:.5,border:"1px solid #ffffff0d"}}>
            <span className="text-[10px] opacity-40 w-7" style={{fontFamily:"Space Mono,monospace"}}>M{m.no}</span>
            <div className="flex items-center gap-1.5 flex-1 min-w-0">{hId?<Flag code={TEAMS[hId].flag} size={20}/>:null}<span className="text-sm truncate">{hId?TEAMS[hId].name:m.hl}</span></div>
            <span className="px-2 rounded text-center" style={{minWidth:46,fontFamily:"Space Mono,monospace",background:r?"var(--accent)":"#26262c",color:r?"#0d0d0f":"#7a766e"}}>{r?`${r.h}–${r.a}`:"set"}</span>
            <div className="flex items-center gap-1.5 flex-1 min-w-0 flex-row-reverse">{aId?<Flag code={TEAMS[aId].flag} size={20}/>:null}<span className="text-sm truncate text-right">{aId?TEAMS[aId].name:m.al}</span></div>
          </button>; })}
      </div>
    </section>
  );
}

/* ════════════════════ MODALES ════════════════════ */
function Sheet({ children, onClose }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center" style={{background:"rgba(0,0,0,.6)"}} onClick={onClose}>
    <div onClick={(e)=>e.stopPropagation()} className="rise w-full" style={{maxWidth:480,background:"#15151a",borderRadius:"28px 28px 0 0",padding:24}}>{children}</div>
  </div>;
}
function GroupPredictModal({ m, pred, onClose, onSave }) {
  const [h,setH]=useState(pred?.h??0),[a,setA]=useState(pred?.a??0);
  return <Sheet onClose={onClose}>
    <div className="flex justify-between items-center mb-6"><span className="text-[11px] uppercase tracking-widest opacity-50">Tu pronóstico</span><button onClick={onClose}><X size={20} className="opacity-60"/></button></div>
    <div className="flex items-center justify-between gap-3 mb-7">
      <div className="flex flex-col items-center gap-2 flex-1"><Flag code={TEAMS[m.h].flag} size={44}/><span className="text-xs text-center">{TEAMS[m.h].name}</span><Stepper value={h} onChange={setH}/></div>
      <span style={{fontFamily:"Anton"}} className="text-2xl opacity-30">–</span>
      <div className="flex flex-col items-center gap-2 flex-1"><Flag code={TEAMS[m.a].flag} size={44}/><span className="text-xs text-center">{TEAMS[m.a].name}</span><Stepper value={a} onChange={setA}/></div>
    </div>
    <button onClick={()=>onSave(h,a)} style={{background:"var(--accent)",color:"#0d0d0f",fontFamily:"Anton"}} className="w-full py-3.5 rounded-2xl text-lg">GUARDAR PRONÓSTICO</button>
  </Sheet>;
}
function ResultModal({ m, bracket, current, onClose, onSave }) {
  const [hId,aId]=matchTeams(m,bracket.P);
  const [h,setH]=useState(current?.h??0),[a,setA]=useState(current?.a??0),[pen,setPen]=useState(current?.pen??null);
  const ko = m.stage!=="group", tie = ko && h===a, canSave=!tie||!!pen;
  return <Sheet onClose={onClose}>
    <div className="flex justify-between items-center mb-6"><span className="text-[11px] uppercase tracking-widest opacity-50">Resultado real · M{m.no}</span><button onClick={onClose}><X size={20} className="opacity-60"/></button></div>
    <div className="flex items-center justify-between gap-3 mb-6">
      <div className="flex flex-col items-center gap-2 flex-1"><Flag code={TEAMS[hId].flag} size={44}/><span className="text-xs text-center">{TEAMS[hId].name}</span><Stepper value={h} onChange={setH}/></div>
      <span style={{fontFamily:"Anton"}} className="text-2xl opacity-30">–</span>
      <div className="flex flex-col items-center gap-2 flex-1"><Flag code={TEAMS[aId].flag} size={44}/><span className="text-xs text-center">{TEAMS[aId].name}</span><Stepper value={a} onChange={setA}/></div>
    </div>
    {tie && <div className="mb-5"><div className="text-[11px] uppercase tracking-widest opacity-50 mb-2 text-center">Empate · ¿quién avanza (penales)?</div>
      <div className="flex gap-2">{[["h",hId],["a",aId]].map(([k,id])=>(<button key={k} onClick={()=>setPen(k)} style={{background:pen===k?"var(--accent)":"#26262c",color:pen===k?"#0d0d0f":"#ECEAE4"}} className="flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5"><Flag code={TEAMS[id].flag} size={18}/> {TEAMS[id].name}</button>))}</div></div>}
    <button onClick={()=>onSave(h,a,tie?pen:null)} disabled={!canSave} style={{background:canSave?"var(--accent)":"#26262c",color:canSave?"#0d0d0f":"#6b6862",fontFamily:"Anton"}} className="w-full py-3.5 rounded-2xl text-lg">GUARDAR RESULTADO</button>
  </Sheet>;
}
function BellModal({ m, bracket, onClose }) {
  const [hId,aId]=matchTeams(m,bracket.P);
  const names = hId&&aId ? [TEAMS[hId].name,TEAMS[aId].name] : null;
  const opt=(min,label)=>(<button onClick={()=>{ downloadICS(m,names,min); onClose(); }} className="flex-1 py-3 rounded-xl text-sm font-semibold" style={{background:"#26262c",color:"#ECEAE4"}}>{label}</button>);
  return <Sheet onClose={onClose}>
    <div className="flex justify-between items-center mb-2"><span className="text-[11px] uppercase tracking-widest opacity-50">Recordatorio</span><button onClick={onClose}><X size={20} className="opacity-60"/></button></div>
    <p className="text-sm opacity-70 mb-1">{names?names.join(" vs "):`Partido M${m.no}`}</p>
    <p className="text-[11px] opacity-50 mb-5">{fmtCR(m)} CR · {VENUES[m.v].name}</p>
    <p className="text-[11px] uppercase tracking-widest opacity-50 mb-2">Avisarme antes</p>
    <div className="flex gap-2">{opt(120,"2 horas")}{opt(60,"1 hora")}{opt(30,"30 min")}</div>
    <p className="text-[11px] opacity-40 mt-4 text-center">Se agrega a tu calendario del teléfono con la alarma puesta.</p>
  </Sheet>;
}