const $=id=>document.getElementById(id);
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const today=()=>new Date().toISOString().slice(0,10);
let records=JSON.parse(localStorage.getItem('cnf_records')||'[]');
let lines=[];
function save(){localStorage.setItem('cnf_records',JSON.stringify(records));renderAll()}
function routeFor(c){
 let a=['Project Manager'];
 if(c.type==='Services')a.push('Construction Manager','Construction Head');
 a.push('Project Head','BU Head');
 if(c.revisedTotal>2500000 && c.outOfBudget)a.push('CEO');
 a.push('SCM');return a;
}
function stage(c){return c.status==='Closed'?'Closed':c.status==='Rejected'?'Returned':(c.route[c.stageIndex]||'Completed')}
function pendingSince(c){return Math.max(0,Math.floor((Date.now()-new Date(c.stageSince).getTime())/86400000))}
function tab(name){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===name));document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===name));}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('newBtn').onclick=()=>{tab('prepare');$('cnfNo').value='';};
function addLine(v={}){lines.push({desc:v.desc||'',budget:v.budget||0,uom:v.uom||'Nos.',eqty:v.eqty||0,erate:v.erate||0,rqty:v.rqty||0,rrate:v.rrate||0,remarks:v.remarks||''});renderLines()}
function renderLines(){
 $('calcRows').innerHTML=lines.map((l,i)=>`<tr><td>${i+1}</td><td><input data-i="${i}" data-k="desc" value="${esc(l.desc)}" placeholder="Item / work description"></td><td><input type="number" min="0" step=".01" data-i="${i}" data-k="budget" value="${l.budget}"></td><td><input data-i="${i}" data-k="uom" value="${esc(l.uom)}"></td><td><input type="number" min="0" step=".001" data-i="${i}" data-k="eqty" value="${l.eqty}"></td><td><input type="number" min="0" step=".01" data-i="${i}" data-k="erate" value="${l.erate}"></td><td><input type="number" min="0" step=".001" data-i="${i}" data-k="rqty" value="${l.rqty}"></td><td><input type="number" min="0" step=".01" data-i="${i}" data-k="rrate" value="${l.rrate}"></td><td><input data-i="${i}" data-k="remarks" value="${esc(l.remarks)}"></td><td><button type="button" data-del="${i}">✕</button></td></tr>`).join('');
 $('calcRows').querySelectorAll('input').forEach(x=>x.oninput=()=>{lines[+x.dataset.i][x.dataset.k]=['budget','eqty','erate','rqty','rrate'].includes(x.dataset.k)?Number(x.value):x.value;calc()});
 $('calcRows').querySelectorAll('[data-del]').forEach(x=>x.onclick=()=>{lines.splice(+x.dataset.del,1);renderLines();calc()});calc();
}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function calc(){
 let budget=lines.reduce((s,l)=>s+Number(l.budget||0),0),existing=lines.reduce((s,l)=>s+l.eqty*l.erate,0),revised=lines.reduce((s,l)=>s+l.rqty*l.rrate,0),variation=revised-budget,gst=revised*(Number($('gstRate').value||0)/100),grand=revised+gst;
 $('budgetTotal').textContent=money(budget);$('existingTotal').textContent=money(existing);$('revisedTotal').textContent=money(revised);$('variation').textContent=money(variation);$('gstTotal').textContent=money(gst);$('grandTotal').textContent=money(grand);
 $('budgetNote').textContent=`Out of budget: ${variation>0?'Yes':'No'} • Budget variance: ${money(variation)} • CEO approval required only when revised CNF amount > ₹25,00,000 and out of budget.`;
 return {budget,existing,revised,variation,gst,grand,outOfBudget:variation>0};
}
$('addLine').onclick=()=>addLine();$('gstRate').oninput=calc;
$('cnfDate').value=today();addLine();
$('resetForm').onclick=()=>{if(confirm('Clear the CNF form?')){$('cnfForm').reset();lines=[];addLine();$('cnfDate').value=today();}};
$('cnfForm').onsubmit=e=>{
 e.preventDefault();if(!lines.length){alert('Add at least one calculation line.');return}
 let t=calc(),no=$('cnfNo').value.trim()||`CNF-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
 if(records.some(x=>x.no===no)){alert('CNF number already exists.');return}
 let c={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),no,date:$('cnfDate').value,project:$('project').value,type:$('cnfType').value,category:$('category').value,amendment:$('amendment').value,po:$('po').value,vendor:$('vendor').value,description:$('description').value,initiator:$('initiator').value,initiatorId:$('initiatorId').value,justification:$('justification').value,changes:[...document.querySelectorAll('[name=change]:checked')].map(x=>x.value),schedule:$('schedule').value,lines:JSON.parse(JSON.stringify(lines)),gstRate:Number($('gstRate').value||0),attachments:$('attachments').value,terms:$('terms').value,clientProceed:$('clientProceed').value,...t,revisedTotal:t.grand,route:[],stageIndex:0,status:'Pending',stageSince:new Date().toISOString(),history:[],created:new Date().toISOString()};
 c.route=routeFor(c);c.history.push({role:'Initiator',decision:'Submitted',remarks:'CNF initiated and submitted for approval',date:new Date().toISOString()});
 records.unshift(c);save();alert(`CNF ${no} saved and submitted. First approval: ${c.route[0]}.`);tab('dashboard');$('cnfForm').reset();lines=[];addLine();$('cnfDate').value=today();
};
function renderDashboard(){
 let open=records.filter(c=>!['Closed','Rejected'].includes(c.status)),closed=records.filter(c=>c.status==='Closed'),amount=records.reduce((s,c)=>s+c.revisedTotal,0);
 $('metrics').innerHTML=[['Total CNFs',records.length],['Pending approvals',open.length],['Closed by SCM',closed.length],['Total CNF value',money(amount)],['CEO approvals required',records.filter(c=>c.route.includes('CEO')&&c.status!=='Closed').length]].map(x=>`<div class="metric"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join('');
 let pending=open.map(c=>`<tr><td><b>${esc(c.no)}</b></td><td>${esc(c.project)}</td><td>${c.type}</td><td>${esc(stage(c))}</td><td>${esc(stage(c))}</td><td>${money(c.revisedTotal)}</td><td><b>${pendingSince(c)}</b></td></tr>`).join('');
 $('pendingRows').innerHTML=pending||'<tr><td colspan="7">No pending approvals.</td></tr>';
 let statuses=['Pending','Rejected','Closed'];$('statusSummary').innerHTML=statuses.map(s=>`<div class="status-line"><span>${s}</span><b>${records.filter(c=>c.status===s).length}</b></div>`).join('');
 let stages={};open.forEach(c=>stages[stage(c)]=(stages[stage(c)]||0)+1);let max=Math.max(1,...Object.values(stages));
 $('ageSummary').innerHTML=Object.entries(stages).map(([k,v])=>`<div class="bar-row"><span>${esc(k)}</span><div class="bar"><i style="width:${v/max*100}%"></i></div><b>${v}</b></div>`).join('')||'<span class="muted">No pending stages.</span>';
}
function renderRegister(){
 let q=($('searchBox').value||'').toLowerCase();let rows=records.filter(c=>[c.no,c.project,c.vendor,c.category].join(' ').toLowerCase().includes(q));
 $('registerRows').innerHTML=rows.map(c=>`<tr><td><b>${esc(c.no)}</b></td><td>${esc(c.date)}</td><td>${esc(c.project)}</td><td>${c.type}</td><td>${esc(c.category)}</td><td>${money(c.revisedTotal)}</td><td><span class="status ${c.status.toLowerCase()}">${c.status}</span></td><td>${esc(stage(c))}</td><td><button class="btn secondary" data-view="${c.id}">View</button></td></tr>`).join('')||'<tr><td colspan="9">No CNFs found.</td></tr>';
 $('registerRows').querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>viewCnf(b.dataset.view));
}
$('searchBox').oninput=renderRegister;
function refreshSelects(){
 let opts=records.map(c=>`<option value="${c.id}">${esc(c.no)} — ${esc(c.project)}</option>`).join('');
 $('actionCnf').innerHTML=opts||'<option value="">No CNFs available</option>';$('scmCnf').innerHTML=opts||'<option value="">No CNFs available</option>';renderAction();
}
function renderAction(){
 let c=records.find(x=>x.id===$('actionCnf').value);if(!c){$('actionDetails').textContent='Select a CNF to view its current stage and approval history.';return}
 $('actionDetails').innerHTML=`<b>${esc(c.no)} — ${esc(c.project)}</b><div class="detail-grid"><div><small>Current stage</small><b>${esc(stage(c))}</b></div><div><small>Status</small><b>${c.status}</b></div><div><small>Pending days</small><b>${pendingSince(c)}</b></div><div><small>CNF Type</small><b>${c.type}</b></div><div><small>CNF amount</small><b>${money(c.revisedTotal)}</b></div><div><small>CEO gate</small><b>${c.route.includes('CEO')?'Required':'Not required'}</b></div></div><b>Approval history</b><ol class="history">${c.history.map(h=>`<li><b>${esc(h.role)}</b> — ${esc(h.decision)} — ${esc(h.remarks||'No remarks')} <small>(${new Date(h.date).toLocaleString()})</small></li>`).join('')}</ol>`;
}
$('actionCnf').onchange=renderAction;$('actionRole').onchange=()=>{};
$('submitDecision').onclick=()=>{
 let c=records.find(x=>x.id===$('actionCnf').value);if(!c)return alert('Select a CNF.');
 let role=$('actionRole').value,expected=stage(c),decision=$('decision').value,remarks=$('decisionRemarks').value.trim();
 if(c.status==='Closed'||c.status==='Rejected')return alert('This CNF is not in an approvable state.');
 if(role!==expected)return alert(`Current pending stage is ${expected}. Select the correct role.`);
 if(!remarks)return alert('Please enter remarks before recording the decision.');
 c.history.push({role,decision,remarks,date:new Date().toISOString()});
 if(decision==='Reject'){c.status='Rejected';c.rejectedAt= new Date().toISOString();}
 else {c.stageIndex++;if(c.route[c.stageIndex]==='SCM'){c.status='Pending';} if(c.stageIndex>=c.route.length){c.status='Approved';}}
 c.stageSince=new Date().toISOString();$('decisionRemarks').value='';save();refreshSelects();alert(decision==='Approve'?'Approval recorded.':'CNF returned / rejected.');
};
$('closeCnf').onclick=()=>{
 let c=records.find(x=>x.id===$('scmCnf').value);if(!c)return alert('Select a CNF.');
 if(stage(c)!=='SCM'&&c.status!=='Approved')return alert('SCM closure is available only after all required approvals are completed.');
 let remarks=$('scmRemarks').value.trim();if(!remarks)return alert('Enter SCM closure remarks.');
 c.poGenerated=$('scmPo').value;c.scmRemarks=remarks;c.status='Closed';c.closedAt=new Date().toISOString();c.history.push({role:'SCM',decision:'Closed',remarks:`PO: ${c.poGenerated||'Not specified'} • ${remarks}`,date:new Date().toISOString()});save();refreshSelects();alert('CNF closed by SCM.');
};
function viewCnf(id){
 let c=records.find(x=>x.id===id);if(!c)return;
 $('modalBody').innerHTML=`<h2>${esc(c.no)}</h2><p>${esc(c.project)} • ${c.type} • ${esc(c.category)}</p><div class="detail-grid"><div><small>Vendor</small><b>${esc(c.vendor)}</b></div><div><small>CNF Date</small><b>${esc(c.date)}</b></div><div><small>Current Stage</small><b>${esc(stage(c))}</b></div><div><small>Budget</small><b>${money(c.budget)}</b></div><div><small>Revised total incl GST</small><b>${money(c.revisedTotal)}</b></div><div><small>Variation ex GST</small><b>${money(c.variation)}</b></div></div><h3>Calculation details</h3><div class="table-wrap"><table><thead><tr><th>Description</th><th>Budget</th><th>Existing Qty × Rate</th><th>Revised Qty × Rate</th><th>Remarks</th></tr></thead><tbody>${c.lines.map(l=>`<tr><td>${esc(l.desc)}</td><td>${money(l.budget)}</td><td>${l.eqty} × ${money(l.erate)}</td><td>${l.rqty} × ${money(l.rrate)}</td><td>${esc(l.remarks)}</td></tr>`).join('')}</tbody></table></div><h3>Justification</h3><p>${esc(c.justification)}</p><h3>Approval history</h3><ol class="history">${c.history.map(h=>`<li><b>${esc(h.role)}</b> — ${esc(h.decision)} — ${esc(h.remarks)} (${new Date(h.date).toLocaleString()})</li>`).join('')}</ol><button class="btn secondary" onclick="window.print()">Print CNF</button>`;
 $('modal').classList.remove('hidden');
}
$('modalClose').onclick=()=>$('modal').classList.add('hidden');$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').classList.add('hidden')};
$('exportBtn').onclick=()=>{
 let cols=['no','date','project','type','category','vendor','budget','existing','revised','variation','gst','revisedTotal','status','currentStage','pendingDays','scmRemarks'];
 let data=records.map(c=>[c.no,c.date,c.project,c.type,c.category,c.vendor,c.budget,c.existing,c.revised,c.variation,c.gst,c.revisedTotal,c.status,stage(c),pendingSince(c),c.scmRemarks||'']);
 let csv=[cols,...data].map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n');
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='CNF_Register.csv';a.click();URL.revokeObjectURL(a.href);
};
function renderAll(){renderDashboard();renderRegister();refreshSelects()}
renderAll();
