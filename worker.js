const CATEGORIES = [
  [
    "Король 10-го класса",
    "Кого из десятиклассников ты видишь с короной?",
    [
      "Миша К.",
      "Даня А.",
      "Артём В."
    ]
  ],
  [
    "Королева 10-го класса",
    "Кому из десятиклассниц достанется корона?",
    [
      "Лера Б.",
      "Вика С.",
      "Аня М."
    ]
  ],
  [
    "Пара года 10-го класса",
    "Кого из десятиклассников выбираешь парой года?",
    [
      "Лера и Миша",
      "Вика и Даня",
      "Аня и Артём"
    ]
  ],
  [
    "Король 11-го класса",
    "Кого из одиннадцатиклассников ты видишь с короной?",
    [
      "Матвей С.",
      "Глеб Н.",
      "Ваня Р."
    ]
  ],
  [
    "Королева 11-го класса",
    "Кому из одиннадцатиклассниц достанется корона?",
    [
      "Даша К.",
      "Арина М.",
      "Соня В."
    ]
  ],
  [
    "Пара года 11-го класса",
    "Кого из одиннадцатиклассников выбираешь парой года?",
    [
      "Даша и Матвей",
      "Арина и Глеб",
      "Соня и Ваня"
    ]
  ],
  [
    "Душа компании",
    "Кто умеет собрать всех вместе и поднять настроение?",
    [
      "Миша К. · 10 класс",
      "Соня В. · 11 класс",
      "Лера Б. · 10 класс"
    ]
  ],
  [
    "Дуэт года",
    "Кто лучше всех выступает вместе?",
    [
      "Аня и Вика · 10 класс",
      "Глеб и Ваня · 11 класс",
      "Лера и Соня · 10 и 11 классы"
    ]
  ],
  [
    "Икона стиля",
    "Чей стиль ты узнаешь с первого взгляда?",
    [
      "Артём В. · 10 класс",
      "Даша К. · 11 класс",
      "Матвей С. · 11 класс"
    ]
  ]
];
const ADMIN_HTML = "<!doctype html><html lang=\"ru\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Гимназия 43 · Управление</title><style>body{background:#151312;color:#fff4e3;font:16px/1.5 system-ui;max-width:760px;margin:36px auto;padding:0 18px}button,input,textarea{font:inherit;padding:12px;border:1px solid #76503a;border-radius:6px;margin:4px}button{background:#ff985c;color:#21120c;font-weight:700;cursor:pointer}input,textarea{background:#211915;color:white}#token{width:min(90%,420px)}textarea{width:95%;min-height:180px}pre{white-space:pre-wrap;overflow-wrap:anywhere}h1{font-size:28px}</style><h1>Гимназия 43 · Управление голосованием</h1><p>Введите секрет ADMIN_TOKEN из настроек Worker. Он не сохраняется в браузере.</p><input id=\"token\" type=\"password\" placeholder=\"Секрет организатора\" autocomplete=\"off\"><div><button id=\"init\">Настроить базу</button><button id=\"open\">Открыть</button><button id=\"close\">Закрыть</button><button id=\"results\">Результаты</button></div><h2>Коды</h2><input id=\"n\" type=\"number\" min=\"1\" max=\"220\" value=\"2\"><button id=\"generate\">Создать коды</button><p>Сохраните выданные коды сразу. Они не показываются повторно. Раздавайте их случайно, без списка имён.</p><textarea id=\"codes\" readonly placeholder=\"Здесь появятся коды\"></textarea><button id=\"save\">Скачать TXT</button><pre id=\"out\" role=\"status\"></pre><script>\nconst $=s=>document.getElementById(s);\nlet busy=false;\nasync function call(action,body={}){if(busy)return;busy=true;document.querySelectorAll('button').forEach(b=>b.disabled=true);$('out').textContent='Запрос…';try{const r=await fetch('/api/admin/'+action,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+$('token').value},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||'Ошибка');if(d.codes){$('codes').value=d.codes.join('\\n');$('out').textContent='Создано кодов: '+d.codes.length;}else if(d.categories){$('out').textContent='Голосование: '+(d.open?'открыто':'закрыто')+'\\nВыдано кодов: '+d.issued+'\\nПроголосовало хотя бы раз: '+d.participants+'\\n\\n'+d.categories.map(c=>c.name+'\\n'+c.candidates.map(x=>x.name+': '+x.votes).join('\\n')).join('\\n\\n');}else{$('out').textContent=d.message||'Готово';}}catch(e){$('out').textContent=e.message;}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);}}\n$('init').onclick=()=>call('init');$('open').onclick=()=>call('state',{open:true});$('close').onclick=()=>call('state',{open:false});$('results').onclick=()=>call('results');$('generate').onclick=()=>{if($('codes').value&&!confirm('Предыдущие коды сохранены?'))return;call('codes',{count:Number($('n').value)});};$('save').onclick=()=>{if(!$('codes').value)return;const u=URL.createObjectURL(new Blob([$('codes').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='gym43-private-codes.txt';a.click();URL.revokeObjectURL(u);};</script></html>";

const EDITION = 'dec25-v2';
const SITE = 'https://yeggork2.github.io';
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const schema = [
  'CREATE TABLE IF NOT EXISTS codes (code TEXT PRIMARY KEY NOT NULL)',
  'CREATE TABLE IF NOT EXISTS used_codes (code TEXT NOT NULL REFERENCES codes(code), category INTEGER NOT NULL, PRIMARY KEY (code, category))',
  'CREATE TABLE IF NOT EXISTS vote_counts (category INTEGER NOT NULL, candidate INTEGER NOT NULL, votes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(category,candidate))',
  'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
  "INSERT OR IGNORE INTO settings(key,value) VALUES ('open','0')"
];
function json(data,status=200,origin=''){
  const headers={'Cache-Control':'no-store','Content-Type':'application/json;charset=utf-8','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(origin===SITE){headers['Access-Control-Allow-Origin']=SITE;headers['Access-Control-Allow-Methods']='GET, POST, OPTIONS';headers['Access-Control-Allow-Headers']='Content-Type';}
  return new Response(JSON.stringify(data),{status,headers});
}
async function digest(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));}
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
  const r=await db.prepare('SELECT category FROM used_codes WHERE code=? ORDER BY category').bind(code).all();
  return r.results.map(x=>x.category);
}
async function exists(db,code){
  return !!(await db.prepare('SELECT 1 AS ok FROM codes WHERE code=?').bind(code).first());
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
      if(request.method==='GET'&&path==='/admin'){
        return new Response(ADMIN_HTML,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'}});
      }
      if(request.method==='GET'&&path==='/health'){
        const r=await env.DB.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('codes','used_codes','vote_counts','settings') ORDER BY name").all();
        return reply({ok:r.results.length===4,tables:r.results.map(x=>x.name)});
      }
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
            db.prepare('SELECT category,candidate,votes FROM vote_counts'),
            db.prepare('SELECT COUNT(*) AS n FROM codes'),
            db.prepare('SELECT COUNT(DISTINCT code) AS n FROM used_codes'),
            db.prepare("SELECT value FROM settings WHERE key='open'")
          ]);
          const counts=new Map(rows.results.map(x=>[x.category+':'+x.candidate,x.votes]));
          return reply({open:state.results[0]?.value==='1',issued:issued.results[0].n,participants:participants.results[0].n,categories:CATEGORIES.map((c,i)=>({name:c[0],candidates:c[2].map((name,j)=>({name,votes:counts.get(i+':'+j)||0}))}))});
        }
        return error('Маршрут не найден',404);
      }
      if(path!=='/api/status'&&path!=='/api/vote')return error('Маршрут не найден',404);
      const code=await hashCode(body.code);
      if(!code||!await exists(db,code))return error('Код не найден. Проверьте его.',403);
      if(path==='/api/status')return reply({used:await used(db,code),open:await isOpen(db)});
      const {category,candidate,edition}=body;
      if(edition!==EDITION||!validCategory(category)||!Number.isInteger(candidate)||candidate<0||candidate>=CATEGORIES[category][2].length)return error('Некорректный выбор. Обновите страницу.',400);
      if(!await isOpen(db))return error('Голосование закрыто.',423);
      try{
        await db.batch([
          db.prepare("INSERT INTO used_codes(code,category) VALUES (CASE WHEN (SELECT value FROM settings WHERE key='open')='1' THEN ? ELSE NULL END,?)").bind(code,category),
          db.prepare('INSERT INTO vote_counts(category,candidate,votes) VALUES (?,?,1) ON CONFLICT(category,candidate) DO UPDATE SET votes=votes+1').bind(category,candidate)
        ]);
      }catch(e){
        if(!await isOpen(db))return error('Голосование закрыто.',423);
        if(await db.prepare('SELECT 1 AS ok FROM used_codes WHERE code=? AND category=?').bind(code,category).first())return error('В этой номинации голос уже принят.',409);
        throw e;
      }
      return reply({saved:true});
    }catch{
      return error('Ошибка сервера. Проверьте базу и повторите запрос.',500);
    }
  }
};
