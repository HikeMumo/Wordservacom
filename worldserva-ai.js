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
  function open(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('worldserva-ai-open');input.focus();}
  function close(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('worldserva-ai-open');}
  nav[1].addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open();},true);
  closeBtn.addEventListener('click',close);
  overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('open'))close();});
  function bubble(text,role){const el=document.createElement('div');el.className='wsai-message '+role;el.textContent=text;feed.appendChild(el);feed.scrollTop=feed.scrollHeight;return el;}
  form.addEventListener('submit',async function(e){
    e.preventDefault();const prompt=input.value.trim();if(!prompt||sendBtn.disabled)return;
    input.value='';bubble(prompt,'user');history.push({role:'user',content:prompt});
    sendBtn.disabled=true;sendBtn.textContent='Thinking…';const pending=bubble('WorldServa AI is thinking…','assistant pending');
    try{
      const response=await fetch('/api/worldserva-ai',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({messages:history.slice(-24)})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||'WorldServa AI could not respond. Please try again.');
      pending.textContent=data.reply||'No response was returned.';pending.classList.remove('pending');
      history.push({role:'assistant',content:pending.textContent});
    }catch(err){pending.textContent=err.message;pending.classList.add('error');history.pop();}
    finally{sendBtn.disabled=false;sendBtn.textContent='Send';input.focus();}
  });
  document.getElementById('wsai-clear').addEventListener('click',function(){history=[];feed.replaceChildren();bubble('Hello. I am WorldServa AI. How can I help you today?','assistant');});
})();