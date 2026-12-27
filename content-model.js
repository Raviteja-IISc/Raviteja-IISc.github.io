/* Public content schema and safe import/export helpers. */
(function (global) {
 'use strict';
 const f=(key,label,type='text',options=[])=>({key,label,type,options});
 const status=f('status','Status','select',['Published','In progress','Planned','Hidden']);
 const title=f('title','Title'),category=f('category','Category'),description=f('description','Description','textarea'),link=f('link','Link (HTTPS or a local page)','url'),linkLabel=f('linkLabel','Link button text'),image=f('image','Image (HTTPS or relative path in images/)','image');
 const common=[title,category,description,link,linkLabel,image];
 const sections=[
  {key:'profile',label:'Profile & homepage',fields:[f('name','Display name'),f('fullName','Full name'),f('initials','Logo initials'),f('tagline','Professional tagline'),f('location','Location and specialty line'),f('headline','Headline'),f('accentHeadline','Accent headline'),f('bio','Biography','textarea'),f('role','Current role'),f('portrait','Portrait image','image'),f('portraitAlt','Portrait description'),f('resumeSummary','Résumé headline'),f('contactTitle','Contact heading'),f('contactDescription','Contact description','textarea')]},
  {key:'links',label:'Social & contact links',fields:[f('email','Email address','email'),f('linkedin','LinkedIn','url'),f('github','GitHub','url'),f('instagram','Instagram','url'),f('engineeringYoutube','Engineering YouTube','url'),f('yogaYoutube','Yoga YouTube','url'),f('company','RS Power Solutions / company website','url')]},
  {key:'extraLinks',label:'Other links',item:'link',fields:[f('label','Name'),f('url','URL','url')]},
  {key:'credentials',label:'Homepage highlights',item:'highlight',fields:[f('value','Value or short title'),f('label','Description')]},
  {key:'pageCopy',label:'Page headings',fields:[f('engineeringTitle','Engineering page heading'),f('engineeringDescription','Engineering page introduction','textarea'),f('booksTitle','Books page heading'),f('booksDescription','Books page introduction','textarea'),f('yogaTitle','Yoga page heading'),f('yogaDescription','Yoga page introduction','textarea'),f('coursesTitle','Courses page heading'),f('coursesDescription','Courses page introduction','textarea'),f('articlesTitle','Articles page heading'),f('articlesDescription','Articles page introduction','textarea')]},
  {key:'homeFocus',label:'Homepage focus cards',item:'card',fields:[title,category,description,link,linkLabel]},
  {key:'courses',label:'Courses',item:'course',fields:[title,category,status,description,f('instructors','Instructor names'),f('details','Course length / details'),link,linkLabel,image]},
  {key:'books',label:'Books',item:'book',fields:[title,f('genre','Genre'),status,description,f('author','Author / credit'),f('tagline','Tagline'),link,linkLabel,image,f('workbookTitle','Companion workbook title'),f('workbookDescription','Workbook description','textarea'),f('workbookLink','Online workbook link','url'),f('workbookPdf','Printable workbook PDF link','url')]},
  {key:'projects',label:'Engineering projects',item:'project',fields:[title,category,f('filters','Filter categories (comma separated)'),description,link,linkLabel,image]},
  {key:'articles',label:'Articles & blogs',item:'article',fields:common},
  {key:'yogaResources',label:'Yoga resources',item:'resource',fields:common},
  {key:'experience',label:'Work experience',item:'position',fields:[f('company','Company'),f('role','Job title'),f('location','Location'),f('dates','Dates'),f('summary','Homepage summary','textarea'),f('highlights','Résumé highlights (one per line)','textarea')]},
  {key:'education',label:'Education',item:'qualification',fields:[f('institution','Institution'),f('degree','Degree'),f('dates','Dates')]},
  {key:'skillGroups',label:'Technical skills',item:'skill group',fields:[title,f('items','Skills (one per line)','textarea')]},
  {key:'publications',label:'Research publications',item:'publication',fields:[title,description,link,linkLabel]},
  {key:'certifications',label:'Certifications',item:'certification',fields:[title,description]}
 ];
 function safeLink(v){
  if(typeof v!=='string'||!v.trim())return '';
  const x=v.trim();
  if(/^https:\/\//i.test(x)){
   try {const u=new URL(x);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}
  }
  // Only simple local paths / fragments. No traversal, executable schemes or protocol-relative URLs.
  if(/^(?:[a-zA-Z0-9_.-]+\/)*[a-zA-Z0-9_.-]+(?:#[a-zA-Z0-9_.-]+)?$/.test(x)&&!x.split('/').some(part=>part==='..'||part==='.'))return x;
  if(/^#[a-zA-Z0-9_.-]+$/.test(x))return x;
  return '';
 }
 function safeImage(v){const s=safeLink(v);return s&&(/^https:\/\//i.test(s)||/^images\/[a-zA-Z0-9_./-]+\.(?:jpe?g|png|webp|gif|avif)$/i.test(s))?s:'';}
 function validEmail(v){return typeof v==='string'&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v)&&!/[?&#;]/.test(v);}
 function blank(section){return Object.fromEntries(section.fields.map(field=>[field.key,field.type==='select'?(field.options.includes('Planned')?'Planned':field.options[0]):'']));}
 function normalize(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Expected the portfolio content object.');
  const out={};
  for(const s of sections){
   if(!(s.key in input))throw Error('Content file is missing the '+s.label+' section.');
   const block=input[s.key];
   function row(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid entry in '+s.label+'.');
    const rec={};
    for(const fld of s.fields){
     const v=raw[fld.key]??'';
     if(typeof v!=='string')throw Error(s.label+': '+fld.label+' must be text.');
     if(v.length>15000)throw Error(s.label+': '+fld.label+' is too long.');
     rec[fld.key]=v;
    }
    return rec;
   }
   if(s.item){if(!Array.isArray(block)||block.length>300)throw Error('Invalid list in '+s.label+'.');out[s.key]=block.map(row);}
   else out[s.key]=row(block);
  }
  return out;
 }
 function errors(content){
  const problems=[];
  for(const s of sections){
   const rows=s.item?content[s.key]:[content[s.key]];
   rows.forEach((r,index)=>{
    const label=s.label+(s.item?' · '+(index+1):'');
    if(s.item){const key=s.fields[0].key;if(!r[key].trim())problems.push(label+': '+s.fields[0].label+' is required.');}
    for(const fld of s.fields){
     const v=r[fld.key].trim();if(!v)continue;
     if(fld.type==='url'&&!safeLink(v))problems.push(label+': '+fld.label+' must be HTTPS or a safe relative link.');
     if(fld.type==='image'&&!safeImage(v))problems.push(label+': image must use HTTPS or an images/ path.');
     if(fld.type==='email'&&!validEmail(v))problems.push(label+': enter a valid email.');
     if(fld.type==='select'&&!fld.options.includes(v))problems.push(label+': choose a valid '+fld.label+'.');
    }
    if(s.key==='courses'&&r.status==='Published'&&!safeLink(r.link))problems.push(label+': a published course needs a valid link.');
    if((s.key==='courses'||s.key==='books')&&!r.status)problems.push(label+': choose a status.');
   });
  }
  if(!content.profile.name.trim()||!content.profile.fullName.trim()||!content.profile.headline.trim())problems.push('Profile: name, full name and headline are required.');
  return problems;
 }
 function serialize(content){return 'window.PORTFOLIO_CONTENT = '+JSON.stringify(normalize(content),null,2)+';\n';}
 function parse(text){
  if(typeof text!=='string'||text.length>2e6)throw Error('Choose a content.js file under 2 MB.');
  const match=text.replace(/^\uFEFF/,'').trim().match(/^window\.PORTFOLIO_CONTENT\s*=\s*([\s\S]+);$/);
  const raw=match?match[1]:text;
  let parsed;try{parsed=JSON.parse(raw);}catch{throw Error('Not a valid portfolio content.js or JSON file.');}
  return normalize(parsed);
 }
 global.PortfolioModel={sections,safeLink,safeImage,validEmail,blank,normalize,errors,serialize,parse};
})(typeof window!=='undefined'?window:globalThis);
