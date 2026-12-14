// Имена редактируются здесь. После начала голосования сохраняй порядок номинаций
// и участников: исправляй написание или добавляй новых участников только в конец.
/** @type {Array<[string, string, string[]]>} */
const CATEGORIES = [
  [
    "Король 10-го класса",
    "Кого из десятиклассников ты видишь с короной?",
    [
      "Константин Курбатов",
      "Григорий Резник",
      "Максим Лунин",
      "Александр Ротарь",
      "Даниил Ефимов"
    ]
  ],
  [
    "Королева 10-го класса",
    "Кому из десятиклассниц достанется корона?",
    [
      "София Крючкова",
      "Александра Федотовская",
      "Агата Майстришина",
      "Валерия Сербиновская"
    ]
  ],
  [
    "Король 11-го класса",
    "Кого из одиннадцатиклассников ты видишь с короной?",
    []
  ],
  [
    "Королева 11-го класса",
    "Кому из одиннадцатиклассниц достанется корона?",
    []
  ],
  [
    "Пара года",
    "Кого выбираешь парой года среди 10-х и 11-х классов?",
    [
      "Максим Лунин и Алиса Коновалова",
      "Вячеслав Гаманов и Ксения Бочкова",
      "Константин Курбатов и Елизавета Долгая",
      "Владимир Горин и Лиза Коротчик",
      "Артем Иванов и Екатерина Караваева",
      "Егор Сергеев и Агата Майстришина"
    ]
  ],
  [
    "Душа компании",
    "Кто умеет собрать всех вместе и поднять настроение?",
    [
      "Даниил Ефимов",
      "Као Хань Хоанг Минь"
    ]
  ],
  [
    "Дуэт года",
    "Кто лучше всех выступает вместе?",
    [
      "Рома Посалиди и Александр Ротарь",
      "Максим Лунин и Константин Курбатов",
      "Константин Бочаров и Максим Васильев",
      "Даниил Ефимов и Владимир Горин"
    ]
  ],
  [
    "Икона стиля",
    "Чей стиль ты узнаешь с первого взгляда?",
    [
      "Полина Ларченко",
      "Александр Ротарь",
      "Константин Курбатов",
      "Као Хань Хоанг Минь"
    ]
  ]
];
const ADMIN_HTML = "<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Гимназия 43 · Управление</title><style>body{background:#151312;color:#fff4e3;font:16px/1.5 system-ui;max-width:760px;margin:36px auto;padding:0 18px}button,input,textarea{font:inherit;padding:12px;border:1px solid #76503a;border-radius:6px;margin:4px}button{background:#ff985c;color:#21120c;font-weight:700;cursor:pointer}input,textarea{background:#211915;color:white}#token{width:min(90%,420px)}textarea{width:95%;min-height:180px}pre{white-space:pre-wrap;overflow-wrap:anywhere}h1{font-size:28px}</style><h1>Гимназия 43 · Управление голосованием</h1><p>Введите секрет ADMIN_TOKEN из настроек Worker. Он не сохраняется в браузере.</p><input id=\"token\" type=\"password\" placeholder=\"Секрет организатора\" autocomplete=\"off\"><div><button id=\"init\">Настроить базу</button><button id=\"open\">Открыть</button><button id=\"close\">Закрыть</button><button id=\"results\">Результаты</button></div><h2>Telegram-бот</h2><p>После настройки секретов TELEGRAM_TOKEN и TELEGRAM_KEY нажми «Подключить бота». Полученную общую ссылку отправь только в школьные чаты.</p><button id=\"telegram\">Подключить бота / получить ссылку</button><button id=\"reset\" style=\"background:#ae442b;color:white\">Сбросить тестовые данные</button><p>Сброс удаляет ВСЕ коды и голоса. Только до начала настоящего голосования. Сначала закрой голосование.</p><h2>Коды</h2><input id=\"n\" type=\"number\" min=\"1\" max=\"220\" value=\"2\"><button id=\"generate\">Создать коды</button><p>Сохраните выданные коды сразу. Они не показываются повторно. Раздавайте их случайно, без списка имён.</p><textarea id=\"codes\" readonly placeholder=\"Здесь появятся коды\"></textarea><button id=\"save\">Скачать TXT</button><pre id=\"out\" role=\"status\"></pre><script>\nconst $=s=>document.getElementById(s);\nlet busy=false;\nasync function call(action,body={}){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);$('out').textContent='Запрос…';try{const r=await fetch('/api/admin/'+action,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+$('token').value},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||'Ошибка');if(d.codes){$('codes').value=d.codes.join('\\n');$('out').textContent='Создано кодов: '+d.codes.length;}else if(d.categories){$('out').textContent='Голосование: '+(d.open?'открыто':'закрыто')+'\\nВыдано кодов: '+d.issued+'\\nПроголосовало хотя бы раз: '+d.participants+'\\n\\n'+d.categories.map(c=>c.name+'\\n'+c.candidates.map(x=>x.name+': '+x.votes).join('\\n')).join('\\n\\n');}else{$('out').textContent=d.message||'Готово';}}catch(e){$('out').textContent=e.message;}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);}}\n$('telegram').onclick=()=>call('telegram');$('reset').onclick=()=>{if(prompt('Будут безвозвратно удалены ВСЕ коды и голоса, включая настоящие. Если это только тест, введи RESET:')==='RESET')call('reset',{confirm:'RESET'});};$('init').onclick=()=>call('init');$('open').onclick=()=>call('state',{open:true});$('close').onclick=()=>call('state',{open:false});$('results').onclick=()=>call('results');$('generate').onclick=()=>{if($('codes').value&&!confirm('Предыдущие коды сохранены?'))return;call('codes',{count:Number($('n').value)});};$('save').onclick=()=>{if(!$('codes').value)return;const u=URL.createObjectURL(new Blob([$('codes').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='gym43-private-codes.txt';a.click();URL.revokeObjectURL(u);};</script></html>";

const EDITION = 'dec25-live-v1';
const VERSION = 'awards-v4';
const SITE = 'https://yeggork2.github.io';
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
// Keep legacy test rows intact; live ballots and totals are isolated by edition.
const schema = [
  'CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY NOT NULL)',
  'CREATE TABLE IF NOT EXISTS used_codes (code TEXT NOT NULL REFERENCES codes(code), category INTEGER NOT NULL, PRIMARY KEY (code, category))',
  'CREATE TABLE IF NOT EXISTS vote_counts (category INTEGER NOT NULL, candidate INTEGER NOT NULL, votes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(category,candidate))',
  'CREATE TABLE IF NOT EXISTS election_used_codes (edition TEXT NOT NULL, code TEXT NOT NULL REFERENCES codes(code), category INTEGER NOT NULL, PRIMARY KEY (edition, code, category))',
  'CREATE TABLE IF NOT EXISTS election_vote_counts (edition TEXT NOT NULL, category INTEGER NOT NULL, candidate INTEGER NOT NULL, votes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (edition, category, candidate))',
  'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
  "INSERT OR IGNORE INTO settings(key,value) VALUES ('open','0')"
];
function json(data,status=200,origin=''){
  const headers={'Cache-Control':'no-store','Content-Type':'application/json;charset=utf-8','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(origin===SITE){headers['Access-Control-Allow-Origin']=SITE;headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS';headers['Access-Control-Allow-Headers']='Content-Type';}
  return new Response(JSON.stringify(data),{status,headers});
}
async function digest(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));}
let catalogueRevisionPromise;
function catalogueRevision(){
  if(!catalogueRevisionPromise){
    catalogueRevisionPromise=digest(EDITION+'\n'+JSON.stringify(CATEGORIES)).then(bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join(''));
  }
  return catalogueRevisionPromise;
}
async function hashCode(s){
  if(typeof s!=='string'||s.length>40)return null;
  const v=s.toUpperCase().replace(/[\s-]/g,'');
  if(v.length!==12||[...v].some(ch=>!ALPHABET.includes(ch)))return null;
  return Array.from(await digest(v),x=>x.toString(16).padStart(2,'0')).join('');
}
function createCode(){
  const raw=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>ALPHABET[x&31]).join('');
  return raw.match(/.{4}/g).join('-');
}
async function adminOK(request,env){
  const token=env.ADMIN_TOKEN;
  if(typeof token!=='string'||token.length<24)return false;
  const auth=request.headers.get('Authorization')||'';
  if(!auth.startsWith('Bearer ')||auth.length>1024)return false;
  const a=await digest(auth.slice(7)),b=await digest(token);
  let diff=0;for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
async function isOpen(db){
  const row=await db.prepare("SELECT value FROM settings WHERE key='open'").first();
  return row?.value==='1';
}
async function used(db,code){
  const r=await db.prepare('SELECT category FROM election_used_codes WHERE edition=? AND code=? ORDER BY category').bind(EDITION,code).all();
  return r.results.map(x=>x.category);
}
async function exists(db,code){
  return !!(await db.prepare('SELECT 1 AS ok FROM codes WHERE code=?').bind(code).first());
}

const TELEGRAM_LIMIT = 220;
const VOTING_SITE = SITE + '/gym43/';
function telegramConfigError(env){
  if(typeof env.TELEGRAM_TOKEN!=='string'||!env.TELEGRAM_TOKEN.trim())return 'TELEGRAM_TOKEN не передан в активную версию Worker. Проверь Production и Deploy.';
  if(!/^\d+:[A-Za-z0-9_-]+$/.test(env.TELEGRAM_TOKEN.trim()))return 'TELEGRAM_TOKEN: неверный формат. Вставь только токен от BotFather, включая двоеточие, без ссылки, кавычек и пояснений.';
  if(typeof env.TELEGRAM_KEY!=='string'||!env.TELEGRAM_KEY.trim())return 'TELEGRAM_KEY не передан в активную версию Worker. Проверь Production и Deploy.';
  if(env.TELEGRAM_KEY.trim().length<32)return 'TELEGRAM_KEY слишком короткий. Нужен случайный ключ минимум из 32 символов.';
  return null;
}
function telegramConfigured(env){return telegramConfigError(env)===null;}
async function tgHmac(env,context){
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(env.TELEGRAM_KEY.trim()),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(context)));
}
const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
async function tgWebhookSecret(env){return hex(await tgHmac(env,'gym43:webhook:v1'));}
async function equalText(a,b){
  if(typeof a!=='string'||typeof b!=='string'||a.length>256||b.length>256)return false;
  const x=await digest(a),y=await digest(b);let d=0;
  for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;
}
async function tgEpoch(db){
  let row=await db.prepare("SELECT value FROM settings WHERE key='tg_epoch'").first();
  if(!row){
    await db.prepare("INSERT OR IGNORE INTO settings(key,value) VALUES ('tg_epoch',?)").bind(hex(crypto.getRandomValues(new Uint8Array(16)))).run();
    row=await db.prepare("SELECT value FROM settings WHERE key='tg_epoch'").first();
  }
  return row.value;
}
async function telegramCall(env,method,data={}){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
  try{
    const response=await fetch('https://api.telegram.org/bot'+env.TELEGRAM_TOKEN.trim()+'/'+method,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctl.signal
    });
    let result;try{result=await response.json();}catch{throw Error('Telegram API unavailable');}
    if(!response.ok||!result.ok)throw Object.assign(new Error('Telegram API '+String(result.error_code||response.status)),{telegramStatus:result.error_code||response.status});
    return result.result;
  }finally{clearTimeout(timer);}
}
function allowedChats(env){
  const raw=String(env.TELEGRAM_CHATS||'').trim();
  if(!raw)return [];
  const ids=[...new Set(raw.split(/[\s,;]+/).filter(Boolean))];
  if(ids.length>12||ids.some(x=>!/^-\d{1,15}$/.test(x)))throw Error('Invalid TELEGRAM_CHATS');
  return ids;
}
async function tgIsMember(env,ids,userId){
  const checks=await Promise.allSettled(ids.map(chat_id=>telegramCall(env,'getChatMember',{chat_id,user_id:userId})));
  if(checks.some(x=>x.status==='fulfilled'&&(['creator','administrator','member'].includes(x.value.status)||(x.value.status==='restricted'&&x.value.is_member))))return true;
  if(checks.some(x=>x.status==='rejected'))throw Error('Membership check unavailable');
  return false;
}
async function tgSend(env,chatId,text,reply_markup,parse_mode){
  try{
    // Code messages must allow copying. protect_content blocks copying in Telegram clients.
    await telegramCall(env,'sendMessage',{
      chat_id:chatId,text,link_preview_options:{is_disabled:true},
      ...(reply_markup?{reply_markup}:{}),...(parse_mode?{parse_mode}:{})
    });
  }catch(e){if(e.telegramStatus===403)return;throw e;}
}
async function telegramSetup(env,origin){
  const configError=telegramConfigError(env);if(configError)throw Error(configError);
  let groups;
  try{groups=allowedChats(env);}catch{throw Error('TELEGRAM_CHATS: введи до 12 отрицательных ID чатов через запятую.');}
  const me=await telegramCall(env,'getMe');
  for(const chat_id of groups){
    let role;
    try{role=await telegramCall(env,'getChatMember',{chat_id,user_id:me.id});}catch{throw Error('Бот не может проверить доступ к чату '+chat_id+'.');}
    if(!['creator','administrator'].includes(role.status))throw Error('Сделай бота администратором в чате '+chat_id+'.');
  }
  const epoch=await tgEpoch(env.DB);
  const invite=hex(await tgHmac(env,'gym43:invite:'+epoch)).slice(0,40);
  await telegramCall(env,'setWebhook',{url:origin+'/telegram/webhook',secret_token:await tgWebhookSecret(env),allowed_updates:['message'],max_connections:10});
  const botLink='https://t.me/'+me.username+'?start='+invite;
  return {message:'Бот подключён: @'+me.username+'\n\nОбщая ссылка для школьных чатов:\n'+botLink+'\n\n'+(groups.length?'Выдача только участникам '+groups.length+' разрешённых чатов.':'Режим закрытой ссылки: любой получивший приглашение может получить один код на Telegram-аккаунт. Не публикуй ссылку открыто.')+'\nЛимит кодов: '+TELEGRAM_LIMIT+'.'};
}
async function telegramWebhook(request,env){
  const done=()=>new Response('OK',{status:200});
  if(request.method!=='POST'||!telegramConfigured(env))return new Response('Not found',{status:404});
  const secret=request.headers.get('X-Telegram-Bot-Api-Secret-Token');
  if(!await equalText(secret,await tgWebhookSecret(env)))return new Response('Forbidden',{status:403});
  let update;
  try{const raw=await request.text();if(raw.length>64000)return done();update=JSON.parse(raw);}catch{return done();}
  const m=update?.message;
  if(!m||typeof m.text!=='string'||!Number.isSafeInteger(m.chat?.id)||!Number.isSafeInteger(m.from?.id)||m.from.is_bot)return done();
  const command=m.text.trim().split(/\s+/);
  const cmd=command[0].split('@')[0];
  const chatId=m.chat.id;
  try{
    if(m.chat.type!=='private'){
      if(cmd==='/chatid')await tgSend(env,chatId,'ID этого чата: '+chatId+'.');
      return done();
    }
    if(cmd!=='/start'&&cmd!=='/link'){
      await tgSend(env,chatId,'Открой школьную ссылку-приглашение или отправь /start, чтобы получить свою ссылку для голосования.');
      return done();
    }
    const epoch=await tgEpoch(env.DB);
    const bytes=await tgHmac(env,'gym43:voter:'+epoch+':'+m.from.id);
    const voterCode=Array.from(bytes.slice(0,12),x=>ALPHABET[x&31]).join('').match(/.{4}/g).join('-');
    const codeHash=await hashCode(voterCode);
    const issued=await exists(env.DB,codeHash);
    if(!issued){
      const invite=hex(await tgHmac(env,'gym43:invite:'+epoch)).slice(0,40);
      if(!await equalText(command[1],invite)){
        await tgSend(env,chatId,'Для первого получения кода открой личный чат с ботом по ссылке из школьного чата.');
        return done();
      }
      const groups=allowedChats(env);
      if(groups.length){
        let member;
        try{member=await tgIsMember(env,groups,m.from.id);}catch{
          await tgSend(env,chatId,'Не удалось проверить школьный чат. Попробуй позже или обратись к организатору.');
          return done();
        }
        if(!member){await tgSend(env,chatId,'Этот аккаунт не найден в разрешённых школьных чатах. Обратись к организатору.');return done();}
      }
      await env.DB.prepare("INSERT OR IGNORE INTO codes(code) SELECT ? WHERE (SELECT COUNT(*) FROM codes)<? AND (SELECT value FROM settings WHERE key='tg_epoch')=?").bind(codeHash,TELEGRAM_LIMIT,epoch).run();
      if(!await exists(env.DB,codeHash)){
        await tgSend(env,chatId,'Код не выдан: лимит достигнут или приглашение устарело. Обратись к организатору.');
        return done();
      }
    }
    const link=VOTING_SITE+'#code='+encodeURIComponent(voterCode);
    const welcome=[
      '🏆 <b>Новогодняя премия</b>',
      'Гимназия № 43 · 2026',
      '',
      'Выбери своих фаворитов в '+CATEGORIES.length+' номинациях.',
      '',
      '<b>Твой личный код</b>',
      '<code>'+voterCode+'</code>',
      '',
      'Нажми на код или «Скопировать код».',
      'По кнопке «Голосовать» код подставится сам.',
      '',
      '<i>Не передавай свой код и ссылку другим.</i>'
    ].join('\n');
    await tgSend(env,chatId,welcome,{inline_keyboard:[
      [{text:'🗳 Голосовать',url:link,style:'primary'}],
      [{text:'📋 Скопировать код',copy_text:{text:voterCode}}]
    ]},'HTML');
    return done();
  }catch{
    return new Response('Temporary failure',{status:503});
  }
}

function validCategory(i){return Number.isInteger(i)&&i>=0&&i<CATEGORIES.length;}
export default {
  async fetch(request,env){
    const url=new URL(request.url),path=url.pathname,origin=request.headers.get('Origin')||'';
    const reply=(data,status=200)=>json(data,status,origin);
    const error=(message,status)=>reply({error:message},status);
    if(origin&&origin!==SITE&&origin!==url.origin)return error('Недопустимый источник',403);
    if(request.method==='OPTIONS'){
      if(origin!==SITE)return new Response(null,{status:403});
      return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':SITE,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin'}});
    }
    try{
      if((request.method==='GET'||request.method==='HEAD')&&path==='/'){
        return new Response(null,{status:302,headers:{'Location':VOTING_SITE,'Cache-Control':'no-store'}});
      }
      if(path==='/telegram/webhook')return await telegramWebhook(request,env);
      if(request.method==='GET'&&path==='/admin'){
        return new Response(ADMIN_HTML,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}});
      }
      if(request.method==='GET'&&path==='/health'){
        const r=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('codes','used_codes','vote_counts','settings','election_used_codes','election_vote_counts') ORDER BY name").all();
        return reply({ok:r.results.length===6,version:VERSION,edition:EDITION,revision:await catalogueRevision(),tables:r.results.map(x=>x.name)});
      }
      if(request.method==='GET'&&path==='/api/ballot')return reply({edition:EDITION,revision:await catalogueRevision(),categories:CATEGORIES});
      if(request.method==='GET'&&path==='/api/categories')return reply(CATEGORIES);
      if(request.method!=='POST')return error('Маршрут не найден',404);
      if(!request.headers.get('Content-Type')?.includes('application/json'))return error('Нужен JSON',415);
      const raw=await request.text();
      if(raw.length>4096)return error('Слишком большой запрос',413);
      let body;try{body=JSON.parse(raw);}catch{return error('Некорректный запрос',400);}
      if(!body||typeof body!=='object'||Array.isArray(body))return error('Некорректный запрос',400);
      const db=env.DB;
      if(path.startsWith('/api/admin/')){
        if(origin&&origin!==url.origin)return error('Недопустимый источник',403);
        if(!await adminOK(request,env))return error('Неверный секрет организатора',401);
        const action=path.slice('/api/admin/'.length);
        if(action==='init'){
          await db.batch(schema.map(sql=>db.prepare(sql)));
          return reply({message:'База настроена. Существующие голоса не изменены.'});
        }
        if(action==='telegram'){
          try{return reply(await telegramSetup(env,url.origin));}
          catch(e){return error(e.message==='Telegram API unavailable'||e.telegramStatus?'Telegram API: проверь токен, доступность Telegram и права бота.':String(e.message).slice(0,250),400);}
        }
        if(action==='reset'){
          if(body.confirm!=='RESET')return error('Подтверждение обязательно',400);
          if(await isOpen(db))return error('Сначала закрой голосование.',423);
          const fresh=hex(crypto.getRandomValues(new Uint8Array(16)));
          await db.batch([
            db.prepare("UPDATE settings SET value=CASE WHEN value='0' THEN '0' ELSE NULL END WHERE key='open'"),
            db.prepare('DELETE FROM election_used_codes'),
            db.prepare('DELETE FROM election_vote_counts'),
            db.prepare('DELETE FROM used_codes'),
            db.prepare('DELETE FROM vote_counts'),
            db.prepare('DELETE FROM codes'),
            db.prepare("INSERT INTO settings(key,value) VALUES ('tg_epoch',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(fresh)
          ]);
          return reply({message:'Все коды и голоса удалены. Голосование закрыто. Старые приглашения больше не действуют. Получи новую ссылку через «Подключить бота».'});
        }
        if(action==='state'){
          if(typeof body.open!=='boolean')return error('Некорректный статус',400);
          await db.prepare("INSERT INTO settings(key,value) VALUES ('open',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(body.open?'1':'0').run();
          return reply({message:body.open?'Голосование открыто':'Голосование закрыто'});
        }
        if(action==='codes'){
          const n=body.count;
          if(!Number.isInteger(n)||n<1||n>220)return error('Количество от 1 до 220',400);
          const codes=new Set();while(codes.size<n)codes.add(createCode());
          const list=[...codes],hashes=await Promise.all(list.map(hashCode));
          const stmts=[];
          for(let i=0;i<hashes.length;i+=50){
            const part=hashes.slice(i,i+50);
            stmts.push(db.prepare('INSERT INTO codes(code) VALUES '+part.map(()=>'(?)').join(',')).bind(...part));
          }
          await db.batch(stmts);
          return reply({codes:list});
        }
        if(action==='results'){
          const [rows,issued,participants,state]=await db.batch([
            db.prepare('SELECT category,candidate,votes FROM election_vote_counts WHERE edition=?').bind(EDITION),
            db.prepare('SELECT COUNT(*) AS n FROM codes'),
            db.prepare('SELECT COUNT(DISTINCT code) AS n FROM election_used_codes WHERE edition=?').bind(EDITION),
            db.prepare("SELECT value FROM settings WHERE key='open'")
          ]);
          const counts=new Map(rows.results.map(x=>[x.category+':'+x.candidate,x.votes]));
          return reply({edition:EDITION,open:state.results[0]?.value==='1',issued:issued.results[0].n,participants:participants.results[0].n,categories:CATEGORIES.map((c,i)=>({name:c[0],candidates:c[2].map((name,j)=>({name,votes:counts.get(i+':'+j)||0}))}))});
        }
        return error('Маршрут не найден',404);
      }
      if(path!=='/api/status'&&path!=='/api/vote')return error('Маршрут не найден',404);
      const code=await hashCode(body.code);
      if(!code||!await exists(db,code))return error('Код не найден. Проверьте его.',403);
      if(path==='/api/status')return reply({edition:EDITION,revision:await catalogueRevision(),used:await used(db,code),open:await isOpen(db)});
      if(body.revision!==await catalogueRevision())return reply({error:'Список участников обновился. Обнови список и выбери заново.',code:'catalog_changed'},412);
      const {category,candidate,edition}=body;
      if(edition!==EDITION||!validCategory(category)||!Number.isInteger(candidate)||candidate<0||candidate>=CATEGORIES[category][2].length)return error('Некорректный выбор. Обновите страницу.',400);
      if(!await isOpen(db))return error('Голосование закрыто.',423);
      try{
        await db.batch([
          db.prepare("INSERT INTO election_used_codes(edition,code,category) VALUES (?,CASE WHEN (SELECT value FROM settings WHERE key='open')='1' THEN ? ELSE NULL END,?)").bind(EDITION,code,category),
          db.prepare('INSERT INTO election_vote_counts(edition,category,candidate,votes) VALUES (?,?,?,1) ON CONFLICT(edition,category,candidate) DO UPDATE SET votes=votes+1').bind(EDITION,category,candidate)
        ]);
      }catch(e){
        if(!await isOpen(db))return error('Голосование закрыто.',423);
        if(await db.prepare('SELECT 1 AS ok FROM election_used_codes WHERE edition=? AND code=? AND category=?').bind(EDITION,code,category).first())return error('В этой номинации голос уже принят.',409);
        throw e;
      }
      return reply({saved:true});
    }catch{
      return error('Ошибка сервера. Проверьте базу и повторите запрос.',500);
    }
  }
};

