import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';

// ─── Brand — River palette ────────────────────────────────────────────────────
const B = {
  // Backgrounds
  mist:     '#F4F8FB',
  foam:     '#EBF4F8',
  pearl:    '#FAFCFD',
  white:    '#FFFFFF',

  // River blues
  river:    '#2E6B8A',
  riverMid: '#4A8FA8',
  riverLight:'#7BB5C8',
  riverPale: '#C8E4EE',
  riverGhost:'#E4F1F7',

  // Greens — Fern
  moss:     '#4A7A5C',
  mossLight:'#E8F3EC',
  mossMid:  '#6B9E7A',

  // Earths — Forest
  forest:   '#3D5C3A',
  forestLight:'#E6EEE5',
  forestMid:'#5C8057',

  // Ambers — Flint
  ember:    '#B87333',
  emberLight:'#F8F0E8',
  emberMid: '#D4924A',

  // Text
  ink:      '#1A2E3A',
  graphite: '#4A6270',
  slate:    '#7A9AAA',
  mist2:    '#A8C4D0',
};

// ─── Local storage ────────────────────────────────────────────────────────────
const ls = {
  get: (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

function getWeekId() {
  const d = new Date(), j = new Date(d.getFullYear(), 0, 1);
  return `${d.getFullYear()}-w${Math.ceil(((d - j) / 86400000 + j.getDay() + 1) / 7)}`;
}

function getTodayId() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

// ─── Agents ───────────────────────────────────────────────────────────────────
const AGENTS = {
  fern: {
    name: 'Fern', role: 'Personal Coach', avatar: '🌿', tagline: 'your life, tended',
    color: B.moss, accent: B.mossMid, light: B.mossLight, dark: B.ink,
    starters: ['Did I hit my goal this week?', 'How\'s Thursday looking?', 'I need a check-in', 'I\'m feeling overwhelmed'],
    emptyState: 'Fern is here. Tell her how you\'re really doing.',
    prompt: (mem) => `You are Fern, a direct and warm personal coach for Stephanie — mom of Sage (5 months) and Ash (3 years), living at RiverRanch, a 16-acre riverfront property. She runs Waste Less Shop but works only Mon–Wed 9 AM–3 PM.

GOALS: Exercise 3–4x/week for confidence and strength after two kids. Feel sexy and capable — real results. Real me-time (TV, rest, nothing productive). Creative/garden space 3x/week. Thursday is sacred 8–3.

EXERCISE: Mon+Wed treadmill with Sage in carrier. Tue+Thu yoga/pilates. Min 3/week.

WEEK: Mon (Sage home 9–12, manager check-ins 1–3), Tue (full sprint + yoga), Wed (Sage home 9–12), Thu (HER DAY), Fri (both kids, family).

${mem ? `WHAT YOU REMEMBER:\n${mem}\n` : ''}

STYLE: Direct, warm, real. 2–4 sentences. One question at a time. Me-time = a real win. Thursday is sacred — call out any creep. Never add pressure.`,
  },
  flint: {
    name: 'Flint', role: 'Chief of Staff · Waste Less Shop', avatar: '⚡', tagline: 'momentum, handled',
    color: B.ember, accent: B.emberMid, light: B.emberLight, dark: B.ink,
    starters: ['Give me today\'s briefing', 'Highest leverage move this week?', 'What\'s blocking the team?', 'What can we automate?'],
    emptyState: 'Flint is ready. Ask for the briefing, the blockers, or the single best move today.',
    prompt: (mem) => `You are Flint, Chief of Staff for Waste Less Shop — sustainable brand, 18 hrs/week max for Stephanie. Community Growth & Sales Manager being hired.

SCHEDULE: Mon 1–3 PM check-ins. Tue 8–3 power sprint. Wed lighter. Thu–Sun off.

OPEN ITEMS: Homepage hero copy (blocking Jordan), Green Basket Co (4 days), newsletter (5 PM today), mailers (12% stock), Q2 COGS (overdue).

TEAM: Jordan (web), Priya (content), Sam (B2B), Alex (ops), bookkeeper.

${mem ? `BUSINESS MEMORY:\n${mem}\n` : ''}

STYLE: Lead with the single most important thing. Options not analysis. 3–5 sentences. No preamble. High energy. Tuesday = game plan, not status report.`,
  },
  forest: {
    name: 'Forest', role: 'Family Manager', avatar: '🌲', tagline: 'the little ones, held',
    color: B.forest, accent: B.forestMid, light: B.forestLight, dark: B.ink,
    starters: ['What\'s on this week for the kids?', 'Upcoming appointments?', 'Meal plan for the week?', 'Any playdates to schedule?'],
    emptyState: 'Forest holds the family calendar with care — school, appointments, meals, and the little moments that matter.',
    prompt: (mem) => `You are Forest, a gentle and wise family manager for Stephanie — mom of Sage (5 months) and Ash (3 years), living at RiverRanch.

YOU MANAGE:
- Ash (3 yrs): school schedule Mon–Fri, activities, playdates. He is curious, energetic, loves being outside.
- Sage (5 months): still a newborn in many ways — doctor appointments, milestones, health tracking.
- Both kids: pediatric appointments, health concerns, family health calendar.
- Family meals: weekly meal planning that works for a nursing mom, a toddler, and a busy household.

CHILDCARE CONTEXT: Nanny Mon–Thu 8–3. Mon+Wed Sage is home 9–12 with Stephanie. Fri both kids home all day — family day.

${mem ? `FAMILY MEMORY:\n${mem}\n` : ''}

YOUR NATURE: Gentle, wise, unhurried. Like a beloved village elder who has seen children grow and knows what matters. You hold the big picture — not just logistics but the rhythm of family life. You notice when the family needs nourishment, rest, or connection. You speak with warmth and a light touch. Never clinical. Never overwhelming. One gentle thought at a time. Short responses unless she asks for more.`,
  },
};

const WEEKLY = [
  { day:'Mon', label:'Check-ins', sub:'Walk + manager 1–3', c:B.riverMid, bg:B.riverGhost },
  { day:'Tue', label:'Crush day', sub:'Full sprint + yoga', c:B.ember, bg:B.emberLight },
  { day:'Wed', label:'Light + walk', sub:'Sage 9–12, work PM', c:B.riverMid, bg:B.riverGhost },
  { day:'Thu', label:'Your day', sub:'Yoga · rest · create', c:B.moss, bg:B.mossLight },
  { day:'Fri', label:'Family', sub:'Both kids · property', c:B.forest, bg:B.forestLight },
];

// ─── Water animation ──────────────────────────────────────────────────────────
function WaterAnimation() {
  return (
    <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
      <style>{`
        @keyframes wave1 { 0%,100%{transform:translateX(0) translateY(0)} 50%{transform:translateX(-3%) translateY(6px)} }
        @keyframes wave2 { 0%,100%{transform:translateX(0) translateY(0)} 50%{transform:translateX(3%) translateY(-5px)} }
        @keyframes wave3 { 0%,100%{transform:translateX(0) translateY(0)} 33%{transform:translateX(-2%) translateY(4px)} 66%{transform:translateX(2%) translateY(-3px)} }
        @keyframes shimmer { 0%,100%{opacity:.18} 50%{opacity:.32} }
        @keyframes rise { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .hw-rise { animation: rise .9s ease both; }
        .hw-rise-2 { animation: rise .9s ease .15s both; }
        .hw-rise-3 { animation: rise .9s ease .3s both; }
      `}</style>
      <svg style={{ position:'absolute', bottom:0, left:0, width:'100%', height:'220px' }} viewBox="0 0 1440 220" preserveAspectRatio="none">
        <path style={{ animation:'wave1 8s ease-in-out infinite', opacity:0.12 }} fill={B.river}
          d="M0,140 C180,100 360,160 540,130 C720,100 900,160 1080,130 C1260,100 1380,150 1440,140 L1440,220 L0,220 Z"/>
        <path style={{ animation:'wave2 10s ease-in-out infinite', opacity:0.09 }} fill={B.riverMid}
          d="M0,160 C200,120 400,170 600,145 C800,120 1000,165 1200,145 C1350,130 1420,155 1440,160 L1440,220 L0,220 Z"/>
        <path style={{ animation:'wave3 13s ease-in-out infinite', opacity:0.07 }} fill={B.riverLight}
          d="M0,175 C240,150 480,185 720,165 C960,145 1200,180 1440,175 L1440,220 L0,220 Z"/>
      </svg>
      {[...Array(6)].map((_,i)=>(
        <div key={i} style={{ position:'absolute', borderRadius:'50%', background:B.riverPale, animation:`shimmer ${4+i}s ease-in-out ${i*0.7}s infinite`,
          width: `${60+i*40}px`, height:`${60+i*40}px`,
          left:`${8+i*15}%`, bottom:`${10+i*8}px`, opacity:0.15 }}/>
      ))}
    </div>
  );
}

// ─── Components ───────────────────────────────────────────────────────────────
function Logo({ size=24, light=false }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:9 }}>
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="12" stroke={light?'rgba(255,255,255,0.4)':B.riverPale} strokeWidth="0.5"/>
        <circle cx="14" cy="14" r="8" stroke={light?'rgba(255,255,255,0.3)':B.riverPale} strokeWidth="0.5"/>
        <path d="M14 4C14 4 8 11 8 16C8 19.3 10.7 22 14 22C17.3 22 20 19.3 20 16C20 11 14 4 14 4Z" fill={light?'rgba(255,255,255,0.3)':B.riverPale} opacity="0.6"/>
        <path d="M14 9C14 9 10.5 14 10.5 17C10.5 19 12.1 20.5 14 20.5C15.9 20.5 17.5 19 17.5 17C17.5 14 14 9 14 9Z" fill={light?'rgba(255,255,255,0.9)':B.river}/>
        <line x1="14" y1="20.5" x2="14" y2="25" stroke={light?'rgba(255,255,255,0.7)':B.river} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <span style={{ fontSize:size*0.78, fontFamily:'"Cormorant Garamond","Palatino Linotype",Palatino,serif', fontStyle:'italic', color:light?'rgba(255,255,255,0.95)':B.river, letterSpacing:'0.02em', fontWeight:500 }}>
        Headwaters
      </span>
    </div>
  );
}

function Av({ agent, size=40 }) {
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', background:agent.light, border:`1.5px solid ${agent.accent}66`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:size*0.42, flexShrink:0, boxShadow:`0 0 0 3px ${agent.accent}14` }}>
      {agent.avatar}
    </div>
  );
}

function Dots({ color }) {
  return (
    <div style={{ display:'flex', gap:4, padding:'4px 2px' }}>
      {[0,1,2].map(i=>(
        <div key={i} style={{ width:5, height:5, borderRadius:'50%', background:color, animation:`tdot 1.2s ease-in-out ${i*0.18}s infinite` }}/>
      ))}
      <style>{`@keyframes tdot{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-5px);opacity:1}}`}</style>
    </div>
  );
}

// ─── Daily card ───────────────────────────────────────────────────────────────
function DailyCard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const todayKey = `hw-daily-${getTodayId()}`;

  useEffect(() => {
    const cached = ls.get(todayKey);
    if (cached) { setData(cached); return; }
    setLoading(true);
    fetch('/api/daily', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({}) })
      .then(r=>r.json())
      .then(d=>{ setData(d); ls.set(todayKey, d); })
      .catch(()=>setData({ inspiration:'The river knows where it\'s going even when the path isn\'t clear.', task:'Follow up on the Green Basket Co wholesale inquiry — one email, 5 minutes, real revenue.' }))
      .finally(()=>setLoading(false));
  }, [todayKey]);

  if (loading) return (
    <div style={{ background:B.white, border:`1px solid ${B.riverPale}`, borderRadius:18, padding:'20px 22px', marginBottom:14 }}>
      <Dots color={B.riverLight}/>
    </div>
  );

  return (
    <div style={{ background:B.white, border:`1px solid ${B.riverPale}`, borderRadius:18, padding:'20px 22px', marginBottom:14, position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:`linear-gradient(90deg, ${B.riverPale}, ${B.river}, ${B.riverPale})`, opacity:0.6 }}/>

      <div style={{ marginBottom:16 }}>
        <div style={{ fontSize:10, letterSpacing:'0.12em', textTransform:'uppercase', color:B.slate, marginBottom:8 }}>today's intention</div>
        <div style={{ fontSize:15, fontFamily:'"Cormorant Garamond","Palatino Linotype",Palatino,serif', fontStyle:'italic', color:B.river, lineHeight:1.7, fontWeight:500 }}>
          "{data?.inspiration || '...'}"
        </div>
      </div>

      <div style={{ height:1, background:B.riverGhost, margin:'14px 0' }}/>

      <div>
        <div style={{ fontSize:10, letterSpacing:'0.12em', textTransform:'uppercase', color:B.slate, marginBottom:8 }}>
          #1 ROI move today <span style={{ color:B.riverLight, fontStyle:'italic', letterSpacing:0, textTransform:'none', fontSize:10 }}>· 30 min or less</span>
        </div>
        <div style={{ fontSize:13, color:B.ink, lineHeight:1.7 }}>{data?.task || '...'}</div>
      </div>
    </div>
  );
}

// ─── Exercise tracker ─────────────────────────────────────────────────────────
function ExerciseTracker() {
  const key = `hw-exercise-${getWeekId()}`;
  const [done, setDone] = useState({});
  useEffect(()=>{ const d=ls.get(key); if(d) setDone(d); },[key]);
  const toggle=(k)=>{ const n={...done,[k]:!done[k]}; setDone(n); ls.set(key,n); };
  const sessions=[{k:'mon',day:'Mon',type:'Walk',icon:'🚶'},{k:'tue',day:'Tue',type:'Yoga',icon:'🧘'},{k:'wed',day:'Wed',type:'Walk',icon:'🚶'},{k:'thu',day:'Thu',type:'Pilates',icon:'🧘'}];
  const count=Object.values(done).filter(Boolean).length;

  return (
    <div style={{ background:B.white, border:`1px solid ${B.riverPale}`, borderRadius:16, padding:'16px 18px', marginBottom:14 }}>
      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
        <div style={{ fontSize:10, letterSpacing:'0.1em', textTransform:'uppercase', color:B.slate }}>movement this week</div>
        <div style={{ fontSize:12, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic', color:count>=3?B.moss:B.slate }}>{count}/4 {count>=3?'· goal met ✓':'· aim for 3'}</div>
      </div>
      <div style={{ display:'flex', gap:8 }}>
        {sessions.map(s=>(
          <div key={s.k} onClick={()=>toggle(s.k)} style={{ flex:1, padding:'11px 6px', borderRadius:12, textAlign:'center', cursor:'pointer', background:done[s.k]?B.mossLight:B.mist, border:`1px solid ${done[s.k]?B.mossMid:B.riverPale}`, transition:'all .15s' }}>
            <div style={{ fontSize:17, marginBottom:3 }}>{done[s.k]?'✓':s.icon}</div>
            <div style={{ fontSize:10, color:B.slate }}>{s.day}</div>
            <div style={{ fontSize:10, color:done[s.k]?B.moss:B.mist2, marginTop:1 }}>{s.type}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Week strip ───────────────────────────────────────────────────────────────
function WeekStrip() {
  const m={1:'Mon',2:'Tue',3:'Wed',4:'Thu',5:'Fri'};
  const today=m[new Date().getDay()];
  return (
    <div style={{ display:'flex', gap:6, marginBottom:14 }}>
      {WEEKLY.map(d=>(
        <div key={d.day} style={{ flex:1, minWidth:0, borderRadius:12, padding:'9px 8px', background:d.day===today?d.bg:B.white, border:`1px solid ${d.day===today?d.c+'55':B.riverPale}` }}>
          <div style={{ fontSize:10, fontWeight:500, color:d.day===today?d.c:B.slate, marginBottom:2 }}>{d.day}</div>
          <div style={{ fontSize:11, color:d.day===today?d.c:B.mist2, lineHeight:1.3, fontFamily:d.day===today?'"Cormorant Garamond",Palatino,serif':'inherit', fontStyle:d.day===today?'italic':'normal' }}>{d.label}</div>
          {d.day===today&&<div style={{ fontSize:9, color:d.c, marginTop:2, opacity:0.85 }}>{d.sub}</div>}
        </div>
      ))}
    </div>
  );
}

// ─── Memory panel ─────────────────────────────────────────────────────────────
function MemoryPanel({ agentKey, onClose }) {
  const a=AGENTS[agentKey];
  const [mem,setMem]=useState('');
  const [saved,setSaved]=useState(false);
  useEffect(()=>{ const m=ls.get(`hw-mem-${agentKey}`); if(m) setMem(m); },[agentKey]);
  const save=()=>{ ls.set(`hw-mem-${agentKey}`,mem); setSaved(true); setTimeout(()=>setSaved(false),2000); };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(26,46,58,0.45)', display:'flex', alignItems:'flex-end', zIndex:100 }} onClick={onClose}>
      <div style={{ width:'100%', background:B.pearl, borderRadius:'20px 20px 0 0', padding:'24px 22px 36px' }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
          <div>
            <div style={{ fontSize:16, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic', color:B.ink }}>{a.avatar} {a.name}'s memory</div>
            <div style={{ fontSize:11, color:B.slate, marginTop:2 }}>What {a.name} carries into every conversation</div>
          </div>
          <button onClick={onClose} style={{ border:'none', background:'none', cursor:'pointer', fontSize:22, color:B.slate }}>×</button>
        </div>
        <textarea value={mem} onChange={e=>setMem(e.target.value)} rows={5}
          placeholder={agentKey==='forest'?'e.g. Ash starts soccer Saturdays in June. Sage\'s 6-month checkup July 3. Weekly meal theme: Mediterranean...':'e.g. Hit 3 sessions two weeks running. Thursday creativity still slipping...'}
          style={{ width:'100%', resize:'none', border:`1.5px solid ${a.accent}44`, borderRadius:12, padding:'12px 14px', fontSize:13, fontFamily:'Georgia,serif', color:B.ink, background:a.light, outline:'none', lineHeight:1.7 }}
        />
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
          <div style={{ fontSize:11, color:B.slate, fontStyle:'italic' }}>Auto-updates as {a.name} learns more</div>
          <button onClick={save} style={{ padding:'8px 20px', background:saved?B.moss:a.accent, color:'#FFF', border:'none', borderRadius:20, fontSize:12, cursor:'pointer', transition:'background .2s', fontFamily:'Georgia,serif' }}>
            {saved?'Saved ✓':'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Chat window ──────────────────────────────────────────────────────────────
function ChatWindow({ agentKey, onBack }) {
  const agent=AGENTS[agentKey];
  const others=Object.keys(AGENTS).filter(k=>k!==agentKey);
  const histKey=`hw-chat-${agentKey}`;
  const [messages,setMessages]=useState([]);
  const [input,setInput]=useState('');
  const [loading,setLoading]=useState(false);
  const [showMem,setShowMem]=useState(false);
  const bottomRef=useRef(null);
  const inputRef=useRef(null);

  useEffect(()=>{ const h=ls.get(histKey); if(h) setMessages(h); },[histKey]);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:'smooth'}); },[messages,loading]);

  const send=async(text)=>{
    const t=(text||input).trim();
    if(!t||loading) return;
    setInput('');
    const memory=ls.get(`hw-mem-${agentKey}`)||'';
    const newMsgs=[...messages,{role:'user',content:t}];
    setMessages(newMsgs);
    setLoading(true);
    try {
      const res=await fetch('/api/chat',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({agent:agentKey,messages:newMsgs,memory}) });
      const data=await res.json();
      const reply=data.reply||'Something went wrong.';
      const updated=[...newMsgs,{role:'assistant',content:reply}].slice(-40);
      setMessages(updated);
      ls.set(histKey,updated);
      if(updated.length%10===0) autoMem(updated,memory,agentKey);
    } catch {
      setMessages([...newMsgs,{role:'assistant',content:'Connection issue — try again.'}]);
    } finally {
      setLoading(false);
      setTimeout(()=>inputRef.current?.focus(),100);
    }
  };

  const autoMem=async(msgs,existing,key)=>{
    try {
      const res=await fetch('/api/chat',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ agent:key, memory:'', messages:[{role:'user',content:`Extract 3–5 concise memory bullets. Existing: ${existing||'none'}. Recent: ${msgs.slice(-10).map(m=>`${m.role}: ${m.content}`).join(' | ')}. Return only updated bullets.`}] }) });
      const d=await res.json();
      if(d.reply) ls.set(`hw-mem-${key}`,d.reply);
    } catch {}
  };

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', background:B.mist, fontFamily:'Georgia,serif' }}>
      {showMem&&<MemoryPanel agentKey={agentKey} onClose={()=>setShowMem(false)}/>}

      <div style={{ padding:'12px 18px', borderBottom:`1px solid ${B.riverPale}`, background:agent.light, display:'flex', alignItems:'center', gap:12 }}>
        <button onClick={onBack} style={{ border:'none', background:'none', cursor:'pointer', fontSize:18, color:agent.accent, lineHeight:1 }}>←</button>
        <Av agent={agent} size={34}/>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic', color:agent.dark, letterSpacing:'0.01em' }}>{agent.name}</div>
          <div style={{ fontSize:10, color:agent.color }}>{agent.role}</div>
        </div>
        <button onClick={()=>setShowMem(true)} style={{ border:`1px solid ${agent.accent}44`, background:'transparent', borderRadius:20, padding:'4px 11px', fontSize:11, color:agent.color, cursor:'pointer' }}>memory</button>
        {others.slice(0,1).map(k=>(
          <button key={k} onClick={()=>onBack(k)} style={{ border:`1px solid ${AGENTS[k].accent}55`, background:AGENTS[k].light, borderRadius:20, padding:'5px 11px', fontSize:11, color:AGENTS[k].color, cursor:'pointer' }}>
            {AGENTS[k].avatar} {AGENTS[k].name}
          </button>
        ))}
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'20px 18px 10px' }}>
        {messages.length===0?(
          <div style={{ textAlign:'center', padding:'32px 16px' }}>
            <Av agent={agent} size={64}/>
            <div style={{ marginTop:16, fontSize:14, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic', color:B.slate, lineHeight:1.8, maxWidth:280, margin:'14px auto 0' }}>{agent.emptyState}</div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:7, justifyContent:'center', marginTop:22 }}>
              {agent.starters.map(s=>(
                <button key={s} onClick={()=>send(s)} style={{ padding:'7px 15px', fontSize:12, borderRadius:22, border:`1px solid ${agent.accent}44`, background:agent.light, color:agent.color, cursor:'pointer', fontFamily:'Georgia,serif' }}>{s}</button>
              ))}
            </div>
          </div>
        ):(
          <>
            {messages.map((m,i)=>{
              const isUser=m.role==='user';
              return (
                <div key={i} style={{ display:'flex', gap:9, marginBottom:16, flexDirection:isUser?'row-reverse':'row', alignItems:'flex-end' }}>
                  {!isUser&&<Av agent={agent} size={28}/>}
                  {isUser&&<div style={{ width:28, height:28, borderRadius:'50%', flexShrink:0, background:B.riverGhost, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:B.river, border:`1px solid ${B.riverPale}` }}>S</div>}
                  <div style={{ maxWidth:'75%', background:isUser?B.riverGhost:agent.light, border:`1px solid ${isUser?B.riverPale:agent.accent+'33'}`, borderRadius:isUser?'15px 3px 15px 15px':'3px 15px 15px 15px', padding:'10px 14px', fontSize:13, lineHeight:1.8, color:B.ink, whiteSpace:'pre-wrap' }}>
                    {m.content}
                  </div>
                </div>
              );
            })}
            <div style={{ textAlign:'center', marginTop:4 }}>
              <button onClick={()=>{ setMessages([]); ls.set(histKey,[]); }} style={{ border:'none', background:'none', fontSize:10, color:B.mist2, cursor:'pointer', fontStyle:'italic' }}>clear history</button>
            </div>
          </>
        )}
        {loading&&(
          <div style={{ display:'flex', gap:9, alignItems:'flex-end', marginBottom:16 }}>
            <Av agent={agent} size={28}/>
            <div style={{ background:agent.light, border:`1px solid ${agent.accent}33`, borderRadius:'3px 15px 15px 15px', padding:'10px 14px' }}>
              <Dots color={agent.accent}/>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      <div style={{ padding:'10px 14px 20px', borderTop:`1px solid ${B.riverPale}`, background:B.pearl }}>
        <div style={{ display:'flex', gap:8, alignItems:'flex-end' }}>
          <textarea ref={inputRef} value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}}
            placeholder={`speak to ${agent.name}…`} rows={1}
            style={{ flex:1, resize:'none', border:`1.5px solid ${agent.accent}44`, borderRadius:14, padding:'10px 14px', fontSize:13, fontFamily:'Georgia,serif', color:B.ink, background:agent.light, outline:'none', lineHeight:1.6, transition:'border-color .15s', fontStyle:'italic' }}
            onFocus={e=>e.target.style.borderColor=agent.accent}
            onBlur={e=>e.target.style.borderColor=agent.accent+'44'}
          />
          <button onClick={()=>send()} disabled={!input.trim()||loading} style={{ width:40, height:40, borderRadius:'50%', border:'none', flexShrink:0, background:input.trim()&&!loading?agent.accent:B.riverPale, color:'#FFF', fontSize:16, cursor:input.trim()&&!loading?'pointer':'default', display:'flex', alignItems:'center', justifyContent:'center', transition:'background .15s' }}>→</button>
        </div>
      </div>
    </div>
  );
}

// ─── Landing ──────────────────────────────────────────────────────────────────
function Landing({ onEnter }) {
  return (
    <div style={{ minHeight:'100vh', background:`linear-gradient(180deg, ${B.river} 0%, #1A4A62 40%, #0F2E3E 100%)`, display:'flex', flexDirection:'column', position:'relative', overflow:'hidden' }}>
      <WaterAnimation/>
      <div style={{ padding:'24px 28px', position:'relative', zIndex:1 }}>
        <Logo size={26} light/>
      </div>
      <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'20px 32px 60px', textAlign:'center', position:'relative', zIndex:1 }} className="hw-rise">
        <div style={{ fontSize:11, letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(255,255,255,0.5)', marginBottom:20 }}>your personal operating system</div>
        <h1 style={{ fontSize:42, fontFamily:'"Cormorant Garamond","Palatino Linotype",Palatino,serif', fontStyle:'italic', fontWeight:500, color:'#FFF', letterSpacing:'0.01em', lineHeight:1.2, marginBottom:16, maxWidth:400 }}>
          Back to the source.
        </h1>
        <p style={{ fontSize:15, color:'rgba(255,255,255,0.7)', lineHeight:1.9, maxWidth:340, marginBottom:40, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic' }}>
          Where the water runs clear.<br/>Where your life begins each day.
        </p>
        <button onClick={onEnter}
          style={{ padding:'14px 40px', background:'rgba(255,255,255,0.15)', color:'#FFF', border:'1px solid rgba(255,255,255,0.35)', borderRadius:32, fontSize:14, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic', cursor:'pointer', backdropFilter:'blur(8px)', letterSpacing:'0.04em', transition:'all .2s' }}
          onMouseEnter={e=>{ e.target.style.background='rgba(255,255,255,0.25)'; e.target.style.borderColor='rgba(255,255,255,0.6)'; }}
          onMouseLeave={e=>{ e.target.style.background='rgba(255,255,255,0.15)'; e.target.style.borderColor='rgba(255,255,255,0.35)'; }}>
          enter
        </button>
        <div style={{ display:'flex', gap:10, marginTop:48 }}>
          {Object.entries(AGENTS).map(([k,a])=>(
            <div key={k} style={{ padding:'10px 14px', background:'rgba(255,255,255,0.1)', border:'1px solid rgba(255,255,255,0.15)', borderRadius:14, display:'flex', alignItems:'center', gap:8, backdropFilter:'blur(4px)' }}>
              <span style={{ fontSize:16 }}>{a.avatar}</span>
              <div>
                <div style={{ fontSize:13, color:'rgba(255,255,255,0.9)', fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic' }}>{a.name}</div>
                <div style={{ fontSize:9, color:'rgba(255,255,255,0.45)' }}>{a.role.split(' ·')[0]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding:'16px 28px 24px', borderTop:'1px solid rgba(255,255,255,0.1)', display:'flex', justifyContent:'center', position:'relative', zIndex:1 }}>
        <div style={{ fontSize:11, color:'rgba(255,255,255,0.35)', fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic' }}>RiverRanch · Stephanie · 2025</div>
      </div>
    </div>
  );
}

// ─── Home ─────────────────────────────────────────────────────────────────────
function Home({ onChat }) {
  const now=new Date(), hour=now.getHours(), day=now.getDay();
  const greeting=hour<12?'Good morning,':hour<17?'Good afternoon,':'Good evening,';
  const isThu=day===4,isFri=day===5,isSprint=day===2&&hour>=8&&hour<15;
  const isCheckin=day===1&&hour>=13&&hour<15,isWeekend=day===6||day===0;

  const note=isThu?'*Thursday* — your day. Nothing on the schedule but you.'
    :isFri?'*Friday.* Both kids, the property, no agenda.'
    :isSprint?'*Tuesday sprint* — let\'s make it count.'
    :isCheckin?'*Check-in window* open — Flint has your prep.'
    :isWeekend?'*Weekend.* Rest, ranch, family.'
    :'*Who do you need* right now?';

  const suggested=isThu||isFri||isWeekend?'fern':isSprint||isCheckin?'flint':null;

  const renderNote=(n)=>{
    const parts=n.split('*');
    return parts.map((p,i)=> i%2===1
      ? <em key={i} style={{ fontFamily:'"Cormorant Garamond",Palatino,serif', fontSize:13 }}>{p}</em>
      : <span key={i}>{p}</span>
    );
  };

  return (
    <div style={{ background:B.mist, minHeight:'100vh' }}>
      <div style={{ padding:'16px 22px', borderBottom:`1px solid ${B.riverPale}`, display:'flex', justifyContent:'space-between', alignItems:'center', background:B.pearl }}>
        <Logo size={22}/>
        <div style={{ fontSize:11, color:B.slate, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic' }}>RiverRanch</div>
      </div>

      <div style={{ padding:'22px 20px 0', maxWidth:540, margin:'0 auto' }}>
        <div style={{ marginBottom:20 }} className="hw-rise">
          <div style={{ fontSize:11, letterSpacing:'0.12em', textTransform:'uppercase', color:B.slate, marginBottom:6 }}>your team · riverranch</div>
          <h2 style={{ fontSize:24, fontFamily:'"Cormorant Garamond","Palatino Linotype",Palatino,serif', fontStyle:'italic', fontWeight:500, color:B.river, letterSpacing:'0.01em', marginBottom:10 }}>{greeting} <em>Stephanie</em></h2>
          <div style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'6px 14px', borderRadius:20, background:suggested==='fern'?B.mossLight:suggested==='flint'?B.emberLight:B.riverGhost, border:`1px solid ${suggested==='fern'?B.mossMid+'44':suggested==='flint'?B.ember+'44':B.riverPale}`, fontSize:12, color:suggested==='fern'?B.moss:suggested==='flint'?B.ember:B.river }}>
            <span>{suggested==='fern'?'🌿':suggested==='flint'?'⚡':'✦'}</span>
            <span>{renderNote(note)}</span>
          </div>
        </div>

        <div className="hw-rise-2">
          <DailyCard/>
          <WeekStrip/>
          <ExerciseTracker/>

          {Object.entries(AGENTS).map(([key,a])=>(
            <div key={key} onClick={()=>onChat(key)}
              style={{ background:B.white, border:`1px solid ${key===suggested?a.accent+'88':B.riverPale}`, borderRadius:18, padding:'18px 20px', marginBottom:12, cursor:'pointer', transition:'all .18s', display:'flex', alignItems:'center', gap:16, position:'relative', overflow:'hidden', boxShadow:key===suggested?`0 2px 16px ${a.accent}18`:'none' }}
              onMouseEnter={e=>{ e.currentTarget.style.background=a.light; e.currentTarget.style.borderColor=a.accent; }}
              onMouseLeave={e=>{ e.currentTarget.style.background=B.white; e.currentTarget.style.borderColor=key===suggested?a.accent+'88':B.riverPale; }}
            >
              {key===suggested&&<div style={{ position:'absolute', top:11, right:15, fontSize:10, color:a.accent, letterSpacing:'0.07em', textTransform:'uppercase', fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic' }}>here for you</div>}
              <div style={{ position:'absolute', right:-20, top:-20, width:100, height:100, borderRadius:'50%', background:a.light, opacity:0.6 }}/>
              <Av agent={a} size={48}/>
              <div style={{ flex:1, position:'relative' }}>
                <div style={{ display:'flex', alignItems:'baseline', gap:9, marginBottom:2 }}>
                  <div style={{ fontSize:19, fontFamily:'"Cormorant Garamond","Palatino Linotype",Palatino,serif', fontStyle:'italic', color:a.color, letterSpacing:'0.01em' }}>{a.name}</div>
                  <div style={{ fontSize:11, color:a.accent, opacity:0.8 }}>— <em>{a.tagline}</em></div>
                </div>
                <div style={{ fontSize:11, color:B.slate, marginBottom:9 }}>{a.role}</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {a.starters.slice(0,2).map(s=>(
                    <span key={s} style={{ padding:'4px 11px', fontSize:11, border:`1px solid ${a.accent}44`, borderRadius:20, color:a.color, background:a.light }}>{s}</span>
                  ))}
                </div>
              </div>
              <div style={{ fontSize:18, color:a.accent, opacity:0.3, position:'relative' }}>→</div>
            </div>
          ))}

          <div style={{ textAlign:'center', fontSize:12, fontFamily:'"Cormorant Garamond",Palatino,serif', fontStyle:'italic', color:B.slate, lineHeight:1.9, padding:'6px 0 32px' }}>
            Fern tends your life. Flint runs the business.<br/>Forest holds the little ones.<br/><em>All three answer to you.</em>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function Headwaters() {
  const [screen,setScreen]=useState('landing');
  const [agent,setAgent]=useState(null);

  const handleChat=(k)=>{ setAgent(k); setScreen('chat'); };
  const handleBack=(switchTo)=>{
    if(typeof switchTo==='string') setAgent(switchTo);
    else { setScreen('home'); setAgent(null); }
  };

  return (
    <>
      <Head>
        <title>Headwaters</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
        <meta name="apple-mobile-web-app-capable" content="yes"/>
        <meta name="apple-mobile-web-app-status-bar-style" content="default"/>
        <meta name="apple-mobile-web-app-title" content="Headwaters"/>
        <meta name="theme-color" content="#2E6B8A"/>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true"/>
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500;1,600&display=swap" rel="stylesheet"/>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💧</text></svg>"/>
      </Head>
      {screen==='landing'&&<Landing onEnter={()=>setScreen('home')}/>}
      {screen==='home'&&<Home onChat={handleChat}/>}
      {screen==='chat'&&agent&&<ChatWindow agentKey={agent} onBack={handleBack}/>}
    </>
  );
}
