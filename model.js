import {accounts} from './accounts.js';

export const DEMO_MESSAGE = 'Hi Mina, I love your work!';
export const initialState = () => ({step:0, mode:'idle', following:false, query:'', info:'', account:'mina.design', needsAccountChoice:false, needsMessage:false, messageDraft:'', sentMessage:''});
export const isAccountChoice = state => state.mode === 'paused' && state.needsAccountChoice;
export const isMessagePrompt = state => state.mode === 'paused' && state.needsMessage && state.step === 5;

export function transition(state, event) {
  if (event.type === 'REPLAY') return {...initialState(), mode:'auto'};
  if (event.type === 'JUMP') {
    const step = Math.max(0, Math.min(6, Number(event.step) || 0));
    return {...initialState(), step, query:step >= 1 ? 'mina.design' : '', following:step >= 4,
      needsAccountChoice:step === 1, needsMessage:step === 5, sentMessage:step === 6 ? DEMO_MESSAGE : '', mode:step === 6 ? 'complete' : 'paused'};
  }
  if (state.mode === 'complete') return state;
  switch (event.type) {
    case 'START':
    case 'RESUME':
      return ['idle', 'paused'].includes(state.mode) && !state.needsAccountChoice && !state.needsMessage ? {...state, mode:'auto'} : state;
    case 'ADVANCE': {
      if (state.mode !== 'auto') return state;
      if (state.step === 6 && state.sentMessage) return {...state, mode:'complete'};
      if (state.step === 1) return {...state, mode:'paused', needsAccountChoice:true};
      if (state.step >= 4) return {...state, step:5, mode:'paused', following:true, needsMessage:true};
      const step = state.step + 1;
      return {...state, step, query:step >= 1 ? state.account : '',
        following:state.following || step >= 4, mode:'auto'};
    }
    case 'PAUSE': return state.mode === 'auto' ? {...state, mode:'paused', needsAccountChoice:state.step === 1} : state;
    case 'CHOOSE_ACCOUNT':
      return isAccountChoice(state) && accounts.some(account => account.username === event.username)
        ? {...state, account:event.username, query:event.username, step:2, mode:'auto', needsAccountChoice:false, following:false, needsMessage:false, messageDraft:'', sentMessage:''} : state;
    case 'TAKEOVER': return {...state, mode:'manual'};
    case 'RELEASE': return state.mode === 'manual'
      ? {...state, mode:state.needsAccountChoice || state.needsMessage ? 'paused' : 'auto', step:state.needsAccountChoice ? 1 : state.needsMessage ? 5 : state.step} : state;
    case 'HOME': return state.mode === 'manual' ? {...state, step:0} : state;
    case 'SEARCH':
      return state.mode === 'manual' ? {...state, query:event.query.trim(), step:event.query.trim() ? 2 : 1} : state;
    case 'OPEN_PROFILE': {
      const account = event.username ?? state.account;
      if (state.mode !== 'manual' || !accounts.some(item => item.username === account)) return state;
      const following = account === state.account && state.following;
      return {...state, ...(account !== state.account ? {needsMessage:false,messageDraft:'',sentMessage:''} : {}), account, query:account, following, needsAccountChoice:false, step:following ? 4 : 3};
    }
    case 'FOLLOW':
      return state.mode === 'manual' && state.step === 3 ? {...state, following:true, step:4} : state;
    case 'OPEN_MESSAGE':
      return state.mode === 'manual' && state.following ? {...state, step:5, needsMessage:true} : state;
    case 'EDIT_MESSAGE':
      return state.mode === 'manual' && state.step === 5 && typeof event.text === 'string'
        ? {...state,messageDraft:event.text.slice(0,500)} : state;
    case 'SEND_MESSAGE':
      return state.mode === 'manual' && state.step === 5 && state.following && state.messageDraft.trim()
        ? {...state,step:6,needsMessage:false,sentMessage:state.messageDraft.trim(),messageDraft:''} : state;
    case 'INFO': return {...state, info:event.text.trim()};
    default: return state;
  }
}
