'use strict';

// parseHealth supplies the explicit time, or the device clock for water.
// Other categories still require the missing details before saving.
function analyzeLog(text, todayISO, currentClock) {
  const {waterHint,foodHint,completed,timeHint,separate,sportHint,sleepHint}=healthHints;
  const parse = s => parseHealth(s,todayISO,currentClock);
  const fail = error => ({error});
  if (typeof text!=='string'||!text.trim()||text.length>240) return parse(text);
  let s = text.normalize('NFKC').trim().replace(/’/g,"'").replace(/([ap])\.\s*m\.?/gi,'$1m');
  const zh = /[\u3400-\u9fff]/.test(s);
  if (zh) s=s.replace(/(\d)\s+(?=\d)/g,'$1,').replace(/\s+/g,'');
  // Spoken ranges like “两三杯” are not the digits 23. Remove only the
  // vague amount so the normal water prompt retains any date and clock.
  if (zh && /水|喝/.test(s)) {
    s=s.replace(/(?:一两|两三|二三|三四|四五|五六|六七|七八|八九|几)(?:杯|瓶|口|[十百]?(?:毫升|升|ml|cc))/gi,'')
       .replace(/(喝了?)杯(?=水)/g,'$1')
       .replace(/(水了?)\d+(?=[。!.,]*$)/g,'$1');
  }
  if (/没|不曾|并未|不打算|不记|不喝|不吃|下次|明天|将要|想|会去|要去|要喝|要吃|(?:还|尚)未|\b(?:would|should|want to|intend to|isn't|wasn't|cannot|yet)\b/i.test(s)) return fail(completed);
  if (/又喝|再喝|又吃|又睡|然后|之后又|\b(?:then|another|twice)\b/i.test(s)) return fail(separate);
  const recent = /刚刚|刚才|刚(?=喝|吃|睡|跑|练|游|打|做|醒)|现在|\b(?:just|now)\b/i.test(s);
  s=s.replace(/刚才|刚刚|现在|\b(?:right now|now|just)\b/gi,'').trim()
    .replace(/今日/g,'今天').replace(/昨日/g,'昨天')
    .replace(/\bnoon\b/gi,'12 pm').replace(/\bmidnight\b/gi,'12 am')
    .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?=\s*[ap]m\b)/gi,
      w=>'zero one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(w.toLowerCase()));
  const mealCue = /早餐|早饭|早点(?!钟)|午餐|午饭|中饭|晚餐|晚饭|加餐|夜宵|宵夜|下午茶|\b(?:breakfast|lunch|dinner|supper|snack)\b/i.test(s);
  const digits='[零〇一二两三四五六七八九十百千0-9]+';
  // Don't read the decimal in “一点五升水” as a clock.
  const clockText = s.replace(new RegExp(digits+'点'+digits+'(?:毫升|升|杯|ml|l|cc)','gi'),'');
  const clockPattern=new RegExp(digits+'(?:点|时|:\\d{1,2}(?:\\s*[ap]m)?|\\s*[ap]m\\b)','gi');
  const clockCount=(clockText.match(clockPattern)||[]).length;
  const dated=/今[天早晚晨夜]|昨[天早晚晨夜]|前[天晚]|星期|礼拜|周|月|\d[/-]\d|\b(?:today|yesterday|last night)\b/i.test(s);
  const pad=n=>String(n).padStart(2,'0');
  const previous=date=>{
    const d=new Date(date+'T12:00:00');
    d.setDate(d.getDate()-1);
    return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  };
  const toMin=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  const format=n=>pad(Math.floor(n/60))+':'+pad(n%60);
  const result = (draft,keys)=>{
    const missing=keys.filter(k=>!draft[k]);
    return missing.length?{draft,missing}:{record:draft};
  };
  // These are unambiguous activities the complete parser doesn't recognize
  // on their own, e.g. “跑了半小时” or “I woke up at 7 am”.
  s=s.replace(/([跑游])了(?=半|一个半|[一两二三四五六七八九十\d]+(?:个?小时|分钟))/,
     (_,verb)=>verb==='跑'?'跑步了':'游泳了');
  const waking = /起床|醒来|醒了|睡醒|睡到|\b(?:woke|wake|got up|awoke|waking)\b/i.test(s);
  if (waking&&!/睡|午休|小憩|起床|\b(?:sleep|sleeping|slept|asleep|bed|nap|napped)\b/i.test(s)) s+=(zh?'睡眠':' sleep');
  const base = parse(s);
  if (base.error && ![waterHint,foodHint,sportHint,sleepHint].includes(base.error)) return base;

  // For point events, probe only the missing value and discard the probe.
  // This reuses the original parser's calendar and language validation.
  if (base.record?.type==='water'||base.record?.type==='food'||[waterHint,foodHint].includes(base.error)) {
    const water=base.record?.type==='water'||base.error===waterHint;
    if (water) {
      if (/约|也许|应该|似乎|好像|不确定|不到|至少|最多|差不离|估计|记不清|不记得|吧[。!]*$|\b(?:roughly|nearly|almost|perhaps|probably|unsure|think|guess|at least|at most|more than|less than|between|may|could|if)\b/i.test(s))
        return fail(completed);
      if (/喝.*(?:也|还|再|又|和|,|。)喝|[两二三四五六七八九十2-9]次|\b(?:drank.*drank|twice|times)\b|\d\s*(?:to|through|and)\s*\d/i.test(s)) return fail(separate);
      if (/茶|酒|可乐|汽水|饮料|果汁|\b(?:tea|beer|soda|wine|coffee|juice|milk)\b/i.test(s)) return fail(waterHint);
    }
    if (base.error===waterHint && /(?:毫升|升|杯|ml\b|cc\b|lit(?:er|re)|\d\s*l\b|(?:\d|one|two|three|half)\s*(?:glass|cup))/i.test(s)) return base;
    const test=base.error ? parse(s+(water?', 1 ml':' tofu')) : base;
    if (!test.record) return test;
    const draft={...test.record};
    if (base.error) delete draft[water?'ml':'food'];
    if (water) return result(draft,['ml']);
    if (!clockCount) {
      if (recent) draft.time=currentClock;
      else delete draft.time;
    }
    if (!mealCue) delete draft.meal;
    return result(draft,['meal','food','time']);
  }

  const sleep = base.record?.type==='sleep'||base.error===sleepHint;
  const ending = waking || /结束|跑完|游完|练完|打完|截止|(?:跑|游|练)到|\b(?:ended|ending|until|finished|stopped)\b/i.test(s);
  const durationRE = new RegExp('('+digits+')个?半小时|半个?小时|('+digits+')个?小时(?:(半)|('+digits+')分(?:钟)?)?|('+digits+')分钟|\\b(\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|half(?: an?)?)\\s*(hours?|hrs?|minutes?|mins?)\\b','gi');
  const duration=[...s.matchAll(durationRE)];
  if (duration.length>1) return fail(separate);
  // The full parser handles ranges, 12-hour clock transitions and partners.
  if (base.record && !(ending&&clockCount===1&&duration.length)) return base;
  if (clockCount>2) return fail(separate);
  const number=value=>{
    if (!value) return 0;
    if (/^half/i.test(value)) return .5;
    if (/^[a-z]/i.test(value)) return 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(value.toLowerCase());
    const str=value.replace(/[零〇一二两三四五六七八九]/g,c=>'零一二三四五六七八九'.indexOf(c==='两'?'二':c==='〇'?'零':c));
    if (/^[\d.]+$/.test(str)) return Number(str);
    const m=str.match(/^(?:(\d*)百)?(?:(\d*)十)?(\d*)$/);
    if (!m) return NaN;
    const weight=part=>part===undefined?0:Number(part||1);
    return 100*weight(m[1])+10*weight(m[2])+Number(m[3]);
  };
  let minutes;
  if (duration.length) {
    const [part,halfHour,h,half,m,n,count,unit]=duration[0];
    minutes=count?number(count)*(/^h/i.test(unit)?60:1)
      :halfHour?number(halfHour)*60+30:h?number(h)*60+(half?30:number(m)):n?number(n):30;
    if (!Number.isInteger(minutes)||minutes<1||minutes>(sleep?1080:720)||/[.\-]$/.test(s.slice(0,duration[0].index))) return fail(timeHint);
    s=s.replace(part,'');
  }
  const generic=/锻炼|健身|运动|\b(?:work[ -]?out|worked out|trained|training|exercise[ds]?|exercising)\b/i.test(s.replace(/有氧运动/g,'有氧'));
  if (clockCount>1&&minutes) {
    const check=parse(s);
    if (!check.record||!check.record.end||(toMin(check.record.end)-toMin(check.record.start)+1440)%1440!==minutes) return fail(timeHint);
    return check;
  }
  if (clockCount>1&&!generic) return fail(timeHint);
  let draft;
  if (sleep) {
    // Reuse date and clock parsing for a single reported bedtime or wake-up.
    const isolated=s.replace(/睡|午休|入眠|起床|小憩|\b(?:sleep|sleeping|slept|asleep|bed|nap|napped)\b/gi,'')
      .replace(/^(?:昨晚|昨天晚上|昨夜)(?=.*(?:今天|今早|今晨))/,'');
    const probe=parse(isolated+(zh?'喝水,1ml':' water 1 ml'));
    if (!probe.record||probe.record.type!=='water') return fail(probe.error||timeHint);
    draft={type:'sleep',date:probe.record.date};
    if (clockCount) draft.start=probe.record.time;
  } else {
    // Validate the sport, optional person and calories using a temporary
    // one-minute interval. The temporary endpoints never enter the draft.
    const probeText=clockCount>=2?s:s+(clockCount?'':' 00:00')+(zh?' 1分钟':' for 1 minute');
    let probe=parse(probeText);
    const unknown=probe.error===sportHint&&generic;
    if (unknown) probe=parse(probeText+(zh?' 游泳':' swimming'));
    if (!probe.record||probe.record.type!=='sport') return fail(probe.error||sportHint);
    draft={...probe.record};
    if (unknown) delete draft.sport;
    if (clockCount<2) delete draft.end;
    if (!clockCount) delete draft.start;
  }
  if (recent&&!draft.start) draft.start=currentClock;
  if ((ending||(!clockCount&&recent&&minutes))&&draft.start&&!draft.end) {
    draft.end=draft.start;
    delete draft.start;
  }
  if (minutes) {
    if (draft.start&&draft.end) return fail(timeHint);
    if (draft.end) {
      const begin=toMin(draft.end)-minutes;
      if (begin<0) draft.date=previous(draft.date);
      draft.start=format((begin+1440)%1440);
    } else if (draft.start) {
      draft.end=format((toMin(draft.start)+minutes)%1440);
      if (sleep&&!dated&&draft.end<draft.start) draft.date=previous(draft.date);
    }
    else draft.minutes=minutes;
  }
  const keys=sleep?['start']:['sport','start'];
  if (!draft.minutes) keys.push('end');
  return result(draft,keys);
}
