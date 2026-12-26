'use strict';

const healthHints = {
  separate: 'Please send one entry at a time.',
  dateHint: 'Please check the date. Try “today” or “yesterday”.',
  timeHint: 'Please check the time. Try “8:30 am”.',
  sleepHint: 'When did you fall asleep and wake up? Try “Sleep from 11 pm to 7 am”.',
  waterHint: 'How much water did you drink? Try “300 ml”. One glass counts as 250 ml.',
  foodHint: 'What did you eat? Try “Lunch: chicken salad”.',
  sportHint: 'Please include the activity and times. Try “Swimming from 7 to 8 am”.',
  longFood: 'Use 160 characters or fewer for the food description.',
  completed: 'Please describe a completed activity with a specific time or amount.'
};

// Keep food descriptions intact. Convert spoken numbers only within a known
// quantity, clock, or date (e.g. “两个鸡蛋和一片面包” remains as dictated).
function parseHealth(text, todayISO, currentClock) {
  const fail = error => ({error});
  const {separate,dateHint,timeHint,sleepHint,waterHint,foodHint,longFood,completed,sportHint}=healthHints;
  if (typeof text !== 'string' || !text.trim()) return fail('Tell me about your exercise, food, water or sleep.');
  if (text.length > 240) return fail(separate);
  if (!/[\u3400-\u9fff]/.test(text)) return parseEnglishHealth(text,todayISO,currentClock);
  let s = text.normalize('NFKC').replace(/(\d)\s+(?=\d)/g,'$1,').replace(/\s/g,'').replace(/[—–~～]/g,'-');
  if (/[?？吗呢]|没有|没[喝吃睡跑游做打练去]|不[想要是吃喝睡]|别记|删除|取消|计划|准备|打算|想去|想吃|想喝|预计|如果|可能|大约|大概|左右|差不多|或者|改成|修改|点多/.test(s))
    return fail(completed);

  const sleep = /睡|午休|入眠|起床|小憩/.test(s);
  const sport = /游泳|游了?个?泳|蛙泳|自由泳|蝶泳|仰泳|羽毛?球|跑步|跑了?个?步|慢跑|晨跑|夜跑|快跑|开跑|[游跑]了?[0-9一两二三四五六七八九十]+(?:米|公里|分钟|小时)|爬坡|坡走|走坡|哑铃|肩部训练|练肩|马甲线|练腹|腹肌训练|卷腹|有氧/.test(s);
  const mealPattern = /早餐|早饭|早点(?!钟)|午餐|午饭|中饭|晚餐|晚饭|加餐|夜宵|宵夜|下午茶/;
  const food = mealPattern.test(s) || /饮食|吃|食物|牛奶|豆浆|咖啡|奶茶|果汁|酸奶|喝粥/.test(s);
  const water = /喝水|饮水|补水|白开水|矿泉水|纯净水|[温凉冰热开]水|(?:升|ml|cc|杯|瓶|口|喝了?|喝完)的?水(?!果|饺|煮)/i.test(s)
    || (!food && /喝|毫升|ml|升水|杯水|^水/i.test(s));
  if ([sport,water,sleep,food].filter(Boolean).length>1) return fail(separate);
  if (!sleep && !water && !food) {
    const parsed = parseWorkout(text,todayISO);
    if (!parsed.error) return {record:{type:'sport',...parsed.record}};
    if (parsed.error.includes('日期')) return fail(dateHint);
    if (parsed.error.includes('分条')) return fail(separate);
    if (parsed.error.includes('热量')) return fail('Check the calories and use kcal.');
    if (parsed.error.includes('核对时间')) return fail(timeHint);
    return fail(sportHint);
  }

  const pad = n => String(n).padStart(2,'0');
  const iso = d => [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const dateAt = value => new Date(value+'T12:00:00');
  const shift = (date,n) => {
    const d = dateAt(date);
    d.setDate(d.getDate()+n);
    return iso(d);
  };
  todayISO = todayISO || iso(new Date());
  const today = dateAt(todayISO);
  if (!Number.isFinite(+today)) return fail(dateHint);
  const digits = '[零〇一二两三四五六七八九十百千0-9]+';
  function number(value) {
    const raw = value.replace(/[零〇一二两三四五六七八九]/g,c=>'零一二三四五六七八九'.indexOf(c==='两'?'二':c==='〇'?'零':c));
    if (/^\d+$/.test(raw)) return Number(raw);
    let total=0, prev=10000;
    for (const [,part,unit] of raw.matchAll(/(\d*)([千百十]|$)/g)) {
      if (!unit) return total+Number(part);
      const size = {千:1000,百:100,十:10}[unit];
      if (size>=prev) return NaN;
      total+=(part?Number(part):1)*size;
      prev=size;
    }
    return NaN;
  }

  s = s.replace(/今早|昨早|今晨|昨晨|今晚|昨晚|今夜|昨夜|前晚/g,
    day=>({今:'今天',昨:'昨天',前:'前天'}[day[0]]+(/[早晨]/.test(day)?'早上':'晚上')))
    .replace(/第二天|隔天|次晨/g,'次日');
  if (/明天|明晚|明早|后天|上上周|大前天|前几天|周末|下周|上个月|上月|去年|上次/.test(s)) return fail(dateHint);
  const dates=[];
  const words = '今天|昨天|前天|次日|(?:上个?|本|这(?:个)?)?(?:周|星期|礼拜)[一二三四五六日天1-7]';
  const written = '(?:('+digits+')年)?('+digits+')月('+digits+')(?:日|号)';
  const numeric = '(?:(\\d{4})[-/])?(\\d{1,2})[-/](\\d{1,2})(?![:点时\\d])';
  s = s.replace(new RegExp(written+'|'+numeric+'|'+words,'g'),(part,y,m,d,yy,mm,dd)=>{
    if (m||mm) {
      dates.push([y||yy?number(y||yy):today.getFullYear(),pad(number(m||mm)),pad(number(d||dd))].join('-'));
    } else if (part==='次日') {
      dates.push(shift(dates[0]||todayISO,1));
    } else {
      const last=part.slice(-1).replace('天','日');
      const weekday=Number(last)||'一二三四五六日'.indexOf(last)+1;
      const offset = {今天:0,昨天:-1,前天:-2}[part] ??
        weekday-(today.getDay()||7)-(part.startsWith('上')?7:0);
      dates.push(shift(todayISO,offset));
    }
    return '';
  });
  if (dates.some(d=>iso(dateAt(d))!==d || d>todayISO) || dates.length>(sleep?2:1) ||
      /[0-9一二三四五六七八九十](?:日|号|月|年)/.test(s)) return fail(dateHint);
  let date=dates[0]||todayISO;

  let ml;
  if (water) {
    // “喝了一点水” describes an unspecified amount, not 01:00.
    s=s.replace(/(喝了?)一点(?:儿)?(?=水)/g,'$1')
       .replace(/点([零〇一二两三四五六七八九十\d]+)(?=喝|饮水|补水)/g,'点$1分');
    // A cup defaults to 250 ml unless the speaker also gives a cup size.
    const cup = s.match(/(?:每杯|一杯|1杯)(\d+)(?:毫升|ml|cc)/i);
    if (cup) {
      const statedCount=cup.index>s.indexOf('杯');
      if (!statedCount && cup[0].startsWith('每')) return fail(waterHint);
      s=s.replace(cup[0],statedCount?'':'1杯');
    }
    const quantity = new RegExp('('+digits+'(?:[.点]'+digits+')?|半)(毫升|ml|cc|升|l|杯)(半)?','gi');
    const amounts=[...s.matchAll(quantity)];
    if (amounts.length!==1) return fail(amounts.length?separate:waterHint);
    const [raw,count,unit,half]=amounts[0];
    const [whole,frac]=count.split(/[.点]/);
    if (/[-.]$|[0-9一二两三四五六七八九十百千](?:到|至|或)$/.test(s.slice(0,amounts[0].index)) ||
        /(?:^|[^\d:])\d+,\d|几|多(?:毫升|升|杯)/.test(s) || (half && (frac||whole==='半'))) return fail(waterHint);
    const size = {毫升:1,ml:1,cc:1,升:1000,l:1000,杯:cup?Number(cup[1]):250}[unit.toLowerCase()];
    const amount = whole==='半' ? .5 : number(whole)+(frac?number(frac)/10**frac.length:0)+(half ? .5 : 0);
    ml=Math.round(amount*size);
    if (!Number.isSafeInteger(ml)||ml<1||ml>10000||Math.abs(amount*size-ml)>1e-6) return fail(waterHint);
    s=s.replace(raw,'');
  }

  const periods='凌晨|清晨|早上|早晨|上午|中午|午后|下午|傍晚|晚上|夜里|深夜|早|晚';
  const clockRE = new RegExp('('+periods+')?[,。]?('+digits+')(?::(\\d{2})|(?:点|时)(?:钟|(半)|([一三13])刻|('+digits+')(?:分(?!钟)|(?=到|至|[,。]|$|睡|起床)))?)','g');
  const times=[];
  const periodHint=s.match(/凌晨|清晨|早上|早晨|上午|中午|下午|傍晚|晚上|夜里|深夜/)?.[0];
  const format = n => pad(Math.floor(n/60))+':'+pad(n%60);
  let midnight=false;
  s=s.replace(clockRE,(_,period,h,mm,half,quarter,m,index)=>{
    // “昨晚我从十一点睡到早上七点” separates the period from its clock.
    if (!period && !times.length && periodHint && s.indexOf(periodHint)<index) period=periodHint;
    let hour=number(h);
    const minute=half?30:quarter?number(quarter)*15:mm?Number(mm):number(m||'0');
    if (hour>23 || minute>59 || (hour>12 && /早|晨|上午/.test(period))) hour=NaN;
    if (period) {
      if (hour===12 && /晚|夜|凌晨/.test(period)) {
        if (!times.length && /晚|夜/.test(period)) midnight=true;
        hour=0;
      } else if (hour>0 && hour<12 && (/下午|午后|晚|夜/.test(period)||(period==='中午' && hour<6))) hour+=12;
    } else if (sleep && times.length===1 && times[0]>=660 && times[0]<1080 && hour>=1 && hour<=6) {
      hour+=12;
    }
    times.push(hour*60+minute);
    return '';
  });
  if (times.some(t=>!Number.isFinite(t)) || /\d[:点时]|半点|差.+分/.test(s)) return fail(timeHint);
  if (sleep) {
    if (times.length!==2) return fail(times.length>2?separate:sleepHint);
    const [start,end]=times;
    const span=(end-start+1440)%1440;
    if (!span || span>1080 || /小时|分钟/.test(s)) return fail(sleepHint);
    if (midnight && dates.length) date=shift(date,1);
    if (!dates.length && end<start) date=shift(date,-1);
    if (date>todayISO || (dates[1]&&dates[1]!==shift(date,end<start?1:0))) return fail(dateHint);
    return {record:{type:'sleep',date,start:format(start),end:format(end)}};
  }
  if (times.length>1) return fail(separate);
  const suppliedTime=times.length?format(times[0]):null;
  const local=new Date();
  const time=suppliedTime||currentClock||pad(local.getHours())+':'+pad(local.getMinutes());
  if (water) return {record:{type:'water',date,time,ml}};

  const meals=s.match(new RegExp(mealPattern.source,'g'))||[];
  if (meals.length>1) return fail(separate);
  const hour=Number(time.slice(0,2));
  const cue=meals[0]||periodHint;
  const meal=cue ? (/早|晨|上午/.test(cue)?'早餐':/中|午饭|午餐/.test(cue)?'午餐':/晚/.test(cue)?'晚餐':'加餐')
    : hour>=5&&hour<11?'早餐':hour>=11&&hour<14?'午餐':hour>=17&&hour<21?'晚餐':'加餐';
  const foodText=s.replace(mealPattern,'').replace(/^(?:[,。!、:我]|帮我|记录|记下|饮食|食物|的|是|刚刚|刚|在|已经|早上|上午|中午|下午|晚上|傍晚|吃完|吃了?|喝完|喝了?)+/,'')
    .replace(/[,。!、]+$/,'').replace(/,/g,'，');
  if (!foodText || /^(?:饭了?|东西|了|完了|饱了)$/.test(foodText)) return fail(foodHint);
  if (foodText.length>160) return fail(longFood);
  const defaultTime=meals.length && {早餐:'08:00',午餐:'12:00',晚餐:'18:00'}[meal];
  return {record:{type:'food',date,time:suppliedTime||defaultTime||time,meal,food:foodText}};
}

// Keep English dictation in the same local record schema as Chinese input.
function parseEnglishHealth(text,todayISO,currentClock) {
  const {separate,dateHint,timeHint,sleepHint,waterHint,foodHint,longFood,completed,sportHint}=healthHints;
  const fail=error=>({error});
  const pad=n=>String(n).padStart(2,'0');
  const format=n=>pad(Math.floor(n/60))+':'+pad(n%60);
  const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
  const local=new Date();
  const yesterday=new Date((todayISO||iso(local))+'T12:00:00');
  yesterday.setDate(yesterday.getDate()-1);
  let s=text.normalize('NFKC').trim().replace(/[–—]/g,'-').replace(/’/g,"'")
    .replace(/([ap])\.\s*m\.?/gi,'$1m').replace(/[.!]+$/,'');
  if (/\?|\b(?:not|never|no|don't|didn't|haven't|couldn't|won't|skipped|will|plan|planning|might|maybe|going to|about|around|approximately|instead|or|cancel|delete|change)\b/i.test(s))
    return fail(completed);
  if (/\b(?:tomorrow|next|last week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(s)) return fail(dateHint);
  const sleep=/\b(?:sleep|sleeping|slept|asleep|bed|nap|napped)\b/i.test(s);
  const dates=s.match(/\b(?:today|yesterday|last night|\d{4}-\d{2}-\d{2})\b/gi)||[];
  let date=dates.length && /yesterday|last night/i.test(dates[0]) ? iso(yesterday)
    : dates.length && /^\d/.test(dates[0]) ? dates[0] : todayISO||iso(local);
  const overnight=sleep && dates.length===2 && date===iso(yesterday) && /^today$/i.test(dates[1]);
  if ((dates.length>1&&!overnight) || iso(new Date(date+'T12:00:00'))!==date || date>(todayISO||iso(local))) return fail(dateHint);
  for (const day of dates) s=s.replace(day,' ');
  const sports=[
    ['游泳',/\b(?:swim|swam|swimming)\b/i],
    ['羽毛球',/\bbadminton\b/i],
    ['跑步',/\b(?:run|ran|running|jog|jogged|jogging)\b/i],
    ['爬坡',/\b(?:incline|uphill|hill walks?|climbing|hike|hiked|hiking)\b/i],
    ['哑铃肩',/\b(?:shoulders?|dumbbells?)\b/i],
    ['马甲线',/\b(?:abs?|core|crunches)\b/i],
    ['有氧',/\b(?:cardio|aerobics?)\b/i]
  ].filter(([,re])=>re.test(s));
  const meals=s.match(/\b(?:breakfast|lunch|dinner|supper|snack)\b/gi)||[];
  const water=/\bwater\b/i.test(s)||(!meals.length && /(?:ml|millilit(?:er|re)s?|lit(?:er|re)s?|\d\s*l)\s*(?:at\s+)?(?:\d.*)?$/i.test(s));
  const food=meals.length>0||/\b(?:ate|eating|food|meal)\b/i.test(s)||(!water&&!sleep&&!sports.length&&/\bhad\b/i.test(s));
  if (meals.length>1 || sports.length+Number(sleep)+Number(water)+Number(food)>1) return fail(separate);
  if (!sports.length&&!food&&!sleep&&!water) return fail(sportHint);

  const words='zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
  if (!food) s=s.replace(/\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/gi,w=>words.indexOf(w.toLowerCase()));
  const token='(\\d{1,2})(?::(\\d{2}))?\\s*([ap]m)?';
  const range=s.match(new RegExp('\\b'+token+'\\s*(?:to|until|through|-)\\s*'+token+'\\b','i'));
  const clock=(h,m,ampm)=>{
    if (+h>23 || +m>59 || (ampm && (+h<1||+h>12))) return NaN;
    return (ampm ? +h%12+(/^p/i.test(ampm)?12:0) : +h)*60+Number(m||0);
  };
  let start,end;
  if (range) {
    let [,a,b,left,c,d,right]=range;
    // In “7 to 8 pm” the trailing period qualifies both endpoints.
    if (right&&!left&&+a>=1&&+a<=12)
      left=+a%12>+c%12 ? (/p/i.test(right)?'am':'pm') : right;
    if (left&&!right&&+c>=1&&+c<=12)
      right=+c%12<+a%12 ? (/p/i.test(left)?'am':'pm') : left;
    start=clock(a,b,left); end=clock(c,d,right);
    s=s.replace(range[0],' ');
  } else {
    const single=s.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2})\s*([ap]m)?|\s*([ap]m))\b/i);
    if (single) {
      start=clock(single[1],single[2],single[3]||single[4]);
      s=s.replace(single[0],' ');
    }
  }
  if (Number.isNaN(start)||Number.isNaN(end)||/\d:|\d\s*[ap]m\b|\bat\s+\d/i.test(s)) return fail(timeHint);
  if (sleep||sports.length) {
    const duration=s.match(/\b(\d+(?:\.\d+)?)\s*(hours?|hrs?|minutes?|mins?)\b/i);
    if (start!==undefined && end===undefined && duration) {
      const minutes=Number(duration[1])*(/^h/i.test(duration[2])?60:1);
      if (!Number.isInteger(minutes)||minutes>=1440) return fail(timeHint);
      end=(start+minutes)%1440;
    }
    if (end===undefined || (range&&duration)) return fail(sleep?sleepHint:sportHint);
    const span=(end-start+1440)%1440;
    if (!span||span>(sleep?1080:720)||(overnight&&end>=start)) return fail(timeHint);
    if (sleep && end<start && !dates.length) date=iso(yesterday);
    const record={type:sleep?'sleep':'sport',date,start:format(start),end:format(end)};
    if (!sleep) {
      const person=s.match(/\bwith\s+([^,.]+?)(?=\s+(?:from|for|at|starting|burning|burned|\d)\b|[,.]|$)/i)?.[1].trim()||'';
      const cal=s.match(/\b(\d+)\s*(?:kcal|calories|cal)\b/i)?.[1]||'';
      if (person.length>80||Number(cal)>20000) return fail(sportHint);
      Object.assign(record,{sport:sports[0][0],person,cal});
    }
    return {record};
  }
  if (range) return fail(separate);
  const meal=({breakfast:'早餐',lunch:'午餐',dinner:'晚餐',supper:'晚餐',snack:'加餐'})[meals[0]?.toLowerCase()];
  const time=start!==undefined?format(start):({早餐:'08:00',午餐:'12:00',晚餐:'18:00'})[meal]
    ||currentClock||format(local.getHours()*60+local.getMinutes());
  if (water) {
    s=s.replace(/\bhalf (?:a |an )?/gi,'0.5 ').replace(/\ba(?=\s+(?:cup|glass|lit))/gi,'1');
    // Dictation may leave “three hundred and fifty ml” in words. Units
    // under thirteen have already been normalized before clock parsing.
    const tens='twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
    s=s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[ -](\d))?(?=\s*(?:ml|millilit))/gi,
        (_,part,one)=>(tens.indexOf(part.toLowerCase())+2)*10+Number(one||0))
      .replace(/\b(\d|a)\s+hundred(?:\s+(?:and\s+)?(\d{1,2}))?(?=\s*(?:ml|millilit))/gi,
        (_,hundreds,rest)=>(hundreds.toLowerCase()==='a'?1:Number(hundreds))*100+Number(rest||0));
    if (/\b(?:hundred|thousand|point)\b/i.test(s)) return fail(waterHint);
    const amounts=[...s.matchAll(/\b(\d+(?:\.\d+)?)\s*(ml|millilit(?:er|re)s?|l|lit(?:er|re)s?|cups?|glass(?:es)?)\b/gi)];
    if (amounts.length!==1 || /[-.]\d|\d,\d/.test(s.replace(/\d\.\d/g,''))) return fail(waterHint);
    const [,count,unit]=amounts[0];
    const ml=Number(count)*(/^m/i.test(unit)?1:/^l/i.test(unit)?1000:250);
    if (!Number.isInteger(ml)||ml<1||ml>10000) return fail(waterHint);
    return {record:{type:'water',date,time,ml}};
  }
  const description=s.replace(/\b(?:for\s+)?(?:breakfast|lunch|dinner|supper|snack)\b/i,' ')
    .replace(/^(?:\s|[:,.-]|\b(?:i|had|have|ate|eating|just|food|meal|was)\b)+/i,'').replace(/\s+/g,' ').trim();
  if (!description || /^(?:a|an|some|for|at)$/i.test(description)) return fail(foodHint);
  if (description.length>160) return fail(longFood);
  const hour=Number(time.slice(0,2));
  const inferred=hour>=5&&hour<11?'早餐':hour>=11&&hour<14?'午餐':hour>=17&&hour<21?'晚餐':'加餐';
  return {record:{type:'food',date,time,meal:meal||inferred,food:description}};
}
