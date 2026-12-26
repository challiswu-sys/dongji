'use strict';

// All dates are local calendar days. Do not infer a missing start from the
// system clock: the user may be dictating a workout from earlier in the day.
function parseWorkout(text, todayISO) {
  const fail = error => ({error});
  const example = '请说出项目和时间，例如“今天晚上七点到八点游泳”。';
  const separate = '请每次说一项运动、一个时间段，分条发送。';
  const timing = '请核对时间，例如“晚上七点半到八点半”。';
  const dating = '请确认日期，例如“昨天”或“12月20日”。';
  if (typeof text !== 'string' || !text.trim()) return fail(example);
  if (text.length > 240) return fail(separate);
  let s = text.normalize('NFKC').replace(/(\d)\s+(?=\d)/g,'$1,').replace(/\s+/g,'').replace(/[—–~～]/g,'-')
    .replace(/昨晚|今夜|今晚|前晚|昨夜/g, v => ({昨晚:'昨天',昨夜:'昨天',前晚:'前天'}[v] || '今天')+'晚上')
    .replace(/今早|昨早|今晨|昨晨/g,v=>(v[0]==='今'?'今天':'昨天')+'早上')
    .replace(/(凌晨|清晨|早上|早晨|上午|中午|午后|下午|傍晚|晚上|夜里|深夜)[,。]/g,'$1')
    .replace(/第二天|隔天/g,'次日');
  if (/[?？吗呢]|没[有去做打跑游练]|取消|删掉|不要|不是|别记|计划|准备|打算|想去|预计|如果|大概|可能|左右|点多|不到|差不多|或者|改成|修改/.test(s))
    return fail('只记录确定的运动，请说出项目和具体起止时间。');

  const pad = n => String(n).padStart(2,'0');
  const iso = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const today = todayISO ? new Date(todayISO+'T12:00:00') : new Date();
  if (isNaN(+today)) return fail(dating);
  let date = iso(today);
  if (/上上周|上上星期|大前天|明早|明晚|下周|上月|上个月|去年|后天|前几天|上次|周末/.test(s))
    return fail(dating);
  if (s.includes('昨天')) s=s.replace(/(到|至|-)今天/,'$1次日');
  if (s.includes('前天')) s=s.replace(/(到|至|-)昨天/,'$1次日');
  const overnight = /(?:到|至|-)(?:次日|明天)/.test(s);
  if (overnight) s = s.replace(/(到|至|-)(次日|明天)/,'$1次日');
  const relative = [...s.matchAll(/今天|昨天|前天|(?:上个?|本|这(?:个)?)?(?:周|星期|礼拜)[日天一二三四五六1-7]/g)];
  if (relative.length>1 || /明天/.test(s)) return fail(dating);
  if (relative.length) {
    const day = relative[0][0];
    const wd = day.slice(-1).replace('天','日');
    const index = Number(wd) || '一二三四五六日'.indexOf(wd)+1;
    const offset = ({今天:0,昨天:-1,前天:-2})[day] ??
      index-(today.getDay()||7)-(day.startsWith('上') ? 7 : 0);
    const d = new Date(today);
    d.setDate(d.getDate()+offset);
    date = iso(d);
    s = s.replace(day,'');
  }

  // Only convert numbers preceding units, leaving names such as 张一 intact.
  function numeral(value) {
    const digits = value.replace(/[零〇一二三四五六七八九两]/g,ch=>String('零一二三四五六七八九'.indexOf(ch.replace('〇','零').replace('两','二'))));
    if (/^\d+$/.test(digits)) return digits;
    let n=0, prior=100000;
    for (const match of digits.matchAll(/(\d*)([十百千万]|$)/g)) {
      const unit=({十:10,百:100,千:1000,万:10000})[match[2]]||1;
      if (!match[0]) continue;
      if (unit>=prior) return '99999';
      n+=Number(match[1]||1)*unit;
      prior=unit;
    }
    return String(n);
  }
  s=s.replace(/千卡/g,'大卡')
    .replace(/[零〇一二三四五六七八九十百千万两\d]+(?=年|月|日|号|点|时|分|刻|个?半?小时|大卡|卡路里|卡|kcal|公里|到|至|:|-)/gi,numeral)
    .replace(/点([零〇一二三四五六七八九十两]+)(?=$|[^刻个小分起块])/g,(_,n)=>'点'+numeral(n))
    .replace(/([点时])钟/g,'$1');
  const explicit=[...s.matchAll(/(?:(\d{4})年)?(\d{1,2})月(\d{1,2})(?:日|号)|(?:(\d{4})[-/.])?(\d{1,2})[/.\-](\d{1,2})(?![:\d点时公里])/g)];
  if (explicit.length>1 || (relative.length && explicit.length)) return fail(dating);
  if (explicit.length) {
    const [part,year,month,day,y,m,d]=explicit[0];
    date=[year||y||today.getFullYear(),pad(month||m),pad(day||d)].join('-');
    if (iso(new Date(date+'T12:00:00'))!==date) return fail(dating);
    s=s.replace(part,'');
  }
  if (/[年月日号]/.test(s.replace(/次日/g,'')) || date>iso(today)) return fail(dating);

  const aliases = [
    ['游泳',/游泳|游了?个?泳|蛙泳|自由泳|蝶泳|仰泳|游了?(?=\d+(?:米|分钟|小时))/],
    ['羽毛球',/羽毛球|羽球/],
    ['跑步',/跑步|跑了?个?步|慢跑|晨跑|夜跑|快跑|开跑|跑了?(?=\d+(?:\.\d+)?(?:公里|千米|分钟|小时))/],
    ['爬坡',/爬坡|坡走|走坡/],
    ['哑铃肩',/哑铃(?:练|推|训练)?肩|肩部训练|练肩|哑铃侧平举/],
    ['马甲线',/马甲线|练腹|腹肌训练|卷腹/],
    ['有氧',/有氧(?:操|运动|训练)?/]
  ];
  const found=aliases.filter(([,pattern])=>pattern.test(s));
  if (!found.length) return fail(example);
  if (found.length>1) return fail(separate);
  const [sport,pattern]=found[0];
  s=s.replace(pattern,'#');
  if (pattern.test(s)) return fail(separate);

  let cal='';
  const kcal=[...s.matchAll(/(\d+)(?:千卡|大卡|卡路里|卡|kcal)/gi)];
  if (kcal.length>1 || (kcal.length && (+kcal[0][1]>20000 || /[.\-]\d+(?:千卡|大卡|卡路里|卡|kcal)/i.test(s))))
    return fail('请核对热量，单位为千卡。');
  if (kcal.length) {
    cal=String(+kcal[0][1]);
    s=s.replace(kcal[0][0],'');
  }

  // Mark duration separately so “七点开始跑了三十分钟” keeps both numbers.
  const durations=[];
  s=s.replace(/(\d+)个?半小时|半个?小时|(\d+)个?小时(?:(半)|(\d+)分(?:钟)?)?|(\d+)分钟/g,
    (_,halfHour,h,half,m,minutes)=>{
      durations.push(halfHour ? +halfHour*60+30 : h ? +h*60+(half?30:Number(m||0)) : minutes ? +minutes : 30);
      return '§';
    });
  if (durations.length>1) return fail(separate);
  if (/[.．]§|\d+小时|差\d+分/.test(s)) return fail(timing);
  const clocks=[];
  s=s.replace(/(凌晨|清晨|早上|早晨|上午|中午|午后|下午|傍晚|晚上|夜里|深夜|早|晚)?(\d+)(?::(\d+)|(?:点|时)(?:(半)|([13])刻|(\d+)分?)?|(?=到|至|-))/g,
    (_,period,h,colon,half,quarter,m)=>{
      clocks.push({period,h:+h,m:half?30:quarter?+quarter*15:Number(colon||m||0)});
      return '@';
    });
  if (clocks.length>2) return fail(separate);
  if (!clocks.length || (clocks.length===1&&!durations.length))
    return fail('请补充起止时间，或说“晚上七点开始跑步半小时”。');
  if (/[@:](?:[.:]\d|:|半|刻|分)|\d+刻|\d+秒|[零〇一二三四五六七八九十两]点/.test(s)) return fail(timing);
  if (clocks.length===2 && !/@.*(?:到|至|-).*@|@.*@.*(?:结束|停)/.test(s)) return fail(timing);
  const toMinutes = ({period,h,m},start) => {
    if (m>59 || h>23) return NaN;
    if (period) {
      if (/凌晨|清晨|早上|早晨|上午|^早$/.test(period)) {
        if (h>12) return NaN;
        if (h===12 && period==='凌晨') h=0;
      } else if (period==='中午') {
        if (h<6) h+=12;
      } else if (h===12 && /晚|夜/.test(period)) h=0;
      else if (h<12 && h>0) h+=12;
    } else if (h===12 && start>=18*60) h=0;
    else if (h<12 && start>=12*60 && h*60+m+720>start && !overnight) h+=12;
    else if (start>=10*60 && start<12*60 && h>=1 && h<=4 && !overnight) h+=12;
    return h*60+m;
  };
  const start=toMinutes(clocks[0]);
  const end=clocks.length===2?toMinutes(clocks[1],start):(start+durations[0])%1440;
  const span=(end-start+1440)%1440;
  if (!span || span>720 || (overnight && end>=start) || (durations.length && span!==durations[0]))
    return fail(timing);
  const format=n=>pad(Math.floor(n/60))+':'+pad(n%60);
  const buddy=s.match(/(?:和|跟|与|同伴是?|陪)([\u3400-\u9fffA-Za-z0-9、]{1,32}?)(?=一起|一块|共同|俩|两人|在|从|去|做|打|练|跑|游|爬|进行|完成|消耗|开始|[,。！!#@§]|$)/);
  const person=buddy?buddy[1].replace(/(?:一起|1起|1块)$/,''):'';
  return {record:{sport,date,start:format(start),end:format(end),person,cal}};
}
