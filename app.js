import {initialState, transition, isAccountChoice, isMessagePrompt, DEMO_MESSAGE} from './model.js?v=message-handoff-1';
import {accounts, accountFor} from './accounts.js';
import {mountBorderBeam} from './border-beam.js?v=waiting-pulse-2';
import {mountNaturalIsland} from './natural-island.js?v=side-dock-main-1';
import {mountSideDock} from './side-dock.js?v=1';
import {executionStatus} from './execution-status.js?v=message-handoff-1';
import {mountControlDock} from './control-dock.js?v=keyboard-fold-2';
import {mountTextSwap} from './text-swap.js?v=text-swap-1';
import {mountAccountChoice} from './account-choice.js?v=disabled-play-1';
import {mountMessageKeyboard} from './message-compose.js?v=info-keyboard-1';
import {mountAgentCursor} from './agent-cursor.js?v=glass-cursor-1';

const paths = {
  play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M9 5v14M16 5v14" stroke-width="3"/>',
  check:'<path d="m5 12 4.5 4.5L19 7"/>',
  replay:'<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
  expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  minimize:'<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/>',
  spark:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  home:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3Z"/>',
  reels:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5m4-5 3 5m-8 3 6 3.5-6 3.5Z"/>',
  plus:'<rect x="3" y="3" width="18" height="18" rx="6"/><path d="M12 7v10m-5-5h10"/>',
  heart:'<path d="M20.4 5.6c-2.3-2.2-5.8-1.7-8.4 1.2-2.6-2.9-6.1-3.4-8.4-1.2-2.6 2.6-1.8 6.2 1 9.2L12 22l7.4-7.2c2.8-3 3.6-6.6 1-9.2Z"/>',
  message:'<path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.4-5a9 9 0 1 1 16.6-4.5Z"/>',
  send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M11 13 22 2"/>',
  link:'<path d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  bookmark:'<path d="M5 3h14v19l-7-5-7 5Z"/>',
  back:'<path d="m14 5-7 7 7 7"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  arrowUp:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',
  grid:'<path d="M3 3h18v18H3ZM3 9h18M3 15h18M9 3v18M15 3v18"/>',
  person:'<path d="M3 7h6l3-4 3 4h6v14H3Z"/><circle cx="12" cy="12" r="2.2"/><path d="M8 19v-1a4 4 0 0 1 8 0v1"/>',
  personAdd:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m3-13v6m-3-3h6"/>',
  chevron:'<path d="m7 10 5 5 5-5"/>',
  signal:'<path d="M4 19v-3m5 3v-7m5 7V8m5 11V4" stroke-width="3"/>',
  wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/>',
  hand:'<path d="M8 13V4a2 2 0 0 1 4 0v7-4a2 2 0 0 1 4 0v5-2a2 2 0 0 1 4 0v6c0 5-3 7-7 7-3 0-5-2-6-4l-4-5a2 2 0 0 1 3-3Z"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
const $ = id => document.getElementById(id);
const demoParams = new URLSearchParams(location.search);
mountSideDock($('phone-screen'), $('dock'));
const esc = text => String(text).replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const naturalIsland = mountNaturalIsland($('natural-island'), icon);
const borderBeam = mountBorderBeam($('edge-light'), $('natural-island').querySelector('.island-native-glow'));
const statusTextSwap = mountTextSwap($('status-text'));
const agentCursor = mountAgentCursor($('agent-cursor'));

const steps = [
  {name:'Open Instagram',caption:'It starts with a goal',sub:'The agent opens Instagram to find the account',duration:3000,cursor:[102,764]},
  {name:'Search for a user',caption:'Typing the username',sub:'Entering mina.design in the search field',duration:3400,cursor:[199,111]},
  {name:'Find the account',caption:'Meet Mina Chen',sub:'Finding the right designer in the search results',duration:3100,cursor:[178,245]},
  {name:'Open the profile',caption:'A closer look at her profile',sub:'Checking her username and bio before following',duration:3300,cursor:[91,369]},
  {name:'Follow the user',caption:'Now following Mina Chen',sub:'The button now says Following',duration:2300,cursor:[91,369]},
  {name:'Send a message',caption:'What content do you want to send?',sub:'Add a note for your agent or take control to write the message',duration:0,cursor:[195,712]},
  {name:'Return to Agent',caption:'Followed. Message sent.',sub:'Replay the demo or jump to any step',duration:900,cursor:[195,712]}
];
const stepNumber = index => String(index + 1).padStart(2, '0');
const demoStages = [
  {name:'Agent action',step:0},
  {name:'Dock to side'},
  {name:'Action required',step:1},
  {name:'Agent action',step:2},
  {name:'Take control',step:5},
  {name:'Tap the message field'},
  {name:'Return to agent',step:6},
];
function currentDemoStage() {
  if (state.step === 6) return 6;
  if (state.mode === 'manual' && state.step === 5) return 5;
  if (state.mode === 'manual' || state.step === 5) return 4;
  if (state.needsAccountChoice) return 2;
  if (state.step === 1) return 1;
  return state.step === 0 ? 0 : 3;
}
$('steps').innerHTML = demoStages.map((stage, index) => `
  <button class="step" data-stage="${index}" ${stage.step === undefined ? '' : `data-step="${stage.step}"`} type="button" aria-label="Step ${index+1} of ${demoStages.length}, ${stage.name}">
    <span class="step-number" aria-hidden="true">${stepNumber(index)}</span>
    <span class="step-name">${stage.name}</span>
  </button>`).join('');
const stepButtons = $('steps').querySelectorAll('.step');

let state = initialState();
if (demoParams.get('at') === 'message') state = transition(state,{type:'JUMP', step:5});
// Direct static review states; no new autoplay or glow transitions are started.
const dockGlowReview=new URLSearchParams(location.search).get('glowReview');
if(['running','paused','manual','tucked'].includes(dockGlowReview)) {
  state=transition(state,{type:'JUMP',step:3});
  if(['running','tucked'].includes(dockGlowReview))state=transition(state,{type:'RESUME'});
  if(dockGlowReview==='manual')state=transition(state,{type:'TAKEOVER'});
  document.body.dataset.dockGlowReview=dockGlowReview;
}
let screen = 'mirror';
let timer = null;
let timerEnd = 0;
let remaining = null;
let typing = null;
let toastTimer = null;
let messageTapTimer = null;
let infoOpen = false;
let resumeAfterInfo = false;
let renderKey = '';
let scale = 1;
let previousDockPrompt = false;
const accountChoice = mountAccountChoice($('dock-status'), () => scale);
const controlDock = mountControlDock($('dock'), $('drag-handle'), $('dock-viewport'), () => scale, {
  onPlacementChange() {
    syncDockPrompt();
    if (state.mode === 'auto' && state.step === 1) {
      render();
      if ($('dock').dataset.placement === 'right') {
        clearTimeout(timer);
        timerEnd = Math.max(timerEnd, performance.now() + 900);
        timer = setTimeout(() => dispatch({type:'ADVANCE'}), timerEnd - performance.now());
      }
    }
    if (infoOpen || screen !== 'mirror' || !(isAccountChoice(state) || isMessagePrompt(state))) return;
    // Wait for the release to commit its placement before presenting a question.
    queueMicrotask(() => {
      if (!infoOpen && screen === 'mirror' && controlDock.isSideDocked() &&
          (isAccountChoice(state) || isMessagePrompt(state))) controlDock.returnHome();
    });
  },
  onDismissKeyboard:dismissKeyboard,
});
const messageKeyboard = mountMessageKeyboard($('message-keyboard'), {
  onEdit:text=>dispatch({type:'EDIT_MESSAGE',text}),
  onSend(text) {
    if (infoOpen) {
      dispatch({type:'INFO',text});
      closeInfo();
      toast('Information saved for this demo');
      return;
    }
    const before = state;
    dispatch({type:'SEND_MESSAGE'});
    if (state !== before) toast('Message sent');
  },
  onDismiss:dismissKeyboard,
  onVisibility(visible) {
    $('phone-screen').dataset.keyboard = String(visible);
    controlDock.setKeyboard(visible ? $('message-keyboard') : null, state.mode === 'manual');
    syncPlaybackButton();
  },
  onNotice:toast,
});
$('account-options').innerHTML = accounts.map(account => `<button type="button" class="account-option" data-account="${account.username}" aria-label="Choose ${account.username}, ${account.name}">${account.username}</button>`).join('');

function showPhoneOnMobile() {
  if (innerWidth <= 760) {
    document.querySelector('.stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  }
}

function dispatch(event) {
  const previous = state;
  const next = transition(state,event);
  if (next === state) return;
  const takingOver = next.mode === 'manual' && previous.mode !== 'manual';
  if (state.mode === 'auto' && timer) remaining = Math.max(0,timerEnd - performance.now());
  controlDock.cancelDemoDrag();
  cancelMessageTap();
  clearTimeout(timer); timer = null;
  clearInterval(typing); typing = null;
  state = next;
  if (state.step !== previous.step || event.type === 'JUMP' || event.type === 'REPLAY') remaining = null;
  if (event.type === 'REPLAY' || event.type === 'JUMP') {
    naturalIsland.reset();
    agentCursor.reset();
    screen = 'mirror'; infoOpen = false; resumeAfterInfo = false;
    controlDock.cancelDrag();
    if (event.type === 'REPLAY') controlDock.returnHome();
    $('phone-toast').classList.remove('visible');
    $('phone-toast').textContent = '';
    clearTimeout(toastTimer);
    renderKey = '';
  }
  render();
  if (!infoOpen && (state.mode !== 'manual' || state.step !== 5 || screen !== 'mirror')) messageKeyboard.close({immediate:['JUMP','REPLAY'].includes(event.type)});
  // Tuck once on handover; manual interactions can keep a pulled-up bar open.
  if (takingOver) controlDock.tuck();
  if (['START','REPLAY','JUMP'].includes(event.type)) showPhoneOnMobile();
  if (state.mode === 'auto') {
    const duration = remaining ?? steps[state.step].duration;
    // Focus the search field on arrival; other taps lead into their result.
    if (state.step < 5) agentCursor.cueTap(state.step === 1 ? Math.min(680,duration) : duration-220);
    timerEnd = performance.now() + duration;
    timer = setTimeout(() => dispatch({type:'ADVANCE'}),duration);
    if (state.step === 1 && screen === 'mirror' && !infoOpen) controlDock.demoDragRight();
    startTyping();
  }
}

function startTyping() {
  if (state.mode !== 'auto' || state.step !== 1 || screen !== 'mirror') return;
  const input = $('ig-search');
  if (!input) return;
  const target = 'mina.design';
  let length = input.value.length;
  // Let the glass point arrive and press before characters appear.
  typing = setTimeout(() => {
    if (state.mode !== 'auto') return;
    typing = setInterval(() => {
      if (state.mode !== 'auto') {clearInterval(typing); return;}
      length++;
      input.value = target.slice(0,length);
      if (length >= target.length) clearInterval(typing);
    },125);
  },length ? 0 : 860);
}

function toast(text) {
  clearTimeout(toastTimer);
  $('phone-toast').textContent = text;
  $('phone-toast').classList.add('visible');
  toastTimer = setTimeout(()=>$('phone-toast').classList.remove('visible'),2600);
}

function bottomNav(selected='home') {
  return `<nav class="ig-bottom" aria-label="Instagram navigation">
    <button aria-label="Home" data-action="home" class="${selected==='home'?'selected':''}">${icon('home')}</button>
    <button aria-label="Search Instagram" data-action="search" class="${selected==='search'?'selected':''}">${icon('search')}</button>
    <button aria-label="Create post" data-action="unavailable">${icon('plus')}</button>
    <button aria-label="Reels" data-action="unavailable">${icon('reels')}</button>
    <button aria-label="Your profile" data-action="unavailable"><img class="tiny-avatar" src="assets/profile-you.jpg" alt=""></button>
  </nav>`;
}

function homeView() {
  const stories = [['profile-you.jpg','Your story'],['profile-mina.jpg','mina.design'],['profile-ella.jpg','ella.summers'],['gallery.jpg','studio.olio'],['chair.jpg','form.archive']];
  return `<div class="app-content instagram-feed">
    <div class="ig-header"><img class="wordmark" src="assets/instagram-wordmark.png" alt="Instagram"><span class="feed-chevron">${icon('chevron')}</span><button data-action="unavailable" aria-label="Notifications">${icon('heart')}<i class="notification-dot"></i></button><button data-action="unavailable" aria-label="Messages">${icon('send')}</button></div>
    <div class="stories">${stories.map(([image,name],i)=>`<div class="story"><div class="story-ring ${i===0?'flat':''}"><img src="assets/${image}" alt="">${i===0?'<span class="story-add">+</span>':''}</div><span>${name}</span></div>`).join('')}</div>
    <div class="post-head"><img src="assets/gallery.jpg" alt=""><div class="post-author"><strong>studio.olio</strong><span>Original audio</span></div><button data-action="unavailable" class="post-more" aria-label="Post options">···</button></div>
    <div class="feed-media"><img class="feed-art" src="assets/studio.jpg" alt="Creative workspace by a sunlit window"><span class="carousel-count">1 / 3</span></div>
    <div class="post-actions"><button data-action="unavailable" aria-label="Like post">${icon('heart')}<span>1,284</span></button><button data-action="unavailable" aria-label="View comments">${icon('message')}<span>24</span></button><button data-action="unavailable" aria-label="Share post">${icon('send')}<span>18</span></button><button data-action="unavailable" aria-label="Save post">${icon('bookmark')}</button></div>
    <div class="post-copy"><b>studio.olio</b> A little room for slower mornings. Light, plants, and a place to make something. <span class="muted">more</span><br><span class="muted">View all 24 comments</span><small>2 hours ago</small></div>
  </div>${bottomNav()}`;
}

function result(image,username,name,description,primary=false) {
  const selectable = accounts.some(account => account.username === username);
  return `<button class="account-result ${primary?'primary':''}" data-action="${selectable?'profile':'other-account'}" data-account="${esc(username)}" aria-label="${esc(username)}, ${esc(name)}"><img src="assets/${image}" alt=""><span class="result-copy"><strong>${esc(username)}</strong><span class="result-name">${esc(name)}</span><small>${esc(description)}</small></span><span class="result-close" aria-hidden="true">×</span></button>`;
}

function searchView() {
  const query = state.query.toLowerCase().replace(/^@/,'');
  const matches = ['mina.design','mina chen','mina'].some(name=>name.includes(query) || query.includes(name));
  const results = state.step === 2 && query;
  return `<div class="app-content instagram-search">
    <form class="search-header" id="search-form"><button type="button" data-action="home" aria-label="Back to Instagram">${icon('back')}</button><label class="search-field">${icon('search')}<input id="ig-search" type="search" aria-label="Search Instagram username" autocomplete="off" spellcheck="false" placeholder="Search" value="${esc(state.step===1 && state.mode==='auto' ? '' : state.query)}"><button type="button" data-action="clear-search" aria-label="Clear search" class="search-clear">×</button></label></form>
    <div class="search-tabs"><span class="${results?'':'active'}">For you</span><span class="${results?'active':''}">Accounts</span><span>Audio</span><span>Tags</span><span>Places</span></div>
    ${results ? matches ? `<div class="results-heading"><span>Accounts</span><span>See all</span></div>
      ${accounts.map(account => result(account.image,account.username,`${account.name} · ${account.category}`,`${account.followers} followers`,account.username === state.account)).join('')}
      ${result('profile-ella.jpg','minachen.archive','Mina’s archive','Followed by ella.summers')}
      ${result('workspace.jpg','mina.designlab','Mina Design Lab','Design studio · 2,184 followers')}
      ${result('chair.jpg','mina.objects','Mina Objects','Furniture, form & everyday objects')}` : `<div class="empty-search">${icon('search')}No accounts found for “${esc(state.query)}”<br><small>This demo uses @mina.design.</small></div>` : `<div class="results-heading"><span>Recent</span><span>See all</span></div>
      ${result('profile-ella.jpg','ella.summers','Ella Summers','Followed by studio.olio')}
      ${result('gallery.jpg','studio.olio','Olio Studio','Art, objects & everyday inspiration')}
      ${result('chair.jpg','form.archive','Form Archive','A collection of considered spaces')}
      ${result('books.jpg','paper.days','Paper Days','Independent print & visual culture')}`}
    ${state.mode==='manual' ? '<div class="search-suggestion"><strong>You are in control</strong>Enter mina.design and press Enter to see results.</div>' : ''}
  </div>${bottomNav('search')}`;
}

function profileView() {
  const account = accountFor(state);
  const posts = ['gallery.jpg','post-1.svg','studio.jpg','chair.jpg','books.jpg','workspace.jpg','post-2.svg','gallery.jpg','post-4.svg'];
  return `<div class="app-content instagram-profile">
    <div class="profile-header"><button data-action="search-results" aria-label="Back to search results">${icon('back')}</button><span>${account.username}</span><button class="more" data-action="unavailable" aria-label="Profile options">···</button></div>
    <div class="profile-overview"><div class="profile-avatar-ring"><img class="profile-avatar" src="assets/${account.image}" alt="${account.name} demo profile photo"></div><div class="profile-stat"><b>${account.posts}</b><span>posts</span></div><div class="profile-stat"><b>${account.followers}</b><span>followers</span></div><div class="profile-stat"><b>${account.following}</b><span>following</span></div></div>
    <div class="profile-bio"><b>${account.name}</b><div class="category">${account.category}</div><div>${account.bio}<br>${account.detail}</div><div class="bio-link">${icon('link')} ${account.username}/work</div><div class="followed-by"><span class="mutual-avatars"><img src="assets/profile-ella.jpg" alt=""><img src="assets/gallery.jpg" alt=""></span><span>Followed by <b>studio.olio</b> and <b>12 others</b></span></div></div>
    <div class="profile-buttons"><button class="follow ${state.following?'is-following':''}" data-action="follow" aria-label="${state.following?'Following':'Follow'} ${account.name}">${state.following?`Following ${icon('chevron')}`:'Follow'}</button><button class="message" data-action="message">Message</button><button class="add-person" data-action="unavailable" aria-label="Similar accounts">${icon('personAdd')}</button></div>
    <div class="highlights">${[['gallery.jpg','Work'],['chair.jpg','Everyday'],['workspace.jpg','Process'],['books.jpg','Inspiration']].map(([image,name])=>`<div class="highlight"><img src="assets/${image}" alt="">${name}</div>`).join('')}</div>
    <div class="profile-tabs"><span>${icon('grid')}</span><span>${icon('reels')}</span><span>${icon('person')}</span></div>
    <div class="photo-grid">${posts.map((image,i)=>`<div class="photo-cell"><img src="assets/${image}" alt="Design inspiration ${i+1}">${i===1||i===4?'<span class="post-stack" aria-label="Multiple photos">▣</span>':''}</div>`).join('')}</div>
  </div>${bottomNav('search')}`;
}

function messageView() {
  const account=accountFor(state);
  return `<div class="dm-screen app-content">
    <div class="dm-header"><button data-action="profile" data-account="${account.username}" aria-label="Back to profile">${icon('back')}</button><img src="assets/${account.image}" alt=""><div class="dm-header-name"><strong>${account.name}</strong><small>${account.username}</small></div><button class="dm-more" data-action="unavailable" aria-label="Conversation options">···</button></div>
    <div class="dm-thread" id="dm-thread"><div class="dm-recipient"><img src="assets/${account.image}" alt="${account.name}"><h2>${account.name}</h2><p>${account.username} · Instagram</p><p>${account.followers} followers · ${account.posts} posts</p><p class="dm-following">You follow this account</p><button data-action="profile" data-account="${account.username}">View profile</button></div>
    ${state.sentMessage?`<div class="dm-message" role="status"><time>Today, 9:41 AM</time><div class="dm-bubble">${esc(state.sentMessage)}</div><small>Sent just now</small></div>`:''}</div>
    ${state.mode==='complete'?'<div class="dm-complete">Your message has been sent.</div>':state.sentMessage?'':`<div class="dm-composer"><span class="dm-camera">${icon('instagram')}</span><button id="dm-write" class="dm-write" data-action="write-message" aria-label="Write a message">${esc(state.messageDraft||'Message…')}</button>${icon('heart')}</div>`}
  </div>`;
}

// Show the tucked bar first, then use the same field as a real tap.
function cancelMessageTap() {
  if (messageTapTimer === null) return;
  clearTimeout(messageTapTimer);
  messageTapTimer = null;
  $('dm-write')?.removeAttribute('data-demo-tap');
  syncPlaybackButton();
}
function scheduleMessageTap() {
  cancelMessageTap();
  const field = $('dm-write');
  if (!field || infoOpen || screen !== 'mirror') return;
  showPhoneOnMobile();
  void field.offsetWidth;
  field.setAttribute('data-demo-tap','');
  messageTapTimer = setTimeout(() => {
    cancelMessageTap();
    if (field.isConnected && !messageKeyboard.isOpen) field.click();
  }, 1200);
  syncPlaybackButton();
}
$('phone-screen').addEventListener('pointerdown', cancelMessageTap, {capture:true});

function openMessageKeyboard() {
  cancelMessageTap();
  if(infoOpen||state.mode!=='manual'||state.step!==5||screen!=='mirror')return;
  naturalIsland.collapseExpanded();
  messageKeyboard.open({draft:state.messageDraft,recipient:accountFor(state).name});
}

function taskView() {
  const account = accountFor(state);
  return `<div class="task-view app-content"><div class="task-natural"><span>✳</span> natural</div><span class="task-kicker">YOUR AGENT IS ON IT</span><h2>Find inspiration.<br>Say hello.</h2><div class="task-bubble">Find @mina.design on Instagram, follow her, then send a message.</div><div class="task-progress"><div class="task-progress-title">${icon(state.mode==='complete'?'check':'instagram')}<span>${state.mode==='complete'?`Message sent to ${account.name}`:steps[state.step].name}</span></div><p>${isMessagePrompt(state)?'Add a note for your agent or take control to write the message in the execution screen.':isAccountChoice(state)?'Choose an account in the execution screen to continue.':state.sentMessage&&state.mode==='manual'?'Message sent. Return control to the agent to finish the task.':state.mode==='manual'?'You have control. Return to the execution screen to continue.':state.mode==='paused'?'The task is paused. Return to the execution screen to resume.':state.mode==='idle'?'Your task is ready. Start the demo when you are ready.':state.mode==='complete'?`You followed ${account.name} and sent a message.`:'Your agent is on it. Check its progress anytime.'}</p><button class="return-mirror" id="return-mirror">View execution screen ${icon('arrow')}</button></div>${state.info?`<p class="task-note">Additional information: ${esc(state.info)}</p>`:''}</div>`;
}

function syncDockPrompt() {
  const prompt = isAccountChoice(state) ? 'account' : isMessagePrompt(state) ? 'message' : false;
  const dock = $('dock');
  dock.toggleAttribute('data-attention', Boolean(prompt) && !infoOpen);
  const sideReturn = $('side-return');
  dock.toggleAttribute('data-note', infoOpen);
  dock.querySelector('.side-prompt').textContent = infoOpen ? 'You are in control' : 'Action Required';
  sideReturn.inert = infoOpen || state.mode !== 'manual' || !controlDock.isSideDocked();
  sideReturn.setAttribute('aria-hidden', String(sideReturn.inert));
  accountChoice.update(!infoOpen && dock.dataset.placement === 'floating' && prompt,
    {immediate:infoOpen || controlDock.isSideDocked() || screen !== 'mirror'});
}

function render() {
  const current = steps[state.step];
  const status = executionStatus(state);
  const isManual = state.mode === 'manual';
  const isComplete = state.mode === 'complete';
  const choosing = isAccountChoice(state);
  const messagePrompt = isMessagePrompt(state);
  const actionRequired = choosing || messagePrompt;
  const account = accountFor(state);
  $('phone-screen').dataset.mode = state.mode;
  $('phone-screen').dataset.step = state.step;
  $('stage-tag').textContent = choosing || messagePrompt ? 'Action required' : {idle:'Ready',auto:'Agent running',paused:'Paused',manual:'Manual control',complete:'Task complete'}[state.mode];
  const currentStage = currentDemoStage();
  stepButtons.forEach((button, index) => {
    const done = index < currentStage || isComplete;
    if (button.classList.contains('done') !== done) {
      button.classList.toggle('done', done);
      button.querySelector('.step-number').innerHTML = done ? icon('check') : stepNumber(index);
    }
    const active = index === currentStage && !done;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  syncPlaybackButton();
  $('caption-title').textContent = messagePrompt?'What content do you want to send?':choosing?'Which account did you have in mind?':state.mode==='idle'?'Your task is ready':isManual?'You are in control':state.mode==='paused'?'Paused. Your progress is saved.':state.step===6&&state.mode==='auto'?'Finishing the task':state.step===2?`Meet ${account.name}`:state.step===3?'A closer look at the profile':state.step===4?`Now following ${account.name}`:current.caption;
  $('caption-subtitle').textContent = messagePrompt?current.sub:choosing?'Choose in the dialog to continue':isManual&&state.sentMessage?'Message sent. Return to Agent to finish':isManual&&state.step===5?'Write your message, then tap Send':isManual?'Use Instagram, then return control to the agent':state.mode==='paused'?'Resume the demo or select Take control':state.mode==='idle'?(document.body.matches('.showcase-a,.showcase-curtain')?'Tap play in the phone to begin':'Press Start to watch the agent work'):state.step===6&&state.mode==='auto'?'The agent is closing out the task':state.step===3?'Checking the username and bio before following':current.sub;
  if (currentStage === 1) {
    const docked = controlDock.isSideDocked();
    $('caption-title').textContent = docked ? 'The agent keeps working' : 'Docking the control bar';
    $('caption-subtitle').textContent = docked ? 'The bar returns when your input is needed' : 'The bar moves aside while the agent searches';
  }
  $('dock').hidden = screen !== 'mirror';
  $('agent-cursor').style.display = screen === 'mirror' ? '' : 'none';
  $('edge-light').style.display = screen === 'mirror' ? '' : 'none';
  $('edge-light').dataset.running = String(state.mode === 'auto' && screen === 'mirror');
  naturalIsland.update(state, status);
  borderBeam.update(state, screen === 'mirror');
  $('island-control').disabled = !status.action || infoOpen;
  $('island-control').setAttribute('aria-label',status.actionLabel);
  statusTextSwap.update(infoOpen ? 'You are in control' : status.label,
    {immediate:screen !== 'mirror'});
  $('status-mark').innerHTML = infoOpen ? icon('hand') : status.animated ? '<span class="spinner"></span>' : icon(status.mark);
  $('status-toggle').innerHTML = isManual ? '<span>Return to Agent</span>' : icon(state.mode==='auto'?'pause':isComplete?'check':'play');
  $('status-toggle').disabled = isComplete || infoOpen || actionRequired;
  $('status-toggle').setAttribute('aria-label',state.mode==='auto'?'Pause agent':isManual?'Return to agent':actionRequired?'Waiting for your input':'Resume agent');
  $('take-control').innerHTML = `<img src="assets/${isManual?'agent-control':'toolbar-take-control'}.svg" alt=""><span>${isManual?'Agent Control':'Take Control'}</span>`;
  $('take-control').disabled = isComplete;
  $('add-info').disabled = isComplete;
  $('app-screen').inert = infoOpen;
  const dockPrompt = choosing ? 'account' : messagePrompt ? 'message' : false;
  const newPrompt = dockPrompt && dockPrompt !== previousDockPrompt;
  if (newPrompt) controlDock.cancelDrag();
  syncDockPrompt();
  if (newPrompt && !infoOpen) controlDock.returnHome();
  previousDockPrompt = dockPrompt;
  const key = `${screen}|${state.step}|${state.following}|${state.query}|${state.account}|${state.sentMessage}|${screen==='task'?state.mode+state.info:state.mode==='manual'?'manual':'agent'}`;
  if (key !== renderKey) {
    renderKey = key;
    $('app-screen').innerHTML = screen==='task' ? taskView() : state.step===0 ? homeView() : state.step<=2 ? searchView() : state.step>=5 ? messageView() : profileView();
    bindApp();
  }
  $('app-screen').querySelectorAll('button,input').forEach(el => {
    if (el.id !== 'return-mirror') el.disabled = !isManual;
  });
  if (isManual && $('ig-search')) $('ig-search').value = state.query;
  if($('dm-write')) $('dm-write').textContent=state.messageDraft||'Message…';
  if (!infoOpen && messageKeyboard.isOpen) messageKeyboard.sync(state.messageDraft);
  positionCursor();
}

function positionCursor() {
  const targets = ['.ig-bottom [data-action="search"]','#ig-search','.account-result.primary','.follow','.message','#dm-write','.dm-bubble'];
  const target = $('app-screen').querySelector(targets[state.step]);
  let [x,y] = steps[state.step].cursor;
  if(target){
    const box=target.getBoundingClientRect(), parent=$('phone-screen').getBoundingClientRect();
    const horizontalAnchor = box.width/scale > 70 ? .72 : .5;
    x=(box.left-parent.left+box.width*horizontalAnchor)/scale;
    y=(box.top-parent.top+box.height/2)/scale;
  }
  agentCursor.update(state,{x,y},screen === 'mirror' && !infoOpen);
}

function bindApp() {
  $('return-mirror')?.addEventListener('click',()=>{screen='mirror';renderKey='';render();startTyping();});
  $('search-form')?.addEventListener('submit',event=>{
    event.preventDefault();
    dispatch({type:'SEARCH',query:$('ig-search').value});
  });
  $('app-screen').querySelectorAll('[data-action]').forEach(button => button.addEventListener('click',()=>{
    if (state.mode !== 'manual') return;
    switch(button.dataset.action) {
      case 'search': case 'clear-search':
        dispatch({type:'SEARCH',query:''}); $('ig-search')?.focus(); break;
      case 'search-results': dispatch({type:'SEARCH',query:state.account}); break;
      case 'profile': dispatch({type:'OPEN_PROFILE',username:button.dataset.account}); break;
      case 'message': if(state.following)dispatch({type:'OPEN_MESSAGE'});else toast('Follow this account before writing a message'); break;
      case 'write-message': openMessageKeyboard(); break;
      case 'follow':
        if(!state.following){dispatch({type:'FOLLOW'});toast(`Now following ${accountFor(state).name}`);}
        else toast('You already follow this account');
        break;
      case 'home': dispatch({type:'HOME'}); break;
      case 'other-account': toast('The target account is @mina.design'); break;
      default: toast('This demo covers search, follow and messaging');
    }
  }));
}

function readyForMessageTap() {
  return state.mode === 'manual' && state.step === 5 && screen === 'mirror' &&
    !infoOpen && !messageKeyboard.isOpen;
}

function syncPlaybackButton() {
  const playing = state.mode === 'auto' || messageTapTimer !== null;
  const label = playing ? 'Pause demo' : readyForMessageTap() ? 'Play input demo'
    : isMessagePrompt(state) ? 'Take control to write' : isAccountChoice(state) ? 'Choose an account'
    : {idle:'Start demo',paused:'Resume demo',manual:'Return to agent',complete:'Play again'}[state.mode];
  $('play').innerHTML = `${icon(playing?'pause':state.mode==='complete'?'replay':'play')}<span>${label}</span>`;
}

// Only the presentation controls simulate a tap. Phone controls always act directly.
function toggleDemoPlayback() {
  if (messageTapTimer !== null) { cancelMessageTap(); return; }
  if (readyForMessageTap()) { scheduleMessageTap(); return; }
  const playInput = isMessagePrompt(state) && !infoOpen;
  togglePlayback();
  if (playInput && readyForMessageTap()) scheduleMessageTap();
}

function togglePlayback() {
  if(infoOpen) closeInfo();
  if(isMessagePrompt(state)) {screen='mirror';dispatch({type:'TAKEOVER'});return;}
  if(isAccountChoice(state)) {
    screen = 'mirror'; render(); controlDock.reveal(); naturalIsland.collapseExpanded(); accountChoice.focus(); return;
  }
  dispatch({type:state.mode==='auto'?'PAUSE':state.mode==='manual'?'RELEASE':state.mode==='complete'?'REPLAY':'START'});
}
function openInfo() {
  cancelMessageTap();
  if(state.mode==='complete') return;
  messageKeyboard.close();
  resumeAfterInfo = state.mode==='auto';
  if(resumeAfterInfo) dispatch({type:'PAUSE'});
  infoOpen = true;render();
  messageKeyboard.open({kind:'info', draft:state.info});
}
function dismissKeyboard() {
  if (infoOpen) closeInfo();
  else messageKeyboard.close();
}
function closeInfo() {
  infoOpen = false;
  messageKeyboard.close();
  render();
  if(resumeAfterInfo && state.mode==='paused') dispatch({type:'RESUME'});
  resumeAfterInfo = false;
  $(state.mode === 'manual' ? 'status-toggle' : 'add-info').focus({preventScroll:true});
}
$('play').addEventListener('click',toggleDemoPlayback);
$('replay').addEventListener('click',()=>dispatch({type:'REPLAY'}));
$('status-toggle').addEventListener('click',togglePlayback);
$('side-return').addEventListener('click',()=>{
  togglePlayback();
  $('drag-handle').focus({preventScroll:true});
});
$('island-control').addEventListener('click',togglePlayback);
$('account-options').addEventListener('click',event=>{
  const option = event.target.closest('[data-account]');
  if(option && !infoOpen && screen === 'mirror') dispatch({type:'CHOOSE_ACCOUNT',username:option.dataset.account});
});
$('steps').addEventListener('click',event=>{
  const button = event.target.closest('[data-stage]');
  if (!button) return;
  const stage = Number(button.dataset.stage);
  if (stage === 1) {
    dispatch({type:'JUMP',step:0});
    controlDock.returnHome();
    dispatch({type:'START'});
    dispatch({type:'ADVANCE'});
    return;
  }
  if (stage === 5) {
    if (state.mode === 'manual' && state.step === 5 && screen === 'mirror' && !infoOpen) {
      // A step jump prepares the field without starting playback or clearing a draft.
      cancelMessageTap();
      if (messageKeyboard.isOpen) messageKeyboard.close();
      else controlDock.tuck();
    } else {
      if (!isMessagePrompt(state) || infoOpen || screen !== 'mirror') dispatch({type:'JUMP',step:5});
      dispatch({type:'TAKEOVER'});
    }
    showPhoneOnMobile();
    return;
  }
  if (stage === 6) {
    dispatch({type:'JUMP',step:5});
    dispatch({type:'TAKEOVER'});
    dispatch({type:'EDIT_MESSAGE',text:DEMO_MESSAGE});
    dispatch({type:'SEND_MESSAGE'});
    return;
  }
  dispatch({type:'JUMP',step:demoStages[stage].step});
});
$('take-control').addEventListener('click',()=>{
  if(state.mode==='manual'){dispatch({type:'RELEASE'});toast(isMessagePrompt(state)?'Write your message to continue':isAccountChoice(state)?'Choose an account to continue':'The agent has resumed');}
  else{dispatch({type:'TAKEOVER'});toast('You are now in control');}
});
$('add-info').addEventListener('click',openInfo);
$('back').addEventListener('click',()=>{controlDock.cancelDemoDrag();messageKeyboard.close();screen='task';renderKey='';render();});

function resizePhone() {
  const presentation = document.body.classList.contains('presentation');
  const mobile = innerWidth <= 760;
  const availableHeight = presentation ? innerHeight - (mobile?155:122) : innerHeight - (innerHeight<=850?210:245);
  const availableWidth = $('stage-tag').parentElement.parentElement.clientWidth;
  scale = Math.min(1,(availableWidth-4)/406,mobile&&!presentation?1:Math.max(440,availableHeight)/860);
  $('phone').style.transform = `scale(${scale})`;
  $('phone-space').style.width = `${406*scale}px`;
  $('phone-space').style.height = `${860*scale}px`;
  positionCursor();
}
function setPresentation(value) {
  document.body.classList.toggle('presentation',value);
  $('present-mode').setAttribute('aria-pressed',String(value));
  resizePhone();
  window.scrollTo({top:0,behavior:'instant'});
}
$('present-mode').addEventListener('click',()=>setPresentation(true));
$('exit-presentation').addEventListener('click',()=>setPresentation(false));
window.addEventListener('resize',resizePhone);
document.addEventListener('keydown',event=>{
  if (event.key==='Escape') {if(messageKeyboard.isOpen){dismissKeyboard();return;}if(naturalIsland.collapseExpanded())return;if(infoOpen)closeInfo();else setPresentation(false);return;}
  if (messageKeyboard.isOpen) return;
  if (['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (event.code==='Space' && !document.activeElement?.closest('button')) {event.preventDefault();toggleDemoPlayback();}
  if (event.key.toLowerCase()==='r') dispatch({type:'REPLAY'});
  if (event.key==='ArrowRight') dispatch({type:'JUMP',step:state.step+1});
  if (event.key==='ArrowLeft') dispatch({type:'JUMP',step:state.step-1});
  if (event.key.toLowerCase()==='f') setPresentation(!document.body.classList.contains('presentation'));
});

render();resizePhone();
if(dockGlowReview==='tucked')controlDock.tuck();
if (demoParams.get('preview') === 'side-recenter') {
  dispatch({type:'JUMP',step:4});
  controlDock.dockToSide('right');
}
if (demoParams.get('at') === 'keyboard') $('steps').querySelector('[data-stage="5"]').click();
if (demoParams.get('at') === 'dock') $('steps').querySelector('[data-stage="1"]').click();
