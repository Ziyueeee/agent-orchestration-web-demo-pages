// Both the dock and the island derive their display directly from task state.
// The island may retract after completion without changing the task status.
import {accountFor} from './accounts.js';

const phases = [
  ['Opening Instagram…', 'Opening Instagram'],
  ['Searching for mina.design…', 'Searching Instagram'],
  ['Finding the right account…', 'Checking the account'],
  ['Opening Mina’s profile…', 'Viewing the profile'],
  ['Following Mina Chen…', 'Following Mina Chen'],
  ['Opening a conversation…', 'Ready to write a message'],
  ['Finishing the task…', 'Finishing the task'],
];

export function executionStatus(state) {
  const account = accountFor(state);
  const [phaseLabel, phaseIslandLabel] = phases[state.step];
  const label = state.step === 3 ? `Opening ${account.name}’s profile…` : state.step === 4 ? `Following ${account.name}…` : phaseLabel;
  const islandLabel = state.step === 4 ? `Following ${account.name}` : phaseIslandLabel;
  if (state.mode === 'paused' && state.needsMessage) {
    return {compactLabel:'Write message',label:'Action Required',islandLabel:'What content do you want to send?',mark:'hand',action:'takeover',actionLabel:'Take control to write a message',nativeIcon:'action-required',badge:'Action Required',tone:'orange',animated:false};
  }
  if (state.mode === 'paused' && state.needsAccountChoice) {
    return {compactLabel:'Choose account', label:'Action Required', islandLabel:'Choose an account to follow', mark:'hand', action:'choose', actionLabel:'Choose an account', nativeIcon:'action-required', badge:'Action Required', tone:'orange', animated:false};
  }
  const compactLabel = ['Opening','Searching','Checking','Profile','Following','Message','Sent'][state.step];
  const states = {
    idle: {compactLabel:'Ready', label:'Ready to start', islandLabel:'Instagram is ready', mark:'spark', action:'play', actionLabel:'Start demo from Dynamic Island', tone:'purple'},
    auto: {compactLabel, label, islandLabel, mark:'loading', action:'pause', actionLabel:'Pause agent from Dynamic Island', tone:'purple'},
    paused: {compactLabel:'Paused', label:'Agent paused', islandLabel:'Instagram paused', mark:'pause', action:'play', actionLabel:'Resume agent from Dynamic Island', tone:'orange'},
    manual: {compactLabel:'Your turn', label:"You're in control", islandLabel:'You are in control', mark:'hand', action:null, actionLabel:'Your turn', tone:'orange'},
    complete: {compactLabel:'Sent', label:'Task completed', islandLabel:`Message sent to ${account.name}`, mark:'check', action:null, actionLabel:'Task complete', tone:'purple'},
  };
  return {...states[state.mode], animated:state.mode === 'auto'};
}
