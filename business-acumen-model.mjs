import {makePdf} from './assessment-pdf.mjs';
export {makePdf};
export const VERSION = 'business-2026-12-03';
export const EMAIL_ENDPOINT = 'https://class-checkout.netlify.app/api/business-acumen';
export const EXCLUSIVE = ['Not sure','Not yet part of my work','I have not tried to find this context yet','I do not usually include business implications','No significant barrier','Usually work from the research brief without additional business context','I have not identified sources yet'];
export const isTeam = a => a.respondent === 'My team';
export const isNew = () => false;
const q = (id,title,options,type='multi',extra={}) => ({id,title,options,type,...extra});
export function flow(a={}) {
  const team=isTeam(a), who=team?'your team':'you', doWho=team?'does your team':'do you';
  return [
    q('respondent','Who are you answering for?',['Myself','My team'],'single'),
    q('setting',team?'Where does your team mainly work?':'Which best describes your work?',['Inside a brand or client organization','At a research agency or consultancy','As an independent researcher or consultant','Another setting'],'single',{other:'Another setting'}),
    q('responsibility',`How ${doWho} currently contribute to business recommendations?`,['Primarily deliver research findings; others develop the business recommendations','Contribute to recommendations with a client or business partner','Develop recommendations and discuss them with decision owners','Not yet part of my work','It varies by project'],'single',{help:'This describes your remit, not your skill. Any of these can be a valid starting point.'}),
    ...(team?[q('experience','How similar is the team’s experience connecting insights to business decisions?',['Everyone is new to this','Some experience, at a fairly similar level','Experience varies somewhat','Experience varies substantially','Not sure'],'single')]:[]),
    q('context',`At the start of a project, what business context ${doWho} usually establish?`,['The business decision the research will inform','The strategic priority behind the request','The customers, products, or markets that matter to that priority','How the business will judge success','Who owns the decision and when it needs to be made','Which options or constraints are already on the table','Other context','Usually work from the research brief without additional business context','Not sure'],'multi',{other:'Other context',help:'Select what you actually establish, rather than everything that could be useful.'}),
    q('missing',`If the brief leaves out business context, what ${doWho} typically do?`,['Ask the person commissioning the research what decision is at stake','Ask who else can explain the business priorities','Ask an account lead or client sponsor to help obtain context','Look for relevant strategy documents or previous decisions','Make the missing context explicit in the scope or findings','Continue within the research brief when access is limited','Another approach','I have not tried to find this context yet','Not sure'],'multi',{other:'Another approach'}),
    q('sources',`Where ${team?'does the team':'do you'} go for business context?`,['The business or decision owner','Brand, product, or category managers','Sales or commercial colleagues','Finance or commercial analytics colleagues','Strategy or leadership colleagues','A client sponsor or agency account lead','Business plans, sales reports, or existing research','Another source','I have not identified sources yet','Not sure'],'multi',{other:'Another source',help:'Select sources you use or know how to reach. You do not need direct access to every function.'}),
    q('evidence',`When interpreting a finding, what other evidence ${doWho} bring into the discussion?`,['Sales, revenue, or customer trends','Margin, costs, or commercial constraints','Customer segments and their strategic importance','Market, competitor, or category context','Past decisions, experiments, or prior research','Operational or channel constraints','I ask a partner to help identify relevant evidence','Other evidence','Not yet part of my work','Not sure'],'multi',{other:'Other evidence'}),
    q('access',`How accessible is the business information ${team?'your team needs':'you need'}?`,['Usually available directly','Available through business or client partners','Sometimes available, depending on the project','Difficult to obtain','Not sure'],'single',{help:'Access is a coaching constraint, not a measure of business acumen.'}),
    q('scenario','Choose an example to think through.',['An ad test','A product-portfolio study'],'single',{help:'Choose the example closer to your work. This explores the questions you would ask; there is no single correct commercial outcome.'}),
    a.scenario==='A product-portfolio study'?
      q('portfolio','A portfolio study shows younger customers have low interest in a subcategory, but it contributes strongly to current sales. What would you want to establish before recommending a change?',[
        'Whether the goal is to grow younger customers, protect current sales, or balance both',
        'Which customers and products account for the current sales contribution',
        'How margin, pricing, or purchase frequency might change the picture',
        'Which combinations, substitutes, or scenarios should be explored in the simulator',
        'What the study can and cannot tell us about actual purchase behavior',
        'Another question','Not sure'],'multi',{max:3,other:'Another question',help:'Choose up to three questions you would investigate first. Think of a TURF study: it explores combinations that reach different customers; it does not by itself predict revenue.'}):
      q('advertising','An ad test identifies the best-performing ad for an audience. What would you want to establish before connecting that finding to a business recommendation?',[
        'Whether the goal is existing-customer sales, a new audience, or another business priority',
        'The advertised product’s role in the business and its current sales',
        'Whether the test audience matches the audience the business wants to reach',
        'How media, distribution, or availability could affect the outcome',
        'What additional evidence would be needed to estimate an effect on sales',
        'Another question','Not sure'],'multi',{max:3,other:'Another question',help:'Choose up to three questions you would investigate first. A stronger ad-test result is not itself an estimate of sales lift.'}),
    q('recommendations',`When ${team?'your team makes':'you make'} a recommendation, what does it usually include?`,['The research evidence supporting it','The business priority or outcome it could support','How the finding could contribute to that outcome','Other evidence that supports or challenges it','Alternative actions and their tradeoffs','Assumptions, uncertainty, or missing information','What should be checked or tested before acting','Other elements','I do not usually include business implications','Not sure'],'multi',{other:'Other elements'}),
    q('uncertainty',`If a study cannot establish a numerical business impact, how ${doWho} handle that?`,['Explain a plausible business implication without claiming a measured effect','State what is known, assumed, and still uncertain','Ask commercial or analytical partners what evidence or model would help','Suggest a test or follow-up measure before making a numerical claim','Leave business implications to someone else','Another approach','Not sure'],'multi',{other:'Another approach',help:'You are not expected to turn a research metric into a precise sales-lift estimate without supporting evidence.'}),
    q('barriers',`What most often gets in the way of connecting findings to business outcomes for ${who}?`,['Knowing which business context is missing','Knowing who to ask or where to look','Getting access to relevant business information','Interpreting commercial measures or sales evidence','Reconciling research with other evidence','Turning implications into a defensible recommendation','Time or project scope','Recommendations sit outside the current remit',...(team?['Different experience levels across the team']:[]),'Other barrier','No significant barrier'],'multi',{max:2,other:'Other barrier',help:'Choose up to two.'}),
    q('priority',`What would ${team?'your team':'you'} most like to work on first?`,['Recognizing missing business context','Knowing what to ask and whom to ask','Connecting research to commercial evidence','Constructing a defensible business recommendation','Explaining assumptions and uncertainty',...(team?['Developing shared team practices']:[]),'Another priority'],'single',{other:'Another priority'}),
    q('project','Is there a project or decision you would like to bring to coaching?',[],'text',{optional:true,help:'Optional. Describe the situation generally, without names, confidential data, or client-identifying details.'})
  ];
}
export function validAnswer(q,v) {
  if(q.optional&&!v)return true;
  if(q.type==='text')return typeof v==='string'&&v.length<=1500;
  if(q.type==='single')return q.options.includes(v);
  return Array.isArray(v)&&v.length>0&&v.length<=(q.max||q.options.length)&&new Set(v).size===v.length&&v.every(x=>q.options.includes(x))&&!(v.length>1&&v.some(x=>EXCLUSIVE.includes(x)));
}
export function cleanAnswers(input) {
  const out={};
  for(const question of flow(input)){
    if(validAnswer(question,input[question.id]))out[question.id]=input[question.id];
    if(question.other&&[input[question.id]].flat().includes(question.other)&&typeof input[question.id+':other']==='string')out[question.id+':other']=input[question.id+':other'].slice(0,1000);
  }
  return out;
}
const has=(a,k,re)=>(a[k]||[]).some(v=>re.test(v));
const summary=(a,k)=>(a[k]||[]).join('; ')||'Not specified';
export function priorityModule(a) {
  return ({'Recognizing missing business context':'From research brief to business decision','Knowing what to ask and whom to ask':'Finding the business context','Connecting research to commercial evidence':'Combining research and commercial evidence','Constructing a defensible business recommendation':'Building defensible recommendations','Explaining assumptions and uncertainty':'Business implications without false precision','Developing shared team practices':'Shared business-context practices'})[a.priority]||'Choose a learning goal with Z';
}
export function profile(a) {
  const context=has(a,'context',/business decision|strategic priority/);
  const seeking=has(a,'missing',/commissioning|who else|account lead|strategy documents/)&&has(a,'sources',/business|Brand|Sales|Finance|Strategy|client sponsor|Business plans/);
  const connected=has(a,'evidence',/Sales|Margin|Customer segments|Market|Operational/);
  const rationale=has(a,'recommendations',/How the finding/)&&has(a,'recommendations',/business priority/);
  const limits=has(a,'uncertainty',/without claiming|State what|supporting|partners|test or follow-up/);
  return [
    {area:'Business context',observation:context?'You reported establishing a business decision or strategic priority at the start.':'Your answers do not yet show how the business decision or strategic priority is established.',module:'From research brief to business decision',next:'Rewrite one research question alongside the decision it informs, why it matters, and who owns it.',ask:['What decision could change because of the research?','Which business priority would that decision support?']},
    {area:'Finding the missing context',observation:seeking?'You reported routes to obtain context and people or sources to approach.':'Identifying a route to the missing context is a useful topic to explore. Lack of direct access does not imply lack of skill.',module:'Finding the business context',next:`Map the missing information, the person who can provide it, and a route to that person. Reported access: ${a.access||'not specified'}.`,ask:['What do you still need to know, and why?','Who knows it—and who can help you reach them?']},
    {area:'Connecting research and commercial evidence',observation:connected?'You reported bringing commercial or market context into the interpretation.':'The business evidence to combine with research is a useful starting point to establish.',module:'Combining research and commercial evidence',next:'Put a finding beside relevant sales, customer, or commercial evidence; identify what agrees, conflicts, or remains unknown.',ask:a.scenario==='A product-portfolio study'?['How could changing this subcategory affect current sales and younger-customer growth?','Which combinations, pricing assumptions, and sales evidence would you examine together?']:['Does the ad support an existing product, a new audience, or another priority?','What would you need before translating ad-test performance into a claim about sales?']},
    {area:'Defensible recommendations',observation:rationale?'You reported connecting a recommendation to a business priority and explaining the link from finding to outcome.':'Explore how to make the link from research finding to business outcome explicit in a recommendation.',module:'Building defensible recommendations',next:'Write a short chain: finding → business implication → proposed action → assumptions and checks.',ask:['Why would this action matter to the business?','Which alternatives and tradeoffs should be considered?']},
    {area:'Assumptions and uncertainty',observation:limits?'You reported making uncertainty explicit, seeking supporting expertise, or proposing further testing.':'Explore what can be said about a business implication and what requires further evidence.',module:'Business implications without false precision',next:'Separate measured results from plausible implications, and specify what evidence would be needed to quantify an effect.',ask:['Which part of this is measured, inferred, or assumed?','What would you need before estimating a sales or revenue effect?']},
    {area:'Your coaching starting point',observation:`Priority: ${a.priority||'not specified'}. Barriers: ${summary(a,'barriers')}.${isTeam(a)?' Team experience: '+a.experience+'.':''}`,module:priorityModule(a),next:isTeam(a)?'Use one shared project to map missing context and agree how recommendations will be reviewed. Adapt support to different experience levels.':'Bring a research deliverable and identify the next business question it leaves unanswered.',ask:['What would you like to do differently on your next project?','What access, scope, or remit constraints should the learning plan account for?']}
  ];
}
export function reportText(a) {
  const lines=['MRXplorer | Business acumen assessment',`Assessment version: ${VERSION}`,'Self-reported practices, not a validated test or certification.','No overall score. Access, remit, and numerical certainty are not measures of acumen.','','COACHING PROFILE'];
  for(const p of profile(a))lines.push('',p.area,p.observation,`Suggested learning topic: ${p.module}`,`Next step: ${p.next}`,...p.ask.map(s=>'Discuss: '+s));
  lines.push('','Suggested topics are a learning plan, not a claim that courses are available.','','YOUR ANSWERS');
  for(const q of flow(a)){const v=a[q.id];if(v==null)continue;lines.push('',q.title,Array.isArray(v)?v.map(item=>'- '+item).join('\n'):v);if(a[q.id+':other'])lines.push(a[q.id+':other']);}
  lines.push('','Book time with Z: zjohnson@mrxplorer.com');return lines.join('\n');
}
