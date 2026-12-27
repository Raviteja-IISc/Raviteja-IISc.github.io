(function(){
'use strict';
const M=window.PortfolioModel;
let d;
try{d=M.normalize(window.PORTFOLIO_CONTENT);}catch(err){console.error('Portfolio content could not be loaded:',err);return;}
const q=s=>document.querySelector(s);
function e(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null)n.textContent=String(text);return n;}
function append(node,...kids){kids.flat().filter(Boolean).forEach(child=>node.append(child));return node;}
const frag=(...kids)=>append(document.createDocumentFragment(),...kids);
const p=t=>e('p','',t), h=(n,t)=>e('h'+n,'',t), eyebrow=t=>e('span','eyebrow',t);
function a(label,url,cls=''){const safe=M.safeLink(url);if(!safe)return null;const node=e('a',cls,label);node.setAttribute('href',safe);return node;}
function emailLink(label,email,cls=''){if(!M.validEmail(email))return null;const node=e('a',cls,label);node.href='mailto:'+email;return node;}
const btn=(label,url,kind='secondary')=>a(label,url,'button '+kind);
function imageNode(url,alt,cls=''){const src=M.safeImage(url);if(!src)return null;const img=e('img',cls);img.setAttribute('src',src);img.alt=alt||'';img.loading='lazy';return img;}
const actions=(...nodes)=>append(e('div','actions'),nodes);
const wrap=(...kids)=>append(e('div','container'),kids);
const titleBlock=(label,title,sub)=>append(e('div','section-head'),append(e('div'),label?eyebrow(label):null,h(2,title)),sub?p(sub):null);
function section(label,title,sub,children,cls='',id=''){let s=e('section','section '+cls);if(id)s.id=id;return append(s,wrap(titleBlock(label,title,sub),children));}
function hero(label,title,desc){return append(e('section','page-hero'),wrap(eyebrow(label),h(1,title),p(desc)));}
function listText(s){return s.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);}
function card(item,{tag='',linkAllowed=true,extras=[]}={}){
 const art=e('article','card');const img=imageNode(item.image||'',item.title,'card-image');if(img)append(art,img);
 append(art,tag||item.category?e('span','category',tag||item.category):null,h(3,item.title),p(item.description),extras);
 if(linkAllowed)append(art,a((item.linkLabel||'Learn more')+' ↗',item.link));
 return art;
}
function cards(items,formatter=card){return append(e('div','cards'),items.map(x=>formatter(x)));}
function empty(text){return e('p','fineprint',text);}
function visible(items){return items.filter(x=>x.status!=='Hidden');}
function courseCard(x){
 const extras=[x.instructors?e('p','course-meta','Instructors: '+x.instructors):null,x.details?e('p','course-meta',x.details):null];
 const c=card(x,{tag:[x.status,x.category].filter(Boolean).join(' · '),linkAllowed:x.status==='Published',extras});
 if(x.status==='Published'&&!M.safeLink(x.link))append(c,e('p','fineprint','Course link coming soon.'));
 if(x.status!=='Published')append(c,e('p','fineprint',x.status==='In progress'?'In development':'Planned course'));
 return c;
}
function bookTile(x,i){
 const img=imageNode(x.image,x.title+' book cover','book-cover');
 if(img)return img;
 const tile=e('div','book-tile '+(i%2?'blue':''));append(tile,e('small','','Title illustration'),e('span','',x.title),e('small','',x.genre));return tile;
}
function bookCard(x,i){
 const c=append(e('article','book-card'),bookTile(x,i),append(e('div'),e('span','category',[x.status,x.genre].filter(Boolean).join(' · ')),h(3,x.title),p(x.description),x.author?e('p','course-meta',x.author):null,x.status==='Published'?a((x.linkLabel||'View book')+' ↗',x.link):null));
 return c;
}
function featuredBook(x){
 const artwork=imageNode(x.image,x.title+' book cover','feature-cover')||append(e('div','book-art'),e('small','',x.status==='Published'?'Title illustration':'Manuscript in progress'),e('strong','',x.title),x.tagline?e('div','ornament',x.tagline):null,e('small','',x.author||d.profile.name));
 return append(e('div','feature'),artwork,append(e('div'),eyebrow(x.status==='Published'?'Featured book':'Currently writing'),h(2,x.title),p(x.description),x.status==='Published'?btn((x.linkLabel||'View book')+' ↗',x.link):null,btn('See my bookshelf ↗','writing.html')));
}
function timeline(full=false){
 return append(e('div','timeline'),d.experience.map(x=>{const body=append(e('div'),h(3,full?x.company+' — '+x.role:x.company+' · '+x.location),p(full?x.location:x.role+' — '+x.summary));
 if(full)append(body,append(e('ul','list'),listText(x.highlights).map(t=>e('li','',t))));return append(e('article'),e('time','',x.dates),body);}));
}
function skillPanels(){return append(e('div','split'),d.skillGroups.map(group=>append(e('div','panel'),h(3,group.title),append(e('div','pills'),listText(group.items).map(t=>e('span','pill',t))))));}
function renderHome(){
 const u=d.profile;const portrait=append(e('figure','portrait'),append(e('div','portrait-frame'),imageNode(u.portrait,u.portraitAlt)||e('strong','portrait-initials',u.initials)),append(e('figcaption'),e('strong','',u.fullName),e('span','',u.role)));
 const heading=append(h(1,u.headline),'',e('br'),e('em','',u.accentHeadline));
 const hs=append(e('section','hero'),append(e('div'),eyebrow(u.location),heading,p(u.bio),actions(btn('Explore my work ↗','AIProjects.html','primary'),btn('View résumé','resume.html'))),portrait);hs.id='header';
 const highlights=append(e('div','credentials'),d.credentials.map(x=>append(e('div'),e('strong','',x.value),e('span','',x.label))));highlights.setAttribute('aria-label','Experience and credentials');
 const active=visible(d.books).find(x=>x.status==='In progress')||visible(d.books).find(x=>x.status==='Published');
 const available=visible(d.courses).find(x=>x.status==='Published'&&M.safeLink(x.link));
 const learning=[];
 if(available)learning.push(courseCard(available));else learning.push(card({title:'Explore my courses',description:d.pageCopy.coursesDescription,link:'courses.html',linkLabel:'View course catalog'},{tag:'Courses'}));
 if(d.links.company)learning.push(card({title:'RS Power Solutions',description:'A technology portfolio exploring power electronics, intelligent automation, IoT and solar engineering.',link:d.links.company,linkLabel:'Visit RS Power Solutions'},{tag:'Technology · exploration'}));
 if(d.articles.length)learning.push(card(d.articles[0],{tag:'Latest article'}));
 const learningSection=section('Learning and creating','Courses and resources.','',frag(append(e('div','cards'),learning),actions(btn('All courses ↗','courses.html'),btn('All articles ↗','articles.html'))));
 return frag(wrap(hs,highlights),section('Explore my work','Three worlds, one curiosity','',cards(d.homeFocus)),active?append(e('section','section compact'),wrap(featuredBook(active))):null,section('Professional journey','From circuits to systems.','',frag(timeline(),actions(btn('Full experience ↗','resume.html'))),'muted-section','about'),learningSection);
}
function renderCourses(){
 const list=visible(d.courses),pub=list.filter(x=>x.status==='Published'),upcoming=list.filter(x=>x.status!=='Published');
 return frag(hero('Courses',d.pageCopy.coursesTitle,d.pageCopy.coursesDescription),
 section('Published courses','Learn with us.','',pub.length?cards(pub,courseCard):empty('No published courses yet.'),'compact'),
 upcoming.length?section('In development','Upcoming courses.','Enrollment links will appear when the courses are published.',cards(upcoming,courseCard)):null,
 append(e('section','section compact'),wrap(append(e('div','contact-card'),h(3,'Explore free learning material'),p('Follow my engineering and yoga video channels.'),actions(btn('Engineering videos ↗',d.links.engineeringYoutube,'primary'),btn('Yoga videos ↗',d.links.yogaYoutube))))));
}
function workbookSection(x,i){
 const printable=btn('Download printable PDF',x.workbookPdf);
 if(printable&&M.safeLink(x.workbookPdf)&&!/^https:\/\//i.test(x.workbookPdf))printable.setAttribute('download','');
 const s=append(e('section','section compact'),wrap(append(e('div','contact-card'),eyebrow('Free companion workbook'),h(2,x.workbookTitle||x.title+' — Companion workbook'),p(x.workbookDescription||'Explore the workbook and put the book into practice.'),x.author?e('p','course-meta',x.author):null,actions(btn('Open free workbook ↗',x.workbookLink,'primary'),printable))));
 if(i===0)s.id='free-workbook';return s;
}
function renderBooks(){
 const list=visible(d.books),pub=list.filter(x=>x.status==='Published'),pending=list.filter(x=>x.status!=='Published');
 const draft=pending.find(x=>x.status==='In progress'),rest=pending.filter(x=>x!==draft);
 return frag(hero('Books & writing',d.pageCopy.booksTitle,d.pageCopy.booksDescription),
 list.filter(x=>M.safeLink(x.workbookLink)||M.safeLink(x.workbookPdf)).map(workbookSection),
 section('Published books','My bookshelf.','',pub.length?append(e('div','book-grid'),pub.map(bookCard)):empty('No published book listings yet.'),'compact'),
 draft?append(e('section','section compact'),wrap(featuredBook(draft))):null,
 rest.length?section('Future themes','More writing in development.','',cards(rest,x=>card(x,{tag:x.genre+' · '+x.status,linkAllowed:false}))):null);
}
function renderEngineering(){
 const labels=[...new Set(d.projects.flatMap(x=>x.filters.split(',').map(t=>t.trim()).filter(Boolean)))];
 const filterbar=e('div','filterbar');filterbar.setAttribute('aria-label','Filter projects');
 ['All',...labels].forEach((label,i)=>{const b=e('button','',label);b.dataset.filter=i===0?'all':'c'+(i-1);b.setAttribute('aria-pressed',i===0?'true':'false');append(filterbar,b);});
 const projectCards=cards(d.projects,x=>{const c=card(x);const cats=x.filters.split(',').map(v=>v.trim());c.dataset.category=labels.map((label,index)=>cats.includes(label)?'c'+index:'').filter(Boolean).join(' ');return c;});
 return frag(hero('Engineering portfolio',d.pageCopy.engineeringTitle,d.pageCopy.engineeringDescription),section('Capabilities & projects','Where I work and learn.','',frag(filterbar,projectCards,empty('Professional experience is summarized at a high level. Employer-owned designs and confidential data are not shared.')),'compact'),section('Technical skills','My technical stack.','',frag(skillPanels(),actions(btn('GitHub profile ↗',d.links.github,'primary'),btn('Engineering YouTube ↗',d.links.engineeringYoutube))),'muted-section'));
}
function renderYoga(){
 const courses=visible(d.courses).filter(x=>x.status==='Published'&&/yoga/i.test(x.category));
 return frag(hero('Yoga & wellbeing',d.pageCopy.yogaTitle,d.pageCopy.yogaDescription),section('Practice','Explore the foundations.','',cards(d.yogaResources)),courses.length?section('Yoga courses','Learn at your own pace.','',cards(courses,courseCard),'compact'):null,append(e('section','section muted-section'),wrap(append(e('div','contact-card'),h(3,'Yoga video library'),p('Explore the existing yoga video channel.'),actions(btn('Visit yoga YouTube ↗',d.links.yogaYoutube,'primary'),btn('All courses ↗','courses.html'))),empty('Educational content is not a substitute for individualized medical care. Choose practices appropriate to your health and abilities.'))));
}
function renderArticles(){return frag(hero('Articles & blogs',d.pageCopy.articlesTitle,d.pageCopy.articlesDescription),section('Reading list','Explore my writing.','',d.articles.length?cards(d.articles):empty('No articles added yet.'),'compact'));}
function renderResume(){
 const ed=append(e('section','panel'),h(2,'Education'),d.education.map(x=>append(e('div','resume-record'),h(3,x.institution),p(x.degree+' · '+x.dates))));
 const pubs=append(e('section','panel'),h(2,'Publications'),d.publications.map(x=>append(e('div','resume-record'),h(3,x.title),p(x.description),a((x.linkLabel||'View publication')+' ↗',x.link))),h(2,'Certifications'),d.certifications.map(x=>append(e('div','resume-record'),h(3,x.title),p(x.description))));
 const print=e('button','button primary','Print / Save as PDF');print.dataset.print='';
 return frag(hero('Professional résumé',d.profile.fullName,d.profile.resumeSummary),append(e('section','section compact resume'),wrap(actions(print,btn('LinkedIn ↗',d.links.linkedin)),append(e('div','section compact'),h(2,'Experience'),timeline(true)),append(e('div','split'),ed,pubs),append(e('div','section compact'),h(2,'Technical skills'),skillPanels()))));
}
const page=document.body.dataset.page;
const renderers={home:renderHome,courses:renderCourses,books:renderBooks,engineering:renderEngineering,yoga:renderYoga,articles:renderArticles,resume:renderResume};
if(renderers[page]){
 try{const content=renderers[page]();q('main').replaceChildren(content);
  const displayed={home:'Engineer, author & yoga teacher',courses:d.pageCopy.coursesTitle,books:d.pageCopy.booksTitle,engineering:d.pageCopy.engineeringTitle,yoga:d.pageCopy.yogaTitle,articles:d.pageCopy.articlesTitle,resume:'Résumé'};
  document.title=displayed[page]+' | '+d.profile.name;
  const descriptions={home:d.profile.bio,courses:d.pageCopy.coursesDescription,books:d.pageCopy.booksDescription,engineering:d.pageCopy.engineeringDescription,yoga:d.pageCopy.yogaDescription,articles:d.pageCopy.articlesDescription,resume:d.profile.resumeSummary};const metadata=q('meta[name=description]');if(metadata)metadata.setAttribute('content',descriptions[page]);
  const identity=q('.identity');identity.replaceChildren(e('span','monogram',d.profile.initials),append(e('span','',d.profile.name),e('small','',d.profile.tagline)));
  identity.firstChild.setAttribute('aria-hidden','true');
  const year=e('span','',new Date().getFullYear());year.dataset.year='';
  const social=[['GitHub',d.links.github],['Engineering YouTube',d.links.engineeringYoutube],['Yoga YouTube',d.links.yogaYoutube],['Instagram',d.links.instagram],['RS Power Solutions',d.links.company],...d.extraLinks.map(x=>[x.label,x.url])];
  const email=emailLink('Email '+d.profile.name+' ↗',d.links.email,'button primary');const linked=btn('LinkedIn ↗',d.links.linkedin);if(linked)linked.classList.add('footer-outline');
  const footer=wrap(append(e('div','footer-top'),append(e('div'),h(2,d.profile.contactTitle),p(d.profile.contactDescription)),actions(email,linked)),
  append(e('div','footer-bottom'),append(e('span'),'© ',year,' '+d.profile.fullName),append(e('div','footer-links'),social.map(([label,url])=>a(label,url)))));
  q('footer').replaceChildren(footer);
 }catch(error){console.error('Could not render one of the editable content sections:',error);}
}
})();
