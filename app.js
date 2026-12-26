'use strict';
const $ = id => document.getElementById(id);
const shapes = {
  游泳:'M2 16q2.5 2 5 0t5 0 5 0 5 0M2 20q2.5 2 5 0t5 0 5 0 5 0M4 13l7-4-4-3 4-3m0 6 5 4M21 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  羽毛球:'M5.3 12.4 16.8 2l.8 4.3 4.4 1.1-10.1 11.5M5.3 12.4l6.6 6.5-1.5 1.5a4.6 4.6 0 0 1-6.5-6.5zM8.6 9.5l6.1 6.1M8.8 15.5l8.8-9.2',
  跑步:'M17 4a1.8 1.8 0 1 1-3.6 0A1.8 1.8 0 1 1 17 4M4 11l3-4 5 1 4 4 5-1m-9-3-3 6 6 2 1 6m-8-5-2 3H2',
  爬坡:'M2 19 10 5l4 7 3-4 5 11zM7 10l3 2 2.5-2.5M10 5V2h5l-1 1.5L15 5z',
  哑铃肩:'M3 9v6m18-6v6M1 12h2m18 0h2M7 12h10M4 6h3v12H4zM17 6h3v12h-3z',
  马甲线:'M5 2q4 8 0 17l3 3m11-20q-4 8 0 17l-3 3M10 6q1 5 0 9m4-9q-1 5 0 9M6 16l6 4 6-4',
  有氧:'M4 14C-2 5 7 1 12 7c5-6 14-2 8 7l-8 7-5-4M3 12h5l2-3 3 6 2-3h4',
  event:'M6 12h12M12 6v12',add:'M3 12h18M12 3v18',prev:'M15 4l-8 8 8 8',next:'M9 4l8 8-8 8',
  日历:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M3 10h18M8 3v4m8-4v4M8 14h.1m4 0h.1m4 0h.1M8 17h.1m4 0h.1',
  记录:'M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6',
  概览:'M3 12h4v9H3zM10 4h4v17h-4zM17 8h4v13h-4z'
};
Object.assign(shapes, {
  sport:shapes['跑步'],
  food:'M4 3v6q0 3 3 3t3-3V3M7 3v18m12-18c-4 2-5 6-5 11h5m0-11v18',
  water:'M12 2c-1 3-7 9-7 13a7 7 0 0 0 14 0c0-4-6-10-7-13zM8.5 15a3.5 3.5 0 0 0 3.5 3.5',
  sleep:'M21 14a9 9 0 0 1-11-11A9.2 9.2 0 1 0 21 14ZM17 3v6m-3-3h6',
  mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3',
  send:'M12 20V4M5 11l7-7 7 7', stop:'M6 6h12v12H6z', close:'M6 6l12 12M18 6 6 18'
});
const modules={sport:'Activity',food:'Meals',water:'Water',sleep:'Sleep'};
const sportNames={游泳:'Swimming',羽毛球:'Badminton',跑步:'Running',爬坡:'Incline walk',哑铃肩:'Shoulder press',马甲线:'Abs',有氧:'Cardio',健身:'Gym',骑行:'Cycling',其他:'Other'};
const mealNames={早餐:'Breakfast',午餐:'Lunch',晚餐:'Dinner',加餐:'Snack'};
const weekNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
Object.assign(shapes,{
  home:'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  book:'M6 3h12q2 0 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 16a2 2 0 0 1 2-2h14M9 8h6',
  text:'M6 4h12q3 0 3 3v8q0 3-3 3h-7l-6 3v-3q-2 0-2-3V7q0-3 3-3ZM8 9h8M8 13h5',
  graph:'M3 19V5m0 14h18M6 14l4-5 4 3 6-8',
  options:'M4 7h8m5 0h3M4 17h3m5 0h8M17 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  down:'M5 9l7 7 7-7',more:'M5 19 19 5M5 5h14v14',calendar:shapes['日历']
});
const defaults={sport:60,food:3,water:2000,sleep:8};
let targets={...defaults};
const count=(n,word)=>n+' '+word+(n===1?'':'s');
const kinds=Object.keys(modules);
const meals=['早餐','午餐','晚餐','加餐'];
const palette = {
  游泳:['#0062ef','#e5efff'], 羽毛球:['#15933a','#e6f6e7'], 跑步:['#f16300','#fff0dc'], 爬坡:['#008d92','#d5f6f4'],
  哑铃肩:['#7537db','#f0e7ff'], 马甲线:['#c9178e','#fce5f5'], 有氧:['#eb2636','#ffe7eb']
};
const sports = Object.keys(palette);
const all = [...sports,'健身','骑行','其他'];
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+(shapes[name]||shapes.event)+'"/></svg>';
function color(name) {
  const [ink,pale]=palette[name]||['#82858e','#f1f1f5'];
  return '--ink:'+ink+';--pale:'+pale;
}
const pad = n=>String(n).padStart(2,'0');
const ymd = d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const now = ()=>ymd(new Date());
const from = s=>new Date(s+'T12:00:00');
const clock = d=>pad(d.getHours())+':'+pad(d.getMinutes());
const mins = s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const elapsed = (a,b)=>(mins(b)-mins(a)+1440)%1440;
const sum = rows=>rows.reduce((n,r)=>n+r.minutes,0);
const safe = s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid = ()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
const key='dongji-records';
const prefKey=key+'-preferences';
const tabs=['Home','Journal','Trends'];

let data=[], selected=now(), tab=0, period='week', filter='', editing=null, kind='sport', sport=sports[0];
let notice, locked=false, lastDay=now(), listening=false;
const form=$('entry'), sheet=$('sheet'), detail=$('detail'), nav=document.querySelector('nav');
const at = r=>r.start || r.time;
const byTime = (a,b)=>at(a).localeCompare(at(b));
const byDate = (a,b)=>b.date.localeCompare(a.date)||byTime(a,b);
const plusDays=(iso,n)=>{
  const d=from(iso);
  d.setDate(d.getDate()+n);
  return ymd(d);
};
const monday=d=>plusDays(d,-((from(d).getDay()+6)%7));
const weekDay=d=>weekNames[(from(d).getDay()+6)%7];
const md=d=>months[from(d).getMonth()].slice(0,3)+' '+Number(d.slice(8));
const todayClock=()=>clock(new Date());
const hourText=m=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+'m';
const dateLabel=d=>d===now()?'Today':d===plusDays(now(),-1)?'Yesterday':md(d)+(d.slice(0,4)!==now().slice(0,4)?', '+d.slice(0,4):'');
const times=r=>r.start+'–'+(r.end<r.start?'+1 ':'')+r.end;
const waterTotal=rows=>rows.reduce((n,r)=>n+r.ml,0);
const days=rows=>new Set(rows.map(r=>r.date)).size;
const mealsCount=rows=>new Set(rows.map(r=>r.date+r.meal)).size;
const ofKind=(list,type)=>list.filter(r=>r.type===type);
const onDay=(list,date)=>list.filter(r=>r.date===date).sort(byTime);
const visible=()=>filter?ofKind(data,filter):data.slice();
const actionDate=()=>tab===1?now():selected;
function periodDates(){
  if(period==='week'){
    const start=monday(selected);
    return [start,plusDays(start,6)];
  }
  const d=from(selected),year=d.getFullYear(),month=d.getMonth();
  return period==='year'?[year+'-01-01',year+'-12-31']:[selected.slice(0,8)+'01',ymd(new Date(year,month+1,0))];
}
function periodRows(){
  const [start,end]=periodDates();
  return visible().filter(r=>r.date>=start&&r.date<=end);
}
function periodTitle(){
  const [a,b]=periodDates();
  if(period==='year')return a.slice(0,4);
  if(period==='month')return months[from(a).getMonth()]+' '+a.slice(0,4);
  return md(a)+' – '+(a.slice(0,7)===b.slice(0,7)?Number(b.slice(8)):md(b))+(a.slice(0,4)!==now().slice(0,4)?', '+a.slice(0,4):'');
}
// Old backups contain only workouts, without a type field.
function canonical(r){
  const validTime=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  const check=ok=>{if(!ok)throw Error('Invalid entry')};
  check(r&&typeof r.date==='string'&&/^[1-9]\d{3}-\d\d-\d\d$/.test(r.date)&&ymd(from(r.date))===r.date);
  const type=r.type??'sport';
  check(kinds.includes(type));
  const item={type,date:r.date,id:typeof r.id==='string'&&/^[\da-f-]{20,40}$/i.test(r.id)?r.id:uid()};
  if(type==='sleep'||type==='sport'){
    check(validTime(r.start)&&validTime(r.end)&&r.start!==r.end);
    Object.assign(item,{start:r.start,end:r.end,minutes:elapsed(r.start,r.end)});
    if(type==='sport'){
      check(all.includes(r.sport)&&typeof r.person==='string'&&r.person.length<=80&&/^\d{0,5}$/.test(String(r.cal))&&Number(r.cal)<=20000);
      Object.assign(item,{sport:r.sport,person:r.person.trim(),cal:String(r.cal)});
    }
  }else{
    check(validTime(r.time));
    item.time=r.time;
    if(type==='food'){
      check(meals.includes(r.meal)&&typeof r.food==='string'&&r.food.trim()&&r.food.length<=160);
      Object.assign(item,{meal:r.meal,food:r.food.trim()});
    }else{
      check(/^\d{1,5}$/.test(String(r.ml))&&r.ml>0&&r.ml<=10000);
      item.ml=Number(r.ml);
    }
  }
  return item;
}

function read(){
  try{ data=JSON.parse(localStorage.getItem(key)||'[]').map(canonical);locked=false; }
  catch{ locked=true;alert('Could not read your entries. Saving is paused to protect them. Check your browser storage.'); }
}
function commit(list){
  if(locked){alert('Storage unavailable. Could not save.');return false;}
  try{localStorage.setItem(key,JSON.stringify(list));data=list;return true}
  catch{alert('Not saved. Check available space and browser settings.');return false}
}
function message(s,buttons=''){
  $('message').innerHTML='<span>'+safe(s)+'</span>'+buttons;
  $('message').hidden=false;
  clearTimeout(notice);
  notice=setTimeout(()=>$('message').hidden=true,buttons?6500:2200);
}
function buttons(list,choice){
  return list.map(name=>'<button type="button" class="sport" style="'+color(name)+'" data-name="'+name+'" '+
    (choice?'aria-pressed="'+(name===sport)+'"':'')+'>'+icon(name)+sportNames[name]+'</button>').join('');
}

function moduleButtons(active,action){
  return kinds.map(t=>`<button type="button" class="module ${t}" data-${action}="${t}" aria-pressed="${active===t}">${icon(t)}${modules[t]}</button>`).join('');
}

function row(r){
  let title,description,value;
  if(r.type==='sport'){
    title=sportNames[r.sport];description=times(r)+' · '+safe(r.person||'Solo');value=r.minutes+' min'+(r.cal?'<small>'+r.cal+' kcal</small>':'');
  }else if(r.type==='food'){
    title=safe(r.food);description=mealNames[r.meal];value=r.time;
  }else if(r.type==='water'){
    title=r.ml+' ml';description='Water';value=r.time;
  }else{
    title=hourText(r.minutes);description=times(r);value='Sleep';
  }
  return `<button class="row ${r.type}" data-edit="${r.id}"><span class="badge" style="${r.sport?color(r.sport):''}">${icon(r.sport||r.type)}</span><span class="details"><b>${title}</b><small>${description}</small></span><span class="value">${value}</span>${icon('next')}</button>`;
}
function empty(label){
  return `<div class="empty"><p>${label}</p><button data-new="${filter||'sport'}">${icon('event')} Add entry</button></div>`;
}
const amount=(t,rs)=>t==='water'?waterTotal(rs):t==='food'?mealsCount(rs):sum(rs);
function formatted(t,n){
  if(!n)return '—';
  if(t==='sport')return n+' min';
  if(t==='food')return count(n,'meal');
  if(t==='sleep')return hourText(n);
  return n>=1000?Number((n/1000).toFixed(2))+' L':n+' ml';
}
const summary=(t,rs)=>formatted(t,amount(t,rs));
function strip(){
  const start=monday(selected);
  return Array.from({length:7},(_,i)=>{
    const d=plusDays(start,i);
    return `<button data-select="${d}" aria-label="${weekDay(d)}, ${md(d)}" aria-pressed="${selected===d}" ${d===now()?'aria-current="date"':''}><b>${Number(d.slice(8))}</b><span>${weekDay(d)}</span><i></i></button>`;
  }).join('');
}
function ring(t,rs){
  const value=amount(t,ofKind(rs,t)),goal=targets[t]*(t==='sleep'?60:1);
  const progress=Math.min(value/goal,1)*100;
  let number=value,unit={sport:'min',food:'meals',water:'ml',sleep:'hr : min'}[t];
  if(t==='sleep')number=Math.floor(value/60)+':'+pad(value%60);
  if(t==='water'&&value>=1000){number=Number((value/1000).toFixed(2));unit='liters'}
  if(value===1&&t==='food')unit='meal';
  return `<button class="metric ${t}" data-filter="${t}" aria-label="${modules[t]}: ${formatted(t,value)}, daily target ${formatted(t,goal)}">
    <span class="dial">
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trackRing" cx="50" cy="50" r="39"/>
      ${progress?'<circle class="progressRing" cx="50" cy="50" r="39" pathLength="100" stroke-dasharray="'+progress+' 100"/>':''}
      <path class="arc" d="M31 6Q50 -1.5 69 6"/></svg>
      <span class="reading"><b>${number}</b><small>${unit}</small></span>
    </span><strong>${modules[t]}</strong></button>`;
}
function dayCell(day){
  return `<button data-detail="${day}" aria-label="View ${md(day)}"><span class="dayLabel">${weekDay(day)}</span></button>`;
}
function weekCell(t,day,d){
  const list=ofKind(day,t);
  let body=d===now()?icon('event'):'<span class="dash">–</span>';
  if(list.length){
    if(t==='sport'){
      const names=[...new Set(list.map(r=>r.sport))];
      body=names.map(s=>`<span class="effort" style="${color(s)}"><i></i><span>${({游泳:'Swim',羽毛球:'Badminton',跑步:'Run',爬坡:'Incline',哑铃肩:'Shoulders',马甲线:'Abs'}[s]||sportNames[s])}</span><b>${sum(list.filter(r=>r.sport===s))}m</b></span>`).join('');
    }else if(t==='food')body=String(mealsCount(list));
    else if(t==='water')body=formatted(t,waterTotal(list));
    else body=hourText(sum(list));
  }
  const action=list.length?'data-detail="'+d+'"':'data-create="'+t+'" data-date="'+d+'"';
  return `<button class="cell ${t}" ${action} aria-label="${md(d)} ${modules[t]} ${list.length?summary(t,list):'Add'}">${body}</button>`;
}
function focusedDay(d,day){
  const list=day.map(r=>{
    const label=sportNames[r.sport]||mealNames[r.meal]||modules[r.type];
    const meta=r.sport?times(r):r.food?safe(r.food):r.type==='water'?r.time:times(r);
    const value=r.sport?r.minutes+' min':r.food?r.time:r.type==='water'?r.ml+' ml':hourText(r.minutes);
    return `<button class="oneRecord ${filter}" data-edit="${r.id}" style="${r.sport?color(r.sport):''}"><span class="mini">${icon(r.sport||r.type)}</span><span class="middle"><b>${label}</b> <small>${meta}</small></span><strong>${value}</strong></button>`;
  }).join('');
  const add=`<button class="tinyAdd" aria-label="Add ${modules[filter]} on ${md(d)}" data-date="${d}" data-create="${filter}">${icon('event')}</button>`;
  return `<div class="focusedDay ${filter}" data-active="${d===selected}">${dayCell(d)}<div>${list||'<button class="blankAdd" data-date="'+d+'" data-create="'+filter+'">Add entry</button>'}</div>${add}</div>`;
}
function weekView(list){
  const first=monday(selected);
  let markup=filter?'':'<div class="gridLine gridHead"><span>Day</span>'+kinds.map(t=>`<button class="${t}" data-filter="${t}">${icon(t)}${modules[t]}</button>`).join('')+'</div>';
  for(let i=0;i<7;i++){
    const d=plusDays(first,i),day=onDay(list,d);
    markup+=filter?focusedDay(d,day):`<div class="gridLine weekRow" data-active="${d===selected}">${dayCell(d)}${kinds.map(t=>weekCell(t,day,d)).join('')}</div>`;
  }
  return `<section class="weekly" aria-label="Weekly health journal">${markup}</section>`;
}
function dayRows(list){
  return `<div class="dateTitle"><h3>${dateLabel(selected)}’s log</h3><button data-detail="${selected}">View day ${icon('next')}</button></div>`+
    (list.length?list.map(row).join(''):empty('No entries for '+md(selected)+' yet.'));
}
function monthView(list){
  const d=from(selected),year=d.getFullYear(),month=d.getMonth();
  const start=(new Date(year,month,1).getDay()+6)%7,size=new Date(year,month+1,0).getDate();
  let html='<div class="weekNames">'+weekNames.map(s=>'<span>'+s+'</span>').join('')+'</div>';
  html+='<div id="grid">'+'<span class="pad"></span>'.repeat(start);
  for(let day=1;day<=size;day++){
    const date=selected.slice(0,8)+pad(day),dayList=onDay(list,date);
    const names=[...new Set(dayList.map(r=>filter==='sport'?r.sport:r.type))];
    const dots=names.map(n=>kinds.includes(n)?'<i class="'+n+'"></i>':'<i style="'+color(n)+'"></i>').join('');
    html+=`<button class="day" data-day="${date}" aria-label="${md(date)} ${names.map(n=>modules[n]||sportNames[n]).join(', ')}" aria-pressed="${date===selected}" ${date===now()?'aria-current="date"':''}><span>${day}</span><div class="markers">${dots}</div></button>`;
  }
  return html+'</div>'+dayRows(onDay(list,selected));
}

function yearView(list){
  const y=selected.slice(0,4);
  let html='<div class="yearGrid">';
  for(let m=1;m<=12;m++){
    const prefix=y+'-'+pad(m),items=list.filter(r=>r.date.startsWith(prefix));
    const end=new Date(+y,m,0).getDate(), offset=(new Date(+y,m-1,1).getDay()+6)%7;
    let dots='<i class="blank"></i>'.repeat(offset);
    for(let day=1;day<=end;day++){
      const stamp=prefix+'-'+pad(day);
      const set=[...new Set(onDay(items,stamp).map(r=>filter==='sport'?r.sport:r.type))];
      const colors=set.map((s,i)=>(palette[s]?.[0]||'var(--'+(kinds.includes(s)?s:'muted')+')')+' '+(i*100/set.length)+'% '+((i+1)*100/set.length)+'%');
      const paint=colors.length>1?'conic-gradient('+colors.join(',')+')':set.length?(palette[set[0]]?.[0]||'var(--'+(kinds.includes(set[0])?set[0]:'muted')+')'):'';
      dots+='<i style="background:'+paint+'"></i>';
    }
    html+=`<button class="monthTile" data-month="${prefix}" aria-label="${months[m-1]}, ${count(days(items),"day")}"><span><b>${months[m-1].slice(0,3)}</b><small>${days(items)}d</small></span><span class="map">${dots}</span></button>`;
  }
  return html+'</div>';
}

function historyView(){
  const groups=new Map();
  for(const r of visible().sort(byDate)){
    if(!groups.has(r.date))groups.set(r.date,[]);
    groups.get(r.date).push(r);
  }
  return [...groups].map(([d,list])=>`<div class="dateTitle"><h3>${dateLabel(d)} <small>${weekDay(d)}</small></h3><small>${list.length} ${list.length===1?'entry':'entries'}</small></div>${list.map(row).join('')}`).join('')||empty('No entries yet.');
}
function series(t,rs){
  const first=periodDates()[0],n=period==='year'?12:period==='week'?7:Number(periodDates()[1].slice(-2));
  return Array.from({length:n},(_,i)=>amount(t,rs.filter(r=>period==='year'?from(r.date).getMonth()===i:r.date===plusDays(first,i))));
}
function graph(t,rs,big){
  const points=series(t,rs);
  const max=Math.max(...points,1);
  return '<div class="chart" aria-hidden="true">'+points.map((v,i)=>{
    const label=period==='week'?weekNames[i][0]:period==='year'?months[i][0]:i%5===0?i+1:'';
    return '<span><i style="height:'+(v?Math.max(6,100*v/max):2)+'%"></i>'+(big?'<small>'+label+'</small>':'')+'</span>';
  }).join('')+'</div>';
}
function overview(list){
  const tiles=(filter?[filter]:kinds).map(t=>{
    const rs=ofKind(list,t),n=days(rs),avg=t==='sleep'||t==='water';
    const value=avg&&n?formatted(t,Math.round(amount(t,rs)/n)):summary(t,rs);
    return `<button class="tile ${t}" data-filter="${t}"><span class="tileTop">${icon(t)} ${modules[t]} ${icon('more')}</span><b>${value}</b><small>${avg?'Daily average':'Total'} · ${count(n,'day')}</small>${graph(t,rs,!!filter)}</button>`;
  }).join('');
  const workouts=ofKind(list,'sport');
  const breakdown=all.map(s=>{
    const rs=workouts.filter(r=>r.sport===s);
    return rs.length?`<div class="breakdown" style="${color(s)}"><div class="split">${icon(s)}${sportNames[s]}<small>${sum(rs)} min</small></div><div class="track"><div style="width:${sum(rs)/sum(workouts)*100}%"></div></div></div>`:'';
  }).join('');
  return `<div class="tiles">${tiles}</div>
    ${!filter||filter==='sleep'||filter==='water'?'<p class="hint">Averages use logged days only. Sleep is counted on the day you fell asleep.</p>':''}
    ${breakdown?'<h3>Activity breakdown</h3>'+breakdown:''}
    ${filter&&filter!=='sport'?(list.length?'<h3>Recent entries</h3>'+[...list].sort(byDate).slice(0,5).map(r=>'<p class="hint">'+dateLabel(r.date)+'</p>'+row(r)).join(''):empty('Nothing logged yet.')):''}`;
}
function render(){
  const records=tab===1,home=tab===0,weekly=home&&period==='week';
  $('hero').classList.toggle('expanded',weekly);
  $('range').hidden=records;
  $('strip').hidden=$('rings').hidden=!weekly;
  const hour=new Date().getHours();
  const greet='Good '+(hour<12?'morning':hour<18?'afternoon':'evening');
  const heading=selected===now()?greet+',<br>Today’s summary':md(selected)+', '+weekDay(selected)+'<br>Daily summary';
  $('headline').innerHTML=weekly?heading:records?'Journal':tab===2?'Trends':'Calendar';
  if(weekly){
    $('strip').innerHTML=strip();
    const day=onDay(data,selected);
    $('rings').innerHTML=kinds.map(t=>ring(t,day)).join('');
  }
  for(const b of $('periods').children)b.setAttribute('aria-pressed',b.dataset.period===period);
  const current=periodDates()[0]<=now()&&periodDates()[1]>=now();
  $('periodPicker').innerHTML=(current?'This ':'')+period+icon('down');
  $('title').textContent=periodTitle();
  $('previous').setAttribute('aria-label','Previous '+period);
  $('next').setAttribute('aria-label','Next '+period);
  $('focus').hidden=!filter;
  const list=records?visible():periodRows();
  if(filter){
    $('focus').className=filter;
    $('focus').innerHTML=`<b>${icon(filter)}${modules[filter]}</b><small>${records?list.length+' logged':summary(filter,list)}</small><button data-filter="${filter}">Show all ${icon('close')}</button>`;
  }
  for(const b of nav.querySelectorAll('[data-tab]'))b.setAttribute('aria-current',+b.dataset.tab===tab?'page':'false');
  const panel=$('content');
  panel.className=records?'history':tab===2?'overview':period;
  panel.innerHTML=records?historyView():tab===2?overview(list):(
    (filter==='sport'&&period!=='year'?'<div class="sports" id="shortcuts">'+buttons(sports,false)+'</div>':'')+
    {week:weekView,month:monthView,year:yearView}[period](list)+(weekly?dayRows(onDay(list,selected)):''));
}
function refresh(){
  render();
  window.scrollTo(0,0);
}
function move(delta){
  if(period==='week')selected=plusDays(selected,delta*7);
  else {
    const d=from(selected),day=d.getDate();
    d.setDate(1);d.setMonth(d.getMonth()+delta*(period==='year'?12:1));
    if(d.getFullYear()<1000||d.getFullYear()>9999)return;
    d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0)));
    selected=ymd(d);
  }
  refresh();
}
function dayDetail(date){
  voice.cancel();
  selected=date;
  render();
  $('detailTitle').textContent=md(date)+' '+weekDay(date);
  $('dayActions').innerHTML=moduleButtons('','new');
  const list=onDay(visible(),date);
  $('dayRows').innerHTML=list.map(row).join('')||'<p class="hint">Choose a category to add your first entry.</p>';
  detail.showModal();
}

let pending=null;
const formNames={sport:'activity',water:'water',sleep:'sleep',food:'meal'};
const questionTitles={ml:'How much water did you drink?',food:'What did you eat?',meal:'Which meal was it?',time:'What time was it?',sport:'Which activity was it?',start:'When did you start?',end:'When did you finish?'};
const addTime=(time,n)=>{
  const value=(mins(time)+n+1440)%1440;
  return pad(Math.floor(value/60))+':'+pad(value%60);
};
function fieldsHTML(r){
  const time=todayClock(),hour=+time.slice(0,2);
  const initial=(name,otherwise)=>r?.[name]??(pending?'':otherwise);
  const meal=initial('meal',hour<11?'早餐':hour<14?'午餐':hour>=17&&hour<21?'晚餐':'加餐');
  const options=meals.map(m=>`<option value="${m}" ${m===meal?'selected':''}>${mealNames[m]}</option>`).join('');
  const sleep=kind==='sleep';
  const start=initial('start',sleep?'23:00':hour===0?'00:00':addTime(time,-60));
  const end=initial('end',sleep?'07:00':time==='00:00'?'01:00':time);
  if(kind==='water'||kind==='food'){
    const when=`<label>Time<input type="time" name="time" value="${initial('time',time)}" required></label>`;
    const times=pending?.missing.includes('time')?'<div class="amounts">'+[time,'08:00','12:00','18:00'].map((v,i)=>'<button type="button" data-clock="'+v+'">'+(i?v:'Now')+'</button>').join('')+'</div>':'';
    if(kind==='water'){
      // Keep timestamps for sorting, past entries and older backups. Only
      // editing an existing drink needs a visible time control.
      const stamp=editing?when:`<input type="hidden" name="time" value="${r?.time||time}">`;
      return `<div class="group">${stamp}<label>Amount<input type="number" name="ml" min="1" max="10000" inputmode="numeric" placeholder="Enter amount" value="${initial('ml',250)}" required><span>ml</span></label></div>
        <div class="amounts">${[150,250,300,350,500].map(n=>'<button type="button" data-ml="'+n+'">'+n+' ml</button>').join('')}</div>`;
    }
    return `<div class="group">${when}<label>Meal<select name="meal" required><option value="" disabled ${!meal?'selected':''}>Choose meal</option>${options}</select></label>
    <label>Food<input name="food" value="${safe(r?.food||'')}" maxlength="160" required placeholder="e.g. eggs and toast"></label></div>`+times;
  }
  const interval=`<div class="group">
    <label>${sleep?'Bedtime':'Start time'}<input name="start" type="time" required value="${start}"></label>
    <label>${sleep?'Wake time':'End time'}<input name="end" type="time" required value="${end}"></label>
    <div class="line">Duration<output id="duration"></output></div>
  </div>`;
  const quick=pending&&(pending.missing.includes('start')||pending.missing.includes('end'))&&!pending.draft.minutes?
    '<div class="amounts">'+(sleep?[360,420,480,540]:[15,30,45,60]).map(n=>'<button type="button" data-length="'+n+'">'+hourText(n)+'</button>').join('')+'</div>':'';
  if(sleep)return interval+quick;
  return `<div class="sports" id="choices" aria-label="Activity type">${buttons(sport&&!sports.includes(sport)?[...sports,sport]:sports,true)}</div>`+
    interval+quick+`<div class="group">
      <label>With<input name="person" value="${safe(r?.person||'')}" maxlength="80" placeholder="Solo or a name"></label>
      <label>Calories<input name="cal" type="number" value="${r?.cal||''}" min="0" max="20000" inputmode="numeric" placeholder="Optional"><span>kcal</span></label>
    </div>`;
}
function duration(e){
  const f=form.elements;
  form.querySelectorAll('[data-ml],[data-clock]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.ml?f.ml.value===btn.dataset.ml:f.time.value===btn.dataset.clock));
  for(const name of pending?.missing||[]){
    f[name]?.closest('label')?.classList.toggle('needed',!f[name].value);
  }
  if(!$('duration'))return;
  const length=pending?.draft.minutes;
  if(length&&e?.target===f.start&&f.start.value)f.end.value=addTime(f.start.value,length);
  if(length&&e?.target===f.end&&f.end.value)f.start.value=addTime(f.end.value,-length);
  const a=f.start.value,b=f.end.value;
  const n=a&&b?elapsed(a,b):0;
  $('duration').textContent=a&&b?(b<a?'Next day · ':'')+(kind==='sleep'?hourText(n):n+' min'):length?hourText(length):'—';
  f.end.setCustomValidity(a===b?'Choose a different end time.':'');
  form.querySelectorAll('[data-length]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.length)===(n||length)));
}
function selectKind(type,r){
  kind=type;
  sheet.className=kind;
  $('formTitle').textContent=(pending?'Confirm ':editing?'Edit ':'Log ')+formNames[kind];
  $('kinds').hidden=!!editing||!!pending;
  $('kinds').innerHTML=moduleButtons(kind,'kind');
  $('dateLabel').textContent=kind==='sleep'?'Bedtime date':'Date';
  $('dateBox').hidden=kind==='water'&&!!pending;
  $('fields').innerHTML=fieldsHTML(r);
  $('formHint').textContent=kind==='sleep'?'Sleep is saved on the date you fell asleep.':'';
  $('question').hidden=!pending;
  if(pending){
    const ask=pending.missing.map(k=>kind==='sleep'&&k==='end'?'When did you wake up?':kind==='sleep'&&k==='start'?'When did you fall asleep?':questionTitles[k]).join(' ');
    $('question').innerHTML='<small>'+safe(pending.text)+'</small><b>'+ask+'</b>';
    if(kind==='water'&&pending.direct)$('formHint').textContent='Tap an amount to save, or enter your own and tap Save.';
  }
  duration();
}
function edit(type,date=actionDate(),r=null,name=sports[0],followup=null){
  voice.cancel();detail.close();
  $('message').hidden=true;
  pending=followup;editing=r?.id||null;
  sport=r?.sport||(pending?'':name);
  form.elements.date.value=r?.date||date;
  selectKind(type,r);
  $('delete').hidden=!editing;
  sheet.showModal();sheet.scrollTop=0;
}
function editId(id){
  const r=data.find(item=>item.id===id);
  if(r)edit(r.type,r.date,r);
}
function showSaved(r){
  selected=r.date;
  if(filter&&filter!==r.type)filter='';
  render();
}
form.addEventListener('input',duration);
form.onsubmit=e=>{
  e.preventDefault();
  if(kind==='sport'&&!sport){$('formHint').textContent='Choose an activity first.';return}
  let item;
  try{item=canonical({...Object.fromEntries(new FormData(form)),type:kind,sport,id:editing||uid()})}
  catch{$('formHint').textContent='Check the date, time and other fields.';return}
  if(pending){
    if(!saveQuick(item,pending.direct))return;
    pending=null;sheet.close();return;
  }
  if(!commit(data.filter(r=>r.id!==editing).concat(item)))return;
  sheet.close();hideReply();showSaved(item);message('Entry saved');
};
sheet.addEventListener('close',()=>{pending=null});
$('cancel').onclick=()=>sheet.close();
$('delete').onclick=()=>{
  if(editing&&confirm('Delete this entry?')&&commit(data.filter(r=>r.id!==editing))){
    sheet.close();hideReply();render();message('Entry deleted');
  }
};

function backup(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='Health-Journal-'+now()+'.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
async function restore(file){
  if(!file)return;
  $('file').value='';
  try{
    if(file.size>10000000)throw Error();
    const list=JSON.parse(await file.text()).map(canonical);
    const ids=new Set(data.map(r=>r.id));
    const fresh=list.filter(r=>{if(ids.has(r.id))return false;ids.add(r.id);return true});
    if(!fresh.length)return message('No new entries');
    if(confirm('Import '+fresh.length+' new entries? Existing entries will be kept.')&&commit(data.concat(fresh))){
      render();message('Imported: '+fresh.length);
    }
  }catch{alert('Choose a valid Health Journal JSON backup.')}
}
const say=$('say'),reply=$('reply'),spoken=$('spoken');
function hideReply(){ reply.hidden=true;reply.innerHTML='';$('clarify').hidden=true }
function sayBack(text,buttons=''){
  $('clarify').hidden=true;
  reply.innerHTML='<span>'+safe(text)+'</span>'+buttons+'<button data-dismiss aria-label="Dismiss">'+icon('close')+'</button>';
  reply.hidden=false;
}
const chatDialog=$('chatDialog');
function confirmation(r){
  const stamp=dateLabel(r.date)+' · ';
  if(r.type==='water')return stamp+r.time+' · '+r.ml+' ml of water';
  if(r.type==='food')return stamp+r.time+' · '+mealNames[r.meal]+': '+r.food;
  if(r.type==='sleep')return stamp+'Sleep '+times(r)+' · '+hourText(r.minutes);
  return stamp+sportNames[r.sport]+' '+times(r)+' · '+r.minutes+' min'+(r.person?' · '+r.person:'');
}
function saveQuick(item,direct=false){
  const respond=direct?message:sayBack;
  const dupe=data.find(r=>r.date===item.date&&r.type===item.type&&at(r)===at(item)&&r.end===item.end&&r.sport===item.sport&&r.ml===item.ml&&r.food===item.food&&r.meal===item.meal);
  if(dupe){
    if(sheet.open)$('formHint').textContent='This entry already exists.';
    else respond('Already logged.',`<button data-edit="${dupe.id}">View</button>`);
    return false;
  }
  if(!commit(data.concat(item)))return false;
  if(!direct){say.value='';say.blur();syncSend()}
  tab=0;period='week';showSaved(item);window.scrollTo(0,0);
  respond('Saved · '+confirmation(item),`<button data-edit="${item.id}">Edit</button><button data-undo="${item.id}">Undo</button>`);
  return true;
}
// A separate live transcript keeps a one-tap recording independent of any
// unsent message in the text composer.
let pausedDraft=null;
function openComposer(){
  $('message').hidden=true;
  $('examples').hidden=false;$('sent').hidden=true;hideReply();
  chatDialog.showModal();syncSend();
}
function clarify(reason,text=''){
  if(!chatDialog.open){
    pausedDraft=say.value;
    say.value=text;
    openComposer();
  }
  $('examples').hidden=true;
  $('sent').hidden=true;
  const canRetry=text && pausedDraft!==null;
  if(reason===healthHints.sportHint)reason='Check what I heard or choose a category below.';
  sayBack(reason,canRetry?'<button type="button" data-retry>Try again</button>':'');
  $('clarify').hidden=false;
  syncSend();
}
function sendText(direct=false){
  const text=(direct?spoken:say).value.trim();
  if(!text||listening)return;
  if(!direct){
    $('sent').textContent=text;$('sent').hidden=false;$('examples').hidden=true;
  }
  try{
    const result=analyzeLog(text,now(),todayClock());
    if(result.error)return clarify(result.error,text);
    if(result.missing?.length){
      if(!direct){say.blur();sayBack('Please confirm the missing details.')}
      edit(result.draft.type,result.draft.date,result.draft,null,{...result,text,direct});
      return;
    }
    saveQuick(canonical(result.record),direct);
  }catch{clarify('Please check the time and details or choose a category.',text)}
  finally{if(direct)spoken.value=''}
}
function syncSend(){
  $('send').disabled=listening||!say.value.trim();
}
const voice=setupVoice({
  input:say,mic:$('mic'),getLanguage:()=>$('language').value,onSubmit:()=>sendText(),onHint:text=>sayBack(text),
  onListening(active){
    listening=active;
    $('mic').setAttribute('aria-label',active?'Stop recording':'Start voice input');
    $('mic').innerHTML=icon(active?'stop':'mic');
    $('language').disabled=active;
    $('chat').classList.toggle('listening',active);
    if(active)sayBack('Listening…','<button data-abort>Cancel</button>');
    else hideReply();
    syncSend();
  }
});
const directVoice=setupVoice({
  input:spoken,mic:$('talk'),getLanguage:()=>$('language').value,
  onSubmit:()=>sendText(true),
  onHint:reason=>{clarify(reason,spoken.value);spoken.value=''},
  onListening(active){
    listening=active;
    $('talk').setAttribute('aria-pressed',String(active));
    $('talk').setAttribute('aria-label',active?'Stop recording':'Start voice input');
    $('talk').innerHTML=icon(active?'stop':'mic');
    $('listeningBar').hidden=!active;
    if(active)$('message').hidden=true;
  }
});
// Navigating away from the recording must never submit a late result.
document.addEventListener('click',event=>{
  if(!$('listeningBar').hidden&&!event.target.closest('#talk,#spoken'))directVoice.cancel();
},true);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape')directVoice.cancel();
});
$('chat').onsubmit=e=>{e.preventDefault();sendText()};
say.oninput=()=>{hideReply();syncSend()};
$('talk').innerHTML=icon('mic');
$('manualChoices').innerHTML=moduleButtons('','manual');
$('mic').innerHTML=icon('mic');
$('send').innerHTML=icon('send');
syncSend();
function changeView(){
  voice.cancel();hideReply();refresh();
}
$('previous').innerHTML=icon('prev');$('previous').onclick=()=>move(-1);
$('next').innerHTML=icon('next');$('next').onclick=()=>move(1);
$('returnToday').onclick=$('today').onclick=$('title').onclick=()=>{selected=now();period='week';filter='';if(tab===1)tab=0;changeView()};
$('jump').onchange=()=>{
  if(!$('jump').value||!$('jump').checkValidity())return;
  selected=$('jump').value;period='week';$('periodDialog').close();changeView();
};
$('periodPicker').onclick=()=>{
  $('jump').value=selected;$('periodDialog').showModal();
};
$('settings').innerHTML=icon('options');
$('settings').onclick=()=>{
  $('voiceLanguage').value=$('language').value;
  for(const t of kinds)$('goals').elements[t].value=targets[t];
  $('preferences').showModal();
};
function savePreferences(){
  try{localStorage.setItem(prefKey,JSON.stringify({targets,language:$('language').value}))}
  catch{alert('Preferences could not be saved.')}
}
$('language').onchange=savePreferences;
$('voiceLanguage').onchange=()=>{
  $('language').value=$('voiceLanguage').value;
  savePreferences();
};
$('goals').onsubmit=e=>{
  e.preventDefault();
  for(const t of kinds)targets[t]=Number($('goals').elements[t].value);
  savePreferences();$('preferences').close();render();message('Targets saved');
};
$('backup').onclick=backup;$('restore').onclick=()=>$('file').click();
$('file').onchange=e=>restore(e.target.files[0]);
$('add').innerHTML=icon('add');$('add').onclick=()=>edit(filter||'sport');
$('quick').innerHTML=icon('text')+'Text';
$('quick').onclick=()=>{openComposer();say.focus()};
chatDialog.addEventListener('close',()=>{
  voice.cancel();
  if(pausedDraft!==null){say.value=pausedDraft;pausedDraft=null;syncSend()}
});
for(const b of nav.querySelectorAll('[data-tab]')){
  const i=Number(b.dataset.tab);
  b.innerHTML=icon(['home','book','graph'][i])+tabs[i];
  b.onclick=()=>{if(tab===i||i===0){filter='';period='week'}tab=i;changeView()};
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const a=button.dataset;
  if(button.parentElement===$('examples')){
    say.value=button.textContent;say.focus();syncSend();
  }
  if(a.period){period=a.period;$('periodDialog').close();changeView()}
  if(a.select){selected=a.select;render()}
  if(a.filter){filter=filter===a.filter?'':a.filter;changeView()}
  if(a.month){selected=now().startsWith(a.month)?now():a.month+'-01';period='month';refresh()}
  if(a.day){selected=a.day;render()}
  if(a.detail)dayDetail(a.detail);
  if('close' in a)button.closest('dialog')?.close();
  if(a.create)edit(a.create,a.date);
  if(a.manual){chatDialog.close();edit(a.manual,now())}
  if('retry' in a){say.value='';$('mic').click()}
  if(a.new)edit(a.new);
  if(a.edit)editId(a.edit);
  if(a.kind&&a.kind!==kind)selectKind(a.kind);
  if(a.name){
    if(!sheet.open)edit('sport',actionDate(),null,a.name);
    else{
      sport=a.name;
      for(const b of $('choices').children)b.setAttribute('aria-pressed',b===button);
    }
  }
  const f=form.elements;
  if(a.ml){
    f.ml.value=a.ml;duration();
    if(pending?.direct&&kind==='water')form.requestSubmit();
  }
  if(a.clock){f.time.value=a.clock;duration()}
  if(a.length){
    if(!pending)return;
    if(f.start.value)f.end.value=addTime(f.start.value,+a.length);
    else if(f.end.value)f.start.value=addTime(f.end.value,-a.length);
    else pending.draft.minutes=+a.length;
    duration();
  }
  if('dismiss' in a||'abort' in a){directVoice.cancel();voice.cancel();hideReply()}
  if(a.undo&&commit(data.filter(r=>r.id!==a.undo))){
    if(chatDialog.open)sayBack('Entry removed.');
    else message('Entry removed.');
    render();
  }
});
let origin;
$('content').addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
$('content').addEventListener('touchend',e=>{
  if(!origin||tab===1)return;
  const point=e.changedTouches[0],dx=point.clientX-origin.clientX,dy=point.clientY-origin.clientY;
  origin=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){if(e.cancelable)e.preventDefault();move(dx<0?1:-1)}
},{passive:false});
window.addEventListener('storage',e=>{if(!e.key||e.key===key){read();render()}});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){directVoice.cancel();voice.cancel()}
  if(!document.hidden&&now()!==lastDay&&!sheet.open&&!detail.open){
    if(selected===lastDay)selected=now();
    lastDay=now();read();render();
  }
});
try{
  const prefs=JSON.parse(localStorage.getItem(prefKey)||'{}');
  if(prefs.targets&&kinds.every(t=>Number.isFinite(prefs.targets[t])&&prefs.targets[t]>0))targets=prefs.targets;
  $('language').value=prefs.language==='en-US'?'en-US':'zh-CN';
}catch{}
read();render();
const offline=$('offline');
const unavailable=()=>offline.textContent='Offline access is not ready. Reopen this app with an internet connection.';
if(window.isSecureContext&&'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    offline.textContent='Ready for offline logging. In Safari, choose Share → Add to Home Screen. Voice recognition may still need an internet connection.';
  }).catch(unavailable);
}else unavailable();
