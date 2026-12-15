/* WorldServa AI interface — scoped to the existing AI navigation item. */
(function(){
  'use strict';
  const nav=document.querySelectorAll('.bottom-nav .nav-btn');
  const overlay=document.getElementById('worldserva-ai-overlay');
  const closeBtn=document.getElementById('wsai-close');
  const form=document.getElementById('wsai-form');
  const input=document.getElementById('wsai-input');
  const feed=document.getElementById('wsai-feed');
  const sendBtn=document.getElementById('wsai-send');
  if(!overlay||!nav[1]||!form)return;
  let history=[];
  let storageKey='worldserva-ai-chat-v1:guest';
  const welcome='Hello. I am WorldServa AI. How can I help you today?';
  function persist(){try{localStorage.setItem(storageKey,JSON.stringify(history.slice(-24)));}catch(_){}}
  function restore(){
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
      if(Array.isArray(saved))history=saved.filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string').slice(-24);
    }catch(_){history=[];}
    feed.replaceChildren();
    if(!history.length){bubble(welcome,'assistant');return;}
    history.forEach(m=>bubble(m.content,m.role));
  }
  fetch('/api/session',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(s=>{
    if(s&&s.authenticated&&s.email){storageKey='worldserva-ai-chat-v1:'+s.email.toLowerCase();restore();}
  }).catch(()=>{});
  function open(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('worldserva-ai-open');input.focus();}
  function close(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('worldserva-ai-open');}
  nav[1].addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open();},true);
  closeBtn.addEventListener('click',close);
  overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('open'))close();});
  function bubble(text,role){const el=document.createElement('div');el.className='wsai-message '+role;el.textContent=text;feed.appendChild(el);feed.scrollTop=feed.scrollHeight;return el;}
  form.addEventListener('submit',async function(e){
    e.preventDefault();const prompt=input.value.trim();if(!prompt||sendBtn.disabled)return;
    input.value='';bubble(prompt,'user');history.push({role:'user',content:prompt});persist();
    sendBtn.disabled=true;sendBtn.textContent='Thinking…';const pending=bubble('WorldServa AI is thinking…','assistant pending');
    try{
      const response=await fetch('/api/worldserva-ai',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({messages:history.slice(-24)})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||'WorldServa AI could not respond. Please try again.');
      pending.textContent=data.reply||'No response was returned.';pending.classList.remove('pending');
      history.push({role:'assistant',content:pending.textContent});persist();
    }catch(err){pending.textContent=err.message;pending.classList.add('error');history.pop();persist();}
    finally{sendBtn.disabled=false;sendBtn.textContent='Send';input.focus();}
  });
  document.getElementById('wsai-clear').addEventListener('click',function(){history=[];persist();feed.replaceChildren();bubble(welcome,'assistant');});
})();