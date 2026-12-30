const K='thoughtJournal.entries',MOODS=['😊 Happy','😌 Calm','😐 Meh','😟 Anxious','😢 Sad','😠 Angry','💡 Inspired'];
let rec=null,interim='',vStart=0,vEnd=0,committed=new Set(),cursorUsed=false;
let entries=JSON.parse(localStorage.getItem(K)||'[]'),mood='',editId=null,newId=null;
const $=id=>document.getElementById(id),save=()=>localStorage.setItem(K,JSON.stringify(entries));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
function rel(iso){const d=new Date(iso),s=(Date.now()-d)/1000;if(s<60)return Math.max(0,s|0)+'s';if(s<3600)return (s/60|0)+'m';if(s<86400)return (s/3600|0)+'h';
 return d.toLocaleDateString(undefined,d.getFullYear()===new Date().getFullYear()?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'})}
const full=iso=>new Date(iso).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
function closeMenus(){document.querySelectorAll('li .menu').forEach(m=>m.remove());$('hmenu').hidden=true}
function drawMoods(){const m=$('moods');m.innerHTML='';MOODS.forEach(x=>{const b=el('button','chip m'+MOODS.indexOf(x)+(x===mood?' on':''),x);b.type='button';b.onclick=()=>{mood=mood===x?'':x;drawMoods();m.hidden=true};m.append(b)});
 $('moodBtn').textContent=mood||'＋ Mood';$('moodBtn').className='chip'+(mood?' on m'+MOODS.indexOf(mood):'')}
function updCount(){const v=interim?voiceText(interim).value:$('text').value,n=v.length;$('count').textContent=n;$('count').classList.toggle('warn',n>280);$('save').disabled=!v.trim()}
function render(){const q=$('search').value.toLowerCase().trim(),l=$('list');l.innerHTML='';
 const v=entries.filter(e=>!q||(e.text+' '+(e.mood||'')).toLowerCase().includes(q)).sort((a,b)=>b.created.localeCompare(a.created));
 $('status').textContent=q?`${v.length} of ${entries.length} posts match “${$('search').value.trim()}”`:'';
 if(!v.length){const em=el('li','empty');em.innerHTML='<div class="eic"><svg class="st" viewBox="0 0 24 24"><path d="'+(q?'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21':'M4 18V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8l-4 4zM8 9h8M8 12h5')+'"/></svg></div>';em.append(el('b','',q?'No matches':'Say the unsaid'),el('span','',q?'Try a different word or mood.':'Your first thought starts here. It never leaves this device.'));l.append(em)}
 v.forEach(e=>{const li=el('li',e.id===newId?'new':'');li.dataset.id=e.id;li.append(el('div','av','ME'));const pb=el('div','pb'),ph=el('div','ph');
  const t=el('time','',rel(e.created));t.title=full(e.created)+(e.updated?' · edited '+full(e.updated):'');t.dateTime=e.created;t.onclick=()=>{t.textContent=t.textContent===rel(e.created)?full(e.created):rel(e.created)};
  const more=el('button','more');more.innerHTML='<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>';more.setAttribute('aria-label','More');
  more.onclick=ev=>{ev.stopPropagation();const open=li.querySelector('.menu');closeMenus();if(open)return;const m=el('div','menu');
   const eb=el('button','edit'),db=el('button','del danger');eb.innerHTML='<svg class="st" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Edit';db.innerHTML='<svg class="st" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/></svg>Delete';
   eb.onclick=()=>{closeMenus();stopVoice(false);editId=e.id;$('text').style.height='';$('text').value=e.text;mood=e.mood||'';drawMoods();$('save').textContent='Save';$('cancel').hidden=false;updCount();scrollTo(0,0);$('text').focus()};
   db.onclick=()=>{closeMenus();if(confirm('Delete this post? This can’t be undone.')){entries=entries.filter(x=>x.id!==e.id);save();render()}};m.append(eb,db);li.append(m)};
  ph.append(el('b','','Mark'),el('span','','·'),t,more);pb.append(ph,el('p','',e.text));if(e.mood)pb.append(el('span','chip mood m'+MOODS.indexOf(e.mood),e.mood));
  if(e.updated)ph.insertBefore(el('span','','· edited'),more);li.append(pb);l.append(li)});newId=null}
function reset(){stopVoice();editId=null;$('text').value='';$('text').style.height='';cursorUsed=false;mood='';drawMoods();$('moods').hidden=true;$('save').textContent='Post';$('cancel').hidden=true;updCount()}
$('form').onsubmit=ev=>{ev.preventDefault();stopVoice();const t=$('text').value.trim();if(!t)return;const now=new Date().toISOString();
 if(editId){Object.assign(entries.find(x=>x.id===editId),{text:t,mood,updated:now})}else{const id=uid();entries.push({id,text:t,mood,created:now});newId=id}save();reset();render()};
$('text').oninput=updCount;$('cancel').onclick=()=>{stopVoice(false);reset()};$('moodBtn').onclick=()=>{$('moods').hidden=!$('moods').hidden};
$('search').oninput=render;$('searchToggle').onclick=()=>{const b=$('searchBar');b.hidden=!b.hidden;if(!b.hidden)$('search').focus();else{$('search').value='';render()}};
$('menuBtn').onclick=ev=>{ev.stopPropagation();const h=$('hmenu').hidden;closeMenus();$('hmenu').hidden=!h};document.addEventListener('click',e=>{if(!e.target.closest('.menu'))closeMenus()});
$('backup').onclick=async()=>{closeMenus();const name=`thought-journal-${new Date().toISOString().slice(0,10)}.json`;
 const blob=new Blob([JSON.stringify({app:'thought-journal',version:1,exported:new Date().toISOString(),entries},null,2)],{type:'application/json'});
 const f=new File([blob],name,{type:'application/json'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('restoreBtn').onclick=()=>{closeMenus();$('restore').click()};
$('restore').onchange=async ev=>{const file=ev.target.files[0];if(!file)return;try{const d=JSON.parse(await file.text());const inc=Array.isArray(d)?d:d.entries;if(!Array.isArray(inc))throw 0;
 let add=0,upd=0;inc.forEach(e=>{if(!e||typeof e.text!=='string'||!e.created)return;e.id=e.id||uid();const ex=entries.find(x=>x.id===e.id);
  if(!ex){entries.push({id:e.id,text:e.text,mood:e.mood||'',created:e.created,...(e.updated?{updated:e.updated}:{})});add++}
  else if((e.updated||e.created)>(ex.updated||ex.created)){Object.assign(ex,e);upd++}});
 save();render();alert(`Restore complete: ${add} added, ${upd} updated.`)}catch{alert('That file is not a valid Thought Journal backup.')}ev.target.value=''};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function voiceText(s){const v=$('text').value,before=v.slice(0,vStart),after=v.slice(vEnd);s=s.trim();
 if(!s)return{value:v,pos:vStart};
 const left=before&&!/[\s([{“‘]$/.test(before)&&!/^[,.!?;:…)\]}]/.test(s)?' ':'';
 const right=after&&!/^[\s,.!?;:…)\]}]/.test(after)?' ':'';
 const room=Math.max(0,2000-(before.length+after.length)),main=(left+s).slice(0,room);
 return{value:before+main+right.slice(0,room-main.length)+after,pos:before.length+main.length}}
function commitVoice(s){if(!s.trim())return;const n=voiceText(s),t=$('text');
 t.value=n.value;vStart=vEnd=n.pos;t.setSelectionRange(vStart,vEnd);cursorUsed=true;
 t.style.height='auto';t.style.height=Math.min(t.scrollHeight,220)+'px';t.scrollTop=t.scrollHeight}
function voiceUI(){const p=$('voicePreview');p.hidden=!rec;p.textContent=interim||'Listening…';
 $('mic').classList.toggle('listening',!!rec);$('mic').setAttribute('aria-pressed',String(!!rec));
 $('mic').setAttribute('aria-label',rec?'Stop dictation':'Start dictation');updCount()}
function stopVoice(keep=true,abort=true){const r=rec;if(!r)return;rec=null;const pending=interim;interim='';
 r.onresult=r.onerror=r.onend=null;
 if(abort){try{r.abort()}catch{}}
 if(keep&&pending)commitVoice(pending);
 voiceUI()}
const DENIED='Mic access is off. You can also use the 🎤 on your keyboard.';
function voiceNote(s){$('voiceNote').textContent=s;$('voiceNote').hidden=false}
function startVoice(){$('voiceNote').hidden=true;const t=$('text');
 if(cursorUsed||document.activeElement===t){vStart=t.selectionStart;vEnd=t.selectionEnd}else{vStart=vEnd=t.value.length}
 committed=new Set();interim='';
 try{const r=new SR();r.lang='en-US';r.continuous=true;r.interimResults=true;rec=r;
  r.onresult=ev=>{if(rec!==r)return;let pending=[];
   for(let i=0;i<ev.results.length;i++){const x=ev.results[i];if(committed.has(i))continue;
    if(x.isFinal){committed.add(i);commitVoice(x[0].transcript)}else if(x[0].transcript.trim())pending.push(x[0].transcript.trim())}
   interim=pending.join(' ');
   if(t.value.length>=2000){stopVoice(false);return}
   voiceUI()};
  r.onerror=ev=>{if(rec!==r)return;const e=ev.error;stopVoice();
   if(e==='not-allowed'||e==='service-not-allowed')voiceNote(DENIED);
   else if(e!=='no-speech'&&e!=='aborted')voiceNote('Dictation stopped. Try again, or use the 🎤 on your keyboard.')};
  r.onend=()=>{if(rec===r)stopVoice(true,false)};
  r.start();voiceUI()}
 catch(err){stopVoice();voiceNote(err&&err.name==='NotAllowedError'?DENIED:'Couldn’t start dictation. You can also use the 🎤 on your keyboard.')}}
$('mic').hidden=!SR;$('mic').onclick=()=>rec?stopVoice():startVoice();
['select','keyup','mouseup','touchend','input'].forEach(n=>$('text').addEventListener(n,()=>{cursorUsed=true;
 if(rec){vStart=$('text').selectionStart;vEnd=$('text').selectionEnd}}));
window.addEventListener('blur',()=>stopVoice());
$('form').addEventListener('focusout',ev=>{if(rec&&ev.relatedTarget&&!$('form').contains(ev.relatedTarget))stopVoice()});
document.addEventListener('pointerdown',ev=>{if(rec&&!ev.target.closest('#form'))stopVoice()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
window.addEventListener('pagehide',()=>stopVoice());
drawMoods();updCount();render();setInterval(()=>{if(!document.querySelector('li .menu'))render()},60000);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
