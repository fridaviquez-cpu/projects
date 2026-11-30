/* EnviroTrap Nexus / Campus Waste Storyboard
 * Public-facing educational prototype; all journeys are hypothetical.
 * Additive DOM enhancement: does not alter React, attribution calculations or scanner.
 */
(function () {
  "use strict";
  const chapters = [
    {title:"A choice on campus",tag:"01 / DISCOVER",sub:"Every waste journey begins with a decision.",detail:"An item is used somewhere on campus. What happens next depends on the material, what it contains, and the instructions at that location.",question:"What would you check before choosing a disposal stream?",answer:"Look for current signs and accepted-material guidance at the specific bin. An image alone cannot determine local recyclability."},
    {title:"At the bin",tag:"02 / SORT",sub:"Sorting is not always obvious.",detail:"Packaging, leftover food, and different local collection rules can make disposal confusing. Placing an item in a bin does not prove it will be recovered.",question:"What kind of information would make sorting easier?",answer:"Clear bin signage, examples, and location-specific guidance need to be confirmed with authorized campus staff."},
    {title:"Collection day",tag:"03 / COLLECT",sub:"Collection connects people to records.",detail:"A collection vehicle may pick up material and record operational details. A record can be useful while still lacking reliable information about its building of origin.",question:"What information might a collection log need?",answer:"Possible fields include the pickup time, location, stream, vehicle, and observations, subject to staff validation."},
    {title:"The data gap",tag:"04 / INVESTIGATE",sub:"Not all historical records tell the full story.",detail:"In the team’s reported analysis of historical LoadMan data, only 9,989 of 79,533 records met its fully usable criteria. Missing attribution limits what the platform can responsibly conclude.",question:"Can an unknown value be displayed as zero?",answer:"No. Unknown is not the same as zero. Nexus distinguishes Verified, AI-Inferred, Simulated, and Unknown information."},
    {title:"AI with a human in the loop",tag:"05 / VERIFY",sub:"A suggestion is not a final decision.",detail:"Nexus explores two different kinds of assistance: GPS-based candidate building attribution and photo-based CLIP material suggestions. Both have limitations and are subject to verification.",question:"Can CLIP similarity scores tell us whether an item is recyclable?",answer:"No. Similarity scores are not calibrated probabilities, and visual material recognition does not establish local disposal rules."},
    {title:"From evidence to action",tag:"06 / IMPROVE",sub:"Learning should lead to better questions.",detail:"Researchers and operations staff could use verified audits and collection records to investigate patterns, update education, or plan interventions. Any action should be evaluated against real-world evidence.",question:"What would you investigate first?",answer:"Choose a specific question and test it with real users or verified records. The storyboard itself is not a measured campus outcome."}
  ];
  const items = {
    cup:{label:"Coffee cup",hint:"A cup may include a lid, coating, and residue; do not assume a bin destination from appearance."},
    pizza:{label:"Pizza box",hint:"Food residue and local collection rules matter; check the posted guidance."},
    paper:{label:"Paper handout",hint:"Paper type and local collection rules determine what is accepted."},
    bottle:{label:"Drink bottle",hint:"Material type and remaining liquid are relevant, but local rules still decide accepted streams."}
  };
  const roles = {
    student:"Student perspective",
    staff:"Campus staff perspective",
    research:"Researcher perspective"
  };
  let scene=0, item="cup", role="student", site="";
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function currentRoot(){return document.getElementById("et-story");}
  function build() {
    const selected=site ? "<span class='et-location'>Exploring: "+esc(site)+"</span>" : "<span class='et-location'>Choose any site in the campus map above</span>";
    const c=chapters[scene], selectedItem=items[item];
    return "<section class='et-story' id='et-story' aria-labelledby='et-story-title'>"+
      "<div class='et-story-header'><div><span class='et-kicker'>ENVIRONMENTAL LEARNING • INTERACTIVE STORY</span>"+
      "<h2 id='et-story-title'>Where does it go next?</h2>"+
      "<p>Follow one illustrative waste journey in six scenes. Discover what Nexus can show, where the data stops, and why people still matter.</p></div>"+
      "<span class='et-story-number'>06 <small>CHAPTERS</small></span></div>"+
      "<div class='et-story-meta'>"+selected+"<span>EDUCATIONAL SCENARIO — NOT AN ACTUAL PICKUP</span></div>"+
      "<div class='et-story-layout'>"+
      "<nav class='et-story-steps' aria-label='Story chapters'>"+
      chapters.map((ch,i)=>"<button type='button' class='et-step "+(i===scene?"is-active":"")+"' data-action='chapter' data-index='"+i+"' aria-current='"+(i===scene?"step":"false")+"'><span class='et-step-num'>"+String(i+1).padStart(2,"0")+"</span><span>"+esc(ch.title)+"</span><span class='et-step-arrow'>›</span></button>").join("")+
      "</nav>"+
      "<article class='et-scene' aria-live='polite'>"+
      "<div class='et-scene-top'><span class='et-scene-tag'>"+esc(c.tag)+"</span><span class='et-perspective'>"+esc(roles[role])+"</span></div>"+
      "<div class='et-scene-visual'><div class='et-orbit'></div><div class='et-scene-figure'><span>"+String(scene+1).padStart(2,"0")+"</span></div>"+
      "<div class='et-scene-visual-caption'>CAMPUS WASTE JOURNEY</div></div>"+
      "<h3>"+esc(c.title)+"</h3><p class='et-lead'>"+esc(c.sub)+"</p><p class='et-description'>"+esc(c.detail)+"</p>"+
      "<div class='et-selector-grid'><label>Follow an item<select id='et-item'>"+
      Object.entries(items).map(([key,v])=>"<option value='"+key+"'"+(key===item?" selected":"")+">"+esc(v.label)+"</option>").join("")+
      "</select></label><label>View as<select id='et-role'>"+
      Object.entries(roles).map(([key,v])=>"<option value='"+key+"'"+(key===role?" selected":"")+">"+esc(v)+"</option>").join("")+
      "</select></label></div>"+
      "<div class='et-item-hint'><strong>"+esc(selectedItem.label)+"</strong> — "+esc(selectedItem.hint)+"</div>"+
      "<div class='et-reflect'><span>QUESTION TO EXPLORE</span><strong>"+esc(c.question)+"</strong><p>"+esc(c.answer)+"</p></div>"+
      "<div class='et-story-actions'><button type='button' class='et-btn et-btn-secondary' data-action='back' "+(scene===0?"disabled":"")+">← Previous</button>"+
      "<span class='et-progress'>Scene "+(scene+1)+" of 6</span>"+
      (scene===5?"<button class='et-btn et-btn-orange' data-action='restart'>Explore again ↻</button>":"<button type='button' class='et-btn et-btn-orange' data-action='next'>Next chapter →</button>")+
      "</div></article></div>"+
      "<div class='et-story-footer'><div><strong>From story to evidence</strong><p>This is an illustrative educational journey, not an actual interview, route, pickup, audit, or verified disposal instruction.</p></div>"+
      "<div class='et-footer-buttons'><button class='et-btn et-btn-secondary' data-action='map'>Back to campus map ↑</button><button class='et-btn et-btn-dark' data-action='nexus'>Ask Nexus →</button></div></div>"+
      "</section>";
  }
  function draw(){
    const el=currentRoot(); if(!el)return;
    const node=document.createElement("template");node.innerHTML=build();
    const newElement=node.content.firstChild;
    el.replaceWith(newElement);
    newElement.addEventListener("click", click);
    newElement.addEventListener("change", change);
  }
  function click(e){
    const btn=e.target.closest("button[data-action]");if(!btn)return;
    const a=btn.dataset.action;
    if(a==="chapter")scene=Number(btn.dataset.index);
    else if(a==="next")scene=Math.min(5,scene+1);
    else if(a==="back")scene=Math.max(0,scene-1);
    else if(a==="restart")scene=0;
    else if(a==="map"){const map=document.getElementById("map-title");if(map)map.scrollIntoView({behavior:"smooth",block:"start"});return;}
    else if(a==="nexus"){
      const link=Array.from(document.querySelectorAll(".app-nav .nav-item")).find(x=>x.textContent.indexOf("Ask Nexus")>=0);
      if(link)link.click();return;
    }
    else return;
    draw();
  }
  function change(e){if(e.target.id==="et-item")item=e.target.value;if(e.target.id==="et-role")role=e.target.value;draw();}
  function attach(){
    const page=document.querySelector(".campus-page");
    if(!page||page.querySelector("#et-story"))return;
    page.insertAdjacentHTML("beforeend",build());
    const el=currentRoot();el.addEventListener("click",click);el.addEventListener("change",change);
    const select=page.querySelector("#campus-site");
    if(select && !select.dataset.etStoryConnected){
      select.dataset.etStoryConnected="yes";
      select.addEventListener("change",function(){site=select.value;draw();});
    }
  }
  function start(){
    const root=document.getElementById("root");if(!root)return;
    attach();
    const observer=new MutationObserver(attach);
    observer.observe(root,{childList:true,subtree:true});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();