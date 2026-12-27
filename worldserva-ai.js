/* WorldServa AI — ChatGPT-style workspace, branded in champagne gold. */
(function(){
  'use strict';
  const nav=document.querySelectorAll('.bottom-nav .nav-btn');
  const overlay=document.getElementById('worldserva-ai-overlay');
  const panel=document.getElementById('worldserva-ai-panel');
  if(!overlay||!panel||!nav[1])return;

  const css=`
  #worldserva-ai-overlay{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.82);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);display:none;align-items:center;justify-content:center;padding:18px;color:#D6C29A}
  #worldserva-ai-overlay.open{display:flex}
  #worldserva-ai-panel{width:min(1180px,100%);height:min(880px,calc(100dvh - 36px));display:flex;flex-direction:row;background:#080808;border:1px solid rgba(214,194,154,.52);border-radius:22px;overflow:hidden;box-shadow:0 28px 100px rgba(0,0,0,.72),0 0 45px rgba(214,194,154,.08);font-family:'Libre Baskerville',Georgia,serif}
  #wsai-sidebar{width:276px;flex:0 0 276px;background:linear-gradient(160deg,#15120d 0%,#0b0a08 55%,#080808 100%);border-right:1px solid rgba(214,194,154,.18);display:flex;flex-direction:column;min-width:0}
  .wsai-side-top{padding:22px 18px 16px}.wsai-brand-lockup{display:flex;align-items:center;gap:11px;margin-bottom:24px}.wsai-brand-mark{width:38px;height:38px;object-fit:contain;filter:drop-shadow(0 0 9px rgba(214,194,154,.2))}.wsai-brand-name{font-size:15px;letter-spacing:2px;font-weight:700;color:#D6C29A}.wsai-brand-caption{font:9px Arial,sans-serif;letter-spacing:2px;color:rgba(214,194,154,.62);margin-top:5px}
  #wsai-new-chat{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;padding:13px 14px;border:1px solid rgba(214,194,154,.66);border-radius:12px;background:linear-gradient(120deg,rgba(214,194,154,.16),rgba(214,194,154,.05));color:#E6D6B5;font:600 12px Arial,sans-serif;letter-spacing:.4px;cursor:pointer;transition:background .2s,border-color .2s,transform .2s}
  #wsai-new-chat:hover{background:rgba(214,194,154,.2);border-color:#E6D6B5;transform:translateY(-1px)}
  .wsai-history-label{padding:15px 19px 9px;color:rgba(214,194,154,.55);font:10px Arial,sans-serif;letter-spacing:1.8px;text-transform:uppercase}
  #wsai-history{flex:1;min-height:0;overflow:auto;padding:0 9px 14px}
  .wsai-history-item{display:flex;align-items:center;gap:5px;margin:3px 0;border:1px solid transparent;border-radius:9px;color:#D6C29A}
  .wsai-history-item.active{background:rgba(214,194,154,.11);border-color:rgba(214,194,154,.16)}
  .wsai-history-open{flex:1;min-width:0;padding:11px 10px;border:0;background:transparent;color:inherit;text-align:left;font:12px Arial,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
  .wsai-history-delete{width:28px;height:28px;margin-right:5px;border:0;border-radius:7px;background:transparent;color:rgba(214,194,154,.55);font-size:17px;cursor:pointer}
  .wsai-history-delete:hover{background:rgba(214,194,154,.12);color:#E6D6B5}
  .wsai-side-foot{padding:15px 18px;border-top:1px solid rgba(214,194,154,.14);font:10px Arial,sans-serif;color:rgba(214,194,154,.55);line-height:1.6}
  #wsai-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;position:relative;background:radial-gradient(ellipse at 50% 0%,rgba(116,89,43,.11),transparent 42%),#080808}
  .wsai-topbar{height:56px;flex:0 0 56px;display:flex;align-items:center;justify-content:space-between;padding:0 22px;border:0;background:transparent}
  .wsai-top-left{display:flex;align-items:center;gap:12px}.wsai-mobile-menu{display:none}
  .wsai-model-lockup{display:flex;align-items:center;gap:10px}.wsai-model-mark{width:27px;height:27px;object-fit:contain;filter:brightness(0) saturate(100%) invert(83%) sepia(14%) saturate(498%) hue-rotate(2deg) brightness(94%) contrast(88%)}.wsai-model-name{font-size:13px;font-weight:700;letter-spacing:.6px;color:#E3D2AF}
  .wsai-top-actions{display:flex;align-items:center;gap:9px}
  .wsai-icon-btn{width:36px;height:36px;display:grid;place-items:center;border:1px solid rgba(214,194,154,.25);border-radius:10px;background:rgba(214,194,154,.04);color:#D6C29A;font-size:17px;cursor:pointer}
  .wsai-icon-btn:hover{background:rgba(214,194,154,.13)}
  #wsai-feed{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:24px;padding:30px clamp(18px,5vw,72px) 24px;scroll-behavior:smooth}
  .wsai-welcome{margin:auto auto 20px;text-align:center;max-width:620px;padding:24px 10px;animation:wsai-rise .65s ease both}
  .wsai-welcome-emblem{width:72px;height:72px;object-fit:contain;opacity:.95;filter:drop-shadow(0 0 22px rgba(214,194,154,.18));margin-bottom:18px}
  .wsai-welcome h2{font-size:clamp(25px,4vw,38px);font-weight:400;line-height:1.25;color:#E8D8B8;letter-spacing:-.7px}
  .wsai-welcome p{margin:12px auto 0;color:rgba(214,194,154,.64);font:12px Arial,sans-serif;line-height:1.7;max-width:440px}
  .wsai-suggestions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:27px}
  .wsai-suggestion{min-height:68px;padding:13px 15px;border:1px solid rgba(214,194,154,.2);border-radius:12px;background:linear-gradient(135deg,rgba(214,194,154,.07),rgba(214,194,154,.015));color:#D6C29A;text-align:left;font:11px/1.55 Arial,sans-serif;cursor:pointer;transition:border-color .2s,background .2s}
  .wsai-suggestion:hover{border-color:rgba(214,194,154,.6);background:rgba(214,194,154,.1)}
  .wsai-message-row{display:flex;align-items:flex-start;width:100%;max-width:820px;margin:0 auto;animation:wsai-rise .25s ease both}
  .wsai-message-row.user{justify-content:flex-end}
  .wsai-message{max-width:min(760px,92%);padding:11px 15px;border-radius:13px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8;font:13px/1.8 Arial,sans-serif;color:#E2D2B2;background:transparent;border:0}
  .wsai-message-row.user .wsai-message{background:rgba(214,194,154,.10);border:0;border-radius:13px;color:#F0E4CC}
  .wsai-message.pending{opacity:.7}.wsai-message.error{border-color:#9c5a4d;color:#efb3a8}
  .wsai-compose-area{padding:12px clamp(14px,4vw,55px) 17px;background:linear-gradient(180deg,transparent,#080808 22%)}
  #wsai-plus-wrap{position:relative;flex:0 0 38px}
  #wsai-plus{width:38px;height:38px;border:1px solid rgba(214,194,154,.48);border-radius:50%;background:rgba(214,194,154,.08);color:#D6C29A;font:24px/1 Arial,sans-serif;cursor:pointer;transition:background .2s,transform .2s}
  #wsai-plus:hover,#wsai-plus[aria-expanded=true]{background:rgba(214,194,154,.18);transform:rotate(45deg)}
  #wsai-attach-menu{position:absolute;bottom:49px;left:0;width:205px;padding:7px;background:#17140f;border:1px solid rgba(214,194,154,.35);border-radius:13px;box-shadow:0 12px 35px #000b;display:none;z-index:8}
  #wsai-attach-menu.open{display:block}
  .wsai-attach-option{width:100%;display:flex;align-items:center;gap:11px;padding:11px 10px;border:0;border-radius:8px;background:transparent;color:#E4D4B2;text-align:left;font:12px Arial,sans-serif;cursor:pointer}
  .wsai-attach-option:hover{background:rgba(214,194,154,.12)}
  .wsai-attach-symbol{width:22px;text-align:center;font-size:17px;color:#D6C29A}
  #wsai-attachment-status{max-width:850px;margin:7px auto 0;color:rgba(214,194,154,.66);font:10px Arial,sans-serif;min-height:0}
  #wsai-preview-strip{width:100%;display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0}
  .wsai-preview{position:relative;width:64px;height:64px;border:1px solid #D6C29A66;border-radius:9px;overflow:hidden;background:#17140f}
  .wsai-preview img{width:100%;height:100%;object-fit:cover}
  .wsai-preview-remove{position:absolute;right:2px;top:2px;width:19px;height:19px;border:0;border-radius:50%;background:#080808dd;color:#D6C29A;font-size:14px;line-height:19px;padding:0;cursor:pointer}
  .wsai-voice-preview{width:100%;min-height:48px;display:flex;align-items:center;gap:10px;padding:6px 9px;border:1px solid rgba(214,194,154,.42);border-radius:12px;background:rgba(214,194,154,.07);box-sizing:border-box;color:#D6C29A}
  .wsai-voice-discard,.wsai-voice-play{width:34px;height:34px;flex:0 0 34px;border:1px solid rgba(214,194,154,.6);border-radius:50%;background:#11100d;color:#D6C29A;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;padding:0;font-size:15px;cursor:pointer}.wsai-voice-play{order:0}.wsai-voice-meta{order:1}.wsai-voice-discard{order:2}
  .wsai-voice-meta{flex:1;min-width:0;font:11px Arial,sans-serif;color:#D6C29A}
  .wsai-voice-meta small{display:block;margin-top:4px;color:rgba(214,194,154,.62);font-size:9px}
  .wsai-voice-progress{width:100%;height:3px;margin-top:6px;border-radius:5px;background:rgba(214,194,154,.2);overflow:hidden}
  .wsai-voice-progress span{display:block;width:0;height:100%;background:#D6C29A}
  #wsai-mic{width:38px;height:38px;flex:0 0 38px;display:grid;place-items:center;border:1px solid #D6C29A;border-radius:11px;background:rgba(214,194,154,.08);color:#D6C29A;cursor:pointer}
  #wsai-mic svg{width:19px;height:19px;display:block;stroke:#D6C29A;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  #wsai-mic.recording{background:rgba(214,194,154,.16);color:#D6C29A;border-color:#D6C29A}
  #wsai-mic.recording svg{stroke:#D6C29A}
  .wsai-message-tools{display:flex;gap:8px;margin:5px 0 0 3px}
  .wsai-message-tools button{border:0;background:transparent;color:#D6C29A99;font:11px Arial,sans-serif;padding:4px 6px;cursor:pointer}
  .wsai-message-tools button:hover{color:#D6C29A}
  #wsai-plugin-note{display:none;max-width:850px;margin:8px auto 0;padding:10px 12px;border:1px solid rgba(214,194,154,.22);border-radius:9px;color:rgba(214,194,154,.8);font:11px/1.5 Arial,sans-serif}
  #wsai-plugin-note.open{display:block}
  #wsai-form{width:100%;max-width:850px;min-width:0;box-sizing:border-box;margin:0 auto;display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:10px 11px 10px 14px;border:1px solid rgba(214,194,154,.38);border-radius:17px;background:#11100d;box-shadow:0 8px 35px rgba(0,0,0,.25);transition:border-color .2s,box-shadow .2s}
  #wsai-form:focus-within{border-color:rgba(214,194,154,.82);box-shadow:0 0 0 3px rgba(214,194,154,.07)}
  .wsai-form-controls{width:100%;min-width:0;display:flex;align-items:center;gap:10px}
  #wsai-input{display:block;flex:1 1 auto;width:100%;min-width:0;box-sizing:border-box;max-height:180px;min-height:44px;height:44px;align-self:stretch;resize:none;overflow-y:auto;background:transparent;color:#F0E4CC;border:0;padding:11px 0;font:13px/1.55 Arial,sans-serif;outline:none}
  #wsai-input::placeholder{color:rgba(214,194,154,.7);opacity:1;line-height:1.55}
  #wsai-send{width:38px;height:38px;flex:0 0 38px;border:1px solid #D6C29A;border-radius:11px;background:#D6C29A;color:#080808;font-size:18px;font-weight:700;cursor:pointer;transition:transform .2s,opacity .2s}
  #wsai-send:hover{transform:translateY(-2px)}#wsai-send:disabled{opacity:.45;cursor:wait;transform:none}
  .wsai-compose-note{text-align:center;margin:9px 0 0;color:rgba(214,194,154,.4);font:9px Arial,sans-serif;letter-spacing:.25px}
  #wsai-mobile-scrim{display:none}
  @keyframes wsai-rise{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
  @media(max-width:700px){
    #worldserva-ai-overlay{padding:0;background:#080808}
    #worldserva-ai-panel{width:100%;height:100dvh;border:0;border-radius:0}
    #wsai-sidebar{position:absolute;z-index:5;left:0;top:0;bottom:0;width:min(82vw,300px);transform:translateX(-102%);transition:transform .25s ease;box-shadow:15px 0 50px rgba(0,0,0,.55)}
    #worldserva-ai-panel.wsai-sidebar-open #wsai-sidebar{transform:translateX(0)}
    #wsai-mobile-scrim{position:absolute;inset:0;z-index:4;background:rgba(0,0,0,.62)}
    #worldserva-ai-panel.wsai-sidebar-open #wsai-mobile-scrim{display:block}
    .wsai-mobile-menu{display:grid}
    .wsai-topbar{height:59px;flex-basis:59px;padding:0 13px}
    .wsai-top-actions{gap:6px}
    #wsai-feed{padding:23px 13px 18px;gap:19px}
    .wsai-suggestions{grid-template-columns:1fr;gap:8px;margin-top:22px}
    .wsai-suggestion{min-height:54px}
    .wsai-compose-area{padding:9px 10px max(12px,env(safe-area-inset-bottom))}
    #wsai-form{border-radius:15px;padding:8px 9px 8px 13px}
    .wsai-message{font-size:12px}
    .wsai-welcome{padding:12px 4px}
    .wsai-welcome-emblem{width:62px;height:62px}
  }

  /* ChatGPT-inspired refinement: readable assistant typography, clear message rhythm,
     true full-height mobile workspace, and a composer anchored to the viewport. */
  #worldserva-ai-overlay{padding:0;background:rgba(0,0,0,.88)}
  #worldserva-ai-panel{width:min(1440px,100%);height:100dvh;border-radius:0;border:0;box-shadow:none}
  #wsai-sidebar{width:290px;flex-basis:290px;background:#101010;border-right-color:rgba(214,194,154,.14)}
  #wsai-main{background:#080808}
  .wsai-topbar{height:64px;flex-basis:64px;border-bottom:1px solid rgba(255,255,255,.07);padding:0 clamp(16px,3vw,34px)}
  .wsai-model-name{font:600 14px Arial,sans-serif;letter-spacing:.1px}
  #wsai-feed{gap:30px;padding:34px clamp(18px,7vw,110px) 34px;scroll-padding-bottom:24px}
  .wsai-welcome{max-width:720px;padding:24px 12px}
  .wsai-welcome h2{font:500 clamp(27px,4vw,38px)/1.2 Arial,sans-serif;letter-spacing:-1.1px}
  .wsai-welcome p{font:14px/1.7 Arial,sans-serif;color:#a9a9a9}
  .wsai-message-row{max-width:820px;gap:0}
  .wsai-message-row.user{justify-content:flex-end}
  .wsai-message{max-width:min(760px,92%);padding:13px 17px;border-radius:20px;font:15px/1.75 Arial,sans-serif;color:#e8e8e8}
  .wsai-message-row.user .wsai-message{background:#252525;border-radius:20px;color:#f4f4f4}
  .wsai-message-row.assistant{display:block}
  .wsai-message-row.assistant .wsai-message{max-width:100%;padding:0;background:transparent;border:0;border-radius:0;line-height:1.8}
  .wsai-message-row.assistant .wsai-message p{margin:0 0 13px}
  .wsai-message-row.assistant .wsai-message h1,.wsai-message-row.assistant .wsai-message h2,.wsai-message-row.assistant .wsai-message h3{font-family:Arial,sans-serif;line-height:1.3;margin:20px 0 9px;color:#f2e6ce}
  .wsai-message-row.assistant .wsai-message ul,.wsai-message-row.assistant .wsai-message ol{padding-left:24px;margin:8px 0 15px}
  .wsai-message-row.assistant .wsai-message li{padding:3px 0}
  .wsai-message-row.assistant .wsai-message pre{white-space:pre;overflow:auto;background:#151515;border:1px solid #333;border-radius:12px;padding:15px;margin:12px 0;color:#eee}
  .wsai-message-row.assistant .wsai-message code{font:13px/1.6 ui-monospace,monospace;background:#242424;border-radius:5px;padding:2px 5px}
  .wsai-message-row.assistant .wsai-message pre code{background:transparent;padding:0}
  .wsai-message-tools{display:flex;gap:5px;margin:10px 0 0}
  .wsai-message-tools button{padding:6px 9px;border-radius:7px;color:#aaa;font:12px Arial,sans-serif}
  .wsai-message-tools button:hover{background:#1b1b1b;color:#eee}
  .wsai-compose-area{padding:12px clamp(14px,7vw,110px) max(17px,env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(8,8,8,.8),#080808 24%)}
  #wsai-form{max-width:820px;border:1px solid #454545;border-radius:24px;background:#202020;padding:11px 13px;box-shadow:none;gap:7px}
  #wsai-form:focus-within{border-color:#8c7957;box-shadow:0 0 0 2px rgba(214,194,154,.08)}
  #wsai-input{font:15px/1.55 Arial,sans-serif;color:#f3f3f3;min-height:42px}
  #wsai-input::placeholder{color:#a6a6a6}
  #wsai-plus{border-radius:50%;background:#303030;border-color:#555;color:#eee}
  #wsai-mic{border-radius:50%;background:transparent;border-color:transparent}
  #wsai-send{border-radius:50%;background:#e8e2d7;border-color:#e8e2d7;color:#111}
  .wsai-compose-note{font:10px Arial,sans-serif;color:#777}
  .wsai-suggestion{font:13px/1.5 Arial,sans-serif;border-color:#333;background:#151515;color:#ddd}
  .wsai-suggestion:hover{border-color:#8c7957;background:#1d1a15}
  @media(max-width:700px){
    #worldserva-ai-panel{height:100dvh}
    #wsai-sidebar{width:min(84vw,320px);flex-basis:320px}
    .wsai-topbar{height:58px;flex-basis:58px}
    #wsai-feed{padding:24px 16px 22px;gap:25px}
    .wsai-message{font-size:15px;max-width:92%}
    .wsai-message-row.assistant .wsai-message{max-width:100%}
    .wsai-compose-area{padding:8px 12px max(12px,env(safe-area-inset-bottom))}
    #wsai-form{border-radius:23px;padding:8px 10px 8px 13px}
    .wsai-welcome{padding:12px 3px}
    .wsai-suggestions{grid-template-columns:1fr 1fr;gap:8px}
    .wsai-suggestion{min-height:68px;padding:10px}
  }

  @media(prefers-reduced-motion:reduce){#wsai-sidebar,.wsai-message-row,#wsai-new-chat{transition:none;animation:none}}
  `;
  const style=document.createElement('style');style.id='wsai-chatgpt-workspace-style';style.textContent=css;document.head.appendChild(style);

  panel.innerHTML=`
    <aside id="wsai-sidebar" aria-label="Chat history">
      <div class="wsai-side-top">
        <div class="wsai-brand-lockup"><img class="wsai-brand-mark" src="/worldserva-ai-icon.svg" alt=""><div><div class="wsai-brand-name">WORLDSERVA AI</div><div class="wsai-brand-caption">THE WORLD, CONNECTED.</div></div></div>
        <button id="wsai-new-chat" type="button"><span aria-hidden="true">＋</span> New chat</button>
      </div>
      <div class="wsai-history-label">Recent conversations</div>
      <div id="wsai-history" aria-live="polite"></div>
      <div class="wsai-side-foot">LUXURY • POWER • EXCLUSIVITY<br>Conversations are saved on this device.</div>
    </aside>
    <div id="wsai-mobile-scrim"></div>
    <section id="wsai-main">
      <header class="wsai-topbar">
        <div class="wsai-top-left">
          <button class="wsai-icon-btn wsai-mobile-menu" id="wsai-menu" type="button" aria-label="Open chat history">☰</button>
          <div class="wsai-model-lockup"><img class="wsai-model-mark" src="/worldserva-ai-icon.svg" alt=""><div class="wsai-model-name">WorldServa AI</div></div>
        </div>
        <div class="wsai-top-actions"><button class="wsai-icon-btn" id="wsai-close" type="button" aria-label="Close WorldServa AI">×</button></div>
      </header>
      <div id="wsai-feed" aria-live="polite"></div>
      <div class="wsai-compose-area">
        <form id="wsai-form">
          <div id="wsai-preview-strip" aria-live="polite"></div>
          <div class="wsai-form-controls">
            <div id="wsai-plus-wrap"><button id="wsai-plus" type="button" aria-label="Add attachment" aria-expanded="false">+</button><div id="wsai-attach-menu"><button class="wsai-attach-option" type="button" data-attach="camera">Take photo</button><button class="wsai-attach-option" type="button" data-attach="photo">Choose photo</button><button class="wsai-attach-option" type="button" data-attach="files">Upload files</button><button class="wsai-attach-option" type="button" data-attach="plugins">Plugins</button></div></div>
            <textarea id="wsai-input" rows="1" maxlength="6000" placeholder="Message WorldServa AI…" aria-label="Message WorldServa AI"></textarea>
            <button id="wsai-mic" type="button" aria-label="Start voice input" title="Speak a message"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"></path></svg></button>
            <button id="wsai-send" type="submit" aria-label="Send message">↑</button>
          </div>
        </form>
        <input id="wsai-upload-camera-input" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" hidden><input id="wsai-upload-gallery-input" type="file" accept="image/jpeg,image/png,image/webp" hidden><input id="wsai-upload-files-input" type="file" multiple hidden>
        <div id="wsai-attachment-status" aria-live="polite"></div><div id="wsai-plugin-note">No plugins are connected yet.</div>
        <div class="wsai-compose-note">WorldServa AI can make mistakes. Check important information.</div>
      </div>
    </section>`;

  const closeBtn=document.getElementById('wsai-close');
  const form=document.getElementById('wsai-form');
  const input=document.getElementById('wsai-input');
  const feed=document.getElementById('wsai-feed');
  const sendBtn=document.getElementById('wsai-send');
  const historyList=document.getElementById('wsai-history');
  const newChatBtn=document.getElementById('wsai-new-chat');
  const menuBtn=document.getElementById('wsai-menu');
  const scrim=document.getElementById('wsai-mobile-scrim');
  const plus=document.getElementById('wsai-plus');const attachMenu=document.getElementById('wsai-attach-menu');
  // AI photo attachments use only the browser's native file picker/capture input.
  // They are intentionally independent of WorldServa Camera and Livestream Camera.
  const uploadCameraInput=document.getElementById('wsai-upload-camera-input');
  const uploadGalleryInput=document.getElementById('wsai-upload-gallery-input');
  const uploadFilesInput=document.getElementById('wsai-upload-files-input');
  const attachStatus=document.getElementById('wsai-attachment-status');const pluginNote=document.getElementById('wsai-plugin-note');
  const previewStrip=document.getElementById('wsai-preview-strip');const micBtn=document.getElementById('wsai-mic');
  function setVoiceComposerLock(locked){input.disabled=locked;input.placeholder=locked?'Discard the voice note to type a message':'Message WorldServa AI…';input.setAttribute('aria-label',locked?'Text input locked while a voice note is attached':'Message WorldServa AI');input.style.opacity=locked?'.45':'';}
  let pendingImages=[];let pendingFiles=[];let pendingReads=0;let speechRecognition=null;let listening=false;let mediaRecorder=null;let recordingStream=null;let voiceChunks=[];let voiceNote=null;let voiceTranscript='';let voiceRecognition=null;let voiceListening=false;
  const MAX_IMAGE_BYTES=2*1024*1024;
  let storageKey='worldserva-ai-chats-v2:guest';
  let chats=[];
  let activeId=null;
  let busy=false;
  const welcome='Hello. I am WorldServa AI. How can I help you today?';

  function id(){return 'chat-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);}
  function current(){return chats.find(c=>c.id===activeId);}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(chats.slice(0,40)));}catch(_){}}
  function titleFor(messages){const first=messages.find(m=>m.role==='user');return first?(first.content.length> thirty ? first.content.slice(0, thirty).trim()+'…':first.content):'New conversation';}
  const thirty=34;
  function renderHistory(){
    historyList.replaceChildren();
    chats.forEach(chat=>{
      const row=document.createElement('div');row.className='wsai-history-item'+(chat.id===activeId?' active':'');
      const openBtn=document.createElement('button');openBtn.type='button';openBtn.className='wsai-history-open';openBtn.textContent=chat.title||'New conversation';openBtn.addEventListener('click',()=>{activeId=chat.id;renderChat();closeSidebar();});
      const del=document.createElement('button');del.type='button';del.className='wsai-history-delete';del.textContent='×';del.setAttribute('aria-label','Delete conversation');del.addEventListener('click',e=>{e.stopPropagation();chats=chats.filter(c=>c.id!==chat.id);if(activeId===chat.id)activeId=chats[0]?.id||null;save();renderChat();});
      row.append(openBtn,del);historyList.appendChild(row);
    });
  }
  function addWelcome(){
    const wrap=document.createElement('div');wrap.className='wsai-welcome';
    const img=document.createElement('img');img.className='wsai-welcome-emblem';img.src='/worldserva-ai-icon.svg';img.alt='WorldServa AI';img.style.filter='brightness(0) saturate(100%) invert(83%) sepia(14%) saturate(498%) hue-rotate(2deg) brightness(94%) contrast(88%)';
    const heading=document.createElement('h2');heading.textContent='What shall we explore today?';
    const sub=document.createElement('p');sub.textContent='Ask a question, learn something new, or work through an idea. Let’s make progress together.';
    wrap.append(img,heading,sub);feed.appendChild(wrap);
  }
  function escapeHtml(value){
    return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function formatAnswer(value){
    const source=String(value||'');
    const blocks=[];
    let text=source.replace(/```([\\w+-]*)\\n?([\\s\\S]*?)```/g,(_,lang,code)=>{
      const token='@@WSBLOCK'+blocks.length+'@@';
      blocks.push('<pre><code>'+escapeHtml(code.replace(/\\n$/,''))+'</code></pre>');
      return token;
    });
    text=text.split('\\n').map(line=>{
      const h=line.match(/^(#{1,3})\\s+(.+)$/);
      if(h)return '<h'+h[1].length+'>'+escapeHtml(h[2])+'</h'+h[1].length+'>';
      if(/^\\s*[-*]\\s+/.test(line))return '<li>'+escapeHtml(line.replace(/^\\s*[-*]\\s+/,''))+'</li>';
      if(/^\\s*\\d+[.)]\\s+/.test(line))return '<li>'+escapeHtml(line.replace(/^\\s*\\d+[.)]\\s+/,''))+'</li>';
      if(!line.trim())return '';
      return '<p>'+escapeHtml(line).replace(/\\*\\*(.+?)\\*\\*/g,'<strong>$1</strong>').replace(/\\*(.+?)\\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>')+'</p>';
    }).join('');
    text=text.replace(/(?:<li>[\\s\\S]*?<\\/li>)+/g,match=>'<ul>'+match+'</ul>');
    blocks.forEach((block,index)=>{text=text.replace('@@WSBLOCK'+index+'@@',block);});
    return text;
  }
  function bubble(message){
    const row=document.createElement('div');row.className='wsai-message-row '+message.role;
    const body=document.createElement('div');body.className='wsai-message '+(message.error?'error':'')+(message.pending?' pending':'');
    if(message.role==='assistant'&&!message.pending&&!message.error)body.innerHTML=formatAnswer(message.content);
    else body.textContent=message.content;
    row.appendChild(body);
    if(message.role==='assistant'&&!message.pending&&!message.error){
      const tools=document.createElement('div');tools.className='wsai-message-tools';
      const copy=document.createElement('button');copy.type='button';copy.textContent='Copy';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(message.content);copy.textContent='Copied';}catch(_){attachStatus.textContent='Clipboard access is unavailable.';}});
      const speak=document.createElement('button');speak.type='button';speak.textContent='Read aloud';speak.setAttribute('aria-label','Read answer aloud');
      speak.addEventListener('click',()=>{if(!('speechSynthesis' in window)){attachStatus.textContent='Read aloud is not supported by this browser.';return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(message.content);utterance.lang='en-US';window.speechSynthesis.speak(utterance);});
      tools.append(copy,speak);row.appendChild(tools);
    }
    feed.appendChild(row);feed.scrollTop=feed.scrollHeight;return body;
  }
  function renderChat(){
    feed.replaceChildren();const chat=current();
    if(!chat||!chat.messages.length)addWelcome();else chat.messages.forEach(bubble);
    renderHistory();feed.scrollTop=feed.scrollHeight;
  }
  function createChat(){
    const chat={id:id(),title:'New conversation',messages:[],updated:Date.now()};
    chats.unshift(chat);activeId=chat.id;save();renderChat();closeSidebar();input.focus();
  }
  function closeSidebar(){panel.classList.remove('wsai-sidebar-open');}
  function open(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('worldserva-ai-open');closeSidebar();input.focus();}
  function close(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('worldserva-ai-open');closeSidebar();}
  function loadSaved(){try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))chats=saved.filter(c=>c&&typeof c.id==='string'&&Array.isArray(c.messages)).slice(0,40);}catch(_){chats=[];}if(!activeId||!chats.some(c=>c.id===activeId))activeId=chats[0]?.id||null;renderChat();}
  loadSaved();
  fetch('/api/session',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(s=>{if(s&&s.authenticated&&s.email){storageKey='worldserva-ai-chats-v2:'+s.email.toLowerCase();activeId=null;loadSaved();}}).catch(()=>{});

  nav[1].addEventListener('click',function(e){e.preventDefault();e.stopPropagation();open();},true);
  closeBtn.addEventListener('click',close);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  menuBtn.addEventListener('click',()=>panel.classList.toggle('wsai-sidebar-open'));
  scrim.addEventListener('click',closeSidebar);
  newChatBtn.addEventListener('click',createChat);
  plus.addEventListener('click',()=>{const isOpen=attachMenu.classList.toggle('open');plus.setAttribute('aria-expanded',String(isOpen));});
  attachMenu.addEventListener('click',e=>{const option=e.target.closest('[data-attach]');if(!option)return;attachMenu.classList.remove('open');plus.setAttribute('aria-expanded','false');pluginNote.classList.remove('open');if(option.dataset.attach==='camera')uploadCameraInput.click();if(option.dataset.attach==='photo')uploadGalleryInput.click();if(option.dataset.attach==='files')uploadFilesInput.click();if(option.dataset.attach==='plugins')pluginNote.classList.add('open');});
  function addImageFiles(fileList){
    const files=Array.from(fileList||[]);
    if(!files.length)return;
    const supported=files.filter(file=>['image/jpeg','image/png','image/webp'].includes(file.type));
    const rejected=files.filter(file=>!['image/jpeg','image/png','image/webp'].includes(file.type));
    const oversized=supported.filter(file=>file.size>MAX_IMAGE_BYTES);
    const accepted=supported.filter(file=>file.size>0&&file.size<=MAX_IMAGE_BYTES);
    const room=Math.max(0,3-pendingImages.length);
    const chosen=accepted.slice(0,room);
    pendingReads++;Promise.all(chosen.map(file=>new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve({name:file.name,type:file.type,dataUrl:String(reader.result)});
      reader.onerror=()=>reject(new Error('Could not read '+file.name));
      reader.readAsDataURL(file);
    }))).then(items=>{
      pendingImages=pendingImages.concat(items);renderPreviews();
      const names=pendingImages.map(item=>item.name).join(', ');
      const notes=[];
      if(rejected.length)notes.push(rejected.length+' unsupported file(s) skipped');
      if(oversized.length)notes.push(oversized.length+' image(s) exceeded 2 MB');
      if(accepted.length>chosen.length)notes.push('maximum of 3 images per message');
      attachStatus.textContent=(pendingImages.length?'Ready to send: '+names+'. ':'')+notes.join('; ');
    }).catch(error=>{attachStatus.textContent=error.message;}).finally(()=>{pendingReads=Math.max(0,pendingReads-1);});
  }
  uploadCameraInput.addEventListener('change',()=>{addImageFiles(uploadCameraInput.files);uploadCameraInput.value='';});
  uploadGalleryInput.addEventListener('change',()=>{addImageFiles(uploadGalleryInput.files);uploadGalleryInput.value='';});
  uploadFilesInput.addEventListener('change',()=>{addGeneralFiles(uploadFilesInput.files);uploadFilesInput.value='';});
  function addGeneralFiles(fileList){
    const files=Array.from(fileList||[]);if(!files.length)return;
    const room=Math.max(0,5-pendingFiles.length);
    const chosen=files.slice(0,room);
    pendingReads++;
    attachStatus.textContent='Preparing file previews…';
    Promise.all(chosen.map(file=>new Promise(resolve=>{
      const item={name:file.name,type:file.type||'application/octet-stream',size:file.size,file};
      if(file.type.startsWith('image/')&&file.size<=MAX_IMAGE_BYTES){
        const reader=new FileReader();reader.onload=()=>resolve({...item,dataUrl:String(reader.result)});reader.onerror=()=>resolve(item);reader.readAsDataURL(file);
      }else resolve(item);
    }))).then(items=>{
      pendingFiles=pendingFiles.concat(items);renderPreviews();
      attachStatus.textContent='File previews ready: '+items.map(x=>x.name).join(', ')+(files.length>chosen.length?'; maximum of 5 files':'');
    }).finally(()=>{pendingReads=Math.max(0,pendingReads-1);});
  }
  function renderPreviews(){
    previewStrip.replaceChildren();
    if(voiceNote){
      const bar=document.createElement('div');bar.className='wsai-voice-preview';
      const play=document.createElement('button');play.type='button';play.className='wsai-voice-play';play.textContent='▶';play.setAttribute('aria-label','Play voice note');
      const discard=document.createElement('button');discard.type='button';discard.className='wsai-voice-discard';discard.textContent='×';discard.setAttribute('aria-label','Discard voice note');
      discard.addEventListener('click',discardVoiceNote);
      const audio=document.createElement('audio');audio.src=voiceNote.url;audio.preload='metadata';audio.hidden=true;
      const meta=document.createElement('div');meta.className='wsai-voice-meta';meta.textContent='Voice note';
      const detail=document.createElement('small');detail.textContent=voiceTranscript.trim()?'Transcript ready':'Audio recorded';
      const progress=document.createElement('div');progress.className='wsai-voice-progress';const fill=document.createElement('span');progress.appendChild(fill);
      meta.append(detail,progress);play.addEventListener('click',()=>{if(audio.paused){audio.play().catch(()=>{});play.textContent='Ⅱ';play.setAttribute('aria-label','Pause voice note');}else{audio.pause();play.textContent='▶';play.setAttribute('aria-label','Play voice note');}});
      audio.addEventListener('timeupdate',()=>{fill.style.width=(audio.duration?audio.currentTime/audio.duration*100:0)+'%';});
      audio.addEventListener('ended',()=>{play.textContent='▶';play.setAttribute('aria-label','Play voice note');});
      bar.append(play,meta,discard,audio);previewStrip.appendChild(bar);
    }
    pendingFiles.forEach((item,index)=>{
      const tile=document.createElement('div');tile.className='wsai-preview wsai-file-preview';
      if(item.dataUrl){const image=document.createElement('img');image.src=item.dataUrl;image.alt=item.name;tile.appendChild(image);}
      else {tile.style.width='auto';tile.style.minWidth='110px';tile.style.maxWidth='190px';tile.style.height='64px';tile.style.display='flex';tile.style.alignItems='center';tile.style.gap='6px';tile.style.padding='0 8px';tile.style.boxSizing='border-box';const glyph=document.createElement('span');glyph.textContent='📄';glyph.style.fontSize='20px';const name=document.createElement('span');name.textContent=item.name;name.style.cssText='font:10px Arial,sans-serif;max-width:125px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#D6C29A';tile.append(glyph,name);}
      const remove=document.createElement('button');remove.type='button';remove.className='wsai-preview-remove';remove.textContent='×';remove.setAttribute('aria-label','Remove '+item.name);
      remove.addEventListener('click',()=>{pendingFiles.splice(index,1);renderPreviews();});tile.appendChild(remove);previewStrip.appendChild(tile);
    });
    pendingImages.forEach((item,index)=>{
      const tile=document.createElement('div');tile.className='wsai-preview';
      const image=document.createElement('img');image.src=item.dataUrl;image.alt=item.name||'Selected image';tile.appendChild(image);
      const remove=document.createElement('button');remove.type='button';remove.className='wsai-preview-remove';remove.textContent='×';remove.setAttribute('aria-label','Remove '+(item.name||'image'));
      remove.addEventListener('click',()=>{pendingImages.splice(index,1);renderPreviews();attachStatus.textContent=pendingImages.length?'Ready to send '+pendingImages.length+' image(s).':'';});
      tile.appendChild(remove);previewStrip.appendChild(tile);
    });
  }
  function discardVoiceNote(){if(voiceNote){URL.revokeObjectURL(voiceNote.url);voiceNote=null;}voiceTranscript='';voiceChunks=[];setVoiceComposerLock(false);renderPreviews();attachStatus.textContent='Voice note discarded.';}
  async function startVoiceNote(){
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){attachStatus.textContent='Audio recording is not supported by this browser.';return;}
    try{
      recordingStream=await navigator.mediaDevices.getUserMedia({audio:true});voiceChunks=[];
      const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(type=>MediaRecorder.isTypeSupported(type));
      mediaRecorder=new MediaRecorder(recordingStream,mime?{mimeType:mime}:undefined);
      mediaRecorder.ondataavailable=e=>{if(e.data&&e.data.size)voiceChunks.push(e.data);};
      mediaRecorder.onstop=()=>{const blob=new Blob(voiceChunks,{type:mediaRecorder.mimeType||'audio/webm'});recordingStream?.getTracks().forEach(track=>track.stop());recordingStream=null;if(blob.size){if(voiceNote)URL.revokeObjectURL(voiceNote.url);voiceNote={blob,url:URL.createObjectURL(blob),name:'voice-note'};setVoiceComposerLock(true);renderPreviews();attachStatus.textContent='Voice note ready. Play it, discard it, or send it.';}else attachStatus.textContent='No audio was recorded.';};
      mediaRecorder.start();listening=true;micBtn.classList.add('recording');micBtn.setAttribute('aria-label','Stop voice recording');attachStatus.textContent='Recording voice note… tap the gold microphone to stop.';
      const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(SR){voiceRecognition=new SR();voiceRecognition.lang='en-US';voiceRecognition.continuous=true;voiceRecognition.interimResults=true;voiceTranscript='';voiceRecognition.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)voiceTranscript+=e.results[i][0].transcript+' ';};voiceRecognition.onerror=()=>{};try{voiceRecognition.start();voiceListening=true;}catch(_){voiceListening=false;}}
    }catch(_){recordingStream?.getTracks().forEach(track=>track.stop());recordingStream=null;listening=false;micBtn.classList.remove('recording');attachStatus.textContent='Could not access the microphone. Allow microphone access and try again.';}
  }
  function stopVoiceNote(){if(mediaRecorder&&mediaRecorder.state!=='inactive')mediaRecorder.stop();if(voiceListening&&voiceRecognition){try{voiceRecognition.stop();}catch(_){}}voiceListening=false;listening=false;micBtn.classList.remove('recording');micBtn.setAttribute('aria-label','Start voice recording');}
  micBtn.addEventListener('click',()=>{if(listening){stopVoiceNote();return;}startVoiceNote();});
  document.addEventListener('click',e=>{if(!e.target.closest('#wsai-plus-wrap')){attachMenu.classList.remove('open');plus.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.classList.contains('open')){if(panel.classList.contains('wsai-sidebar-open'))closeSidebar();else close();}});
  function resizeInput(){input.style.height='auto';input.style.height=Math.min(input.scrollHeight,180)+'px';}
  input.addEventListener('input',resizeInput);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  form.addEventListener('submit',async e=>{
    e.preventDefault();if(listening){attachStatus.textContent='Stop the voice recording before sending.';return;}if(pendingReads){attachStatus.textContent='Please wait for file previews to finish loading.';return;}const typedPrompt=voiceNote?'':input.value.trim();const prompt=voiceNote?voiceTranscript.trim():typedPrompt;if((!prompt&&!pendingImages.length&&!pendingFiles.length&&!voiceNote)||busy)return;
    if(!current())createChat();
    const chat=current();input.value='';resizeInput();const imageBatch=pendingImages.slice();const fileBatch=pendingFiles.slice();pendingImages=[];pendingFiles=[];const sentVoice=voiceNote;const voiceTranscriptText=voiceTranscript.trim();if(sentVoice){URL.revokeObjectURL(sentVoice.url);voiceNote=null;voiceTranscript='';setVoiceComposerLock(false);}attachStatus.textContent='';chat.messages.push({role:'user',content:prompt+(sentVoice?' [Voice note recorded; transcript: '+(voiceTranscriptText||'No transcript available')+']':'')+(imageBatch.length?' [Attached '+imageBatch.length+' image(s): '+imageBatch.map(item=>item.name).join(', ')+']':'')+(fileBatch.length?' [Attached file(s): '+fileBatch.map(item=>item.name+' ('+item.type+', '+item.size+' bytes)').join('; ')+']':'')});chat.title=titleFor(chat.messages);chat.updated=Date.now();chats.sort((a,b)=>(b.updated||0)-(a.updated||0));save();renderChat();
    renderPreviews();busy=true;sendBtn.disabled=true;sendBtn.textContent='…';
    const pending=bubble({role:'assistant',content:'WorldServa AI is thinking…',pending:true});
    try{
      const response=await fetch('/api/worldserva-ai',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({messages:chat.messages.slice(-24).map((m,index,arr)=>({role:m.role,content:imageBatch.length&&index===arr.length-1?([{type:'text',text:prompt||'Please inspect the attached image(s) and describe what you can determine.'},...imageBatch.map(item=>({type:'image_url',image_url:{url:item.dataUrl}}))]):m.content}))})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||'WorldServa AI could not respond. Please try again.');
      const reply=data.reply||'No response was returned.';pending.textContent=reply;pending.classList.remove('pending');
      chat.messages.push({role:'assistant',content:reply});chat.updated=Date.now();chats.sort((a,b)=>(b.updated||0)-(a.updated||0));save();renderHistory();feed.scrollTop=feed.scrollHeight;
    }catch(err){pending.textContent=err.message;pending.classList.remove('pending');pending.classList.add('error');chat.messages.pop();attachStatus.textContent='';save();}
    finally{busy=false;sendBtn.disabled=false;sendBtn.textContent='↑';renderPreviews();input.focus();}
  });
})();
