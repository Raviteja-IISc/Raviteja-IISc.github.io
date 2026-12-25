(function(){
'use strict';
const model=window.PortfolioModel;
const $=id=>document.getElementById(id);
const storageKey='ravi-portfolio-content-draft-v1';
let data,selected='courses',dirty=false;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const status=(text,error=false)=>{$('editor-status').textContent=text;$('editor-status').classList.toggle('error',error);};
try{data=model.normalize(window.PORTFOLIO_CONTENT);}catch(error){status('Unable to load content.js: '+error.message,true);$('export').disabled=true;$('export-bottom').disabled=true;return;}
const descriptions={
 profile:'Update your name, portrait, biography, current role, homepage headline and contact copy.',
 links:'Enter your current public social profiles and email. Leave an unused link blank to hide it.',
 extraLinks:'Add other public links. These appear in the footer.',
 credentials:'Edit the short credential and achievement highlights displayed on the homepage.',
 pageCopy:'Edit the heading and introductory text for each portfolio page.',
 homeFocus:'Add, edit or reorder the three-worlds cards on your homepage.',
 courses:'Edit the catalog, course descriptions, instructors, links and publication status. Published courses with valid links also appear on the homepage; yoga courses appear on the Yoga page.',
 books:'Add published or planned books. Update the Amazon or other listing link and optionally reference a real book cover. The first in-progress title is featured on the homepage.',
 projects:'Add engineering projects, status/category labels, images and GitHub/demo links. Category filters are built automatically from comma-separated filter names.',
 articles:'Add published articles and blog links. The latest/featured item is the first entry; reorder to change it.',
 yogaResources:'Manage yoga practice topics, resources, video links and educational cards.',
 experience:'Edit your job history and highlights. The same entries update both the homepage and résumé.',
 education:'Update the education section of your résumé.',
 skillGroups:'Manage skill group names and individual skills, one per line.',
 publications:'Edit research publications, citations and publication links.',
 certifications:'Add qualifications and training to your résumé.'
};
const sec=()=>model.sections.find(s=>s.key===selected);
function markDirty(){dirty=true;status('Unsaved edits. Download content.js when you are ready to publish, or save a browser draft.');}
function headingFor(s,r,i){return (r[s.fields[0].key]||'').trim()||'New '+s.item+' '+(i+1);}
function nav(){
 const container=$('editor-nav');container.replaceChildren();
 for(const s of model.sections){
  const b=el('button','editor-nav-btn');b.type='button';b.dataset.section=s.key;b.setAttribute('aria-current',String(s.key===selected));
  b.append(el('span','',s.label));if(s.item)b.append(el('span','editor-count',String(data[s.key].length)));
  b.addEventListener('click',()=>{selected=s.key;render();});container.append(b);
 }
}
function makeField(s,r,field,index,change){
 const wrap=el('div','editor-field'+(field.type==='textarea'?' wide':''));
 const id='field-'+s.key+'-'+index+'-'+field.key;
 const label=el('label','',field.label);label.htmlFor=id;
 let input;
 if(field.type==='textarea'){input=el('textarea');input.rows=field.key==='highlights'?5:3;}
 else if(field.type==='select'){input=el('select');field.options.forEach(v=>{const opt=el('option','',v);opt.value=v;input.append(opt);});}
 else {input=el('input');input.type=field.type==='email'?'email':'text';if(field.type==='url'||field.type==='image'){input.inputMode='url';input.placeholder=field.type==='image'?'images/my-cover.jpg or https://…':'https://… or a local page';}}
 input.id=id;input.value=r[field.key];input.autocomplete='off';
 input.addEventListener('input',()=>{r[field.key]=input.value;change();markDirty();});
 wrap.append(label,input);
 if(field.type==='image')wrap.append(el('span','field-hint','Optional: upload the image into images/ in GitHub, then enter its filename path; or use an HTTPS image URL.'));
 if(field.key==='filters')wrap.append(el('span','field-hint','Example: Power electronics, Embedded & IoT'));
 if(field.key==='status')wrap.append(el('span','field-hint','Published displays the link. Hidden is not shown, but still exists in the public source.'));
 return wrap;
}
function render(openIndex=0){
 const s=sec();nav();
 $('section-title').textContent=s.label;$('section-description').textContent=descriptions[s.key]||'Edit the content.';
 $('add-item').hidden=!s.item;
 $('add-item').textContent=s.item?'+ Add '+s.item:'';
 const content=$('editor-fields');content.replaceChildren();
 if(!s.item){const obj=el('div','editor-object');const grid=el('div','editor-grid');for(const f of s.fields)grid.append(makeField(s,data[s.key],f,0,()=>{}));obj.append(grid);content.append(obj);return;}
 const rows=data[s.key];
 if(!rows.length)content.append(el('p','editor-list-empty','No '+s.item+' entries yet. Use the Add button above.'));
 rows.forEach((r,i)=>{
  const details=el('details','editor-entry');details.open=openIndex===i;
  const summary=el('summary'),entryLabel=el('div','entry-label'),title=el('span','entry-title',headingFor(s,r,i)),badge=el('span','entry-status',r.status||r.category||'');if(!badge.textContent)badge.hidden=true;
  entryLabel.append(title);summary.append(entryLabel,badge);details.append(summary);
  const controls=el('div','entry-controls');
  const button=(label,handler,cls='',disabled=false)=>{const b=el('button','small-button '+cls,label);b.type='button';b.disabled=disabled;b.addEventListener('click',handler);return b;};
  const move=offset=>{const j=i+offset;if(j<0||j>=rows.length)return;[rows[i],rows[j]]=[rows[j],rows[i]];markDirty();render(j);};
  controls.append(button('Move up',()=>move(-1),'',i===0),button('Move down',()=>move(1),'',i===rows.length-1),button('Duplicate',()=>{rows.splice(i+1,0,{...r});markDirty();render(i+1);}),button('Remove',()=>{if(!window.confirm('Remove “'+headingFor(s,r,i)+'” from this content draft?'))return;rows.splice(i,1);markDirty();render(Math.max(0,i-1));},'remove'));
  details.append(controls);
  const grid=el('div','editor-grid');
  const change=()=>{title.textContent=headingFor(s,r,i);badge.textContent=r.status||r.category||'';badge.hidden=!badge.textContent;};
  for(const f of s.fields)grid.append(makeField(s,r,f,i,change));
  details.append(grid);content.append(details);
 });
}
function exportData(){
 let problems;try{problems=model.errors(data);}catch(err){status(err.message,true);return;}
 if(problems.length){status('Please fix these items before downloading:\n'+problems.slice(0,15).join('\n')+(problems.length>15?'\n…and '+(problems.length-15)+' more.':''),true);return;}
 const blob=new Blob([model.serialize(data)],{type:'text/javascript;charset=utf-8'});
 const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='content.js';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 dirty=false;status('Updated content.js prepared for download. Replace content.js in your GitHub repository and commit to publish. Keep the new file alongside editor.html.');
}
$('add-item').addEventListener('click',()=>{const s=sec();if(!s.item)return;data[s.key].push(model.blank(s));markDirty();render(data[s.key].length-1);});
$('export').addEventListener('click',exportData);$('export-bottom').addEventListener('click',exportData);
$('save-draft').addEventListener('click',()=>{try{localStorage.setItem(storageKey,model.serialize(data));status('Browser draft saved. This does not publish the website. Export content.js when ready.');dirty=false;}catch(err){status('Browser storage is unavailable. Download content.js to save your work.',true);}});
$('restore-draft').addEventListener('click',()=>{try{const saved=localStorage.getItem(storageKey);if(!saved){status('No saved browser draft was found.',true);return;}if(dirty&&!confirm('Replace the current unsaved edits with your saved browser draft?'))return;data=model.parse(saved);dirty=false;render();status('Browser draft restored. Download content.js to publish these changes.');}catch(err){status('Could not restore the browser draft: '+err.message,true);}});
$('import-file').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;try{if(file.size>2e6)throw Error('Content file must be under 2 MB.');const incoming=model.parse(await file.text());if(dirty&&!confirm('Replace current unsaved edits with the imported content file?'))return;data=incoming;dirty=false;render();status('Imported '+file.name+'. You are editing its contents locally.');}catch(err){status('Import failed: '+err.message,true);}finally{event.target.value='';}});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
render();
})();
