import { useState, useEffect, useCallback, useMemo, useRef } from "react";

const BG='#0e1a2e',BG2='#132138',BG3='#1a2d45',BORD='#1f3352',BORD2='#2a4060';
const S={
  ok:   {c:'#34d399',bg:'#062318',bd:'#34d39944',icon:'✓',label:'Listo'},
  proc: {c:'#fbbf24',bg:'#271d06',bd:'#fbbf2444',icon:'◐',label:'En proceso'},
  pend: {c:'#64748b',bg:'#131e2e',bd:'#33405566',icon:'○',label:'Pendiente'},
  block:{c:'#f87171',bg:'#2a0e0e',bd:'#f8717155',icon:'⚠',label:'Bloqueado'},
};
const CYCLE={pend:'proc',proc:'ok',ok:'pend',block:'proc'};
const WORST=ss=>ss.includes('block')?'block':ss.includes('pend')?'pend':ss.includes('proc')?'proc':'ok';
const AREAS={
  tecnica:    {label:'Técnica',    c:'#818cf8',icon:'⚙️', desc:'Hotmart · GHL · Landings · Integraciones'},
  diseno:     {label:'Diseño',     c:'#fbbf24',icon:'🎨', desc:'Carruseles · Reels · Bonos visuales'},
  seguimiento:{label:'Seguimiento',c:'#34d399',icon:'📋', desc:'Lecciones · Materiales · Calendarios'},
  direccion:  {label:'Dirección',  c:'#c084fc',icon:'🎯', desc:'Supervisión general de todos los procesos'},
};
const FASES_LABELS=['Contenido\nOrgánico','Base de\nDatos','Landing\nLT','Hotmart\nLT','Pipeline\nGHL','Entrega\nProducto','Upsell\nHT'];
const FASES_KEYS=['f1','f2','f3','f4','f5','f6','f7'];
const PIN_CORRECTO='2025';
const bc=p=>p>=70?'#34d399':p>=40?'#fbbf24':'#f87171';

const INIT_DATA=[
  {id:'suama',nombre:'Suama',producto:'Desactiva Tu Creencia Limitante',
   ltNombre:'Desactiva Tu Creencia Limitante en 48h',htNombre:'VIP 1:1 Método Mentsua',
   revenueShare:60,emailHotmart:'',
   colores:[{hex:'#1a1a2e',label:'Primario'},{hex:'#c8a96e',label:'Acento'},{hex:'#f5f0e8',label:'Base'}],
   links:{landingLT:'',hotmartLT:'',landingHT:'',instagram:'',tiktok:'',youtube:''},
   lt:[
    {id:'s-l1',t:'Landing page LT',e:'ok',area:'tecnica',fase:'f3'},
    {id:'s-l2',t:'Curso en Hotmart',e:'ok',area:'tecnica',fase:'f4',n:'Config. email atención + WhatsApp pagos pendiente'},
    {id:'s-l3',t:'Bonos + material de apoyo',e:'ok',area:'seguimiento',fase:'f6',n:'⚠ Verificar: posible discrepancia entre bonos de landing y los nuestros (meditación guiada y audio subliminal)'},
    {id:'s-l4',t:'Audio tapping (Suama graba este fin de semana)',e:'proc',area:'seguimiento',fase:'f6',n:'Copy compartido — intentará grabar este fin de semana'},
    {id:'s-l5',t:'Calendario de contenido',e:'proc',area:'seguimiento',fase:'f1',n:'Producido pero no entregado aún'},
    {id:'s-l6',t:'Sub cuenta GHL',e:'ok',area:'tecnica',fase:'f5'},
   ],
   ht:[
    {id:'s-h1',t:'Estructura del programa',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'s-h2',t:'Testimonios',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'s-h3',t:'VSL grabada',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'s-h4',t:'Copy landing lista',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'s-h5',t:'Landing HT (Saúl la monta)',e:'proc',area:'tecnica',fase:'f7',n:'Saúl tiene: VSL, paleta, copy y testimonios. En proceso.'},
    {id:'s-h6',t:'Cuestionario para aplicar al VIP',e:'pend',area:'seguimiento',fase:'f7',n:'Pendiente crear y pasarle a Suama'},
    {id:'s-h7',t:'Página de pago + gracias HT',e:'pend',area:'tecnica',fase:'f7'},
   ]},
  {id:'rafa',nombre:'Rafa',producto:'Rutina Vocal Profesional',
   ltNombre:'Rutina Vocal Profesional',htNombre:'Artist Upgrade Program',
   revenueShare:50,emailHotmart:'',
   colores:[{hex:'#0d1b2a',label:'Primario'},{hex:'#c0392b',label:'Acento'},{hex:'#ffffff',label:'Base'}],
   links:{landingLT:'',hotmartLT:'',landingHT:'',instagram:'',tiktok:'',youtube:''},
   lt:[
    {id:'r-l1',t:'Landing page LT',e:'ok',area:'tecnica',fase:'f3'},
    {id:'r-l2',t:'Producto en Hotmart',e:'ok',area:'tecnica',fase:'f4'},
    {id:'r-l3',t:'Bonos + material de apoyo',e:'ok',area:'seguimiento',fase:'f6'},
    {id:'r-l4',t:'Grabación lecciones',e:'proc',area:'seguimiento',fase:'f6'},
    {id:'r-l5',t:'Edición video lecciones',e:'pend',area:'seguimiento',fase:'f6'},
    {id:'r-l6',t:'Carruseles y reels',e:'ok',area:'diseno',fase:'f1'},
    {id:'r-l7',t:'Sub cuenta GHL',e:'ok',area:'tecnica',fase:'f5'},
   ],
   ht:[
    {id:'r-h1',t:'Estructura curso HT',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'r-h2',t:'Bonos HT',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'r-h3',t:'Material de apoyo HT',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'r-h4',t:'Producto Hotmart HT',e:'pend',area:'tecnica',fase:'f7'},
    {id:'r-h5',t:'Landing HT',e:'pend',area:'tecnica',fase:'f7'},
   ]},
  {id:'vicky',nombre:'Vicky',producto:'Patrón Invisible',
   ltNombre:'Patrón Invisible',htNombre:'Reconectar — Programa HT',
   revenueShare:50,emailHotmart:'',
   colores:[{hex:'#2d1b4e',label:'Primario'},{hex:'#9b59b6',label:'Acento'},{hex:'#fdf6ff',label:'Base'}],
   links:{landingLT:'',hotmartLT:'',landingHT:'',instagram:'',tiktok:'',youtube:''},
   lt:[
    {id:'v-l1',t:'Landing page LT',e:'ok',area:'tecnica',fase:'f3'},
    {id:'v-l2',t:'Producto en Hotmart',e:'ok',area:'tecnica',fase:'f4'},
    {id:'v-l3',t:'Bonos',e:'ok',area:'seguimiento',fase:'f6'},
    {id:'v-l4',t:'Material de apoyo',e:'ok',area:'seguimiento',fase:'f6'},
    {id:'v-l5',t:'Carruseles',e:'ok',area:'diseno',fase:'f1'},
    {id:'v-l6',t:'Video lecciones',e:'proc',area:'seguimiento',fase:'f6'},
    {id:'v-l7',t:'Reels',e:'pend',area:'diseno',fase:'f1'},
    {id:'v-l8',t:'Sub cuenta GHL',e:'ok',area:'tecnica',fase:'f5'},
   ],
   ht:[
    {id:'v-h1',t:'Diseño y creación programa HT',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'v-h2',t:'Bonos HT',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'v-h3',t:'Material de apoyo HT',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'v-h4',t:'Landing HT',e:'pend',area:'tecnica',fase:'f7'},
   ]},
  {id:'juancarlos',nombre:'Juan Carlos',producto:'Psicoimash',
   ltNombre:'Psicoimash — Programa LT',htNombre:'Psicoimash — Programa HT',
   revenueShare:50,emailHotmart:'',
   colores:[{hex:'#0f2d40',label:'Primario'},{hex:'#27ae60',label:'Acento'},{hex:'#f7fbf8',label:'Base'}],
   links:{landingLT:'',hotmartLT:'',landingHT:'',instagram:'',tiktok:'',youtube:''},
   lt:[
    {id:'jc-l1',t:'Curso + bonos + material de apoyo',e:'ok',area:'seguimiento',fase:'f6'},
    {id:'jc-l2',t:'Calendario de contenido',e:'ok',area:'seguimiento',fase:'f1'},
    {id:'jc-l3',t:'Landing page LT',e:'ok',area:'tecnica',fase:'f3'},
    {id:'jc-l4',t:'Producto en Hotmart',e:'ok',area:'tecnica',fase:'f4'},
    {id:'jc-l5',t:'Grabación LT en proceso',e:'proc',area:'seguimiento',fase:'f6',n:'Entrega semana del 18 de mayo — intentará antes'},
    {id:'jc-l6',t:'Episodios anteriores (shorts/reels)',e:'ok',area:'diseno',fase:'f1'},
    {id:'jc-l7',t:'2 episodios largos YouTube',e:'proc',area:'seguimiento',fase:'f1'},
    {id:'jc-l8',t:'Audio bono (grabando Tito)',e:'proc',area:'seguimiento',fase:'f6'},
    {id:'jc-l9',t:'Carruseles (Shay)',e:'ok',area:'diseno',fase:'f1'},
    {id:'jc-la',t:'Conversatorio con papá (pre-lanzamiento)',e:'pend',area:'seguimiento',fase:'f1'},
    {id:'jc-lb',t:'Sub cuenta GHL',e:'ok',area:'tecnica',fase:'f5'},
   ],
   ht:[
    {id:'jc-h1',t:'VSL grabada',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'jc-h2',t:'Curso completo + bonos + material',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'jc-h3',t:'Landing page HT',e:'pend',area:'tecnica',fase:'f7'},
    {id:'jc-h4',t:'Bonos preparados para entrega',e:'pend',area:'seguimiento',fase:'f7'},
   ]},
  {id:'sandra',nombre:'Sandra',producto:'Tu Voz, Tu Canal',
   ltNombre:'Tu Voz, Tu Canal',htNombre:'Tu Canal de Autoridad — HT',
   revenueShare:50,emailHotmart:'',
   colores:[{hex:'#1b2a4a',label:'Primario'},{hex:'#c9973e',label:'Acento'},{hex:'#faf7f2',label:'Base'}],
   links:{landingLT:'',hotmartLT:'',landingHT:'',instagram:'',tiktok:'',youtube:''},
   lt:[
    {id:'sa-l1',t:'VSL grabada',e:'ok',area:'seguimiento',fase:'f6',n:'Nueva VSL cargada en carpeta — espectacular'},
    {id:'sa-l2',t:'Bonos creados',e:'ok',area:'diseno',fase:'f6'},
    {id:'sa-l3',t:'Producto en Hotmart',e:'ok',area:'tecnica',fase:'f4'},
    {id:'sa-l4',t:'Lecciones en grabación',e:'proc',area:'seguimiento',fase:'f6',n:'Entrega estimada semana del 25 de mayo'},
    {id:'sa-l5',t:'Material de apoyo — cuaderno de trabajo LT',e:'ok',area:'seguimiento',fase:'f6'},
    {id:'sa-l6',t:'Landing page LT',e:'proc',area:'tecnica',fase:'f3',n:'En diseño actualmente'},
    {id:'sa-l7',t:'Clase semanal en vivo (estructura)',e:'pend',area:'seguimiento',fase:'f7'},
    {id:'sa-l8',t:'Ajustar calendario TikTok o eliminar',e:'pend',area:'seguimiento',fase:'f1'},
    {id:'sa-l9',t:'Sub cuenta GHL',e:'ok',area:'tecnica',fase:'f5'},
   ],
   ht:[
    {id:'sa-h1',t:'Módulos HT + material de apoyo',e:'proc',area:'seguimiento',fase:'f7',n:'Terminados — pendiente revisión final de Mariem'},
    {id:'sa-h2',t:'Bono 1 — Tu Canal en Marcha (webinar 90 min)',e:'pend',area:'seguimiento',fase:'f7',n:'Pendiente confirmación de Sandra'},
    {id:'sa-h3',t:'Bono 2 — La Voz como Instrumento (mini-curso)',e:'pend',area:'seguimiento',fase:'f7',n:'Pendiente confirmación de Sandra'},
    {id:'sa-h4',t:'Bono 3 — El Canal en 48 Horas (guía config.)',e:'pend',area:'seguimiento',fase:'f7',n:'Pendiente confirmación de Sandra'},
    {id:'sa-h5',t:'VSL HT',e:'proc',area:'seguimiento',fase:'f7',n:'Iniciada — en pausa hasta confirmar bonos con Sandra'},
    {id:'sa-h6',t:'Landing HT',e:'pend',area:'tecnica',fase:'f7'},
   ]},
  {id:'gusleyma',nombre:'Gusleyma',producto:'Vuelve a Ti',
   ltNombre:'Vuelve a Ti',htNombre:'Rediseña Tu Esencia',
   revenueShare:40,emailHotmart:'',
   colores:[{hex:'#2c1810',label:'Primario'},{hex:'#d4845a',label:'Acento'},{hex:'#fdf8f5',label:'Base'}],
   links:{landingLT:'',hotmartLT:'',landingHT:'',instagram:'',tiktok:'',youtube:''},
   lt:[
    {id:'g-l1',t:'VSL grabada',e:'proc',area:'seguimiento',fase:'f6',n:'Falta edición'},
    {id:'g-l2',t:'Lecciones en grabación',e:'proc',area:'seguimiento',fase:'f6',n:'Entrega semana del 4 de mayo — intentará antes'},
    {id:'g-l3',t:'Estructura webinar semanal',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'g-l4',t:'Producto en Hotmart',e:'ok',area:'tecnica',fase:'f4'},
    {id:'g-l5',t:'Bonos + material de apoyo',e:'ok',area:'seguimiento',fase:'f6'},
    {id:'g-l6',t:'Calendario de contenido',e:'pend',area:'seguimiento',fase:'f1'},
    {id:'g-l7',t:'Landing page LT',e:'pend',area:'tecnica',fase:'f3'},
    {id:'g-l8',t:'Sub cuenta GHL',e:'ok',area:'tecnica',fase:'f5'},
   ],
   ht:[
    {id:'g-h1',t:'Copy VSL HT',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'g-h2',t:'Estructura del programa detallada',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'g-h3',t:'Lecciones listas para grabar',e:'ok',area:'seguimiento',fase:'f7'},
    {id:'g-h4',t:'Bonos + material de apoyo HT',e:'proc',area:'diseno',fase:'f7',n:'En proceso de diseño'},
    {id:'g-h5',t:'Landing completa HT',e:'proc',area:'tecnica',fase:'f7',n:'En proceso de diseño'},
   ]},
];

const avance=tasks=>{if(!tasks.length)return 0;return Math.round((tasks.filter(t=>t.e==='ok').length+tasks.filter(t=>t.e==='proc').length*0.5)/tasks.length*100);};
const semaforo=c=>{const all=[...c.lt,...c.ht],pct=avance(all);if(all.some(t=>t.e==='block')&&pct<50)return'#f87171';if(pct>=68)return'#34d399';if(pct>=40)return'#fbbf24';return'#f87171';};
const getFaseEstado=(c,fk)=>{const t=[...c.lt,...c.ht].filter(t=>t.fase===fk);return t.length?WORST(t.map(t=>t.e)):'ok';};

// ── HOTMART API ────────────────────────────────────────────────────
const HOTMART_TOKEN_URL='https://api-sec-vlc.hotmart.com/security/oauth/token';
const HOTMART_SALES_URL='https://developers.hotmart.com/payments/api/v1/sales/history';

async function getHotmartToken(clientId,clientSecret,basic){
  const res=await fetch(`${HOTMART_TOKEN_URL}?grant_type=client_credentials&client_id=${clientId}&client_secret=${clientSecret}`,{
    method:'POST',
    headers:{'Authorization':`Basic ${basic}`,'Content-Type':'application/json'},
  });
  if(!res.ok)throw new Error(`Auth error: ${res.status}`);
  const d=await res.json();
  return d.access_token;
}

async function fetchSales(token,productId,startMs,endMs){
  const url=`${HOTMART_SALES_URL}?product_id=${productId}&start_date=${startMs}&end_date=${endMs}&max_results=100`;
  const res=await fetch(url,{headers:{'Authorization':`Bearer ${token}`,'Content-Type':'application/json'}});
  if(!res.ok)throw new Error(`Sales error: ${res.status}`);
  const d=await res.json();
  return d.items||[];
}

// ── SUBCOMPONENTES ─────────────────────────────────────────────────
function Tarea({task,onCycle,onNote,showClient=false}){
  const st=S[task.e],ar=AREAS[task.area];
  return(
    <div style={{display:'flex',alignItems:'flex-start',gap:8,padding:'7px 8px',borderRadius:8,marginBottom:3,background:BG,border:`1px solid ${st.c}1a`}}>
      <button onClick={()=>onCycle(task.id)} style={{width:26,height:26,borderRadius:'50%',border:`1.5px solid ${st.bd}`,background:st.bg,color:st.c,fontSize:11,fontWeight:700,cursor:'pointer',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'inherit'}}>{st.icon}</button>
      <div style={{flex:1,minWidth:0}}>
        {showClient&&task.clientNombre&&<div style={{fontSize:9,color:'#4a6080',fontWeight:700,marginBottom:1}}>{task.clientNombre}</div>}
        <div style={{fontSize:11,color:task.e==='ok'?'#4a6080':'#cbd5e1',lineHeight:1.4}}>{task.t}</div>
        {task.n&&<div style={{fontSize:9.5,color:'#4a6080',marginTop:1,fontStyle:'italic'}}>{task.n}</div>}
      </div>
      <div style={{fontSize:8,fontWeight:700,padding:'2px 6px',borderRadius:4,flexShrink:0,background:ar.c+'1a',color:ar.c,border:`1px solid ${ar.c}33`,whiteSpace:'nowrap'}}>{ar.label}</div>
      <button onClick={()=>onNote(task)} style={{width:20,height:20,borderRadius:5,border:`1px solid ${BORD}`,background:task.n?BG3:'transparent',color:task.n?'#94a3b8':'#2d3748',cursor:'pointer',fontSize:10,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center'}}>✏</button>
    </div>
  );
}

function IdentidadCliente({c,links,onLinkChange,onIdentChange}){
  const fields=[{key:'landingLT',label:'Landing LT',icon:'🔗'},{key:'hotmartLT',label:'Hotmart LT',icon:'🛒'},{key:'landingHT',label:'Landing HT',icon:'🔗'},{key:'instagram',label:'Instagram',icon:'📸'},{key:'tiktok',label:'TikTok',icon:'🎵'},{key:'youtube',label:'YouTube',icon:'▶️'}];
  return(
    <div style={{background:BG,border:`1px solid ${BORD}`,borderRadius:14,overflow:'hidden',marginBottom:14}}>
      <div style={{height:4,background:`linear-gradient(90deg,${c.colores?.[0]?.hex||'#333'},${c.colores?.[1]?.hex||'#666'},${c.colores?.[2]||'#999'})`}}/>
      <div style={{padding:'14px 16px',borderBottom:`1px solid ${BORD}`}}>
        <div style={{fontSize:9,fontWeight:700,color:'#818cf8',letterSpacing:'1px',textTransform:'uppercase',marginBottom:10}}>🎨 Identidad de marca</div>
        <div style={{display:'flex',gap:12,alignItems:'flex-start',flexWrap:'wrap'}}>
          <div style={{flex:'0 0 auto'}}>
            <div style={{fontSize:9,color:'#4a6080',marginBottom:6,fontWeight:600}}>Paleta de colores</div>
            <div style={{display:'flex',gap:8}}>
              {(c.colores||[]).map((col,i)=>(
                <div key={i} style={{textAlign:'center'}}>
                  <div style={{position:'relative',width:36,height:36,borderRadius:8,background:col.hex,border:`1px solid ${BORD2}`,marginBottom:4,overflow:'hidden'}}>
                    <input type="color" value={col.hex} onChange={e=>onIdentChange(c.id,'colores',c.colores.map((x,j)=>j===i?{...x,hex:e.target.value}:x))}
                      style={{position:'absolute',inset:0,opacity:0,cursor:'pointer',width:'100%',height:'100%'}}/>
                  </div>
                  <div style={{fontSize:8,color:'#4a6080',fontWeight:600,whiteSpace:'nowrap'}}>{col.label}</div>
                  <div style={{fontSize:7.5,color:'#334155',fontFamily:'monospace'}}>{col.hex}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{flex:1,minWidth:180}}>
            <div style={{fontSize:9,color:'#4a6080',marginBottom:6,fontWeight:600}}>Email en Hotmart</div>
            <div style={{display:'flex',alignItems:'center',gap:8,background:BG2,border:`1px solid ${BORD}`,borderRadius:8,padding:'8px 12px'}}>
              <span style={{fontSize:13,flexShrink:0}}>✉️</span>
              <input value={c.emailHotmart||''} onChange={e=>onIdentChange(c.id,'emailHotmart',e.target.value)}
                placeholder="email@ejemplo.com"
                style={{flex:1,background:'transparent',border:'none',outline:'none',fontSize:11,color:'#94a3b8',fontFamily:'inherit'}}/>
            </div>
          </div>
        </div>
      </div>
      <div style={{padding:'12px 16px'}}>
        <div style={{fontSize:9,fontWeight:700,color:'#818cf8',letterSpacing:'1px',textTransform:'uppercase',marginBottom:10}}>🔗 Links del infoproducto</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
          {fields.map(f=>(
            <div key={f.key} style={{display:'flex',alignItems:'center',gap:6,background:BG2,border:`1px solid ${BORD}`,borderRadius:8,padding:'6px 10px'}}>
              <span style={{fontSize:12,flexShrink:0}}>{f.icon}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:9,color:'#4a6080',fontWeight:600,marginBottom:2}}>{f.label}</div>
                <input value={links[f.key]||''} onChange={e=>onLinkChange(c.id,f.key,e.target.value)} placeholder="https://..."
                  style={{width:'100%',background:'transparent',border:'none',outline:'none',fontSize:10,color:'#94a3b8',fontFamily:'inherit'}}/>
              </div>
              {links[f.key]&&<a href={links[f.key]} target="_blank" rel="noreferrer" style={{color:'#818cf8',fontSize:12,flexShrink:0,textDecoration:'none'}}>↗</a>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PinScreen({onOk}){
  const[val,setVal]=useState('');
  const[error,setError]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{setTimeout(()=>ref.current?.focus(),100);},[]);
  const check=()=>{if(val===PIN_CORRECTO){onOk();}else{setError(true);setVal('');setTimeout(()=>setError(false),1500);}};
  return(
    <div style={{position:'fixed',inset:0,background:'#07111f',display:'flex',alignItems:'center',justifyContent:'center',zIndex:300}}>
      <div style={{background:BG2,border:`1px solid ${error?'#f87171':BORD}`,borderRadius:20,padding:'36px 40px',textAlign:'center',minWidth:280,transition:'border-color 0.3s'}}>
        <div style={{fontSize:32,marginBottom:12}}>🎯</div>
        <div style={{fontWeight:700,fontSize:16,marginBottom:4}}>Vista Dirección</div>
        <div style={{fontSize:11,color:'#4a6080',marginBottom:24,lineHeight:1.5}}>Acceso restringido<br/>Solo Mariem y Tito</div>
        <input ref={ref} type="password" maxLength={8} value={val} onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&check()} placeholder="Clave de acceso" style={{width:'100%',background:BG,border:`1px solid ${error?'#f87171':BORD2}`,borderRadius:10,padding:'10px 14px',color:'#e2e8f0',fontSize:13,fontFamily:'inherit',outline:'none',textAlign:'center',letterSpacing:'0.2em',marginBottom:12}}/>
        {error&&<div style={{fontSize:11,color:'#f87171',marginBottom:8}}>Clave incorrecta</div>}
        <button onClick={check} style={{width:'100%',background:'#6366f1',border:'none',color:'white',borderRadius:10,padding:'10px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>Entrar</button>
      </div>
    </div>
  );
}

// ── MÓDULO VENTAS ──────────────────────────────────────────────────
function VistaVentas({data,pinOk,onRequirePin}){
  const[creds,setCreds]=useState({clientId:'',clientSecret:'',basic:''});
  const[productMap,setProductMap]=useState(Object.fromEntries(data.map(c=>[c.id,''])));
  const[salesData,setSalesData]=useState({});
  const[loading,setLoading]=useState(false);
  const[error,setError]=useState('');
  const[configured,setConfigured]=useState(false);
  const[showConfig,setShowConfig]=useState(false);
  const[period,setPeriod]=useState('today');

  useEffect(()=>{
    (async()=>{
      try{
        const r=await window.storage.get('sistemia-hotmart-cfg',true);
        if(r?.value){
          const cfg=JSON.parse(r.value);
          if(cfg.creds)setCreds(cfg.creds);
          if(cfg.productMap)setProductMap(cfg.productMap);
          if(cfg.creds?.clientId&&cfg.creds?.basic)setConfigured(true);
        }
      }catch{}
    })();
  },[]);

  const saveConfig=async()=>{
    if(!creds.clientId||!creds.clientSecret||!creds.basic){setError('Completa los tres campos de credenciales.');return;}
    try{
      await window.storage.set('sistemia-hotmart-cfg',JSON.stringify({creds,productMap}),true);
      setConfigured(true);setShowConfig(false);setError('');
    }catch{setError('Error al guardar configuración.');}
  };

  const getPeriodRange=()=>{
    const now=new Date();
    if(period==='today'){const start=new Date(now);start.setHours(0,0,0,0);return{start:start.getTime(),end:now.getTime()};}
    if(period==='week'){const start=new Date(now);start.setDate(now.getDate()-7);return{start:start.getTime(),end:now.getTime()};}
    if(period==='month'){const start=new Date(now.getFullYear(),now.getMonth(),1);return{start:start.getTime(),end:now.getTime()};}
    return{start:0,end:now.getTime()};
  };

  const fetchAllSales=async()=>{
    if(!configured){setError('Configura las credenciales primero.');return;}
    setLoading(true);setError('');
    try{
      const token=await getHotmartToken(creds.clientId,creds.clientSecret,creds.basic);
      const{start,end}=getPeriodRange();
      const results={};
      for(const c of data){
        const pid=productMap[c.id];
        if(!pid){results[c.id]={sales:[],total:0,count:0,error:'Sin ID de producto'};continue;}
        try{
          const sales=await fetchSales(token,pid,start,end);
          const total=sales.reduce((a,s)=>a+(s.purchase?.price?.value||0),0);
          results[c.id]={sales,total,count:sales.length,currency:sales[0]?.purchase?.price?.currency_value||'USD'};
        }catch(e){results[c.id]={sales:[],total:0,count:0,error:e.message};}
      }
      setSalesData(results);
    }catch(e){
      if(e.message.includes('Failed to fetch')||e.message.includes('CORS')){
        setError('⚠ CORS bloqueado: Hotmart no permite llamadas directas desde el navegador. El muchacho de técnica debe configurar el proxy en n8n o Make.');
      }else{setError(`Error: ${e.message}`);}
    }
    setLoading(false);
  };

  const labelPeriod={today:'Hoy',week:'Últimos 7 días',month:'Este mes'};

  if(!pinOk) return(
    <div style={{textAlign:'center',padding:'60px 20px'}}>
      <div style={{fontSize:32,marginBottom:12}}>🔐</div>
      <div style={{fontWeight:700,fontSize:15,marginBottom:8}}>Módulo de Ventas</div>
      <div style={{fontSize:11,color:'#4a6080',marginBottom:20,lineHeight:1.6}}>Esta sección es exclusiva para Dirección.<br/>Ingresa con tu clave de acceso.</div>
      <button onClick={onRequirePin} style={{background:'#6366f1',border:'none',color:'white',borderRadius:10,padding:'10px 24px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>Ingresar clave</button>
    </div>
  );

  return(
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:18,flexWrap:'wrap',gap:10}}>
        <div>
          <div style={{fontWeight:700,fontSize:15,display:'flex',alignItems:'center',gap:8}}><span>💰</span> Balance de Ventas Hotmart</div>
          <div style={{fontSize:10,color:'#4a6080',marginTop:2}}>Conectado a tu cuenta — todos los productos</div>
        </div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
          {['today','week','month'].map(p=>(
            <button key={p} onClick={()=>setPeriod(p)} style={{background:period===p?BG3:BG2,border:`1px solid ${period===p?'#818cf8':BORD}`,color:period===p?'#818cf8':'#4a6080',borderRadius:8,padding:'6px 12px',fontSize:11,fontWeight:period===p?700:400,cursor:'pointer',fontFamily:'inherit'}}>{labelPeriod[p]}</button>
          ))}
          <button onClick={()=>setShowConfig(!showConfig)} style={{background:configured?BG2:'#271d06',border:`1px solid ${configured?BORD:'#fbbf2444'}`,color:configured?'#4a6080':'#fbbf24',borderRadius:8,padding:'6px 12px',fontSize:11,cursor:'pointer',fontFamily:'inherit'}}>
            {configured?'⚙ Configuración':'⚠ Configurar credenciales'}
          </button>
          <button onClick={fetchAllSales} disabled={loading} style={{background:loading?BG3:'#6366f1',border:'none',color:'white',borderRadius:8,padding:'6px 16px',fontSize:11,fontWeight:700,cursor:loading?'default':'pointer',fontFamily:'inherit',opacity:loading?0.7:1}}>
            {loading?'Consultando...':'↻ Actualizar ventas'}
          </button>
        </div>
      </div>

      {error&&<div style={{background:'#2a0e0e',border:'1px solid #f8717155',borderRadius:10,padding:'12px 16px',marginBottom:14,fontSize:11,color:'#fca5a5',lineHeight:1.6}}>{error}</div>}

      {showConfig&&(
        <div style={{background:BG2,border:`1px solid #fbbf2444`,borderRadius:14,padding:'20px',marginBottom:20}}>
          <div style={{fontWeight:700,fontSize:13,color:'#fbbf24',marginBottom:4}}>⚙ Configuración de credenciales Hotmart</div>
          <div style={{fontSize:11,color:'#4a6080',marginBottom:16,lineHeight:1.6}}>Obtén estos datos en: <strong style={{color:'#94a3b8'}}>hotmart.com → Tu cuenta → Credenciales API</strong></div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10,marginBottom:16}}>
            {[{k:'clientId',l:'Client ID'},{k:'clientSecret',l:'Client Secret'},{k:'basic',l:'Basic Token'}].map(f=>(
              <div key={f.k}>
                <div style={{fontSize:9,fontWeight:700,color:'#818cf8',marginBottom:4,letterSpacing:'0.5px'}}>{f.l}</div>
                <input type="password" value={creds[f.k]} onChange={e=>setCreds({...creds,[f.k]:e.target.value})}
                  placeholder={`Pegar ${f.l}`}
                  style={{width:'100%',background:BG,border:`1px solid ${BORD2}`,borderRadius:8,padding:'8px 10px',color:'#e2e8f0',fontSize:11,fontFamily:'inherit',outline:'none'}}/>
              </div>
            ))}
          </div>
          <div style={{fontWeight:600,fontSize:11,color:'#4a6080',marginBottom:10,textTransform:'uppercase',letterSpacing:'0.8px'}}>ID de producto en Hotmart por cliente</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:16}}>
            {data.map(c=>(
              <div key={c.id} style={{background:BG,border:`1px solid ${BORD}`,borderRadius:8,padding:'8px 10px',display:'flex',alignItems:'center',gap:8}}>
                <div style={{width:6,height:6,borderRadius:'50%',background:semaforo(c),flexShrink:0}}></div>
                <div style={{flex:1}}>
                  <div style={{fontSize:9,fontWeight:700,color:'#94a3b8',marginBottom:2}}>{c.nombre}</div>
                  <input value={productMap[c.id]||''} onChange={e=>setProductMap({...productMap,[c.id]:e.target.value})}
                    placeholder="ID del producto (ej: 1234567)"
                    style={{width:'100%',background:'transparent',border:'none',outline:'none',fontSize:10,color:'#94a3b8',fontFamily:'inherit'}}/>
                </div>
              </div>
            ))}
          </div>
          <div style={{display:'flex',gap:8}}>
            <button onClick={()=>setShowConfig(false)} style={{background:'transparent',border:`1px solid ${BORD}`,color:'#4a6080',borderRadius:8,padding:'8px 16px',fontSize:11,cursor:'pointer',fontFamily:'inherit'}}>Cancelar</button>
            <button onClick={saveConfig} style={{background:'#6366f1',border:'none',color:'white',borderRadius:8,padding:'8px 20px',fontSize:11,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>Guardar configuración</button>
          </div>
        </div>
      )}

      {Object.keys(salesData).length>0&&(
        <div style={{background:'linear-gradient(135deg,#1a2d45,#1f3352)',border:`1px solid #818cf844`,borderRadius:14,padding:'18px 22px',marginBottom:20,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
          <div>
            <div style={{fontSize:10,fontWeight:700,color:'#818cf8',letterSpacing:'1px',textTransform:'uppercase',marginBottom:4}}>Total SISTEMIA · {labelPeriod[period]}</div>
            <div style={{fontSize:30,fontWeight:700,color:'#34d399',lineHeight:1}}>
              ${Object.entries(salesData).reduce((a,[cid,d])=>{
                const c=data.find(x=>x.id===cid);
                return a+(d.total||0)*((c?.revenueShare||50)/100);
              },0).toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})}
            </div>
            <div style={{fontSize:10,color:'#4a6080',marginTop:2}}>{Object.values(salesData).reduce((a,d)=>a+(d.count||0),0)} ventas en total</div>
          </div>
          <div style={{fontSize:32}}>💰</div>
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12}}>
        {data.map(c=>{
          const sd=salesData[c.id];
          const rs=c.revenueShare||50;
          const sistemia=sd?(sd.total*(rs/100)):null;
          return(
            <div key={c.id} style={{background:BG2,border:`1px solid ${BORD}`,borderRadius:14,overflow:'hidden'}}>
              <div style={{height:3,background:`linear-gradient(90deg,${semaforo(c)}55,${semaforo(c)})`}}></div>
              <div style={{padding:'13px 15px'}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:10}}>
                  <div>
                    <div style={{display:'flex',alignItems:'center',gap:7,fontWeight:700,fontSize:13}}>
                      <div style={{width:7,height:7,borderRadius:'50%',background:semaforo(c)}}></div>{c.nombre}
                    </div>
                    <div style={{fontSize:9,color:'#818cf8',marginTop:2,fontWeight:600}}>{c.ltNombre}</div>
                  </div>
                  <div style={{background:BG,border:`1px solid ${BORD}`,borderRadius:8,padding:'4px 8px',fontSize:9,color:'#4a6080'}}>{rs}% SISTEMIA</div>
                </div>
                {!sd?(
                  <div style={{background:BG,border:`1px solid ${BORD}`,borderRadius:8,padding:'14px',textAlign:'center',color:'#4a6080',fontSize:11}}>
                    {!productMap[c.id]?'⚠ Sin ID de producto configurado':'Presiona "Actualizar ventas" para ver datos'}
                  </div>
                ):sd.error?(
                  <div style={{background:'#2a0e0e',border:'1px solid #f8717133',borderRadius:8,padding:'10px',fontSize:10,color:'#fca5a5'}}>{sd.error}</div>
                ):(
                  <div>
                    <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6,marginBottom:8}}>
                      {[
                        {label:'Ventas',val:sd.count,color:'#34d399'},
                        {label:'Bruto',val:`$${(sd.total).toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})}`,color:'#fbbf24'},
                        {label:'SISTEMIA',val:`$${(sistemia).toLocaleString('es-CO',{minimumFractionDigits:2,maximumFractionDigits:2})}`,color:'#818cf8'},
                      ].map(m=>(
                        <div key={m.label} style={{background:BG,border:`1px solid ${BORD}`,borderRadius:8,padding:'8px',textAlign:'center'}}>
                          <div style={{fontSize:15,fontWeight:700,color:m.color,lineHeight:1}}>{m.val}</div>
                          <div style={{fontSize:9,color:'#4a6080',marginTop:2}}>{m.label}</div>
                        </div>
                      ))}
                    </div>
                    {sd.sales.slice(0,3).map((s,i)=>(
                      <div key={i} style={{display:'flex',justifyContent:'space-between',padding:'4px 6px',fontSize:10,borderBottom:`1px solid ${BORD}`,color:'#64748b'}}>
                        <span>{s.buyer?.name||'Comprador'}</span>
                        <span style={{color:'#34d399',fontWeight:600}}>${(s.purchase?.price?.value||0).toFixed(2)}</span>
                      </div>
                    ))}
                    {sd.count>3&&<div style={{fontSize:9,color:'#4a6080',textAlign:'center',marginTop:4}}>+{sd.count-3} ventas más</div>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── APP PRINCIPAL ──────────────────────────────────────────────────
export default function CentroMando(){
  const[vista,setVista]=useState('equipo');
  const[pinOk,setPinOk]=useState(false);
  const[showPin,setShowPin]=useState(false);
  const[pinTarget,setPinTarget]=useState(null);
  const[areaTab,setAreaTab]=useState('tecnica');
  const[clienteId,setClienteId]=useState('suama');
  const[data,setData]=useState(INIT_DATA);
  const[links,setLinks]=useState(Object.fromEntries(INIT_DATA.map(c=>[c.id,c.links])));
  const[modal,setModal]=useState(null);
  const[notaText,setNotaText]=useState('');
  const[flash,setFlash]=useState(false);
  const[ready,setReady]=useState(false);

  useEffect(()=>{
    (async()=>{
      try{const r=await window.storage.get('sistemia-v3',true);if(r?.value){const s=JSON.parse(r.value);if(s.data)setData(s.data);if(s.links)setLinks(s.links);}}catch{}
      setReady(true);
    })();
  },[]);

  const save=useCallback(async(nd,nl)=>{
    setData(nd);setLinks(nl);
    try{await window.storage.set('sistemia-v3',JSON.stringify({data:nd,links:nl}),true);}catch{}
    setFlash(true);setTimeout(()=>setFlash(false),2000);
  },[]);

  const onCycle=useCallback(taskId=>{
    save(data.map(c=>({...c,lt:c.lt.map(t=>t.id===taskId?{...t,e:CYCLE[t.e]}:t),ht:c.ht.map(t=>t.id===taskId?{...t,e:CYCLE[t.e]}:t)})),links);
  },[data,links,save]);

  const onNote=useCallback(task=>{setModal(task);setNotaText(task.n||'');},[]);
  const saveNota=useCallback(()=>{
    if(!modal)return;
    save(data.map(c=>({...c,lt:c.lt.map(t=>t.id===modal.id?{...t,n:notaText||undefined}:t),ht:c.ht.map(t=>t.id===modal.id?{...t,n:notaText||undefined}:t)})),links);
    setModal(null);
  },[modal,notaText,data,links,save]);

  const onLinkChange=useCallback((cid,field,val)=>{save(data,{...links,[cid]:{...links[cid],[field]:val}});},[data,links,save]);
  const onIdentChange=useCallback((cid,field,val)=>{save(data.map(c=>c.id===cid?{...c,[field]:val}:c),links);},[data,links,save]);

  const allTasks=useMemo(()=>data.flatMap(c=>[...c.lt.map(t=>({...t,clientId:c.id,clientNombre:c.nombre})),...c.ht.map(t=>({...t,clientId:c.id,clientNombre:c.nombre}))]),[data]);
  const stats=useMemo(()=>({ok:allTasks.filter(t=>t.e==='ok').length,proc:allTasks.filter(t=>t.e==='proc').length,pend:allTasks.filter(t=>t.e==='pend').length,block:allTasks.filter(t=>t.e==='block').length}),[allTasks]);
  const tp={onCycle,onNote};

  const requirePin=(target)=>{if(pinOk){setVista(target);}else{setPinTarget(target);setShowPin(true);}};

  const VistaDir=()=>{
    const dirTasks=allTasks.filter(t=>t.area==='direccion'&&t.e!=='ok');
    return(
      <div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,marginBottom:22}}>
          {['ok','proc','pend','block'].map(k=>(
            <div key={k} style={{background:BG2,border:`1px solid ${S[k].c}33`,borderRadius:12,padding:'13px 15px',display:'flex',alignItems:'center',gap:10}}>
              <div style={{width:34,height:34,borderRadius:9,background:S[k].bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,color:S[k].c,flexShrink:0}}>{S[k].icon}</div>
              <div><div style={{fontSize:22,fontWeight:700,color:S[k].c,lineHeight:1}}>{stats[k]}</div><div style={{fontSize:9,color:'#4a6080',marginTop:2}}>{S[k].label}</div></div>
            </div>
          ))}
        </div>
        {dirTasks.length>0&&(
          <div style={{background:BG2,border:'1px solid #c084fc44',borderRadius:14,marginBottom:22,overflow:'hidden'}}>
            <div style={{padding:'12px 16px',borderBottom:`1px solid ${BORD}`,display:'flex',alignItems:'center',gap:8}}>
              <span style={{fontSize:16}}>🎯</span>
              <div style={{fontWeight:700,fontSize:13,color:'#c084fc'}}>Mis tareas — Dirección</div>
              <div style={{marginLeft:'auto',fontSize:10,color:'#4a6080'}}>{dirTasks.length} pendiente{dirTasks.length>1?'s':''}</div>
            </div>
            <div style={{padding:'10px 12px'}}>{dirTasks.map(t=><Tarea key={t.id} task={t} showClient {...tp}/>)}</div>
          </div>
        )}
        <div style={{overflowX:'auto',marginBottom:22}}>
          <div style={{minWidth:660,background:BG2,border:`1px solid ${BORD}`,borderRadius:14,overflow:'hidden'}}>
            <div style={{display:'grid',gridTemplateColumns:'130px repeat(7,1fr)',background:BG,borderBottom:`1px solid ${BORD}`}}>
              <div style={{padding:'10px 14px',fontSize:9,color:'#4a6080',fontWeight:700,letterSpacing:'0.8px'}}>CLIENTE</div>
              {FASES_LABELS.map((f,i)=>(
                <div key={i} style={{padding:'8px 4px',fontSize:8,color:'#4a6080',fontWeight:600,textAlign:'center',lineHeight:1.4,borderLeft:`1px solid ${BORD}`}}>
                  <span style={{display:'block',color:'#818cf8',fontSize:8,marginBottom:2}}>F{i+1}</span>
                  {f.split('\n').map((l,j)=><span key={j} style={{display:'block'}}>{l}</span>)}
                </div>
              ))}
            </div>
            {data.map(c=>{
              const sem=semaforo(c),pct=avance([...c.lt,...c.ht]);
              return(
                <div key={c.id} style={{display:'grid',gridTemplateColumns:'130px repeat(7,1fr)',borderBottom:`1px solid ${BORD}`}}>
                  <div style={{padding:'10px 14px',display:'flex',alignItems:'center',gap:7,cursor:'pointer'}} onClick={()=>{setClienteId(c.id);setVista('cliente');}}>
                    <div style={{width:7,height:7,borderRadius:'50%',background:sem,flexShrink:0}}></div>
                    <div><div style={{fontWeight:700,fontSize:12}}>{c.nombre}</div><div style={{fontSize:9,color:'#4a6080'}}>{pct}% total</div></div>
                  </div>
                  {FASES_KEYS.map((fk,i)=>{const st=S[getFaseEstado(c,fk)];return(
                    <div key={i} style={{display:'flex',alignItems:'center',justifyContent:'center',borderLeft:`1px solid ${BORD}`,padding:8}}>
                      <div style={{width:24,height:24,borderRadius:'50%',background:st.bg,color:st.c,border:`1.5px solid ${st.bd}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700}}>{st.icon}</div>
                    </div>
                  );})}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:12}}>
          {data.map(c=>{
            const sem=semaforo(c),avLT=avance(c.lt),avHT=avance(c.ht),avTot=avance([...c.lt,...c.ht]);
            const pend=[...c.lt,...c.ht].filter(t=>t.e!=='ok');
            return(
              <div key={c.id} style={{background:BG2,border:`1px solid ${BORD}`,borderRadius:14,overflow:'hidden'}}>
                <div style={{height:3,background:`linear-gradient(90deg,${sem}55,${sem})`}}></div>
                <div style={{padding:'13px 15px 10px',borderBottom:`1px solid ${BORD}`,display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                  <div>
                    <div style={{display:'flex',alignItems:'center',gap:7,fontWeight:700,fontSize:13}}><div style={{width:7,height:7,borderRadius:'50%',background:sem}}></div>{c.nombre}</div>
                    <div style={{fontSize:9,color:'#818cf8',marginTop:1,fontWeight:600}}>{c.ltNombre}</div>
                    <div style={{fontSize:9,color:'#c084fc',marginTop:1,fontWeight:600}}>{c.htNombre}</div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontSize:20,fontWeight:700,color:sem,lineHeight:1}}>{avTot}%</div>
                    <div style={{fontSize:9,color:'#4a6080'}}>avance total</div>
                  </div>
                </div>
                <div style={{display:'flex',gap:8,padding:'10px 14px'}}>
                  {[{label:'LT',ac:'#818cf8',pct:avLT},{label:'HT',ac:'#c084fc',pct:avHT}].map(b=>(
                    <div key={b.label} style={{flex:1,background:BG,border:`1px solid ${BORD}`,borderRadius:8,padding:'7px 10px'}}>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{fontSize:9,fontWeight:700,color:b.ac}}>{b.label}</span><span style={{fontSize:11,fontWeight:700}}>{b.pct}%</span></div>
                      <div style={{height:3,background:BG3,borderRadius:4,overflow:'hidden'}}><div style={{width:`${b.pct}%`,height:'100%',background:bc(b.pct),borderRadius:4}}></div></div>
                    </div>
                  ))}
                </div>
                <div style={{padding:'0 10px 10px'}}>
                  {pend.slice(0,3).map(t=><Tarea key={t.id} task={t} {...tp}/>)}
                  {pend.length>3&&<button onClick={()=>{setClienteId(c.id);setVista('cliente');}} style={{width:'100%',background:'transparent',border:`1px dashed ${BORD}`,borderRadius:8,padding:'5px',fontSize:10,color:'#4a6080',cursor:'pointer',marginTop:2,fontFamily:'inherit'}}>+{pend.length-3} más</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const VistaEquipo=()=>{
    const ar=AREAS[areaTab];
    const areaTasks=allTasks.filter(t=>t.area===areaTab);
    const grouped=data.map(c=>({...c,tasks:[...c.lt,...c.ht].filter(t=>t.area===areaTab&&t.e!=='ok')})).filter(c=>c.tasks.length);
    return(
      <div>
        <div style={{display:'flex',gap:6,marginBottom:20,background:BG,borderRadius:12,padding:4,width:'fit-content',flexWrap:'wrap'}}>
          {['tecnica','diseno','seguimiento'].map(k=>{
            const a=AREAS[k],p=allTasks.filter(t=>t.area===k&&t.e!=='ok').length;
            return(<button key={k} onClick={()=>setAreaTab(k)} style={{background:areaTab===k?BG3:'transparent',color:areaTab===k?a.c:'#4a6080',border:'none',borderRadius:8,padding:'7px 14px',fontSize:11.5,fontWeight:areaTab===k?700:400,cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:5}}>
              <span>{a.icon}</span><span>{a.label}</span>
              {p>0&&<span style={{background:a.c+'33',color:a.c,borderRadius:10,fontSize:9,fontWeight:700,padding:'1px 6px'}}>{p}</span>}
            </button>);
          })}
        </div>
        <div style={{background:BG2,border:`1px solid ${ar.c}33`,borderRadius:12,padding:'13px 16px',marginBottom:18}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}><span style={{fontSize:18}}>{ar.icon}</span><div style={{fontWeight:700,fontSize:14,color:ar.c}}>{ar.label}</div></div>
          <div style={{fontSize:11,color:'#4a6080',marginBottom:12}}>{ar.desc}</div>
          <div style={{display:'flex',gap:8}}>
            {['block','pend','proc','ok'].map(k=>(
              <div key={k} style={{flex:1,background:S[k].bg,border:`1px solid ${S[k].c}33`,borderRadius:8,padding:'7px',textAlign:'center'}}>
                <div style={{fontSize:17,fontWeight:700,color:S[k].c}}>{areaTasks.filter(t=>t.e===k).length}</div>
                <div style={{fontSize:9,color:'#4a6080',marginTop:1}}>{S[k].label}</div>
              </div>
            ))}
          </div>
        </div>
        {grouped.length===0?(<div style={{textAlign:'center',padding:'40px 20px',color:'#4a6080',fontSize:13}}><div style={{fontSize:28,marginBottom:10}}>✓</div>Sin pendientes para esta área</div>):grouped.map(c=>(
          <div key={c.id} style={{background:BG2,border:`1px solid ${BORD}`,borderRadius:12,marginBottom:10,overflow:'hidden'}}>
            <div style={{padding:'9px 14px',borderBottom:`1px solid ${BORD}`,display:'flex',alignItems:'center',gap:8}}>
              <div style={{width:6,height:6,borderRadius:'50%',background:semaforo(c)}}></div>
              <span style={{fontWeight:700,fontSize:12}}>{c.nombre}</span>
              <span style={{fontSize:10,color:'#4a6080'}}>{c.producto}</span>
              <span style={{marginLeft:'auto',fontSize:10,color:ar.c,fontWeight:700}}>{c.tasks.length} pendiente{c.tasks.length>1?'s':''}</span>
            </div>
            <div style={{padding:'8px 10px'}}>{c.tasks.map(t=><Tarea key={t.id} task={t} {...tp}/>)}</div>
          </div>
        ))}
      </div>
    );
  };

  const VistaTicket=({tipo})=>{
    const isLT=tipo==='lt';
    const ac=isLT?'#818cf8':'#c084fc';
    const label=isLT?'Low Ticket':'High Ticket';
    const emoji=isLT?'🟣':'💜';
    const totalOk=data.reduce((a,c)=>a+c[tipo].filter(t=>t.e==='ok').length,0);
    const totalTasks=data.reduce((a,c)=>a+c[tipo].length,0);
    const pctGlobal=Math.round((totalOk/totalTasks)*100);
    return(
      <div>
        <div style={{background:BG2,border:`1px solid ${ac}33`,borderRadius:14,padding:'16px 20px',marginBottom:20}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
            <div>
              <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}><span style={{fontSize:18}}>{emoji}</span><div style={{fontWeight:700,fontSize:16,color:ac}}>{label} — todos los clientes</div></div>
              <div style={{fontSize:11,color:'#4a6080'}}>{totalOk} entregables listos de {totalTasks} en total</div>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{fontSize:28,fontWeight:700,color:ac,lineHeight:1}}>{pctGlobal}%</div>
              <div style={{fontSize:9,color:'#4a6080'}}>avance global {label}</div>
            </div>
          </div>
          <div style={{height:4,background:BORD,borderRadius:10,marginTop:14,overflow:'hidden'}}>
            <div style={{width:`${pctGlobal}%`,height:'100%',background:`linear-gradient(90deg,${ac}88,${ac})`,borderRadius:10,transition:'width 0.8s ease'}}/>
          </div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8,marginBottom:20}}>
          {['ok','proc','pend','block'].map(k=>{
            const count=data.reduce((a,c)=>a+c[tipo].filter(t=>t.e===k).length,0);
            return(
              <div key={k} style={{background:BG2,border:`1px solid ${S[k].c}22`,borderRadius:10,padding:'10px 12px',display:'flex',alignItems:'center',gap:8}}>
                <div style={{width:30,height:30,borderRadius:8,background:S[k].bg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,color:S[k].c,flexShrink:0}}>{S[k].icon}</div>
                <div><div style={{fontSize:19,fontWeight:700,color:S[k].c,lineHeight:1}}>{count}</div><div style={{fontSize:9,color:'#4a6080',marginTop:1}}>{S[k].label}</div></div>
              </div>
            );
          })}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:14}}>
          {data.map(c=>{
            const tasks=c[tipo];const pct=avance(tasks);const sem=semaforo(c);
            const colPrimario=c.colores?.[0]?.hex||sem;const colAcento=c.colores?.[1]?.hex||ac;
            return(
              <div key={c.id} style={{background:BG2,border:`1px solid ${BORD}`,borderRadius:14,overflow:'hidden'}}>
                <div style={{height:3,background:`linear-gradient(90deg,${colPrimario},${colAcento})`}}/>
                <div style={{padding:'14px 16px 10px',borderBottom:`1px solid ${BORD}`}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                    <div>
                      <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:3}}><div style={{width:7,height:7,borderRadius:'50%',background:sem,flexShrink:0}}/><span style={{fontWeight:700,fontSize:13}}>{c.nombre}</span></div>
                      <div style={{fontSize:10,color:ac,fontWeight:600}}>{isLT?c.ltNombre:c.htNombre}</div>
                      <div style={{display:'flex',gap:4,marginTop:6}}>{(c.colores||[]).map((col,i)=>(<div key={i} title={`${col.label}: ${col.hex}`} style={{width:14,height:14,borderRadius:3,background:col.hex,border:`1px solid ${BORD2}`}}/>))}</div>
                    </div>
                    <div style={{textAlign:'right'}}><div style={{fontSize:20,fontWeight:700,color:bc(pct),lineHeight:1}}>{pct}%</div><div style={{fontSize:9,color:'#4a6080'}}>{tasks.filter(t=>t.e==='ok').length}/{tasks.length} listos</div></div>
                  </div>
                  <div style={{height:3,background:BG3,borderRadius:4,overflow:'hidden'}}><div style={{width:`${pct}%`,height:'100%',background:bc(pct),borderRadius:4}}/></div>
                </div>
                <div style={{padding:'8px 10px'}}>
                  {tasks.map(t=><Tarea key={t.id} task={t} {...tp}/>)}
                  {links[c.id]?.[isLT?'landingLT':'landingHT']&&(
                    <a href={links[c.id][isLT?'landingLT':'landingHT']} target="_blank" rel="noreferrer"
                      style={{display:'flex',alignItems:'center',gap:6,marginTop:6,padding:'6px 10px',borderRadius:8,border:`1px solid ${ac}33`,background:ac+'0d',textDecoration:'none',fontSize:10,color:ac,fontWeight:600}}>
                      <span>🔗</span> Ver landing {isLT?'LT':'HT'} ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const VistaCliente=()=>{
    const c=data.find(d=>d.id===clienteId)||data[0];const sem=semaforo(c);
    return(
      <div>
        <div style={{display:'flex',gap:6,marginBottom:18,flexWrap:'wrap'}}>
          {data.map(cl=>(<button key={cl.id} onClick={()=>setClienteId(cl.id)} style={{background:clienteId===cl.id?BG3:BG2,border:`1px solid ${clienteId===cl.id?semaforo(cl):BORD}`,borderRadius:8,padding:'6px 14px',fontSize:11,fontWeight:clienteId===cl.id?700:400,cursor:'pointer',color:clienteId===cl.id?'#e2e8f0':'#4a6080',fontFamily:'inherit'}}>
            <span style={{display:'inline-block',width:6,height:6,borderRadius:'50%',background:semaforo(cl),marginRight:6,verticalAlign:'middle'}}></span>{cl.nombre}
          </button>))}
        </div>
        <div style={{background:BG2,border:`1px solid ${sem}44`,borderRadius:12,padding:'15px 16px',marginBottom:14}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
            <div>
              <div style={{fontWeight:700,fontSize:15,display:'flex',alignItems:'center',gap:8}}><div style={{width:9,height:9,borderRadius:'50%',background:sem}}></div>{c.nombre}</div>
              <div style={{fontSize:10,color:'#818cf8',marginTop:3,fontWeight:600}}>LT · {c.ltNombre}</div>
              <div style={{fontSize:10,color:'#c084fc',marginTop:1,fontWeight:600}}>HT · {c.htNombre}</div>
            </div>
            <div style={{textAlign:'right'}}><div style={{fontSize:20,fontWeight:700,color:sem,lineHeight:1}}>{avance([...c.lt,...c.ht])}%</div><div style={{fontSize:9,color:'#4a6080'}}>avance total</div></div>
          </div>
          <div style={{display:'flex',gap:8}}>
            {[{label:'Low Ticket',ac:'#818cf8',pct:avance(c.lt)},{label:'High Ticket',ac:'#c084fc',pct:avance(c.ht)}].map(b=>(
              <div key={b.label} style={{flex:1,background:BG,border:`1px solid ${BORD}`,borderRadius:8,padding:'7px 10px'}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}><span style={{fontSize:9,fontWeight:700,color:b.ac}}>{b.label}</span><span style={{fontSize:11,fontWeight:700}}>{b.pct}%</span></div>
                <div style={{height:3,background:BG3,borderRadius:4,overflow:'hidden'}}><div style={{width:`${b.pct}%`,height:'100%',background:bc(b.pct),borderRadius:4}}></div></div>
              </div>
            ))}
          </div>
        </div>
        <div style={{display:'flex',gap:4,marginBottom:14,overflowX:'auto',paddingBottom:4}}>
          {FASES_LABELS.map((f,i)=>{const st=S[getFaseEstado(c,FASES_KEYS[i])];return(
            <div key={i} style={{flex:1,minWidth:72,background:BG2,border:`1px solid ${st.c}33`,borderRadius:8,padding:'8px 5px',textAlign:'center',flexShrink:0}}>
              <div style={{fontSize:8,color:'#818cf8',fontWeight:700,marginBottom:3}}>F{i+1}</div>
              <div style={{width:22,height:22,borderRadius:'50%',background:st.bg,color:st.c,border:`1.5px solid ${st.bd}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:10,fontWeight:700,margin:'0 auto 4px'}}>{st.icon}</div>
              <div style={{fontSize:8,color:'#4a6080',lineHeight:1.3}}>{f.split('\n').map((l,j)=><span key={j} style={{display:'block'}}>{l}</span>)}</div>
            </div>
          );})}
        </div>
        <IdentidadCliente c={c} links={links[c.id]||{}} onLinkChange={onLinkChange} onIdentChange={onIdentChange}/>
        {[{label:'Low Ticket',ac:'#818cf8',items:c.lt},{label:'High Ticket',ac:'#c084fc',items:c.ht}].map(s=>(
          <div key={s.label} style={{background:BG2,border:`1px solid ${BORD}`,borderRadius:12,overflow:'hidden',marginBottom:12}}>
            <div style={{padding:'9px 15px',borderBottom:`1px solid ${BORD}`,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <div style={{fontSize:10,fontWeight:700,color:s.ac,letterSpacing:'0.8px',textTransform:'uppercase'}}>{s.label}</div>
              <div style={{fontSize:10,color:'#4a6080'}}>{s.items.filter(t=>t.e==='ok').length}/{s.items.length} listos</div>
            </div>
            <div style={{padding:'8px 10px'}}>{s.items.map(t=><Tarea key={t.id} task={t} {...tp}/>)}</div>
          </div>
        ))}
      </div>
    );
  };

  const VistaBloqueos=()=>(
    <div>
      <div style={{background:'#2a0e0e',border:'1px solid #f8717144',borderRadius:12,padding:'13px 16px',marginBottom:18,display:'flex',gap:12}}>
        <span style={{fontSize:20,flexShrink:0}}>🔒</span>
        <div>
          <div style={{fontWeight:700,color:'#fca5a5',fontSize:12,marginBottom:4}}>{allTasks.filter(t=>t.e==='block').length} bloqueos activos</div>
          <div style={{fontSize:11,color:'#94a3b8',lineHeight:1.5}}>Plantilla validada con Tito. Crear subcuentas desbloquea F2 y F5 para todos los clientes.</div>
        </div>
      </div>
      {data.map(c=>{const bt=[...c.lt,...c.ht].filter(t=>t.e==='block');if(!bt.length)return null;return(
        <div key={c.id} style={{background:BG2,border:'1px solid #f8717133',borderRadius:12,marginBottom:10,overflow:'hidden'}}>
          <div style={{padding:'9px 14px',borderBottom:`1px solid ${BORD}`,display:'flex',alignItems:'center',gap:8}}>
            <div style={{width:6,height:6,borderRadius:'50%',background:semaforo(c)}}></div>
            <span style={{fontWeight:700,fontSize:12}}>{c.nombre}</span>
            <span style={{marginLeft:'auto',fontSize:10,color:'#f87171',fontWeight:700}}>{bt.length} bloqueado{bt.length>1?'s':''}</span>
          </div>
          <div style={{padding:'8px 10px'}}>{bt.map(t=><Tarea key={t.id} task={t} {...tp}/>)}</div>
        </div>
      );})}
    </div>
  );

  if(!ready)return(<div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',background:'#07111f',color:'#4a6080',fontFamily:'sans-serif',fontSize:13}}>Cargando SISTEMIA OS...</div>);

  const NAV=[
    {k:'equipo',    label:'Equipo',      icon:'👥'},
    {k:'lt',        label:'Low Ticket',  icon:'🟣'},
    {k:'ht',        label:'High Ticket', icon:'💜'},
    {k:'cliente',   label:'Clientes',    icon:'📁'},
    {k:'bloqueos',  label:'Bloqueos',    icon:'🔴',badge:allTasks.filter(t=>t.e==='block').length},
    {k:'ventas',    label:'Ventas',      icon:'💰',pin:true},
    {k:'direccion', label:'Dirección',   icon:'🎯',pin:true},
  ];

  return(
    <div style={{background:BG,minHeight:'100vh',fontFamily:"'DM Sans',system-ui,sans-serif",color:'#e2e8f0'}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;}::-webkit-scrollbar{width:4px;height:4px;}::-webkit-scrollbar-thumb{background:${BORD2};border-radius:4px;}input,textarea{color-scheme:dark;}`}</style>
      <div style={{background:BG2,borderBottom:`1px solid ${BORD}`,padding:'0 16px',position:'sticky',top:0,zIndex:100}}>
        <div style={{maxWidth:960,margin:'0 auto',display:'flex',alignItems:'center',gap:8,justifyContent:'space-between'}}>
          <div style={{display:'flex',alignItems:'center',gap:10,padding:'12px 0',flexShrink:0}}>
            <div style={{width:4,height:28,background:'linear-gradient(180deg,#6366f1,#a855f7)',borderRadius:4}}></div>
            <div>
              <div style={{fontWeight:700,fontSize:13,letterSpacing:'-0.3px',lineHeight:1}}>SISTEMIA <span style={{color:'#818cf8'}}>OS</span></div>
              <div style={{fontSize:9,color:'#334155',marginTop:1}}>Centro de Mando</div>
            </div>
          </div>
          <div style={{display:'flex',gap:2,flexWrap:'wrap'}}>
            {NAV.map(v=>(
              <button key={v.k} onClick={()=>v.pin?requirePin(v.k):setVista(v.k)} style={{background:vista===v.k?BG3:'transparent',color:vista===v.k?'#e2e8f0':'#4a6080',border:'none',borderRadius:8,padding:'8px 12px',fontSize:11.5,fontWeight:vista===v.k?700:400,cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:5}}>
                <span style={{fontSize:12}}>{v.icon}</span>{v.label}
                {v.pin&&<span style={{fontSize:9,color:'#2a4060'}}>🔐</span>}
                {v.badge>0&&<span style={{background:'#f87171',color:'white',borderRadius:10,fontSize:8,fontWeight:800,padding:'1px 5px'}}>{v.badge}</span>}
              </button>
            ))}
          </div>
          <div style={{fontSize:11,color:flash?'#34d399':'transparent',fontWeight:600,transition:'color 0.3s',flexShrink:0}}>✓ Guardado</div>
        </div>
      </div>
      <div style={{maxWidth:960,margin:'0 auto',padding:'22px 16px 70px'}}>
        {vista==='direccion'&&pinOk&&<VistaDir/>}
        {vista==='equipo'&&<VistaEquipo/>}
        {vista==='lt'&&<VistaTicket tipo="lt"/>}
        {vista==='ht'&&<VistaTicket tipo="ht"/>}
        {vista==='cliente'&&<VistaCliente/>}
        {vista==='bloqueos'&&<VistaBloqueos/>}
        {vista==='ventas'&&<VistaVentas data={data} pinOk={pinOk} onRequirePin={()=>requirePin('ventas')}/>}
      </div>
      <div style={{position:'fixed',bottom:0,left:0,right:0,background:BG2,borderTop:`1px solid ${BORD}`,padding:'7px 20px',display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
        {Object.entries(S).map(([k,v])=>(<div key={k} style={{display:'flex',alignItems:'center',gap:5,fontSize:10,color:'#4a6080'}}><span style={{color:v.c,fontWeight:700}}>{v.icon}</span> {v.label}</div>))}
        <span style={{color:'#2a4060',fontSize:10}}>· clic en el estado para avanzar · ✏ para notas</span>
      </div>
      {showPin&&<PinScreen onOk={()=>{setPinOk(true);setShowPin(false);if(pinTarget)setVista(pinTarget);}}/>}
      {modal&&(
        <div onClick={()=>setModal(null)} style={{position:'fixed',inset:0,background:'#00000099',display:'flex',alignItems:'center',justifyContent:'center',zIndex:200,padding:20}}>
          <div onClick={e=>e.stopPropagation()} style={{background:BG2,border:`1px solid ${BORD2}`,borderRadius:16,padding:24,width:'100%',maxWidth:400}}>
            <div style={{fontWeight:700,fontSize:14,marginBottom:4}}>Nota</div>
            <div style={{fontSize:10,color:AREAS[modal.area]?.c,marginBottom:4,fontWeight:600}}>{AREAS[modal.area]?.label}</div>
            <div style={{fontSize:11,color:'#94a3b8',marginBottom:14,lineHeight:1.5}}>{modal.t}</div>
            <textarea value={notaText} onChange={e=>setNotaText(e.target.value)} placeholder="Escribe una aclaración o comentario..." autoFocus rows={4} style={{width:'100%',background:BG,border:`1px solid ${BORD2}`,borderRadius:8,padding:12,color:'#e2e8f0',fontSize:12,resize:'vertical',fontFamily:'inherit',outline:'none'}}/>
            <div style={{display:'flex',gap:8,marginTop:12,justifyContent:'flex-end'}}>
              <button onClick={()=>setModal(null)} style={{background:'transparent',border:`1px solid ${BORD}`,color:'#4a6080',borderRadius:8,padding:'8px 16px',fontSize:12,cursor:'pointer',fontFamily:'inherit'}}>Cancelar</button>
              <button onClick={saveNota} style={{background:'#6366f1',border:'none',color:'white',borderRadius:8,padding:'8px 18px',fontSize:12,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}