import React,{useState,useEffect,useRef,useMemo,useLayoutEffect,createContext,useContext} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,AnimatePresence,MotionConfig,useScroll,useSpring} from 'framer-motion'
import books from './books'
import {Waves,Unsent,Cover,Fears,Practice} from './fx'
import './index.css'

const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('sc-'+k))??d}catch{return d}}
function useSaved(k,d){const [v,set]=useState(()=>load(k,d));useEffect(()=>{try{localStorage.setItem('sc-'+k,JSON.stringify(v))}catch{}},[v]);return[v,set]}
const Still=createContext(false)
const LABEL={home:'Home',library:'Library',read:'Read',practice:'Practice',bookmarks:'Saved',about:'About'}
const WAVE="M488 322C515 285 520 152 573 152C630 152 630 492 692 492C750 492 745 219 805 219C860 219 860 389 910 389C960 389 955 323 1005 323H1087"
const Logo=({className})=><svg viewBox="460 125 670 395" className={className} aria-hidden="true">
 <motion.path d={WAVE} fill="none" stroke="var(--ink)" strokeWidth="30" strokeLinecap="round" initial={{pathLength:0}} animate={{pathLength:1}} transition={{duration:1.8,ease:'easeInOut'}}/>
 <motion.circle cx="1087" cy="323" r="38" fill="var(--accent)" initial={{scale:0}} animate={{scale:1}} transition={{delay:1.7}}/></svg>

function Spoken({text}){const still=useContext(Still);return <p className="read text-[1.45em]" aria-label={text}>{text.split(' ').map((w,i)=>
 <motion.span aria-hidden="true" key={i} initial={still?false:{opacity:.12}} animate={{opacity:1}} transition={{delay:i*.07}}>{w} </motion.span>)}</p>}

function Replies({head,rows,hint=true}){const [open,setOpen]=useState({});return <div className="space-y-2">
 {hint&&<p className="text-sm" style={{color:'var(--mute)'}}>Tap a line to see the reply.</p>}
 {rows.map((r,i)=><button key={i} aria-expanded={!!open[i]} onClick={()=>setOpen({...open,[i]:!open[i]})} className="card block w-full p-4 text-left">
  <b>{r[0]}</b>
  <AnimatePresence initial={false}>{open[i]&&<motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} className="overflow-hidden">
   {r.slice(1).map((x,j)=><p key={j} className="read pt-3 text-[1em]"><span className="mr-2 text-sm font-semibold" style={{color:'var(--accent)'}}>{head[j+1]}</span>{x}</p>)}</motion.div>}</AnimatePresence>
 </button>)}</div>}

function Block({b,calm}){const still=useContext(Still)
 if(b.t==='table')return <Replies head={b.head} rows={b.rows}/>
 if(b.t==='fear')return <motion.p initial={still?false:{filter:'blur(5px)'}} animate={{filter:'blur(0px)'}} transition={{duration:1}} className="read text-[1.1em] italic" style={{color:'var(--mute)'}}><b className="not-italic">The fear: </b>{b.text}</motion.p>
 if(b.t==='say')return <div className="card border-l-4 p-5" style={{borderColor:'var(--accent)'}}><motion.div className="mb-3 h-1 origin-left rounded" style={{background:'var(--accent)'}} initial={still?false:{scaleX:0}} animate={{scaleX:1}} transition={{duration:1.2}}/><p className="mb-2 text-sm font-semibold">Say this</p>{calm?<p className="read text-[1.4em]">{b.text}</p>:<Spoken text={b.text}/>}</div>
 if(b.t==='try')return <p className="rounded-xl border border-dashed p-4"><b>Try it: </b>{b.text}</p>
 const m=b.text.match(/^(What is really happening\.|The method:|If [^:"]{2,40}:|When [^.:]{2,40}[.:])(.*)$/)
 return <p className="read">{m?<><b>{m[1]}</b>{m[2]}</>:b.text}</p>}

function Marks({marks,setMarks,go}){
 const edit=(id,p)=>setMarks(a=>a.map(m=>m.id===id?{...m,...p}:m))
 if(!marks.length)return <p>No bookmarks yet. Press “Save” beside any line.</p>
 return marks.map(m=><motion.div layout key={m.id} className="card mb-3 border-l-4 p-3" style={{borderColor:m.color}}>
  <input aria-label="Bookmark name" className="w-full bg-transparent font-semibold" value={m.name} onChange={e=>edit(m.id,{name:e.target.value})}/>
  <textarea aria-label="Note" placeholder="Add your note" className="w-full bg-transparent text-sm" value={m.note} onChange={e=>edit(m.id,{note:e.target.value})}/>
  <div className="flex items-center gap-2">{['#c9770c','#2f7d5c','#3567b7','#b0456a'].map((c,i)=><button key={c} aria-label={'Colour '+(i+1)} aria-pressed={m.color===c} onClick={()=>edit(m.id,{color:c})} className="h-6 w-6 rounded-full" style={{background:c,outline:m.color===c?'2px solid var(--ink)':undefined}}/>)}
   <button className="btn ml-auto" onClick={()=>go(m)}>Open</button><button className="btn" onClick={()=>setMarks(a=>a.filter(x=>x.id!==m.id))}>Delete</button></div></motion.div>)}

function Panel({title,close,children}){useEffect(()=>{const f=e=>e.key==='Escape'&&close();addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[close])
 return <><motion.div className="fixed inset-0 z-20 bg-black/40" onClick={close} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}/>
 <motion.aside role="dialog" aria-label={title} initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'tween'}} className="fixed inset-y-0 right-0 z-30 w-[min(92vw,26rem)] overflow-y-auto p-5" style={{background:'var(--bg)',paddingTop:'calc(1.25rem + env(safe-area-inset-top,0px))'}}>
 <div className="mb-4 flex justify-between"><h2 className="text-xl font-extrabold">{title}</h2><button autoFocus className="btn" onClick={close}>Close</button></div>{children}</motion.aside></>}


function Item({it,calm}){
 if(it.k==='title')return <div><p className="text-[.8em]" style={{color:'var(--mute)'}}>{it.part}</p><p aria-hidden="true" className="text-[4em] font-extrabold leading-none opacity-30" style={{color:'var(--accent)'}}>{it.n}</p><h1 className="text-[1.7em] font-extrabold leading-tight">{it.title}</h1></div>
 if(it.row)return <Replies head={it.head} rows={[it.row]} hint={it.first}/>
 return <Block b={it.block} calm={calm}/>}
function Measurer({items,w,h,size,calm,done}){const ref=useRef()
 useLayoutEffect(()=>{let on=true;const run=()=>{if(!on||!ref.current)return;const hs=[...ref.current.children].map(e=>e.getBoundingClientRect().height),out=[[]];let acc=0
  items.forEach((it,i)=>{if(acc+hs[i]-16>h&&out.at(-1).length){out.push([]);acc=0}out.at(-1).push(it);acc+=hs[i]});done(out)}
  run();document.fonts?.ready.then(run);return()=>{on=false}},[items,w,h,size])
 return <div ref={ref} aria-hidden="true" className="read" style={{position:'fixed',left:-9999,top:0,width:w,fontSize:size,visibility:'hidden'}}>{items.map((it,i)=><div key={i} style={{paddingBottom:16}}><Item it={it} calm={calm}/></div>)}</div>}
const DUR=.75
function Ribbon({color,onClick}){return <button aria-label={color?'Edit bookmark':'Add bookmark'} onClick={onClick} className="absolute right-6 top-0 z-10">
 <motion.svg width="28" height="64" viewBox="0 0 28 64" style={{originX:.5,originY:0,filter:color?'drop-shadow(1px 3px 2px rgba(0,0,0,.4))':'none'}} initial={{y:-64}} animate={{y:0,rotate:color?[0,1.8,-1.2,.7,0]:0}} transition={{y:{type:'spring',stiffness:180,damping:13},rotate:{duration:4,repeat:Infinity,ease:'easeInOut',delay:1}}}>
  <path d="M0 0H28V64L14 51L0 64Z" fill={color||'var(--ink)'} opacity={color?1:.13}/>{color&&<path d="M0 0H11V55L0 64Z" fill="#fff" opacity=".18"/>}</motion.svg></button>}
function Page({p,size,calm,bodyRef,color,onRibbon}){
 return <div className="sheet sheet-r flex h-full w-full flex-col rounded-r-md pb-4 pt-9 pl-9 pr-6 sm:pl-12 sm:pr-10">
  <div ref={bodyRef} className="read min-h-0 flex-1 overflow-y-auto" style={{fontSize:size,scrollbarWidth:'none'}}>{p.it&&<div key={p.n}>{p.it.map((it,i)=><div key={i} className="pb-4"><Item it={it} calm={calm}/></div>)}</div>}</div>
  <div className="flex h-6 shrink-0 justify-between pt-2 text-xs" style={{color:'var(--mute)',visibility:p.it?'visible':'hidden'}}><span className="truncate pr-4 italic">{p.title}</span><span className="shrink-0">{p.n}</span></div>
  {(onRibbon||color)&&<Ribbon color={color} onClick={onRibbon}/>}</div>}
function Reader({book,at,marks,setMarks,target,setTarget,read,size,setSize,onPlace,toPractice,toc}){
 const ch=book.chapters[at],last=book.chapters.length-1,calm=/not okay/i.test(ch.title)
 const items=useMemo(()=>[{k:'title',n:at+1,title:ch.title,part:ch.part},...ch.blocks.flatMap((b,i)=>b.t==='table'?b.rows.map((r,j)=>({b:i,row:r,head:b.head,first:!j})):[{b:i,block:b}])],[book,at])
 const ref=useRef(),end=useRef(false),lf=useRef(),[dim,setDim]=useState({w:0,h:0}),[pages,setPages]=useState({c:-1,l:[]}),[st,setSt]=useState({c:at,p:0}),[sheet,setSheet]=useState(null),[leaf,setLeaf]=useState(null);lf.current=leaf
 const P=pages.c===at?pages.l:[items],pg=Math.min(st.c===at?st.p:0,P.length-1),cur=P[pg]||[]
 const here=marks.filter(m=>(m.book||books[0].id)===book.id&&m.c===at),on=p=>Array.isArray(p)?here.filter(m=>p.some(it=>it.b===m.b)):[]
 const po=i=>({it:P[i]||null,n:i+1,title:ch.title}),v=leaf?leaf.under:po(pg)
 useEffect(()=>{const el=ref.current,f=()=>setDim({w:el.clientWidth,h:el.clientHeight});f();const o=new ResizeObserver(f);o.observe(el);return()=>o.disconnect()},[])
 useEffect(()=>{if(pages.c!==at)return;if(end.current){end.current=false;setSt({c:at,p:pages.l.length-1})}else if(target!==null){const i=pages.l.findIndex(p=>p.some(it=>it.b===target));if(i>=0){setSt({c:at,p:i});setTarget(null)}}},[pages,at,target])
 useEffect(()=>{if(pages.c===at)onPlace(cur.find(it=>it.b!==undefined)?.b??0)},[pg,pages])
 const turn=d=>{if(leaf)return
  if(d>0){if(pg+1<P.length)setLeaf({d,front:po(pg),under:po(pg+1),go:()=>setSt({c:at,p:pg+1})})
   else if(at<last){const nx=book.chapters[at+1];setLeaf({d,front:po(pg),under:{it:[{k:'title',n:at+2,title:nx.title,part:nx.part}],n:1,title:nx.title},go:()=>read(at+1)})}
   else toPractice()}
  else if(pg>0)setLeaf({d,front:po(pg-1),under:po(pg),go:()=>setSt({c:at,p:pg-1})})
  else if(at>0){end.current=true;read(at-1)}}
 const finish=()=>{const l=lf.current;if(!l)return;setLeaf(null);l.go()}
 useEffect(()=>{const f=e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)})
 const ribbon=pi=>()=>{if(!on(pi).length)setMarks(a=>[...a,{id:Date.now(),book:book.id,c:at,b:pi.find(it=>it.b!==undefined)?.b??0,name:ch.title,note:'Page '+(P.indexOf(pi)+1),color:'#c9770c'}]);setSheet(pi)}
 const rp=(p,rib)=>({size,calm,p,color:on(p.it)[0]?.color,onRibbon:rib&&Array.isArray(p.it)?ribbon(p.it):undefined})
 return <div className="reader mx-auto grid gap-3" style={{gridTemplateRows:'auto minmax(0,1fr) auto'}}>
  {dim.w>0&&<Measurer items={items} w={dim.w} h={dim.h} size={size} calm={calm} done={l=>setPages({c:at,l})}/>}
  <div className="flex items-center gap-2 text-sm"><button className="btn" onClick={toc}>Chapters</button><span className="ml-auto"/><button aria-label="Smaller text" className="btn" onClick={()=>setSize(Math.max(15,size-1))}>A−</button><button aria-label="Larger text" className="btn" onClick={()=>setSize(Math.min(26,size+1))}>A+</button></div>
  <div className="relative min-h-0" style={{perspective:1800}}>
   <motion.div className="book-pg absolute inset-0" style={{touchAction:'pan-y'}} onPanEnd={(e,i)=>Math.abs(i.offset.x)>50&&Math.abs(i.offset.x)>Math.abs(i.offset.y)&&turn(i.offset.x<0?1:-1)}>
    <Still.Provider value={!!leaf}><Page {...rp(v,!leaf)} bodyRef={ref}/></Still.Provider>
    {leaf&&<motion.div className="pointer-events-none absolute inset-0 rounded-r-md" style={{background:'linear-gradient(90deg,rgba(0,0,0,.4),transparent 70%)'}} initial={{opacity:0}} animate={{opacity:[0,.8,0]}} transition={{duration:DUR}}/>}
    {leaf&&<Still.Provider value={true}><motion.div key={leaf.front.n+':'+leaf.d} className="absolute inset-0 z-10" style={{transformOrigin:'left center',backfaceVisibility:'hidden',willChange:'transform'}} initial={{rotateY:leaf.d>0?0:-100}} animate={{rotateY:leaf.d>0?-100:0}} transition={{duration:DUR,ease:[.4,.05,.25,1]}} onAnimationComplete={finish}>
     <Page {...rp(leaf.front,false)}/><motion.div className="pointer-events-none absolute inset-0 rounded-r-md" style={{background:'linear-gradient(90deg,rgba(0,0,0,.05),rgba(0,0,0,.45))'}} initial={{opacity:leaf.d>0?0:1}} animate={{opacity:leaf.d>0?1:0}} transition={{duration:DUR}}/></motion.div></Still.Provider>}
    <button aria-label="Previous page" className="absolute inset-y-0 left-0 z-20 w-7" onClick={()=>turn(-1)}/><button aria-label="Next page" className="absolute inset-y-0 right-0 z-20 w-7" onClick={()=>turn(1)}/>
   </motion.div></div>
  <div className="flex items-center gap-3"><button className="btn" aria-label="Previous page" onClick={()=>turn(-1)}>←</button><div className="h-1 flex-1 rounded" style={{background:'color-mix(in srgb,var(--ink) 15%,transparent)'}}><motion.div className="h-1 rounded" style={{background:'var(--accent)'}} animate={{width:`${(pg+1)/P.length*100}%`}}/></div><button className="btn" aria-label="Next page" onClick={()=>turn(1)}>→</button></div>
  <AnimatePresence>{sheet&&<Panel title="Bookmark" close={()=>setSheet(null)}><Marks marks={on(sheet)} setMarks={setMarks} go={m=>{setSheet(null);setTarget(m.b)}}/></Panel>}</AnimatePresence></div>}
const Rise=({children,d=0,className=''})=><motion.div className={className} initial={{opacity:0,y:24}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:'-40px'}} transition={{duration:.8,delay:d,ease:[.2,.7,.2,1]}}>{children}</motion.div>
const VENT=[['Mahadik & Company','A strategy and management consulting firm'],['Kastion Environmental Systems','An environmental systems venture'],['India’s Got Ideas','An initiative to discover and develop entrepreneurial ideas']]
const ASKS=['Success','Expectations','Fears','Choices']
function Author(){const hair={background:'color-mix(in srgb,var(--ink) 18%,transparent)'}
 return <section className="mt-20 text-left">
  <Rise className="flex items-center gap-4"><span className="h-px flex-1" style={hair}/><span className="text-xs font-semibold tracking-[.3em]" style={{color:'var(--accent)'}}>ABOUT THE AUTHOR</span><span className="h-px flex-1" style={hair}/></Rise>
  <Rise className="mt-10 flex flex-col items-center text-center">
   <svg viewBox="0 0 120 120" className="w-24" aria-hidden="true"><motion.circle cx="60" cy="60" r="55" fill="none" stroke="var(--accent)" strokeWidth="1.5" initial={{pathLength:0}} whileInView={{pathLength:1}} viewport={{once:true}} transition={{duration:1.8,ease:'easeInOut'}}/><circle cx="60" cy="60" r="48" fill="none" stroke="var(--ink)" strokeOpacity=".2"/><text x="60" y="71" textAnchor="middle" className="read" style={{fontSize:34,fill:'var(--ink)',fontStyle:'italic'}}>AM</text></svg>
   <h2 className="read mt-6 text-5xl font-normal tracking-tight sm:text-6xl">Atharv Mahadik</h2>
   <p className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs font-semibold tracking-[.2em]" style={{color:'var(--mute)'}}>{['ENTREPRENEUR','STRATEGIST','WRITER'].map((t,i)=><span key={t}>{i>0&&<span className="mr-3" style={{color:'var(--accent)'}}>◆</span>}{t}</span>)}</p></Rise>
  <Rise className="read mt-12 text-lg leading-8 sm:text-xl sm:leading-9"><p className="first-letter:float-left first-letter:pr-3 first-letter:text-7xl first-letter:font-bold first-letter:leading-[.85] first-letter:text-[var(--accent)]">Atharv Mahadik is an entrepreneur, strategy and management consultant, and writer based in India. He is associated with several entrepreneurial ventures, including:</p></Rise>
  <ol className="mt-6">{VENT.map(([n,d],i)=><Rise key={n} d={i*.08}><li className="group flex items-baseline gap-4 border-t py-4 transition-transform duration-300 hover:translate-x-1 sm:gap-6" style={{borderColor:hair.background,listStyle:'none'}}><span className="read text-2xl italic" style={{color:'var(--accent)'}}>0{i+1}</span><span><b className="block text-lg sm:text-xl">{n}</b><span className="read text-base sm:text-lg" style={{color:'var(--mute)'}}>{d}</span></span></li></Rise>)}<li className="border-t" style={{borderColor:hair.background,listStyle:'none'}}/></ol>
  <Rise className="read mt-10 text-lg leading-8 sm:text-xl sm:leading-9"><p>Beyond business, Atharv has a deep interest in human behaviour, psychology, philosophy and the everyday decisions that shape our lives. He is particularly drawn to questioning things that are often accepted without much thought:</p></Rise>
  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">{ASKS.map((a,i)=><Rise key={a} d={i*.08}><div className="card flex h-full flex-col justify-between p-4" style={{minHeight:104}}><span className="text-xs font-semibold tracking-widest" style={{color:'var(--accent)'}}>0{i+1}</span><span className="read mt-4 text-xl italic sm:text-2xl">{a}</span></div></Rise>)}</div>
  <Rise className="read mt-4 text-base sm:text-lg" ><p style={{color:'var(--mute)'}}>The way we define success, the expectations we inherit, the fears we carry and the choices we make.</p></Rise>
  <Rise className="read mt-10 space-y-6 text-lg leading-8 sm:text-xl sm:leading-9"><p>His writing comes from this curiosity. He enjoys taking familiar subjects, looking at them from first principles and exploring them in ways that are thoughtful, practical and accessible.</p><p>He believes that a good book should do more than offer answers. It should leave you thinking about questions you hadn’t considered before.</p></Rise>
  <Rise className="relative mt-16 px-2 text-center"><span aria-hidden="true" className="read absolute -top-10 left-1/2 -translate-x-1/2 text-[8rem] leading-none opacity-25 sm:text-[10rem]" style={{color:'var(--accent)'}}>“</span>
   <p className="read relative text-2xl italic leading-snug sm:text-4xl">A good question can change the way we see an ordinary thing.</p>
   <motion.span className="mx-auto mt-8 block h-px w-24 origin-center" style={{background:'var(--accent)'}} initial={{scaleX:0}} whileInView={{scaleX:1}} viewport={{once:true}} transition={{duration:1,delay:.4}}/></Rise></section>}
const TABS=['home','library','read','practice','bookmarks','about']
const route=()=>location.hash.slice(1)||'home'
function App(){
 const [r,setR]=useState(route),[toc,setToc]=useState(false),[q,setQ]=useState(''),[target,setTarget]=useState(null)
 const [marks,setMarks]=useSaved('marks',[]),[last,setLast]=useSaved('place',{book:books[0].id,c:0}),[size,setSize]=useSaved('size',19)
 const [look,setLook]=useSaved('look',matchMedia('(prefers-color-scheme: dark)').matches?'night':'ink')
 const {scrollYProgress}=useScroll(),bar=useSpring(scrollYProgress,{stiffness:120,damping:30})
 const m=r.match(/^read-([a-z0-9]+)-(\d+)$/),tab=m?'read':TABS.includes(r)?r:'home'
 const place=m?{book:m[1],c:+m[2]}:last
 const book=books.find(b=>b.id===place.book)||books[0],at=book.chapters[place.c]?place.c:0,ch=book.chapters[at]
 useEffect(()=>{document.documentElement.dataset.look=look},[look])
 useEffect(()=>{const f=()=>setR(route());addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{if(tab!=='read')scrollTo(0,0)},[r])
 const nav=h=>{setToc(false);if(h==='read')setTarget(last.b??null);location.hash=h;setR(h)}
 const read=(c,id=book.id)=>nav(`read-${id}-${c}`)
 const open=x=>{setTarget(x.b);read(x.c,x.book||books[0].id)}
 const mine=x=>(x.book||books[0].id)===book.id
 const save=i=>{const b=ch.blocks[i],has=marks.find(x=>mine(x)&&x.c===at&&x.b===i);setMarks(has?marks.filter(x=>x!==has):[...marks,{id:Date.now(),book:book.id,c:at,b:i,name:ch.title,note:(b.text||b.rows[0][0]).slice(0,80),color:'#c9770c'}])}
 const Tabs=({className})=><nav aria-label="Main" className={className}>{TABS.map(t=><button key={t} aria-current={tab===t?'page':undefined} onClick={()=>nav(t)} className="relative flex-1 px-1 py-2 text-xs font-semibold md:flex-none md:px-3 md:text-sm">
  {tab===t&&<motion.span layoutId={'pill'+className} className="absolute inset-0 rounded-full" style={{background:'color-mix(in srgb,var(--accent) 28%,transparent)'}}/>}<span className="relative">{LABEL[t]}{t==='bookmarks'&&marks.length?` ${marks.length}`:''}</span></button>)}</nav>
 const found=book.chapters.map((c,i)=>({...c,i})).filter(c=>JSON.stringify(c).toLowerCase().includes(q.toLowerCase()))
 return <MotionConfig reducedMotion="user"><Waves/>
  <header className="sticky z-10 flex items-center gap-2 px-4 py-2 backdrop-blur" style={{top:'env(safe-area-inset-top,0px)',background:'color-mix(in srgb,var(--bg) 85%,transparent)'}}>
   <button onClick={()=>nav('home')} className="mr-auto flex items-center gap-2 font-extrabold"><Logo className="w-10"/>SthirClarity</button>
   {Tabs({className:"hidden gap-1 md:flex"})}<button aria-label="Change colours" className="h-8 w-8 rounded-full border" style={{background:'conic-gradient(var(--ink) 50%,var(--accent) 0)'}} onClick={()=>setLook({ink:'forest',forest:'night',night:'ink'}[look])}/>
  </header>
  {Tabs({className:"card fixed inset-x-2 bottom-2 z-10 flex justify-between p-1 shadow-xl md:hidden"})}
  <AnimatePresence mode="wait"><motion.main key={tab==='read'?'read':r} initial={{opacity:0,clipPath:'inset(0 0 0 100%)'}} animate={{opacity:1,clipPath:'inset(0 0 0 0%)',transitionEnd:{clipPath:'none'}}} exit={{opacity:0,x:-40}} transition={{duration:.4}} className="mx-auto max-w-5xl px-4 pb-24">
  {tab==='home'&&<><section className="grid items-center gap-8 py-10 md:grid-cols-2"><div><h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">Say the thing you keep deleting.</h1><button className="btn solid mt-6" onClick={()=>nav('read')}>Start reading</button></div><Unsent/></section><Fears book={book} open={read}/></>}
  {tab==='library'&&<section className="py-8"><h1 className="mb-6 text-3xl font-extrabold">Library</h1><div className="flex flex-wrap gap-10">{books.map(b=><div key={b.id}><Cover book={b} onClick={()=>read(last.book===b.id?last.c:0,b.id)}/><p className="read mt-3 w-56">{b.blurb}</p></div>)}</div>
   <h2 className="mt-10 text-xl font-extrabold">Inside {book.short}</h2><input aria-label="Search the book" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search: money, sorry, boss…" className="card my-4 w-full p-3"/>
   {!found.length&&<p>Nothing found. Try a shorter word.</p>}<div className="grid gap-3 md:grid-cols-3">{found.map(c=><motion.button layout whileHover={{y:-5}} key={c.i} onClick={()=>read(c.i)} className="card p-4 text-left"><b>{c.title}</b></motion.button>)}</div></section>}
  {tab==='read'&&<Reader book={book} at={at} marks={marks} setMarks={setMarks} target={target} setTarget={setTarget} read={c=>read(c)} size={size} setSize={setSize} onPlace={b=>setLast({book:book.id,c:at,b})} toPractice={()=>nav('practice')} toc={()=>setToc(true)}/>}
  {tab==='practice'&&<Practice book={book}/>}
  {tab==='bookmarks'&&<section className="mx-auto max-w-xl py-8"><h1 className="mb-5 text-3xl font-extrabold">Bookmarks</h1><Marks marks={marks} setMarks={setMarks} go={open}/></section>}
  {tab==='about'&&<section className="mx-auto max-w-2xl py-10 text-center"><Logo className="mx-auto w-64"/><h1 className="mt-4 text-3xl font-extrabold">SthirClarity</h1><p className="read mt-4 text-xl">A place to read books that help you speak clearly. The first is by {books[0].author}.</p><p className="mt-4 text-sm">Your bookmarks stay on this device.</p>
   <Author/></section>}
  </motion.main></AnimatePresence>
  <AnimatePresence>{toc&&<Panel title="Chapters" close={()=>setToc(false)}>{book.chapters.map((c,i)=><button key={i} onClick={()=>read(i)} aria-current={i===at} className="block w-full py-2 text-left" style={{fontWeight:i===at?800:400}}>{c.title}</button>)}</Panel>}</AnimatePresence>
 </MotionConfig>}
createRoot(document.getElementById('root')).render(<App/>)
