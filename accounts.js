// Local fixtures only: choosing an option carries the same account through
// search results, profile, follow confirmation, and the Dynamic Island.
export const accounts = [
  {username:'mina.design', name:'Mina Chen', image:'profile-mina.jpg', category:'Visual designer', posts:'96', followers:'12.8K', following:'842', bio:'Making everyday things a little more playful.', detail:'Branding, type & small discoveries ✳'},
  {username:'mina.designs', name:'Mina Studio', image:'gallery.jpg', category:'Design studio', posts:'148', followers:'8,420', following:'316', bio:'Independent design, considered from every angle.', detail:'Art direction & visual identities'},
];
export const accountFor = state => accounts.find(account => account.username === state.account) || accounts[0];
