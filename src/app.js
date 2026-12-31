
"use strict";
var SCALE=["Not in place","Ad hoc","Partial","Mostly in place","Strong / evidenced"];
var CATEGORIES=[
 {id:"value",name:"Problem & User Value",desc:"Is this solving a real, valuable problem for a defined user — with evidence?",
  qs:["The target user and the painful problem are clearly defined and validated with real users.",
      "You can state the user outcome the AI improves, and how you measure it.",
      "Users choose the AI path over the old way without being forced or bribed.",
      "You know which use cases the AI should NOT handle, and it declines or hands off gracefully."],
  fix:"Interview 5 target users, write the one outcome metric the AI must move, and list explicit non-goals / hand-off cases."},
 {id:"data",name:"Data & Model Quality",desc:"Can you prove the model is good enough — and keep proving it as things change?",
  qs:["You have a representative evaluation set (real inputs, expected outputs) that you re-run on changes.",
      "Quality is measured per important segment/use case, not just as one average.",
      "Training/retrieval data sources are known, permitted and kept fresh.",
      "Hallucination / wrong-answer rates are measured and within a limit you have set."],
  fix:"Build a 50–100 case eval set from real inputs, set a pass threshold, and re-run it before every model or prompt change."},
 {id:"workflow",name:"Workflow & UX",desc:"Does the AI fit how people actually work, with the right level of human control?",
  qs:["The AI is embedded in the user's existing workflow, not a separate destination they must remember.",
      "Users can review, edit, undo or override AI output easily.",
      "Confidence, sources or reasoning are shown where the stakes require trust.",
      "Empty, loading, error and low-confidence states are designed — not afterthoughts."],
  fix:"Map the end-to-end workflow, add review/undo where output matters, and design the low-confidence and error states."},
 {id:"delivery",name:"Delivery & Reliability",desc:"Will it stay fast, available and affordable as usage grows?",
  qs:["Latency and uptime are measured, with targets appropriate to the use case.",
      "There is a fallback (smaller model, cached answer, human path) when the AI provider fails.",
      "Cost per request / per user is tracked and unit economics work at expected scale.",
      "Prompts, models and changes are versioned, tested and can be rolled back."],
  fix:"Instrument latency, error rate and cost per request; add a provider-failure fallback and version every prompt/model change."},
 {id:"governance",name:"Governance, Risk & Trust",desc:"Are privacy, safety and accountability handled before a customer or regulator asks?",
  qs:["You know what user data is sent to which AI provider, under what terms, and users are told.",
      "Sensitive data is minimised/redacted and retention/deletion rules are defined.",
      "Abuse, prompt-injection and harmful-output risks have been tested and mitigated.",
      "A named owner is accountable for AI quality, incidents and user complaints."],
  fix:"Document data flows and provider terms, minimise sensitive data, red-team the top abuse cases, and name an accountable owner."},
 {id:"commercial",name:"Commercial & Growth",desc:"Can this make or save money, and can you sell and support it?",
  qs:["Pricing/packaging reflects the value delivered and covers AI costs with margin.",
      "You can demo the value in under 2 minutes with a believable before/after.",
      "Sales/support have answers for accuracy, privacy and 'what if it's wrong?' questions.",
      "Adoption, retention and expansion of the AI feature are tracked separately."],
  fix:"Check unit economics at real usage, build a 2-minute before/after demo, and track AI adoption and retention separately."}
];
function clampNumber(value,min,max){
  if(min===undefined)min=0; if(max===undefined)max=1000000;
  var n=Number(value); if(!Number.isFinite(n))return min;
  return Math.min(max,Math.max(min,n));
}
// Answer values are clamped through 0..1,000,000, then to the 0..4 scale.
// Anything that is not a real answer is ignored, never scored as NaN.
function sanitizeAnswers(input){
  var out={};
  if(!input||typeof input!=="object"||Array.isArray(input))return out;
  CATEGORIES.forEach(function(c,ci){c.qs.forEach(function(_,qi){
    var key=ci+"-"+qi, v=input[key];
    if(v===null||v===undefined||v===""||!Number.isFinite(Number(v)))return;
    out[key]=Math.min(4,Math.floor(clampNumber(v)));
  });});
  return out;
}
function capText(v,max){return typeof v==="string"?v.slice(0,max):"";}
function computeScores(answers){
  answers=sanitizeAnswers(answers);
  var cats=CATEGORIES.map(function(c,ci){
    var sum=0,n=0;
    c.qs.forEach(function(_,qi){var v=answers[ci+"-"+qi];if(typeof v==="number"){sum+=v;n++;}});
    return {id:c.id,name:c.name,answered:n,total:c.qs.length,score:n?Math.round(sum/(c.qs.length*4)*100):0,raw:sum};
  });
  var answered=cats.reduce(function(a,c){return a+c.answered;},0);
  var totalQ=CATEGORIES.reduce(function(a,c){return a+c.qs.length;},0);
  var raw=cats.reduce(function(a,c){return a+c.raw;},0);
  var overall=answered?Math.round(raw/(totalQ*4)*100):0;
  var sorted=cats.slice().sort(function(a,b){return b.score-a.score;});
  return {overall:overall,answered:answered,total:totalQ,categories:cats,
    strengths:sorted.slice(0,2),gaps:sorted.slice(-3).reverse(),band:bandFor(overall)};
}
function bandFor(s){ s=clampNumber(s,0,100);
  if(s>=90)return{label:"Exceptional",text:"Rare air. Keep evidencing quality and watch for complacency as you scale."};
  if(s>=75)return{label:"Strong",text:"A credible, well-run AI product. Close the remaining gaps before they become scale problems."};
  if(s>=60)return{label:"Developing",text:"Real foundations, real gaps. Prioritise the weakest categories before adding features."};
  if(s>=40)return{label:"Emerging",text:"Promise, but proof is thin. Focus on evidence: users, evals and unit economics."};
  return{label:"Foundation gaps",text:"High risk of building on sand. Fix problem, data and governance basics before scaling spend."};
}
if(typeof module!=="undefined"&&module.exports){module.exports={CATEGORIES:CATEGORIES,SCALE:SCALE,computeScores:computeScores,bandFor:bandFor,clampNumber:clampNumber,sanitizeAnswers:sanitizeAnswers};}

if(typeof document!=="undefined"){
var $=function(id){return document.getElementById(id);};
var answers={};
try{answers=sanitizeAnswers(JSON.parse(localStorage.getItem("audit-answers")||"{}"));}catch(e){answers={};}

/* Theme */
function syncThemeBtn(){
  var cur=document.documentElement.dataset.theme;
  if(!cur)cur=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
  $("themeBtn").setAttribute("aria-pressed",cur==="dark"?"true":"false");
}
syncThemeBtn();
$("themeBtn").addEventListener("click",function(){
  var cur=document.documentElement.dataset.theme;
  if(!cur)cur=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
  var next=cur==="dark"?"light":"dark";
  document.documentElement.dataset.theme=next;
  try{localStorage.setItem("ai-product-audit-scorecard:theme",next);}catch(e){}
  document.documentElement.style.colorScheme=next;
  syncThemeBtn();
});

/* Build questionnaire */
var catsEl=$("categories");
CATEGORIES.forEach(function(c,ci){
  var sec=document.createElement("div");sec.className="cat";
  var head='<div class="cat-head"><h3>'+(ci+1)+". "+c.name+'</h3><span class="cat-score" id="catScore-'+ci+'">—</span></div><p class="desc">'+c.desc+"</p>";
  sec.innerHTML=head;
  c.qs.forEach(function(q,qi){
    var key=ci+"-"+qi;
    var div=document.createElement("div");div.className="q";div.id="q-"+key;
    var opts=SCALE.map(function(label,v){
      return '<label class="opt"><input type="radio" name="q-'+key+'" value="'+v+'"'+(answers[key]===v?" checked":"")+'><span>'+v+" · "+label+"</span></label>";
    }).join("");
    div.innerHTML="<p>"+q+'</p><div class="opts" role="radiogroup" aria-label="'+c.name+" question "+(qi+1)+'">'+opts+"</div>";
    sec.appendChild(div);
  });
  catsEl.appendChild(sec);
});
catsEl.addEventListener("change",function(e){
  if(e.target.type!=="radio")return;
  var key=e.target.name.slice(2);
  answers[key]=Math.min(4,Math.floor(clampNumber(parseInt(e.target.value,10))));
  var qEl=$("q-"+key);if(qEl)qEl.classList.remove("missing");
  save();update();
});
function save(){try{localStorage.setItem("audit-answers",JSON.stringify(answers));
  localStorage.setItem("audit-meta",JSON.stringify({name:capText($("productName").value,120),type:capText($("productType").value,80),stage:capText($("productStage").value,80)}));}catch(e){}}
try{var meta=JSON.parse(localStorage.getItem("audit-meta")||"null");
  if(meta&&typeof meta==="object"){$("productName").value=capText(meta.name,120);if(meta.type)$("productType").value=capText(meta.type,80);if(meta.stage)$("productStage").value=capText(meta.stage,80);}}catch(e){}
["productName","productType","productStage"].forEach(function(id){$(id).addEventListener("input",function(){save();updateNote();});});

function summaryText(r){
  var name=capText($("productName").value,120).trim()||"My AI product";
  var lines=["AI PRODUCT AUDIT SCORECARD — FREE SUMMARY","Product: "+name+" ("+$("productType").value+", "+$("productStage").value+")",
    "Overall score: "+r.overall+"/100 — "+r.band.label,"","Category scores:"];
  r.categories.forEach(function(c){lines.push("- "+c.name+": "+c.score+"/100");});
  lines.push("","Strongest areas: "+r.strengths.map(function(c){return c.name+" ("+c.score+")";}).join(", "));
  lines.push("Priority gaps: "+r.gaps.map(function(c){return c.name+" ("+c.score+")";}).join(", "));
  lines.push("","Next 30 days:");
  r.gaps.forEach(function(c,i){var cat=CATEGORIES.filter(function(x){return x.id===c.id;})[0];lines.push((i+1)+". "+c.name+": "+cat.fix);});
  lines.push("","Self-assessment via audit.productbyronee.me — directional guidance, no outcome guarantees.");
  lines.push("Full audit report (₹2,999 / US$299 international): enquiry only, payments paused — email ronee@productbyronee.me, LinkedIn or productbyronee.me. Do not pay yet.");
  return lines.join("\n");
}
function update(){
  var r=computeScores(answers);
  $("progressFill").style.width=(r.answered/r.total*100)+"%";
  $("progressTxt").textContent=r.answered+" of "+r.total+" answered";
  $("liveScore").textContent=r.answered?("Live score: "+r.overall+"/100 ("+r.band.label+")"):"Answer to see your live score";
  r.categories.forEach(function(c,i){$("catScore-"+i).textContent=c.answered?c.score+"/100":"—";});
  if(r.answered===r.total){renderResults(r);}else{$("resultsBody").hidden=true;$("resultsEmpty").hidden=false;}
  updateNote(r);
  return r;
}
function renderResults(r){
  $("resultsEmpty").hidden=true;$("resultsBody").hidden=false;
  $("overallScore").textContent=r.overall;$("dialText").textContent=r.overall;
  $("dialArc").style.strokeDashoffset=(326.7*(1-r.overall/100)).toFixed(1);
  $("bandLabel").textContent=r.band.label;$("bandText").textContent=r.band.text;
  $("catBars").innerHTML=r.categories.map(function(c){
    var cls=c.score<45?"low":(c.score<70?"mid":"high");
    return '<div class="bar-row"><div class="bar-top"><span>'+c.name+'</span><span>'+c.score+'/100</span></div><div class="track"><div class="fill '+cls+'" style="width:'+c.score+'%"></div></div></div>';
  }).join("");
  $("strengths").innerHTML=r.strengths.map(function(c){return "<li><strong>"+c.name+"</strong> — "+c.score+"/100. Keep the evidence current as you scale.</li>";}).join("");
  $("gaps").innerHTML=r.gaps.map(function(c){var cat=CATEGORIES.filter(function(x){return x.id===c.id;})[0];
    return "<li><strong>"+c.name+"</strong> — "+c.score+"/100. "+cat.fix+"</li>";}).join("");
  $("next30").innerHTML=r.gaps.map(function(c){var cat=CATEGORIES.filter(function(x){return x.id===c.id;})[0];
    return "<li><strong>Week focus — "+c.name+":</strong> "+cat.fix+"</li>";}).join("");
}
$("resultsBtn").addEventListener("click",function(){
  var r=computeScores(answers),msg=$("formMsg");
  if(r.answered<r.total){
    msg.className="msg err";msg.textContent="Please answer all "+r.total+" questions ("+(r.total-r.answered)+" remaining) for an accurate score.";
    for(var ci=0;ci<CATEGORIES.length;ci++){for(var qi=0;qi<4;qi++){var key=ci+"-"+qi;
      if(typeof answers[key]!=="number"){var el=$("q-"+key);el.classList.add("missing");el.scrollIntoView({behavior:"smooth",block:"center"});ci=CATEGORIES.length;break;}}}
    return;
  }
  msg.className="msg ok";msg.textContent="Done — your score is "+r.overall+"/100 ("+r.band.label+"). See your results and free summary.";
  renderResults(r);$("results").scrollIntoView({behavior:"smooth",block:"start"});
});
$("sampleBtn").addEventListener("click",function(){
  var sample=[3,2,2,1, 2,1,3,1, 3,3,2,2, 2,1,2,3, 1,2,1,2, 2,3,1,1],i=0;
  CATEGORIES.forEach(function(c,ci){c.qs.forEach(function(_,qi){answers[ci+"-"+qi]=sample[i++];});});
  document.querySelectorAll('#categories input[type="radio"]').forEach(function(inp){
    inp.checked=answers[inp.name.slice(2)]===parseInt(inp.value,10);});
  save();var r=update();
  $("formMsg").className="msg ok";$("formMsg").textContent="Sample answers loaded — score "+r.overall+"/100. Replace them with your real answers.";
  $("results").scrollIntoView({behavior:"smooth",block:"start"});
});
$("resetBtn").addEventListener("click",function(){
  answers={};document.querySelectorAll('#categories input[type="radio"]').forEach(function(i){i.checked=false;});
  document.querySelectorAll(".q.missing").forEach(function(el){el.classList.remove("missing");});
  save();update();$("formMsg").textContent="";
});
function copyText(text,msgEl,okText){
  function done(){msgEl.className="msg ok";msgEl.textContent=okText;}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallback();});}
  else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done();}catch(e){msgEl.className="msg err";msgEl.textContent="Copy failed — select the text manually.";}
    document.body.removeChild(ta);}
}
$("copyBtn").addEventListener("click",function(){copyText(summaryText(computeScores(answers)),$("copyMsg"),"Free summary copied — paste it anywhere.");});
$("downloadBtn").addEventListener("click",function(){
  var blob=new Blob([summaryText(computeScores(answers))],{type:"text/plain"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ai-product-audit-summary.txt";a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
});
$("printBtn").addEventListener("click",function(){window.print();});

/* Enquiry note */
function updateNote(r){
  r=r||computeScores(answers);
  var name=capText($("buyerName").value,100).trim()||"—",email=capText($("buyerEmail").value,254).trim()||"—";
  var product=capText($("productName").value,120).trim()||"—";
  var score=r.answered===r.total?(r.overall+"/100 ("+r.band.label+")"):"complete the scorecard";
  $("enquiryNote").textContent="AI Product Audit Scorecard — Full Report | Name: "+name+" | Email: "+email+" | Product: "+product+" | Score: "+score;
}
["buyerName","buyerEmail"].forEach(function(id){$(id).addEventListener("input",function(){updateNote();});});
$("copyNoteBtn").addEventListener("click",function(){
  var email=$("buyerEmail").value.trim();
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){$("noteMsg").className="msg err";$("noteMsg").textContent="That email looks incomplete — check it so your report can reach you.";return;}
  copyText($("enquiryNote").textContent,$("noteMsg"),"Enquiry note copied. Paste it into your enquiry email about ₹2,999. Do not pay yet.");
});
update();
}
