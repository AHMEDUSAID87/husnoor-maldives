const paths={
home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
overview:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
sales:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
orders:'<path d="M4 6h16l-2 12H6zM8 6V4h8v2M9 12h6"/>',
inventory:'<path d="m12 3 9 5-9 5-9-5zM3 8v8l9 5 9-5V8M12 13v8"/>',
accounts:'<path d="M4 4h7a2 2 0 0 1 2 2v15a4 4 0 0 0-4-3H4zM20 4h-5a2 2 0 0 0-2 2v15a4 4 0 0 1 4-3h3z"/>',
reports:'<path d="M4 20h16M6 16v-5m6 5V5m6 11V8"/>',
tax:'<path d="M6 18 18 6"/><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/>',
planning:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h6m-6 4h10"/>',
check:'<path d="m5 12 4 4L19 6"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>'
};
export const uiIcon=(name)=>`<svg class="workspace-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.overview}</svg>`;
export const workspaceDescriptions={
overview:'A clear overview of your sales, purchasing and inventory.',
sales:'Create sales invoices and review recorded sales.',
orders:'Create, review and receive purchase orders.',
inventory:'Manage your stock items and moving-average inventory cost.',
accounts:'Manage the chart of accounts and view journal entries.',
journals:'Review postings and record manual journal entries.',
reports:'Review your profit and loss and balance sheet.',
tax:'Manage the sales tax configuration for new invoices.',
planning:'Organize project tasks, monitor deadlines and track milestones.'
};
export function workspaceHeading(name){
 const planner=name==='planner';
 return `<div class="workspace-heading"><div><div class="workspace-eyebrow">${planner?'PROJECT WORKSPACE':'ACCOUNTING WORKSPACE'}</div><div class="workspace-title-row"><h2 id="title">${planner?'Project planner':'Overview'}</h2>${planner?'':'<span class="upgrade-status" id="overview-upgrade-status">Upgrades in progress</span>'}</div><p id="workspace-description">${planner?workspaceDescriptions.planning:workspaceDescriptions.overview}</p></div><div class="workspace-heading-mark" aria-hidden="true">${uiIcon(planner?'planning':'reports')}<span>${planner?'PLAN & TRACK':'FINANCE · MVR'}</span></div></div>`;
}
export function statCard(icon,label,value,note){
 return `<div class="card metric-card"><span class="metric-icon">${uiIcon(icon)}</span><div class="metric-label">${label}</div><strong>${value}</strong><div class="metric-note">${note}</div></div>`;
}
