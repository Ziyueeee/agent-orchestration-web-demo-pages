const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset = (name, cls='') => `<img class="${cls}" src="assets/keyboard-${name}.svg" alt="">`;

// Shared by the clickable keyboard and its editing tests. Native typing keeps
// the browser's selection/composition behavior; virtual keys replace selection.
export function editMessage(text, start, end, key, limit=500) {
  start = Math.max(0,Math.min(text.length,start));
  end = Math.max(start,Math.min(text.length,end));
  if (key === 'Backspace') {
    if (start === end && start > 0) start -= [...text.slice(0,start)].at(-1).length;
    return {text:text.slice(0,start)+text.slice(end),caret:start};
  }
  let insert = key === 'Space' ? ' ' : key;
  const room = Math.max(0,limit-(text.length-(end-start)));
  let clipped='';
  for(const c of insert){if(clipped.length+c.length>room)break;clipped+=c;}
  insert=clipped;
  return {text:text.slice(0,start)+insert+text.slice(end),caret:start+insert.length};
}

export function mountMessageKeyboard(root, {onEdit,onSend,onDismiss,onVisibility,onNotice}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let open=false, shift=true, symbols=false, closeTimer;
  let editor = 'message';
  root.innerHTML = `
    <form class="natural-message-input" id="message-input-form">
      <button type="button" class="message-round" data-command="attach" aria-label="Add attachment">${asset('plus')}</button>
      <textarea id="message-input" aria-label="Message content" placeholder="Write a message…" inputmode="none" rows="1" maxlength="500" spellcheck="false"></textarea>
      <button type="button" class="message-round message-send" data-command="send" aria-label="Send message" disabled>Send</button>
    </form>
    <div class="gboard">
      <div class="keyboard-suggestions"><button class="keyboard-hide" data-command="hide" aria-label="Hide keyboard">${asset('hide')}</button><div class="suggestion-words" id="suggestion-words"></div><button data-command="voice" aria-label="Voice input">${asset('mic')}</button></div>
      <div class="keyboard-keys" id="keyboard-keys"></div>
      <div class="keyboard-system-nav"><span aria-hidden="true" class="nav-task-square"></span><span aria-hidden="true">${asset('home')}</span><button data-command="hide" aria-label="Dismiss keyboard">${asset('back')}</button></div>
    </div>`;
  const input=root.querySelector('#message-input');
  const keys=root.querySelector('#keyboard-keys');
  const suggestions=root.querySelector('#suggestion-words');
  function key(value,label=value,extra='') {
    return `<button type="button" class="keyboard-key ${extra}" data-key="${escape(value)}" aria-label="${escape(value==='Space'?'Space':value==='Backspace'?'Delete character':value)}">${label}</button>`;
  }
  function letters(chars,numbers=false) {
    return [...chars].map((c,i)=>key(symbols?c:shift?c.toUpperCase():c.toLowerCase(),`${escape(symbols?c:shift?c.toUpperCase():c.toLowerCase())}${numbers&&!symbols?`<small>${(i+1)%10}</small>`:''}`)).join('');
  }
  function paintKeys() {
    keys.innerHTML=`<div class="key-row">${letters(symbols?'1234567890':'qwertyuiop',true)}</div>
      <div class="key-row key-row-middle">${letters(symbols?'@#$%&-+()':'asdfghjkl')}</div>
      <div class="key-row"><button class="keyboard-key key-wide key-modifier ${shift&&!symbols?'is-shifted':''}" data-command="shift" aria-label="Shift" aria-pressed="${shift}">${asset('shift')}</button>${letters(symbols?'!\"\':;/?':'zxcvbnm')}${key('Backspace',asset('backspace'),'key-wide key-modifier')}</div>
      <div class="key-row"><button class="keyboard-key key-symbols key-modifier" data-command="symbols" aria-label="${symbols?'Show letters':'Show numbers and symbols'}">${symbols?'ABC':'?123'}</button>${key(',',`${asset('emoji','key-small-icon')}<span>,</span>`,'key-punctuation key-modifier')}<button class="keyboard-key key-language" data-command="language" aria-label="Keyboard language English">${asset('language')}</button>${key('Space','English','key-space')}${key('.','.','key-punctuation key-modifier')}<button class="keyboard-key key-wide key-enter" data-command="send" aria-label="${editor === 'info' ? 'Save note from keyboard' : 'Send from keyboard'}" ${input.value.trim()?'':'disabled'}>${asset('enter')}</button></div>`;
  }
  function sync(draft) {
    if(input.value!==draft) input.value=draft;
    const send=root.querySelector('.message-send');
    const hasText = Boolean(draft.trim());
    const note = editor === 'info';
    send.disabled = note && !hasText;
    send.innerHTML = note ? asset('submit-note') : hasText ? 'Send' : asset('mic');
    send.setAttribute('aria-label', note ? 'Save additional information' : hasText ? 'Send message' : 'Voice message input');
    const enter=keys.querySelector('.key-enter');
    if(enter) enter.disabled=!draft.trim();
    const words = note ? ['Please', 'Mention', 'Include'] : hasText ? ['your work','beautiful','Thank you!'] : ['Hi','Hello','Hey'];
    suggestions.innerHTML=words.map(word=>`<button type="button" data-suggestion="${escape(word)}">${escape(word)}</button>`).join('');
  }
  function insert(value) {
    const result=editMessage(input.value,input.selectionStart,input.selectionEnd,value,input.maxLength);
    input.value=result.text;
    input.focus({preventScroll:true});
    input.setSelectionRange(result.caret,result.caret);
    if (editor === 'message') onEdit(result.text);
    sync(result.text);
    if(shift&&!symbols&&/^[A-Z]$/.test(value)) {shift=false;paintKeys();}
  }
  root.addEventListener('pointerdown',event=>{if(event.target.closest('button'))event.preventDefault();});
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button||button.disabled||!open)return;
    if(button.dataset.key!==undefined){insert(button.dataset.key);return;}
    if(button.dataset.suggestion){insert(button.dataset.suggestion+' ');return;}
    switch(button.dataset.command){
      case 'hide': onDismiss(); break;
      case 'shift': shift=!shift; paintKeys(); break;
      case 'symbols': symbols=!symbols; paintKeys(); break;
      case 'send': if(input.value.trim())onSend(input.value);else onNotice('Voice input is not available in this demo'); break;
      case 'language': onNotice('English keyboard'); break;
      case 'voice': onNotice('Voice input is not available in this demo'); break;
      case 'attach': onNotice('Attachments are not available in this demo'); break;
    }
  });
  input.addEventListener('input',()=>{if(editor === 'message') onEdit(input.value);sync(input.value);});
  input.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();if(input.value.trim())onSend(input.value);}
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();onDismiss();}
  });
  root.querySelector('form').addEventListener('submit',event=>{event.preventDefault();if(input.value.trim())onSend(input.value);});
  function close({immediate=false}={}) {
    if(!open&&!immediate)return;
    open=false;clearTimeout(closeTimer);root.dataset.open='false';
    if(editor === 'message' && root.contains(document.activeElement)) (document.getElementById('dm-write')||document.getElementById('play')).focus({preventScroll:true});
    root.inert=true;onVisibility(false);
    if(immediate||reduced.matches)root.hidden=true;
    else closeTimer=setTimeout(()=>{if(!open)root.hidden=true;},340);
  }
  paintKeys();sync('');
  return {
    sync, close, get isOpen(){return open;},
    open({draft,recipient,kind = 'message'}){
      editor = kind;
      root.dataset.editor = editor;
      const note = editor === 'info';
      input.maxLength = note ? 180 : 500;
      input.setAttribute('aria-label', note ? 'Additional information' : 'Message content');
      clearTimeout(closeTimer);shift=!draft;symbols=false;
      sync(draft);paintKeys();input.placeholder = note ? 'Add information…' : `Message ${recipient}…`;
      root.hidden=false;root.inert=false;
      void root.offsetHeight;
      open=true;root.dataset.open='true';onVisibility(true);
      input.focus({preventScroll:true});input.setSelectionRange(input.value.length,input.value.length);
    },
  };
}
