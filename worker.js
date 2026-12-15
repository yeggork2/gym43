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
      "Валерия Сербиновская",
      "Таисия Литвиненко"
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
      "Као Хань Хоанг Минь",
      "София Крючкова"
    ]
  ]
];
// The former fifth pair withdrew. Reserve its storage slot, including for future additions.
function storedCandidate(i,j){return i===4 && j>=4 ? j+1 : j}
const ADMIN_HTML = "<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Гимназия 43 · Управление</title><style>body{background:#151312;color:#fff4e3;font:16px/1.5 system-ui;max-width:760px;margin:36px auto;padding:0 18px}button,input,textarea{font:inherit;padding:12px;border:1px solid #76503a;border-radius:6px;margin:4px}button{background:#ff985c;color:#21120c;font-weight:700;cursor:pointer}input,textarea{background:#211915;color:white}#token{width:min(90%,420px)}textarea{width:95%;min-height:180px}pre{white-space:pre-wrap;overflow-wrap:anywhere}h1{font-size:28px}</style><h1>Гимназия 43 · Управление голосованием</h1><p>Введите секрет ADMIN_TOKEN из настроек Worker. Он не сохраняется в браузере.</p><input id=\"token\" type=\"password\" placeholder=\"Секрет организатора\" autocomplete=\"off\"><div><button id=\"init\">Настроить базу</button><button id=\"open\">Открыть</button><button id=\"close\">Закрыть</button><button id=\"results\">Результаты</button></div><h2>Telegram-бот</h2><p>После настройки секретов TELEGRAM_TOKEN и TELEGRAM_KEY нажми «Подключить бота». Полученную общую ссылку отправь только в школьные чаты.</p><button id=\"telegram\">Подключить бота / получить ссылку</button><button id=\"reset\" style=\"background:#ae442b;color:white\">Сбросить тестовые данные</button><p>Сброс удаляет ВСЕ коды и голоса. Только до начала настоящего голосования. Сначала закрой голосование.</p><h2>Управление из Telegram</h2><p>Создай личную ссылку и открой её в своём Telegram. Она действует 5 минут и даёт доступ к статистике, результатам, открытию и закрытию голосования. Не передавай её другим.</p><button id=\"tg-admin\">Подключить мою Telegram-панель</button><button id=\"tg-unlink\">Отключить Telegram-панель</button><button id=\"tg-profile\">Обновить меню бота</button><p><a id=\"telegramAdminLink\" hidden target=\"_blank\" rel=\"noopener noreferrer\" style=\"color:#ffcb98\">Открыть личную ссылку в Telegram</a></p><h2>Коды</h2><input id=\"n\" type=\"number\" min=\"1\" max=\"220\" value=\"2\"><button id=\"generate\">Создать коды</button><p>Сохраните выданные коды сразу. Они не показываются повторно. Раздавайте их случайно, без списка имён.</p><textarea id=\"codes\" readonly placeholder=\"Здесь появятся коды\"></textarea><button id=\"save\">Скачать TXT</button><pre id=\"out\" role=\"status\"></pre><script>\nconst $=s=>document.getElementById(s);\nlet busy=false;\nasync function call(action,body={}){if(busy)return;busy=true;$('telegramAdminLink').hidden=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);$('out').textContent='Запрос…';try{const r=await fetch('/api/admin/'+action,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+$('token').value},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||d.message||'Ошибка');if(d.link){$('telegramAdminLink').href=d.link;$('telegramAdminLink').hidden=false;}if(d.codes){$('codes').value=d.codes.join('\\n');$('out').textContent='Создано кодов: '+d.codes.length;}else if(d.categories){$('out').textContent='Голосование: '+(d.open?'открыто':'закрыто')+'\\nВыдано кодов: '+d.issued+'\\nПроголосовало хотя бы раз: '+d.participants+'\\n\\n'+d.categories.map(c=>c.name+'\\n'+c.candidates.map(x=>x.name+': '+x.votes).join('\\n')).join('\\n\\n');}else{$('out').textContent=d.message||'Готово';}}catch(e){$('out').textContent=e.message;}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);}}\n$('telegram').onclick=()=>call('telegram');$('tg-admin').onclick=()=>call('telegram-admin');$('tg-unlink').onclick=()=>call('telegram-admin-revoke');$('tg-profile').onclick=()=>call('telegram-profile');$('reset').onclick=()=>{if(prompt('Будут безвозвратно удалены ВСЕ коды и голоса, включая настоящие. Если это только тест, введи RESET:')==='RESET')call('reset',{confirm:'RESET'});};$('init').onclick=()=>call('init');$('open').onclick=()=>call('state',{open:true});$('close').onclick=()=>call('state',{open:false});$('results').onclick=()=>call('results');$('generate').onclick=()=>{if($('codes').value&&!confirm('Предыдущие коды сохранены?'))return;call('codes',{count:Number($('n').value)});};$('save').onclick=()=>{if(!$('codes').value)return;const u=URL.createObjectURL(new Blob([$('codes').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='gym43-private-codes.txt';a.click();URL.revokeObjectURL(u);};</script></html>";

const EDITION = 'dec25-live-v1';
const VERSION = 'awards-mini-v7';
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
// One atomic state. 0 = waiting, at:<UTC ms> = scheduled, 1 = live, ended = stopped.
async function election(db){
  let state=await getSetting(db,'open');
  if(state?.startsWith('at:') && Number(state.slice(3))<=Date.now()){
    await db.prepare("UPDATE settings SET value='1' WHERE key='open' AND value=?").bind(state).run();
    state=await getSetting(db,'open');
  }
  return state;
}
async function isOpen(db){return (await election(db))==='1'}
function clockInfo(state){
  return {phase:state==='1'?'live':state==='ended'?'ended':state?.startsWith('at:')?'scheduled':'waiting',
    startsAt:state?.startsWith('at:')?Number(state.slice(3)):null,now:Date.now()};
}
async function organizerReport(db){
  const [rows,issued,people,subscriptions,state]=await db.batch([
    db.prepare('SELECT category,candidate,votes FROM election_vote_counts WHERE edition=?').bind(EDITION),
    db.prepare('SELECT COUNT(*) AS n FROM codes'),
    db.prepare('SELECT COUNT(*) AS n,COALESCE(SUM(t=?),0) AS complete FROM (SELECT COUNT(*) AS t FROM election_used_codes WHERE edition=? GROUP BY code)').bind(CATEGORIES.filter(c=>c[2].length).length,EDITION),
    db.prepare("SELECT COUNT(*) AS n FROM telegram_subscriptions WHERE edition=? AND epoch=(SELECT value FROM settings WHERE key='tg_epoch') AND delivered_at IS NULL").bind(EDITION),
    db.prepare("SELECT value FROM settings WHERE key='open'")
  ]);
  const counts=new Map(rows.results.map(x=>[x.category+':'+x.candidate,x.votes]));
  return {...clockInfo(state.results[0].value),issued:issued.results[0].n,participants:people.results[0].n,
    complete:people.results[0].complete,subscribers:subscriptions.results[0].n,
    votes:rows.results.reduce((n,r)=>n+r.votes,0),
    categories:CATEGORIES.map(([name,,list],i)=>({name,candidates:list.map((name,j)=>({name,votes:counts.get(i+':'+storedCandidate(i,j))||0})).sort((a,b)=>b.votes-a.votes)}))};
}
async function organizerAPI(env,ctx,body,reply,error){
  const id=await miniUser(env,body.initData);
  if(!id)return error('Открой премию заново через Telegram.',401);
  const admin=await isTelegramAdmin(env,id);
  if(body.action==='role')return reply({admin});
  if(!admin)return error('Только для организатора.',403);
  const db=env.DB;
  await ensureBotSchema(db);
  const state=await election(db);
  if(body.action==='report')return reply(await organizerReport(db));
  if(body.action==='prepare'){
    const {operation,at}=body;
    const valid=operation==='start'&&state!=='1'||operation==='stop'&&state==='1'||
      operation==='cancel'&&state.startsWith('at:')||operation==='schedule'&&state!=='1';
    if(!valid||body.phase!==clockInfo(state).phase||body.startsAt!==clockInfo(state).startsAt)return error('Статус изменился. Обнови панель.',409);
    if(operation==='schedule'&&(!Number.isSafeInteger(at)||at<Date.now()+30000||at>Date.now()+366*86400000))return error('Выбери время в пределах года, минимум через 30 секунд.',400);
    const target=operation==='schedule'?'at:'+at:operation==='start'?'1':operation==='stop'?'ended':'0';
    const nonce=hex(crypto.getRandomValues(new Uint8Array(20)));
    await putSetting(db,'organizer_pending',JSON.stringify({id,state,target,nonce,expires:Date.now()+90000}));
    return reply({nonce,...clockInfo(target)});
  }
  if(body.action!=='confirm')return error('Нет такого действия.',400);
  const raw=await getSetting(db,'organizer_pending'),p=tgAdminParse(raw);
  if(!p||p.id!==id||p.nonce!==body.nonce||p.expires<=Date.now()||p.state!==state||
    (p.target.startsWith('at:')&&Number(p.target.slice(3))<=Date.now()))return error('Подтверждение устарело. Обнови панель.',409);
  const [write]=await db.batch([
    db.prepare("UPDATE settings SET value=? WHERE key='open' AND value=? AND EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_user_id' AND value=?) AND EXISTS (SELECT 1 FROM settings WHERE key='organizer_pending' AND value=? AND json_extract(value,'$.expires')>"+TG_ADMIN_NOW_SQL+")").bind(p.target,p.state,String(id),raw),
    db.prepare("DELETE FROM settings WHERE key='tg_admin_action' AND EXISTS (SELECT 1 FROM settings WHERE key='organizer_pending' AND value=?)").bind(raw),
    db.prepare("DELETE FROM settings WHERE key='organizer_pending' AND value=?").bind(raw)
  ]);
  if(write.meta.changes!==1)return error('Статус изменился. Обнови панель.',409);
  if(p.target==='1')background(ctx,drainNotifications(env));
  return reply(await organizerReport(db));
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
    if(!response.ok||!result.ok)throw Object.assign(new Error('Telegram API '+String(result.error_code||response.status)),{telegramStatus:result.error_code||response.status,retryAfter:Number(result.parameters?.retry_after)||0});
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
async function tgSend(env,chatId,text,reply_markup,parse_mode='HTML'){
  try{
    // Code messages must allow copying. protect_content blocks copying in Telegram clients.
    await telegramCall(env,'sendMessage',{
      chat_id:chatId,text,link_preview_options:{is_disabled:true},
      ...(reply_markup?{reply_markup}:{}),...(parse_mode?{parse_mode}:{})
    });
    return true;
  }catch(e){if(e.telegramStatus===403)return false;throw e;}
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
const BOT_VERSION = 'awards-mini-v7';
const MINI_URL=VOTING_SITE+'?mini=7';
const BOT_COMMANDS = [
  {command:'start',description:'Открыть премию'},
  {command:'code',description:'Билет для другого устройства'},
  {command:'help',description:'Помощь'}
];
const BOT_DESCRIPTION = 'Этот вечер. Твои герои. ✦\n\n25 декабря в гимназии № 43 объявим победителей новогодней премии.\n\nНажми «Старт», чтобы посмотреть номинации. Для голосования зайди по приглашению из школьного чата.\n\nДинастия 11-х классов';
const BOT_SHORT_DESCRIPTION = 'Новогодняя премия гимназии № 43 · 25 декабря · Омск. Голосуй прямо в Telegram.';
const BOT_SCHEMA = 'CREATE TABLE IF NOT EXISTS telegram_subscriptions (chat_id TEXT PRIMARY KEY NOT NULL, epoch TEXT NOT NULL, edition TEXT NOT NULL, created_at INTEGER NOT NULL, delivered_at INTEGER, lease_until INTEGER NOT NULL DEFAULT 0, lease_token TEXT NOT NULL DEFAULT \'\', retry_at INTEGER NOT NULL DEFAULT 0)';
const botSchemaReady=new WeakMap();
function ensureBotSchema(db){
  if(!botSchemaReady.has(db)){
    const task=db.prepare(BOT_SCHEMA).run().catch(error=>{botSchemaReady.delete(db);throw error;});
    botSchemaReady.set(db,task);
  }
  return botSchemaReady.get(db);
}
async function getSetting(db,key){return (await db.prepare('SELECT value FROM settings WHERE key=?').bind(key).first())?.value??null;}
async function putSetting(db,key,value){return db.prepare('INSERT INTO settings(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(key,String(value)).run();}
const escapeHtml=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function background(ctx,promise){if(ctx?.waitUntil)ctx.waitUntil(promise.catch(()=>{}));else promise.catch(()=>{});}
let presentationFlight=null,presentationRetryAt=0;
async function ensureBotPresentation(env){
  if(presentationFlight)return presentationFlight;
  if(Date.now()<presentationRetryAt)return;
  presentationFlight=(async()=>{
    if(await getSetting(env.DB,'tg_presentation_version')===BOT_VERSION)return;
    await telegramCall(env,'setMyCommands',{commands:BOT_COMMANDS});
    await telegramCall(env,'setMyDescription',{description:BOT_DESCRIPTION});
    await telegramCall(env,'setMyDescription',{description:BOT_DESCRIPTION,language_code:'ru'});
    await telegramCall(env,'setMyShortDescription',{short_description:BOT_SHORT_DESCRIPTION});
    await telegramCall(env,'setChatMenuButton',{menu_button:{type:'web_app',text:'Премия',web_app:{url:MINI_URL}}});
    const me=await telegramCall(env,'getMe');
    if(typeof me.username==='string'&&/^[A-Za-z0-9_]{5,32}$/.test(me.username))await putSetting(env.DB,'tg_bot_username',me.username);
    for(const language_code of ['', 'ru']){
      const saved=await telegramCall(env,'getMyDescription',{language_code});
      if(saved.description!==BOT_DESCRIPTION)throw Error('Description not synced');
    }
    await putSetting(env.DB,'tg_presentation_version',BOT_VERSION);
  })();
  try{await presentationFlight;}catch{presentationRetryAt=Date.now()+60000;}finally{presentationFlight=null;}
}
function botMenu(){return {remove_keyboard:true};}
async function miniUser(env,raw){
  if(!telegramConfigured(env)||typeof raw!=='string'||!raw||raw.length>3800)return null;
  const entries=new URLSearchParams(raw);
  if(new Set(entries.keys()).size!==Array.from(entries).length)return null;
  const hash=entries.get('hash');
  if(!/^[a-f0-9]{64}$/.test(hash||''))return null;
  entries.delete('hash');entries.sort();
  const when=Number(entries.get('auth_date')),now=Math.floor(Date.now()/1000);
  if(!Number.isSafeInteger(when)||when<now-3600||when>now+60)return null;
  const enc=new TextEncoder();
  async function sign(key,text){
    const imported=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']);
    return new Uint8Array(await crypto.subtle.sign('HMAC',imported,enc.encode(text)));
  }
  const key=await sign(enc.encode('WebAppData'),env.TELEGRAM_TOKEN.trim());
  const check=Array.from(entries,([k,v])=>k+'='+v).join('\n');
  if(!await equalText(hash,hex(await sign(key,check))))return null;
  try{
    const user=JSON.parse(entries.get('user'));
    return Number.isSafeInteger(user.id)&&user.id>0&&!user.is_bot?user.id:null;
  }catch{return null;}
}
async function botIdentity(env,userId){
  const epoch=await tgEpoch(env.DB);
  const bytes=await tgHmac(env,'gym43:voter:'+epoch+':'+userId);
  const code=Array.from(bytes.slice(0,12),x=>ALPHABET[x&31]).join('').match(/.{4}/g).join('-');
  const hash=await hashCode(code);
  return {epoch,code,hash,issued:await exists(env.DB,hash)};
}
function voteKeyboard(){
  return {inline_keyboard:[[{text:'Открыть премию',web_app:{url:MINI_URL}}]]};
}
async function showBotMenu(env,m,identity){
  const chat_id=m.chat.id;
  const open=await isOpen(env.DB);
  const title='<b>Новогодняя премия  ·  Гимназия № 43</b>';
  const hint=!identity.issued?'Загляни в список номинантов. Чтобы голосовать, открой приглашение из школьного чата.':
    open?'Твой билет активен. Выбирай, кого мы позовём на сцену 25 декабря.':'Твой билет уже здесь. Пока голосование закрыто, знакомься с номинантами.';
  const caption=[title,hint,'<i>Династия 11-х классов</i>'].join('\n\n');
  const reply_markup=voteKeyboard();
  if(await isTelegramAdmin(env,m.from.id))reply_markup.inline_keyboard.push([{text:'Панель организатора',web_app:{url:MINI_URL+'&panel=1'}}]);
  try{
    await telegramCall(env,'sendPhoto',{chat_id,photo:VOTING_SITE+'invite.jpg',caption,parse_mode:'HTML',reply_markup});
  }catch(e){
    if(e.telegramStatus===403)return;
    await tgSend(env,chat_id,caption,reply_markup);
  }
}
async function requireSchoolInvite(env,chatId){
  await tgSend(env,chatId,'Для голосования открой приглашение из школьного чата. Список номинантов доступен всем.',voteKeyboard());
}
async function showBotTicket(env,m,identity){
  await tgSend(env,m.chat.id,'<b>Твой билет для браузера</b>\n\n<code>'+identity.code+'</code>\n\nНажми на код, чтобы скопировать. Введи его на <a href="'+VOTING_SITE+'">сайте премии</a>. Не пересылай билет другим.',voteKeyboard());
}
async function showBotProgress(env,m,identity){
  const voted=new Set(await used(env.DB,identity.hash)),available=CATEGORIES.filter(c=>c[2].length).length;
  const completed=CATEGORIES.filter((c,i)=>c[2].length&&voted.has(i)).length;
  const lines=CATEGORIES.map((c,i)=>(!c[2].length?'⏳ ':voted.has(i)?'✅ ':'▫️ ')+escapeHtml(c[0]));
  const text=['📊 <b>Твой прогресс</b>','Принято голосов: <b>'+completed+' из '+available+'</b>','',...lines,'',completed===available&&available>0?'Все доступные голоса приняты. Увидимся на премии!':'Можно вернуться на сайт и продолжить с того же места.','', '✅ Голос принят · ⏳ Ждём список участников','В прогрессе видны только пройденные номинации.'].join('\n');
  await tgSend(env,m.chat.id,text,voteKeyboard(),'HTML');
}
async function showBotAbout(env,m){
  await tgSend(env,m.chat.id,'<b>Как голосовать</b>\n\nОткрой приглашение из школьного чата и нажми «Открыть премию». Билет подключится сам. В каждой номинации можно выбрать одного участника. После отправки изменить голос нельзя.\n\n/notify · Напомнить об открытии\n/unnotify · Отключить напоминание\n/progress · Мои номинации\n/code · Билет для браузера',voteKeyboard());
}
async function subscribeToOpening(env,m,identity){
  if(await isOpen(env.DB)){
    await tgSend(env,m.chat.id,'🟢 <b>Голосование уже открыто</b>\n\nМожно выбирать своих фаворитов прямо сейчас.',voteKeyboard(),'HTML');return;
  }
  await env.DB.prepare('INSERT INTO telegram_subscriptions(chat_id,epoch,edition,created_at) VALUES (?,?,?,?) ON CONFLICT(chat_id) DO UPDATE SET epoch=excluded.epoch,edition=excluded.edition,created_at=excluded.created_at,delivered_at=NULL,lease_until=0,lease_token=\'\',retry_at=0 WHERE telegram_subscriptions.epoch<>excluded.epoch OR telegram_subscriptions.edition<>excluded.edition OR telegram_subscriptions.delivered_at IS NOT NULL').bind(String(m.chat.id),identity.epoch,EDITION,Date.now()).run();
  await tgSend(env,m.chat.id,'🔔 <b>Сообщу об открытии</b>\n\nКогда организаторы откроют голосование, пришлю уведомление.\n\nДля этого сохраняется ID этого чата. Отключить уведомление: /unnotify.',botMenu(),'HTML');
}
async function unsubscribeFromOpening(env,m){
  await env.DB.prepare('DELETE FROM telegram_subscriptions WHERE chat_id=?').bind(String(m.chat.id)).run();
  await tgSend(env,m.chat.id,'🔕 Уведомление отключено. Подписку этого чата удалил.\n\nКод и принятые голоса остаются на месте.',botMenu(),'HTML');
}
async function drainNotifications(env){
  if(!telegramConfigured(env))return {sent:0};
  await ensureBotSchema(env.DB);
  if(!await isOpen(env.DB))return {sent:0};
  const now=Date.now(),retryAt=Number(await getSetting(env.DB,'tg_notify_retry_at')||0);
  if(now<retryAt)return {sent:0};
  const epoch=await getSetting(env.DB,'tg_epoch');if(!epoch)return {sent:0};
  const lease=hex(crypto.getRandomValues(new Uint8Array(12)));
  const claimed=await env.DB.prepare('UPDATE telegram_subscriptions SET lease_token=?,lease_until=? WHERE chat_id IN (SELECT chat_id FROM telegram_subscriptions WHERE epoch=? AND edition=? AND delivered_at IS NULL AND retry_at<=? AND lease_until<=? ORDER BY created_at LIMIT 10) RETURNING chat_id').bind(lease,now+300000,epoch,EDITION,now,now).all();
  let sent=0;
  for(const row of claimed.results){
    if(Date.now()-now>18000)break;
    const active=await env.DB.prepare("SELECT chat_id FROM telegram_subscriptions WHERE chat_id=? AND lease_token=? AND epoch=? AND edition=? AND delivered_at IS NULL AND (SELECT value FROM settings WHERE key='open')='1' AND (SELECT value FROM settings WHERE key='tg_epoch')=?").bind(row.chat_id,lease,epoch,EDITION,epoch).first();
    if(!active)continue;
    try{
      await telegramCall(env,'sendMessage',{chat_id:row.chat_id,text:'🟢 <b>Голосование открыто!</b>\n\nПора выбрать своих фаворитов на премии гимназии № 43.\n\nОткрой премию прямо в Telegram.\n\nУвидимся 25 декабря ✨',parse_mode:'HTML',link_preview_options:{is_disabled:true},reply_markup:voteKeyboard()});
      await env.DB.prepare('UPDATE telegram_subscriptions SET delivered_at=?,lease_token=\'\',lease_until=0 WHERE chat_id=? AND lease_token=?').bind(Date.now(),row.chat_id,lease).run();sent++;
    }catch(error){
      if(error.telegramStatus===403){await env.DB.prepare('DELETE FROM telegram_subscriptions WHERE chat_id=? AND lease_token=?').bind(row.chat_id,lease).run();continue;}
      const retry=Date.now()+Math.max(60000,(Number(error.retryAfter)||0)*1000);
      await env.DB.prepare('UPDATE telegram_subscriptions SET retry_at=?,lease_token=\'\',lease_until=0 WHERE chat_id=? AND lease_token=?').bind(retry,row.chat_id,lease).run();
      if(error.telegramStatus===429){await putSetting(env.DB,'tg_notify_retry_at',retry);break;}
    }
  }
  await env.DB.prepare('UPDATE telegram_subscriptions SET lease_token=\'\',lease_until=0 WHERE lease_token=?').bind(lease).run();
  return {sent};
}
const BOT_ALIASES=new Map([
  ['🗳 Голосовать','/code'],['🔑 Мой код','/code'],['📊 Мой прогресс','/progress'],['ℹ️ О премии','/about'],
  ['🔔 Сообщить об открытии','/notify'],['🔕 Не уведомлять','/unnotify'],['⚙️ Организатор','/admin'],
  ['📊 Статистика','/stats'],['🏆 Результаты','/results'],['🟢 Открыть голосование','/open'],['🔴 Закрыть голосование','/close'],['↩️ Назад','/menu']
]);
async function telegramWebhook(request,env,ctx){
  const done=()=>new Response('OK',{status:200});
  if(request.method!=='POST'||!telegramConfigured(env))return new Response('Not found',{status:404});
  if(!await equalText(request.headers.get('X-Telegram-Bot-Api-Secret-Token'),await tgWebhookSecret(env)))return new Response('Forbidden',{status:403});
  let update;
  try{const raw=await request.text();if(raw.length>64000)return done();update=JSON.parse(raw);}catch{return done();}
  const m=update?.message;
  if(!m||typeof m.text!=='string'||!Number.isSafeInteger(m.chat?.id)||!Number.isSafeInteger(m.from?.id)||m.from.is_bot)return done();
  const parts=m.text.trim().split(/\s+/),cmd=BOT_ALIASES.get(m.text.trim())||parts[0].split('@')[0].toLowerCase(),args=parts.slice(1);
  try{
    if(m.chat.type!=='private'){
      if(cmd==='/chatid')await tgSend(env,m.chat.id,'ID этого чата: '+m.chat.id+'.');
      return done();
    }
    if(m.chat.id!==m.from.id||m.from.id<=0)return done();
    await ensureBotSchema(env.DB);
    background(ctx,ensureBotPresentation(env));
    if(await handleBotAdmin(env,m,cmd,args,ctx))return done();
    if(cmd==='/about'||cmd==='/help'){await showBotAbout(env,m);return done();}
    if(cmd==='/menu'){await showBotMenu(env,m,await botIdentity(env,m.from.id));return done();}
    if(cmd==='/unnotify'){await unsubscribeFromOpening(env,m);return done();}
    if(cmd==='/chatid'||cmd==='/id'){await tgSend(env,m.chat.id,'Твой Telegram ID: <code>'+m.from.id+'</code>',undefined,'HTML');return done();}
    if(!['/start','/code','/link','/progress','/notify'].includes(cmd)){
      await tgSend(env,m.chat.id,'Нажми, чтобы посмотреть номинации.',voteKeyboard());return done();
    }
    const identity=await botIdentity(env,m.from.id);
    if(!identity.issued&&cmd==='/start'){
      const invite=hex(await tgHmac(env,'gym43:invite:'+identity.epoch)).slice(0,40);
      if(await equalText(args[0],invite)){
        const groups=allowedChats(env);
        if(groups.length){
          let member;
          try{member=await tgIsMember(env,groups,m.from.id);}catch{await tgSend(env,m.chat.id,'Не удалось проверить школьный чат. Попробуй позже или обратись к организатору.');return done();}
          if(!member){await tgSend(env,m.chat.id,'Этот аккаунт не найден в разрешённых школьных чатах. Обратись к организатору.');return done();}
        }
        await env.DB.prepare("INSERT OR IGNORE INTO codes(code) SELECT ? WHERE (SELECT COUNT(*) FROM codes)<? AND (SELECT value FROM settings WHERE key='tg_epoch')=?").bind(identity.hash,TELEGRAM_LIMIT,identity.epoch).run();
        identity.issued=await exists(env.DB,identity.hash);
        if(!identity.issued){await tgSend(env,m.chat.id,'Код не выдан: лимит достигнут или приглашение устарело. Обратись к организатору.');return done();}
      }
    }
    if(cmd==='/start'||cmd==='/link'){await showBotMenu(env,m,identity);return done();}
    if(!identity.issued){await requireSchoolInvite(env,m.chat.id);return done();}
    if(cmd==='/progress')await showBotProgress(env,m,identity);
    else if(cmd==='/notify')await subscribeToOpening(env,m,identity);
    else await showBotTicket(env,m,identity);
    return done();
  }catch{return new Response('Temporary failure',{status:503});}
}

// Telegram organizer access is granted only by an authenticated, expiring web link.
const TG_ADMIN_LINK_TTL_MS = 5 * 60 * 1000;
const TG_ADMIN_ACTION_TTL_MS = 90 * 1000;
const TG_ADMIN_CONFIRM_OPEN = '✅ Подтвердить открытие';
const TG_ADMIN_CONFIRM_CLOSE = '✅ Подтвердить закрытие';
const TG_ADMIN_NOW_SQL = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

function tgAdminParse(raw){
  if(typeof raw!=='string')return null;
  try{const value=JSON.parse(raw);return value&&typeof value==='object'&&!Array.isArray(value)?value:null;}catch{return null;}
}
function tgAdminEscape(value,max=240){
  return Array.from(String(value)).slice(0,max).join('').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function tgAdminKeyboard(){
  return {keyboard:[
    [{text:'📊 Статистика'},{text:'🏆 Результаты'}],
    [{text:'🟢 Открыть голосование'},{text:'🔴 Закрыть голосование'}],
    [{text:'↩️ Назад'}]
  ],resize_keyboard:true,is_persistent:true,input_field_placeholder:'Управление премией'};
}
function tgAdminConfirmKeyboard(open){
  return {keyboard:[[{text:open?TG_ADMIN_CONFIRM_OPEN:TG_ADMIN_CONFIRM_CLOSE}],[{text:'↩️ Назад'}]],resize_keyboard:true,is_persistent:true};
}
async function isTelegramAdmin(env,userId){
  if(!Number.isSafeInteger(userId)||userId<=0)return false;
  const owner=await getSetting(env.DB,'tg_admin_user_id');
  return typeof owner==='string'&&owner===String(userId);
}
async function createTelegramAdminLink(env){
  const me=await telegramCall(env,'getMe');
  if(!me||typeof me.username!=='string'||!/^[A-Za-z0-9_]{3,64}$/.test(me.username))throw Error('Не удалось получить имя бота. Проверь подключение Telegram.');
  const nonce=hex(crypto.getRandomValues(new Uint8Array(24)));
  const hash=hex(await digest(nonce));
  await putSetting(env.DB,'tg_admin_link',JSON.stringify({hash,expiresAt:Date.now()+TG_ADMIN_LINK_TTL_MS}));
  const link='https://t.me/'+me.username+'?start=admin_'+nonce;
  return {link,message:'Эта личная ссылка даст твоему Telegram-аккаунту доступ к управлению голосованием. Открой её только сам. Она действует 5 минут и сработает один раз.\n\n'+link};
}
async function revokeTelegramAdmin(env){
  await env.DB.batch(['tg_admin_user_id','tg_admin_link','tg_admin_action','organizer_pending'].map(key=>env.DB.prepare('DELETE FROM settings WHERE key=?').bind(key)));
  return {message:'Telegram-панель организатора отключена. Неподтверждённые ссылки и действия отменены.'};
}
async function tgAdminClaim(env,m,payload){
  const fail=()=>tgSend(env,m.chat.id,'Ссылка подключения недействительна или уже истекла. Создай новую в панели организатора на сайте.',botMenu());
  if(!/^admin_[a-f0-9]{48}$/.test(payload)){await fail();return;}
  const raw=await getSetting(env.DB,'tg_admin_link');
  const pending=tgAdminParse(raw);
  if(!pending||typeof pending.hash!=='string'||!/^[a-f0-9]{64}$/.test(pending.hash)||!Number.isFinite(pending.expiresAt)||pending.expiresAt<=Date.now()){await fail();return;}
  if(hex(await digest(payload.slice(6)))!==pending.hash){await fail();return;}
  const owner=String(m.from.id);
  // The token guard is repeated in SQL so concurrent claims cannot both win.
  const match="EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_link' AND value=? AND json_extract(value,'$.expiresAt')>"+TG_ADMIN_NOW_SQL+")";
  const result=await env.DB.batch([
    env.DB.prepare("INSERT INTO settings(key,value) SELECT 'tg_admin_user_id',? WHERE "+match+" ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(owner,raw),
    env.DB.prepare("DELETE FROM settings WHERE key='tg_admin_action' AND "+match+" AND EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_user_id' AND value=?)").bind(raw,owner),
    env.DB.prepare("DELETE FROM settings WHERE key='tg_admin_link' AND value=?").bind(raw)
  ]);
  if(Number(result[0]?.meta?.changes)!==1){await fail();return;}
  await tgSend(env,m.chat.id,'<b>Панель организатора подключена</b>\n\nТеперь здесь доступны статистика, результаты и управление голосованием. Открытие и закрытие всегда требуют подтверждения.',tgAdminKeyboard());
}
async function tgAdminCancelAction(env,userId){
  await env.DB.prepare("DELETE FROM settings WHERE key='tg_admin_action' AND json_extract(value,'$.owner')=?").bind(String(userId)).run();
}
async function tgAdminShowStats(env,chatId){
  const [issued,participants,votes,subscription]=await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM codes'),
    env.DB.prepare('SELECT COUNT(DISTINCT code) AS n FROM election_used_codes WHERE edition=?').bind(EDITION),
    env.DB.prepare('SELECT COALESCE(SUM(votes),0) AS n FROM election_vote_counts WHERE edition=?').bind(EDITION),
    env.DB.prepare("SELECT COUNT(*) AS n FROM telegram_subscriptions WHERE edition=? AND epoch=(SELECT value FROM settings WHERE key='tg_epoch')").bind(EDITION)
  ]);
  const n=result=>Number(result.results?.[0]?.n)||0;
  await tgSend(env,chatId,[
    '<b>Статистика премии</b>',
    '',
    'Голосование: '+(await isOpen(env.DB)?'открыто':'закрыто'),
    'Выдано кодов: '+n(issued),
    'Участников с принятым голосом: '+n(participants),
    'Всего принятых голосов: '+n(votes),
    'Подписались на уведомление: '+n(subscription),
    'Заполнено номинаций: '+CATEGORIES.filter(c=>c[2].length>0).length+' из '+CATEGORIES.length
  ].join('\n'),tgAdminKeyboard());
}
async function tgAdminShowResults(env,chatId){
  const rows=await env.DB.prepare('SELECT category,candidate,votes FROM election_vote_counts WHERE edition=?').bind(EDITION).all();
  const counts=new Map(rows.results.map(row=>[row.category+':'+row.candidate,Number(row.votes)||0]));
  const lines=['<b>Результаты премии</b>','Текущие итоги доступны только организатору.'];
  CATEGORIES.forEach((category,i)=>{
    lines.push('\n<b>'+tgAdminEscape(category[0],120)+'</b>');
    if(!category[2].length)lines.push('Номинанты пока не добавлены.');
    else category[2].forEach((name,j)=>lines.push('• '+tgAdminEscape(name)+' · '+(counts.get(i+':'+storedCandidate(i,j))||0)));
  });
  const chunks=[];let chunk='';
  for(const line of lines){
    if(chunk.length+line.length+1>3700){chunks.push(chunk);chunk='';}
    chunk+=(chunk?'\n':'')+line;
  }
  if(chunk)chunks.push(chunk);
  // Keep very large future rosters within one Worker's external-request budget.
  const shown=chunks.slice(0,8);
  if(chunks.length>shown.length)shown[shown.length-1]+='\n\nПолный список результатов доступен в панели организатора на сайте.';
  for(let i=0;i<shown.length;i++)await tgSend(env,chatId,shown[i],i===shown.length-1?tgAdminKeyboard():undefined);
}
async function tgAdminRequestState(env,m,open){
  if(!Number.isSafeInteger(m.message_id)||m.message_id<=0){
    await tgSend(env,m.chat.id,'Не удалось подготовить подтверждение. Отправь команду ещё раз.',tgAdminKeyboard());return;
  }
  const before=await election(env.DB),current=before==='1';
  if(current===open){
    await tgAdminCancelAction(env,m.from.id);
    await tgSend(env,m.chat.id,open?'Голосование уже открыто.':'Голосование уже закрыто.',tgAdminKeyboard());return;
  }
  const action={owner:String(m.from.id),action:open?'open':'close',expiresAt:Date.now()+TG_ADMIN_ACTION_TTL_MS,requestMessageId:m.message_id,before,expectedOpen:current};
  await putSetting(env.DB,'tg_admin_action',JSON.stringify(action));
  const text=open?'<b>Открыть голосование?</b>\n\nУченики смогут отправлять голоса на сайте. Подписавшимся на уведомление начнут приходить сообщения об открытии.':'<b>Закрыть голосование?</b>\n\nНовые голоса перестанут приниматься. Все уже принятые голоса сохранятся.';
  await tgSend(env,m.chat.id,text+'\n\nПодтверждение действует 90 секунд.',tgAdminConfirmKeyboard(open));
}
async function tgAdminConfirmState(env,m,open,ctx){
  const raw=await getSetting(env.DB,'tg_admin_action');
  const pending=tgAdminParse(raw);
  const owner=String(m.from.id);
  if(!pending||pending.owner!==owner||pending.action!==(open?'open':'close')||pending.expectedOpen!==!open||!Number.isFinite(pending.expiresAt)||pending.expiresAt<=Date.now()||!Number.isSafeInteger(pending.requestMessageId)||!Number.isSafeInteger(m.message_id)||m.message_id<=pending.requestMessageId){
    await tgSend(env,m.chat.id,'Подтверждение устарело или действие уже выполнено. Начни действие заново в панели организатора.',tgAdminKeyboard());return;
  }
  const target=open?'1':'ended',expected=pending.before??(pending.expectedOpen?'1':'0');
  // State change and one-time consumption are one transaction. Recheck owner in SQL.
  const result=await env.DB.batch([
    env.DB.prepare("INSERT INTO settings(key,value) SELECT 'open',? WHERE EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_action' AND value=? AND json_extract(value,'$.expiresAt')>"+TG_ADMIN_NOW_SQL+") AND EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_user_id' AND value=?) AND COALESCE((SELECT value FROM settings WHERE key='open'),'0')=? ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(target,raw,owner,expected),
    env.DB.prepare("DELETE FROM settings WHERE key='organizer_pending' AND EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_action' AND value=?)").bind(raw),
    env.DB.prepare("DELETE FROM settings WHERE key='tg_admin_action' AND value=? AND EXISTS (SELECT 1 FROM settings WHERE key='tg_admin_user_id' AND value=?)").bind(raw,owner)
  ]);
  if(Number(result[0]?.meta?.changes)!==1){
    await tgSend(env,m.chat.id,'Состояние голосования изменилось. Начни действие заново в панели организатора.',tgAdminKeyboard());return;
  }
  if(open){
    const delivery=drainNotifications(env).catch(()=>{});
    if(ctx&&typeof ctx.waitUntil==='function')ctx.waitUntil(delivery);else await delivery;
  }
  await tgSend(env,m.chat.id,open?'<b>Голосование открыто</b>\n\nУченики могут отправлять голоса на сайте.':'<b>Голосование закрыто</b>\n\nНовые голоса больше не принимаются. Все принятые голоса сохранены.',tgAdminKeyboard());
}
async function handleBotAdmin(env,m,cmd,args,ctx){
  const privateMessage=m?.chat?.type==='private'&&Number.isSafeInteger(m.chat.id)&&m.chat.id>0&&Number.isSafeInteger(m.from?.id)&&m.from.id===m.chat.id&&!m.from.is_bot;
  const argument=Array.isArray(args)?String(args[0]||''):typeof args==='string'?args.trim().split(/\s+/)[0]:'';
  const text=typeof m?.text==='string'?m.text.trim():'';
  const confirmOpen=text===TG_ADMIN_CONFIRM_OPEN||cmd==='/confirm_open';
  const confirmClose=text===TG_ADMIN_CONFIRM_CLOSE||cmd==='/confirm_close';
  if(cmd==='/start'&&argument.startsWith('admin_')){
    if(privateMessage)await tgAdminClaim(env,m,argument);
    return true;
  }
  if(text==='↩️ Назад')cmd='/cancel';
  const recognized=['/admin','/stats','/results','/open','/close','/cancel'].includes(cmd)||confirmOpen||confirmClose;
  if(!recognized)return false;
  if(!privateMessage)return true;
  if(!await isTelegramAdmin(env,m.from.id)){
    await tgSend(env,m.chat.id,'Эта команда доступна только организатору.',botMenu());return true;
  }
  if(confirmOpen||confirmClose){await tgAdminConfirmState(env,m,confirmOpen,ctx);return true;}
  if(cmd==='/cancel'){
    await tgAdminCancelAction(env,m.from.id);
    await tgSend(env,m.chat.id,'Неподтверждённое действие отменено. Главное меню.',botMenu());return true;
  }
  if(cmd==='/admin'){
    await tgAdminCancelAction(env,m.from.id);
    const info=await organizerReport(env.DB);
    await tgSend(env,m.chat.id,'<b>Панель организатора</b>\n\nПроголосовали: '+info.participants+'\nГолосов: '+info.votes+'\nБилетов: '+info.issued,{inline_keyboard:[[{text:'Управлять премией',web_app:{url:MINI_URL+'&panel=1'}}]]});return true;
  }
  if(cmd==='/stats'){await tgAdminShowStats(env,m.chat.id);return true;}
  if(cmd==='/results'){await tgAdminShowResults(env,m.chat.id);return true;}
  await tgAdminRequestState(env,m,cmd==='/open');return true;
}

function validCategory(i){return Number.isInteger(i)&&i>=0&&i<CATEGORIES.length;}
export default {
  async scheduled(controller,env,ctx){
    if(!telegramConfigured(env))return;
    await ensureBotSchema(env.DB);
    await putSetting(env.DB,'tg_cron_last_at',Date.now());
    await ensureBotPresentation(env);
    await drainNotifications(env);
  },
  async fetch(request,env,ctx){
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
      if(path==='/telegram/webhook')return await telegramWebhook(request,env,ctx);
      if(request.method==='GET'&&path==='/admin'){
        return new Response(ADMIN_HTML,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}});
      }
      if(request.method==='GET'&&path==='/health'){
        const r=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('codes','used_codes','vote_counts','settings','election_used_codes','election_vote_counts') ORDER BY name").all();
        return reply({ok:r.results.length===6,version:VERSION,edition:EDITION,revision:await catalogueRevision(),tables:r.results.map(x=>x.name),bot:{version:BOT_VERSION,profileReady:await getSetting(env.DB,'tg_presentation_version')===BOT_VERSION,schedulerLastRun:await getSetting(env.DB,'tg_cron_last_at')}});
      }
      if(request.method==='GET'&&path==='/api/clock'){
        return reply(clockInfo(await election(env.DB)));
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
      if(path==='/api/organizer')return await organizerAPI(env,ctx,body,reply,error);
      if(path.startsWith('/api/admin/')){
        if(origin&&origin!==url.origin)return error('Недопустимый источник',403);
        if(!await adminOK(request,env))return error('Неверный секрет организатора',401);
        const action=path.slice('/api/admin/'.length);
        if(action==='init'){
          await db.batch(schema.map(sql=>db.prepare(sql)));
          return reply({message:'База настроена. Существующие голоса не изменены.'});
        }
        if(action==='telegram-admin')return reply(await createTelegramAdminLink(env));
        if(action==='telegram-admin-revoke')return reply(await revokeTelegramAdmin(env));
        if(action==='telegram-profile'){
          const configError=telegramConfigError(env);if(configError)return error(configError,400);
          await ensureBotPresentation(env);
          const ready=await getSetting(db,'tg_presentation_version')===BOT_VERSION;
          return reply({message:ready?'Меню и описание бота обновлены. Открой бота и отправь /start.':'Telegram пока не принял обновление. Попробуй чуть позже.'},ready?200:503);
        }
        if(action==='telegram'){
          try{return reply(await telegramSetup(env,url.origin));}
          catch(e){return error(e.message==='Telegram API unavailable'||e.telegramStatus?'Telegram API: проверь токен, доступность Telegram и права бота.':String(e.message).slice(0,250),400);}
        }
        if(action==='reset'){
          if(body.confirm!=='RESET')return error('Подтверждение обязательно',400);
          if(!['0','ended'].includes(await election(db)))return error('Отмени запланированный старт или закрой голосование.',423);
          const fresh=hex(crypto.getRandomValues(new Uint8Array(16)));
          await db.batch([
            db.prepare("UPDATE settings SET value=CASE WHEN value IN ('0','ended') THEN '0' ELSE NULL END WHERE key='open'"),
            db.prepare("DELETE FROM settings WHERE key IN ('tg_admin_action','organizer_pending')"),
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
          await db.batch([
            db.prepare("INSERT INTO settings(key,value) VALUES ('open',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(body.open?'1':'ended'),
            db.prepare("DELETE FROM settings WHERE key IN ('tg_admin_action','organizer_pending')")
          ]);
          if(body.open)background(ctx,drainNotifications(env));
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
          await election(db);
          const [rows,issued,participants,state]=await db.batch([
            db.prepare('SELECT category,candidate,votes FROM election_vote_counts WHERE edition=?').bind(EDITION),
            db.prepare('SELECT COUNT(*) AS n FROM codes'),
            db.prepare('SELECT COUNT(DISTINCT code) AS n FROM election_used_codes WHERE edition=?').bind(EDITION),
            db.prepare("SELECT value FROM settings WHERE key='open'")
          ]);
          const counts=new Map(rows.results.map(x=>[x.category+':'+x.candidate,x.votes]));
          return reply({edition:EDITION,open:state.results[0]?.value==='1',issued:issued.results[0].n,participants:participants.results[0].n,categories:CATEGORIES.map((c,i)=>({name:c[0],candidates:c[2].map((name,j)=>({name,votes:counts.get(i+':'+storedCandidate(i,j))||0}))}))});
        }
        return error('Маршрут не найден',404);
      }
      if(path!=='/api/status'&&path!=='/api/vote')return error('Маршрут не найден',404);
      let code;
      if('initData' in body){
        const id=await miniUser(env,body.initData);
        if(!id)return error('Открой премию заново через бота.',401);
        const identity=await botIdentity(env,id);
        if(!identity.issued)return error('Для голосования открой приглашение из школьного чата.',403);
        code=identity.hash;
      }else code=await hashCode(body.code);
      if(!code||!await exists(db,code))return error('Код не найден. Проверьте его.',403);
      if(path==='/api/status')return reply({edition:EDITION,revision:await catalogueRevision(),used:await used(db,code),open:await isOpen(db)});
      if(body.revision!==await catalogueRevision())return reply({error:'Список участников обновился. Обнови список и выбери заново.',code:'catalog_changed'},412);
      const {category,candidate,edition}=body;
      if(edition!==EDITION||!validCategory(category)||!Number.isInteger(candidate)||candidate<0||candidate>=CATEGORIES[category][2].length)return error('Некорректный выбор. Обновите страницу.',400);
      if(!await isOpen(db))return error('Голосование закрыто.',423);
      try{
        await db.batch([
          db.prepare("INSERT INTO election_used_codes(edition,code,category) VALUES (?,CASE WHEN (SELECT value FROM settings WHERE key='open')='1' THEN ? ELSE NULL END,?)").bind(EDITION,code,category),
          db.prepare('INSERT INTO election_vote_counts(edition,category,candidate,votes) VALUES (?,?,?,1) ON CONFLICT(edition,category,candidate) DO UPDATE SET votes=votes+1').bind(EDITION,category,storedCandidate(category,candidate))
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

