const tasks=[];
let nextId=1, viewing=new Date(), selected='', editing=null, projectFilter='', statusFilter='', viewMode='timeline';
const statuses=['To do','In progress','Done'];
const pad=n=>String(n).padStart(2,'0');
export const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export function makeSampleTasks(now=new Date()){
  const y=now.getFullYear(),m=now.getMonth(),day=now.getDate(),last=new Date(y,m+1,0).getDate();
  const date=n=>dayKey(new Date(y,m,n));
  const early=n=>Math.max(1,Math.min(n,day));
  const upcoming=n=>Math.min(last,day+n);
  const close='Sample · Year-end accounts close', stock='Sample · Inventory rollout';
  const entry=(project,name,type,start,due,status,notes)=>({project,name,type,start:start===null?'':date(start),due:date(due),status,notes,sample:true});
  return [
    entry(close,'Kickoff approved','Milestone',null,early(3),'Done','Practice milestone: closing scope agreed.'),
    entry(close,'Reconcile bank accounts','Task',early(4),early(9),'Done','Practice example: match bank statement balances.'),
    entry(close,'Review expense accruals','Task',early(9),early(15),'Done','Practice example: verify accrual schedules.'),
    entry(close,'Resolve outstanding invoices','Task',Math.max(1,day-8),Math.max(1,day-2),'To do','Practice example: late supplier invoice confirmations.'),
    entry(close,'Management sign-off','Milestone',null,upcoming(3),'To do','Practice milestone: approval of closing pack.'),
    entry(stock,'Scope approved','Milestone',null,early(5),'Done','Practice milestone: rollout scope agreed.'),
    entry(stock,'Load inventory item master','Task',early(6),early(12),'Done','Practice example: check item codes and descriptions.'),
    entry(stock,'Verify opening stock','Task',Math.max(1,day-7),Math.max(1,day-1),'To do','Practice example: reconcile count differences.'),
    entry(stock,'Train inventory staff','Task',Math.max(1,day-4),upcoming(2),'In progress','Practice example: receiving and issuing workflow.'),
    entry(stock,'Go-live approval','Milestone',null,upcoming(4),'To do','Practice milestone: readiness review and approval.')
  ];
}
function seedSampleTasks(){
  if(!tasks.some(t=>t.sample))tasks.push(...makeSampleTasks().map(t=>({...t,id:nextId++})));
}
seedSampleTasks();

export function monthDays(year,month){
  const start=new Date(year,month,1);
  const offset=(start.getDay()+6)%7;
  const count=new Date(year,month+1,0).getDate();
  return Array.from({length:Math.ceil((offset+count)/7)*7},(_,i)=>{
    const d=new Date(year,month,i-offset+1);
    return {key:dayKey(d),day:d.getDate(),inMonth:d.getMonth()===month};
  });
}
export const isOverdue=(task,today)=>task.status!=='Done'&&task.due<today;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function datestr(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const [y,m,d]=s.split('-').map(Number);return dayKey(new Date(y,m-1,d))===s}
export function timelineSpan(task, year, month){
  const first=dayKey(new Date(year,month,1));
  const last=dayKey(new Date(year,month+1,0));
  const start=task.type==='Milestone'?task.due:(task.start||task.due);
  if(task.due<first||start>last)return null;
  return {from:Number((start<first?first:start).slice(-2)),to:Number((task.due>last?last:task.due).slice(-2))};
}
const stateClass=(t,today)=>t.status==='Done'?'plan-done':isOverdue(t,today)?'plan-late':t.status==='In progress'?'plan-progress':'plan-pending';
const statusLabel=t=>t.type==='Milestone'?(t.status==='Done'?'Reached':t.status==='In progress'?'In progress':'Pending milestone'):t.status;
function renderMobileSummary(all,filtered,today){
  const names=[...new Set(filtered.map(t=>t.project))].sort((a,b)=>a.localeCompare(b));
  return names.length?'<div class="mobile-project-summary" aria-label="Project progress">'+names.map(name=>{
    const project=all.filter(t=>t.project===name),done=project.filter(t=>t.status==='Done').length,late=project.filter(t=>isOverdue(t,today)).length,pending=project.length-done-late,milestones=project.filter(t=>t.type==='Milestone'),reached=milestones.filter(t=>t.status==='Done').length,percent=Math.round(100*done/project.length);
    return '<div class="mobile-project-card"><div class="mobile-project-head"><strong>'+esc(name)+'</strong><span>'+percent+'%</span></div><div class="mobile-progress-track" aria-label="'+percent+'% completed"><i class="plan-done" style="flex:'+done+'"></i><i class="plan-pending" style="flex:'+pending+'"></i><i class="plan-late" style="flex:'+late+'"></i></div><div class="mobile-progress-counts"><span>'+done+' done</span><span>'+pending+' pending</span><span>'+late+' overdue</span></div><div class="mobile-milestone-text">◆ '+reached+' of '+milestones.length+' milestones reached</div></div>';
  }).join('')+'</div>':'';
}
function renderTimeline(all,filtered,year,month,today){
  const count=new Date(year,month+1,0).getDate(), dates=Array.from({length:count},(_,i)=>dayKey(new Date(year,month,i+1)));
  const projectNames=[...new Set(filtered.map(t=>t.project))].sort((a,b)=>a.localeCompare(b));
  const head='<div class="timeline-line timeline-head"><div class="timeline-sticky">Project / task</div>'+dates.map((d,i)=>'<div class="timeline-date '+(d===today?'timeline-now':'')+'"><span>'+new Date(year,month,i+1).toLocaleDateString(undefined,{weekday:'narrow'})+'</span><strong>'+(i+1)+'</strong></div>').join('')+'</div>';
  const rows=projectNames.map(name=>{
    const project=all.filter(t=>t.project===name), shown=filtered.filter(t=>t.project===name), done=project.filter(t=>t.status==='Done').length, late=project.filter(t=>isOverdue(t,today)).length, pending=project.length-done-late, milestones=project.filter(t=>t.type==='Milestone'), reached=milestones.filter(t=>t.status==='Done').length, percent=Math.round(100*done/project.length);
    const summary='<div class="timeline-line timeline-project"><div class="timeline-sticky"><strong>'+esc(name)+'</strong><span>'+percent+'% complete · '+reached+'/'+milestones.length+' milestones reached</span></div><div class="timeline-progress-area" style="grid-column:2 / -1"><div class="timeline-progress" aria-label="'+done+' completed, '+pending+' pending, '+late+' overdue">'+(done?'<span class="plan-done" style="flex:'+done+'">'+done+' completed</span>':'')+(pending?'<span class="plan-pending" style="flex:'+pending+'">'+pending+' pending</span>':'')+(late?'<span class="plan-late" style="flex:'+late+'">'+late+' overdue</span>':'')+'</div></div></div>';
    const tasks=shown.sort((a,b)=>a.due.localeCompare(b.due)||a.id-b.id).map(t=>{
      const span=timelineSpan(t,year,month), cls=stateClass(t,today), milestone=t.type==='Milestone', detail=(t.start&&t.start!==t.due?t.start+' to ':'')+t.due;
      const cells=dates.map((d,i)=>'<div class="timeline-cell '+(d===today?'timeline-now':'')+'" style="grid-column:'+(i+2)+'"></div>').join('');
      const mark=span?'<button type="button" class="timeline-mark '+cls+' '+(milestone?'timeline-milestone':span.from===span.to?'timeline-point':'timeline-bar')+'" data-plan-edit="'+t.id+'" style="grid-column:'+(span.from+1)+' / '+(span.to+2)+'" title="'+esc(t.name+' · '+detail+' · '+statusLabel(t))+'" aria-label="'+esc(t.name+' · '+statusLabel(t)+' · deadline '+t.due)+'">'+(milestone?'◆':t.status==='Done'?'✓':span.from===span.to?'●':esc(t.name))+'</button>':'';
      return '<div class="timeline-line timeline-task"><div class="timeline-sticky"><button type="button" class="timeline-task-name" data-plan-edit="'+t.id+'">'+esc(t.name)+'</button><span class="'+cls+' timeline-task-status">'+esc(statusLabel(t))+'</span><span>'+esc(datestr(t.due))+(span?'':' · outside month')+'</span></div>'+cells+mark+'</div>';
    }).join('');
    return summary+tasks;
  }).join('');
  return '<div class="timeline-scroll"><div class="timeline" style="--days:'+count+'">'+head+rows+'</div></div>'+(!projectNames.length?'<div class="timeline-empty"><p>'+(all.length?'No tasks match these filters.':'Add a task or milestone to see its dates and project progress here.')+'</p>'+'</div>':'')+'<p class="muted plan-legend">● Task deadline &nbsp; ◆ Milestone &nbsp; <span class="plan-key plan-done">Completed / reached</span> <span class="plan-key plan-progress">In progress</span> <span class="plan-key plan-pending">Pending</span> <span class="plan-key plan-late">Overdue</span></p>';
}

export function mountPlanning(root){
  const today=dayKey(new Date()), month=viewing.getMonth(), year=viewing.getFullYear();
  const projectNames=[...new Set(tasks.map(t=>t.project))].sort((a,b)=>a.localeCompare(b));
  const filtered=tasks.filter(t=>(!projectFilter||t.project===projectFilter)&&(!statusFilter||t.status===statusFilter));
  const visible=filtered.filter(t=>!selected||t.due===selected).sort((a,b)=>a.due.localeCompare(b.due)||a.id-b.id);
  const item=tasks.find(t=>t.id===editing);
  const calendar=monthDays(year,month).map(d=>{
    const due=filtered.filter(t=>t.due===d.key);
    const title=datestr(d.key)+(due.length?' · '+due.length+' '+(due.length===1?'task':'tasks'):'');
    return '<button type="button" class="plan-day '+(!d.inMonth?'plan-other ':'')+(d.key===today?'plan-today ':'')+(selected===d.key?'plan-selected':'')+'" data-plan-day="'+d.key+'" aria-label="'+esc(title)+'" aria-pressed="'+(selected===d.key)+'"><span class="plan-number">'+d.day+'</span>'+due.slice(0,2).map(t=>'<span class="plan-event '+(t.status==='Done'?'plan-done':isOverdue(t,today)?'plan-late':'')+'" title="'+esc(t.project+' · '+t.name)+'">'+esc((t.type==='Milestone'?'◆ ':'')+t.name)+'</span>').join('')+(due.length>2?'<span class="plan-more">+'+(due.length-2)+' more</span>':'')+'</button>';
  }).join('');
  root.innerHTML=`<div class="plan-wrap"><p class="plan-intro">Plan your projects on a visual monthly timeline. Track pending tasks, milestones reached and upcoming deadlines.</p>
  <div class="plan-sample-banner"><div><strong>${tasks.some(t=>t.sample)?tasks.filter(t=>t.sample).length+' sample tasks loaded':'Sample tasks cleared'}</strong><span> Fictional practice data only. No accounting entries are affected.</span></div><button type="button" ${tasks.some(t=>t.sample)?'data-plan-sample-clear':'data-plan-sample'}>${tasks.some(t=>t.sample)?'Clear sample tasks':'Load 10 sample tasks'}</button></div>
  <div class="card"><div class="plan-heading"><div class="planner-heading-actions"><h3>Project planner</h3><button class="mobile-add-task" type="button" data-plan-add-jump>Add task</button></div><div class="plan-switch" aria-label="Planner view"><button type="button" data-plan-view="timeline" class="${viewMode==='timeline'?'plan-active':''}">Timeline</button><button type="button" data-plan-view="calendar" class="${viewMode==='calendar'?'plan-active':''}">Calendar</button></div><div class="plan-filters"><label>Project<select id="plan-filter"><option value="">All projects</option>${projectNames.map(p=>'<option value="'+esc(p)+'"'+(p===projectFilter?' selected':'')+'>'+esc(p)+'</option>').join('')}</select></label><label>Status<select id="plan-status"><option value="">All statuses</option>${statuses.map(s=>'<option'+(s===statusFilter?' selected':'')+'>'+s+'</option>').join('')}</select></label></div></div>
  <div class="plan-calendar-head"><button type="button" data-plan-move="-1" aria-label="Previous month">‹</button><h4>${viewing.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h4><button type="button" data-plan-move="1" aria-label="Next month">›</button><button type="button" data-plan-today>Today</button></div>
  <div class="plan-timeline-content">${renderMobileSummary(tasks,filtered,today)}${viewMode==='timeline'?'<p class="mobile-timeline-hint">Swipe across dates to explore the timeline.</p>'+renderTimeline(tasks,filtered,year,month,today):`<div class="plan-calendar-scroll"><div class="plan-grid">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<div class="plan-weekday">'+d+'</div>').join('')}${calendar}</div></div><p class="muted plan-legend">Blue: open · Red: overdue · Green: done</p>`}</div></div>
  <div class="card plan-form"><h3>${item?'Edit task or milestone':'Add a task or milestone'}</h3><form id="plan-form"><label>Project<input name="project" list="plan-projects" maxlength="100" required placeholder="e.g. Year-end close" value="${esc(item?.project)}"><datalist id="plan-projects">${projectNames.map(p=>'<option value="'+esc(p)+'"></option>').join('')}</datalist></label><label>Task<input name="name" maxlength="140" required placeholder="e.g. Reconcile bank accounts" value="${esc(item?.name)}"></label><label>Type<select name="type"><option${item?.type==='Milestone'?'':' selected'}>Task</option><option${item?.type==='Milestone'?' selected':''}>Milestone</option></select></label><label>Start date (optional)<input name="start" type="date" value="${esc(item?.start)}"></label><label>Deadline<input name="due" type="date" required value="${esc(item?.due||selected||today)}"></label><label>Status<select name="status">${statuses.map(s=>'<option'+(s===(item?.status||'To do')?' selected':'')+'>'+s+'</option>').join('')}</select></label><label class="plan-notes">Details (optional)<input name="notes" maxlength="300" placeholder="Brief notes" value="${esc(item?.notes)}"></label><button class="primary" type="submit">${item?'Save changes':'Add task'}</button>${item?'<button type="button" data-plan-cancel>Cancel</button>':''}</form><p id="plan-error" class="error" role="alert"></p></div>
  <div class="card" id="plan-task-list"><div class="plan-heading"><h3>${selected?'Tasks for '+esc(datestr(selected)):'All project tasks'}</h3>${selected?'<button type="button" data-plan-clear>Show all dates</button>':''}</div><div class="scroll"><table class="plan-table"><thead><tr><th>Project / task</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead><tbody>${visible.map(t=>'<tr><td><strong>'+esc(t.name)+'</strong><br><span class="muted">'+esc(t.project)+(t.type==='Milestone'?' · ◆ Milestone':'')+'</span>'+(t.notes?'<p class="plan-note">'+esc(t.notes)+'</p>':'')+'</td><td>'+esc(datestr(t.due))+(isOverdue(t,today)?'<br><span class="plan-overdue">Overdue</span>':'')+'</td><td><span class="plan-pill '+(t.status==='Done'?'plan-done':isOverdue(t,today)?'plan-late':'')+'">'+esc(statusLabel(t))+'</span></td><td class="plan-actions"><button type="button" data-plan-edit="'+t.id+'">Edit</button><button type="button" data-plan-toggle="'+t.id+'">'+(t.status==='Done'?'Reopen':'Done')+'</button><button type="button" data-plan-remove="'+t.id+'" aria-label="Delete '+esc(t.name)+'">Delete</button></td></tr>').join('')||'<tr><td colspan="4">No tasks for this view. Add a task above or change the filters.</td></tr>'}</tbody></table></div></div>
  <p class="muted">Planning is part of HUSNOOR’s practice mode. Your entries reset on page refresh, and the ten fictional sample tasks are restored.</p></div>`;
  const refresh=()=>mountPlanning(root), form=root.querySelector('#plan-form');
  form.onsubmit=e=>{
    e.preventDefault();const f=new FormData(form);
    const t={project:String(f.get('project')).trim(),name:String(f.get('name')).trim(),type:String(f.get('type')),start:String(f.get('start')),due:String(f.get('due')),status:String(f.get('status')),notes:String(f.get('notes')).trim()};
    if(!t.project||!t.name||!validDate(t.due)||!statuses.includes(t.status)||!['Task','Milestone'].includes(t.type)||(t.start&&(!validDate(t.start)||t.start>t.due))){root.querySelector('#plan-error').textContent='Enter a project, task and valid dates. Start cannot be after the deadline.';return}
    if(t.type==='Milestone')t.start='';
    if(item)Object.assign(item,t);else tasks.push({...t,id:nextId++});
    const [y,m]=t.due.split('-').map(Number);viewing=new Date(y,m-1,1);
    editing=null;selected='';projectFilter='';statusFilter='';refresh();
  };
  root.querySelectorAll('[data-plan-view]').forEach(b=>b.onclick=()=>{viewMode=b.dataset.planView;selected='';refresh()});
  const sample=root.querySelector('[data-plan-sample]');if(sample)sample.onclick=()=>{seedSampleTasks();viewing=new Date();selected='';projectFilter='';statusFilter='';refresh()};
  const clearSample=root.querySelector('[data-plan-sample-clear]');if(clearSample)clearSample.onclick=()=>{
    if(tasks.find(t=>t.id===editing)?.sample)editing=null;
    for(let i=tasks.length-1;i>=0;i--)if(tasks[i].sample)tasks.splice(i,1);
    if(!tasks.some(t=>t.project===projectFilter))projectFilter='';
    selected='';refresh();
  };
  root.querySelector('#plan-filter').onchange=e=>{projectFilter=e.target.value;refresh()};
  root.querySelector('#plan-status').onchange=e=>{statusFilter=e.target.value;refresh()};
  root.querySelectorAll('[data-plan-day]').forEach(b=>b.onclick=()=>{selected=selected===b.dataset.planDay?'':b.dataset.planDay;refresh();if(selected&&window.matchMedia('(max-width: 700px)').matches)root.querySelector('#plan-task-list')?.scrollIntoView({block:'start',behavior:'auto'})});const addJump=root.querySelector('[data-plan-add-jump]');if(addJump)addJump.onclick=()=>root.querySelector('#plan-form').scrollIntoView({block:'start',behavior:'auto'});
  root.querySelectorAll('[data-plan-move]').forEach(b=>b.onclick=()=>{viewing=new Date(year,month+Number(b.dataset.planMove),1);selected='';refresh()});
  root.querySelector('[data-plan-today]').onclick=()=>{viewing=new Date();selected=today;refresh()};
  const clear=root.querySelector('[data-plan-clear]');if(clear)clear.onclick=()=>{selected='';refresh()};
  const cancel=root.querySelector('[data-plan-cancel]');if(cancel)cancel.onclick=()=>{editing=null;refresh()};
  root.querySelectorAll('[data-plan-edit]').forEach(b=>b.onclick=()=>{editing=Number(b.dataset.planEdit);refresh();root.querySelector('#plan-form input[name="name"]').focus()});
  root.querySelectorAll('[data-plan-toggle]').forEach(b=>b.onclick=()=>{const t=tasks.find(t=>t.id===Number(b.dataset.planToggle));if(t)t.status=t.status==='Done'?'To do':'Done';refresh()});
  root.querySelectorAll('[data-plan-remove]').forEach(b=>b.onclick=()=>{const i=tasks.findIndex(t=>t.id===Number(b.dataset.planRemove));if(i>=0&&window.confirm('Delete this task?')){if(editing===tasks[i].id)editing=null;tasks.splice(i,1);if(!tasks.some(t=>t.project===projectFilter))projectFilter='';refresh()}});
}
