// EnerFarm site guide. Questions and draft data stay in this page's memory.
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (ko, english) => en ? english : ko;
  const $ = selector => document.querySelector(selector);
  const base = new URL('.',document.currentScript.src);
  const name = t('에너팜 AI 상담','EnerFarm AI guide');
  const openLabel = t('AI 상담 열기','Open AI guide');
  const closeLabel = t('상담 닫기','Close chat');
  const fresh = t('새 상담','New chat');
  const icon = (d,size = 24) => `<svg aria-hidden="true" viewBox="0 0 ${size} ${size}"><path d="${d}"/></svg>`;
  const bubble = icon('M16 5C8 5 3 9.7 3 16c0 3.3 1.6 6.1 4.5 8L6 29l6.8-2.4 3.2.4c7.6 0 13-4.7 13-11S23.6 5 16 5Z',32)
    .replace('</svg>','<path stroke-width="3" d="M10.5 16h.1m5.4 0h.1m5.4 0h.1"/></svg>');
  document.body.insertAdjacentHTML('beforeend',`
    <aside id="assistant" role="dialog" aria-label="${name}" hidden>
      <div class="ai-head">
        <div class="ai-title">${bubble}<div><b>${name}</b><small>${t('사이트 안내 · 도입 문의 초안','Site guide · Inquiry drafts')}</small></div></div>
        <button id="reset-chat" aria-label="${fresh}" title="${fresh}">${icon('M3 10a9 9 0 1 1 2 8M3 4v6h6')}</button>
        <button id="hide-chat" aria-label="${closeLabel}">${icon('M4 4l16 16M4 20 20 4')}</button>
      </div>
      <div id="conversation" role="log" aria-live="polite" aria-label="${t('대화','Conversation')}" aria-relevant="additions"></div>
      <div class="ai-base">
        <form id="ask" autocomplete="off">
          <textarea id="question" rows="1" aria-label="${t('질문','Question')}" placeholder="${t('예) 열량 계산기 열어줘','Try: Open the heat calculator')}" maxlength="600" aria-describedby="chat-privacy"></textarea>
          <button type="submit" aria-label="${t('질문 보내기','Send question')}" disabled>${icon('M3 12h18m-8-8 8 8-8 8')}</button>
        </form>
        <small id="chat-privacy">${t('이름·연락처·상세주소는 입력하지 마세요.','Please leave out names, contact details and street addresses.')}</small>
      </div>
    </aside>
    <button id="launcher" aria-controls="assistant" aria-expanded="false" aria-label="${openLabel}">${bubble}<span>${t('AI 상담','AI guide')}</span></button>
    <div id="tour-bar" hidden></div>`);
  const panel = $('#assistant'), launcher = $('#launcher'), log = $('#conversation');
  const input = $('#question'), tourBar = $('#tour-bar');
  const compact = matchMedia('(max-width:600px),(max-height:630px)');
  const home = t('index.html','en.html');
  const tech = t('technology.html','technology-en.html');
  const field = t('projects.html','projects-en.html');
  const guide = t('사이트 둘러보기','Explore the site');
  const examples = t('상담 예시 보기','View examples');
  const draftLabel = t('도입 문의 초안 작성','Draft an inquiry');
  const contact = 'contact@enfarm.co.kr';
  const phone = t('010-8953-7989','+82 10 8953 7989');
  const leaveLabel = t('AI에게 문의 남기기','Leave a message with AI');
  const leaveButton = document.createElement('button');
  leaveButton.id = 'leave-inquiry';
  leaveButton.setAttribute('aria-controls','assistant');
  leaveButton.setAttribute('aria-haspopup','dialog');
  leaveButton.innerHTML = bubble + '<span>'+leaveLabel+'</span>' + icon('M3 12h18m-7-7 7 7-7 7');
  $('.reach h2').after(leaveButton);
  let opener = launcher;
  const destinations = {
    about:t('에너팜 소개','About EnerFarm'), cycle:t('온실의 하루','Greenhouse day'),
    technology:t('핵심 기술','Technology'), solutions:t('솔루션','Solutions'),
    projects:t('현장 사례','Projects'), partnership:'AX/DX', faq:'FAQ', contact:t('문의처','Contact'),
    storage:t('지능형 축열','Thermal storage'), calculator:t('열량 계산기','Heat calculator'),
    pump:t('압력식 냉난방','Heating and cooling'), control:t('환경 제어','Climate control'),
    research:t('관련 특허','Patents'), comparison:t('김제·고흥 비교','Compare sites'),
    gallery:t('설비 사진','Photo gallery'), pilot:t('실증 계획','Pilot plans')
  };
  const tour = ['about','cycle','technology','solutions','projects','partnership','faq','contact'];
  const node = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function viewport() {
    const view = window.visualViewport;
    panel.style.setProperty('--viewheight',(view?.height || innerHeight)+'px');
    panel.style.setProperty('--viewtop',(view?.offsetTop || 0)+'px');
    panel.setAttribute('aria-modal',String(compact.matches));
  }
  window.visualViewport?.addEventListener('resize',viewport);
  window.visualViewport?.addEventListener('scroll',viewport);
  const avoid = [...document.querySelectorAll('.switchboard button:last-child,.foot .circle,summary,.text-link,.phase button:last-child,.reach a,#leave-inquiry,.calculator input,.pin-3,.photos button')];
  let frame;
  function dock() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (!panel.hidden || !launcher.offsetWidth) return;
      const size = launcher.offsetHeight;
      const gap = parseFloat(getComputedStyle(launcher).bottom);
      const top = innerHeight - gap - size;
      const collisions = avoid.map(el=>el.getBoundingClientRect())
        .filter(r=>r.right > innerWidth - gap - size - 6 && r.height && r.bottom > top - 6 && r.top < top + size + 6);
      const offset = collisions.length ? Math.min(...collisions.map(r=>r.top))-top-size-9 : 0;
      launcher.style.translate = '0 '+Math.max(-size-95,Math.floor(offset))+'px';
    });
  }
  window.addEventListener('scroll',dock,{passive:true});
  window.addEventListener('resize',dock);
  window.addEventListener('load',dock);
  document.addEventListener('toggle',dock,true);
  dock();
  function toggle(show,restore=true) {
    panel.hidden = !show;
    launcher.setAttribute('aria-expanded',String(show));
    launcher.setAttribute('aria-label',show ? closeLabel : openLabel);
    if (show) {
      tourBar.hidden = true;
      launcher.style.translate = '';
      viewport();
      input.focus({preventScroll:true});
      log.scrollTop = log.childElementCount === 1 ? 0 : log.scrollHeight;
    } else {
      input.blur();
      dock();
      if (restore) opener.focus({preventScroll:true});
    }
  }
  launcher.onclick = () => { opener=launcher; toggle(panel.hidden); };
  leaveButton.onclick = () => { opener=leaveButton; toggle(true); };
  $('#hide-chat').onclick = () => toggle(false);
  document.addEventListener('click',e=>{
    if (e.composedPath().some(x=>x===panel||x===launcher||x===leaveButton||x===tourBar)) return;
    if (!panel.hidden) toggle(false,false);
    tourBar.hidden=true;
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape') {
      if (!panel.hidden) toggle(false);
      tourBar.hidden=true;
    }
    if (panel.hidden || e.key!=='Tab' || !compact.matches) return;
    const controls = [...panel.querySelectorAll('button:not(:disabled),a,textarea')];
    if (e.shiftKey && document.activeElement===controls[0]) {
      e.preventDefault();controls.at(-1).focus();
    } else if (!e.shiftKey && document.activeElement===controls.at(-1)) {
      e.preventDefault();controls[0].focus();
    }
  });
  function message(text,actions=[],mine=false) {
    const turn = document.createElement('div');
    turn.className = mine ? 'turn me':'turn';
    turn.append(node('p',text));
    if (actions.length) {
      const list = document.createElement('div');
      list.className = 'choices';
      for (const [label,action,primary] of actions) {
        const link = typeof action === 'string';
        const el = node(link ? 'a' : 'button',label);
        if (primary) el.className = 'primary';
        if (link) el.href = action;
        else el.onclick = action;
        list.append(el);
      }
      turn.append(list);
    }
    log.append(turn);
    log.scrollTop = log.childElementCount === 1 ? 0 : log.scrollHeight;
  }
  const jump = id => [destinations[id],()=>go(id,undefined,null)];
  const mail = [t('이메일 쓰기','Email us'),'mailto:'+contact];
  const call = [t('전화하기','Call us'),'tel:+821089537989'];
  function go(id,step,questionIndex = null) {
    const target = document.getElementById(id);
    if (!target) {
      const file = ['comparison','gallery','pilot'].includes(id) ? field : tour.includes(id) ? home : tech;
      const url = new URL(file,base);
      if (step!==undefined) url.searchParams.set('tour',step);
      url.hash = id;
      if (id==='faq' && Number.isInteger(questionIndex)) url.searchParams.set('q',questionIndex);
      location.assign(url);
      return;
    }
    toggle(false,false);
    const detail = id==='faq' ? target.querySelectorAll('details')[questionIndex] : null;
    if (detail) detail.open = true;
    const focusArea = detail || target;
    focusArea.scrollIntoView({block:'start',behavior:'instant'});
    if (step===undefined) {
      const focus = focusArea.querySelector('summary,h2') || focusArea;
      if (!focus.matches('summary')) focus.tabIndex=-1;
      focus.focus({preventScroll:true});
    }
    focusArea.classList.add('ai-found');
    setTimeout(()=>focusArea.classList.remove('ai-found'),1550);
  }
  function showTour(step) {
    if (step<0 || step>=tour.length) return;
    const id = tour[step];
    go(id,step);
    if (!document.getElementById(id)) return;
    tourBar.replaceChildren();
    tourBar.hidden=false;
    const add = (label,fn) => {
      const btn=node('button',label);
      btn.onclick=fn;tourBar.append(btn);
    };
    if(step) add(t('이전','Back'),()=>showTour(step-1));
    tourBar.append(node('b',`${step+1} / ${tour.length}　${destinations[id]}`));
    if(step<tour.length-1) add(t('다음','Next'),()=>showTour(step+1));
    add(t('종료','End'),()=>{tourBar.hidden=true;launcher.focus({preventScroll:true})});
    tourBar.querySelector('button').focus({preventScroll:true});
  }
  const tourStep = new URLSearchParams(location.search).get('tour');
  if (/^[0-7]$/.test(tourStep) && $('.system')) {
    window.addEventListener('load',()=>showTour(Number(tourStep)),{once:true});
  }
  function browse() {
    message(t('원하는 화면을 선택하거나 순서대로 둘러보세요.','Choose a section or start a guided tour.'),
      [[t('순서대로 둘러보기','Start tour'),()=>showTour(0),true],...Object.keys(destinations).map(jump)]);
  }

  // Topic, related section, bilingual example phrases, and reviewed answers.
  const topics = [
    ['about','about','회사 소개|에너팜은 어떤 회사|누가 만들었나요|대표자|어디에 있나요|설립일|about enerfarm|where are you located|who is the CEO|company background',
      t('에너팜은 충남 공주에서 온실의 열에너지와 생육 환경을 함께 관리하는 시스템을 개발합니다. 대표는 하정성이며 설립일은 2026년 12월 1일입니다.','EnerFarm develops greenhouse energy and climate control systems in Gongju, South Korea. It was founded on December 1, 2026 and is led by Jeongseong Ha.')],
    ['tech','technology','세 가지 핵심 기술|무슨 기술이 있나요|무엇을 하나요|주요 기능|core technologies|what do you do|main features',
      t('에너팜은 지능형 축열로 남은 열을 계산하고 압력식 설비로 열을 공급합니다. 현장 제어기와 별도 안전제어기가 온도와 환기를 관리하도록 설계합니다.','EnerFarm combines intelligent thermal storage, pressurized heating and cooling, and local climate control with an independent backup.')],
    ['storage','storage','지능형 축열은 어떻게 작동하나요|축열조|남은 열|열을 저장|thermal storage|heat storage tank|how do you store heat',
      t('축열조의 여러 높이에서 온도와 열량을 측정해 쓸 수 있는 열을 계산합니다. 날씨와 사용 이력을 바탕으로 앞으로 필요한 양을 예측하고 부족한 만큼만 보충합니다.','Sensors and heat meters show how much usable heat remains in the tank. Weather and past use help estimate demand so the system can replenish just the shortfall.')],
    ['calculator','calculator','열량 계산기|열을 얼마나 더 만들어야 하나요|열 계산|heat calculator|calculate heat demand|how much heat do I need',
      t('예상 사용량에서 지금 쓸 수 있는 열을 빼면 됩니다. 예를 들어 150kWh가 필요하고 90kWh가 남으면 60kWh를 더 만들어야 합니다. 열손실과 장비 효율을 제외한 예시입니다.','Subtract usable heat from demand. For example, with 150 kWh of demand and 90 kWh in storage, the shortfall is 60 kWh before losses and equipment efficiency.')],
    ['pump','pump','압력식 냉난방|순환펌프|배관 시공|냉난방 장치|펌프 모듈|pressurized heating|how do the pumps work|pump module|heating and cooling',
      t('펌프와 배관, 밸브, 센서를 모듈로 조립해 현장 용접을 줄입니다. 고흥 현장은 기계실의 압력식 펌프에서 온실로 물을 직접 공급합니다.','Pumps, pipes, valves and sensors are preassembled to reduce on-site welding. In Goheung, a pressurized pump feeds the greenhouse directly.')],
    ['control','control','정전되면 어떻게 되나요|통신 두절|인터넷 끊기면|고장|제어기 장애|이중화 환경제어|환기 제어|offline|power outage|controller failure|internet goes down|climate control|backup controller',
      t('통신이 끊겨도 현장 제어기가 작동하고 주 제어기 고장 시 독립 안전제어기가 핵심 기능을 맡도록 설계합니다. 정전 후에는 전원이 돌아오면 센서와 설정을 확인하고 재가동합니다.','Local control is designed to work offline, with a separate backup for controller failures. After a power outage, sensors and settings are checked before restarting.')],
    ['cycle','cycle','온실의 하루|일출 일몰|야간 난방|낮과 밤|greenhouse day|day and night|sunset|sunrise',
      t('일출 전후에는 온도를 높이고 낮에는 햇빛에 따라 조절합니다. 해가 지면 온도를 낮추고 밤에는 남은 열과 예상 난방량을 비교합니다.','The system warms the greenhouse around sunrise and adjusts to daylight. It cools down after sunset and checks stored heat against overnight demand.')],
    ['solutions','solutions','솔루션 비교|기본형과 에너지형 차이|어떤 제품이 있나요|도입하고 싶어요|추천해 줘|에너지형|기본형|what solutions do you offer|compare systems|essential vs energy|which model is right for me',
      t('온도와 환기 관리, 고장 대비가 우선이면 기본형을 검토하세요. 축열조가 있고 보일러·히트펌프 운전도 조절하려면 에너지형이 적합합니다. 폐열을 활용하는 확장형은 개발 예정입니다.','Essential covers climate control and a backup controller. Energy adds storage management and heat source selection. Waste heat recovery is planned for a later model.')],
    ['retrofit','faq','기존 설비를 그대로 쓸 수 있나요|기존 온실 설치|설비 교체|센서 호환|keep my old equipment|retrofit|existing greenhouse|replace my equipment',
      t('기존 PLC·DDC 제어기와 센서를 활용하는 방식입니다. 통신 규격과 배관 상태를 확인한 뒤 추가할 모듈과 교체 범위를 정합니다.','Existing PLC or DDC controllers and sensors may be reused. Communication protocols and pipework determine what needs to be added or replaced.')],
    ['savings','faq','난방비 얼마나 줄어드나요|전기요금 절감률|에너지 절약|절감 효과|how much can I save|lower heating bills|energy savings|reduce energy costs',
      t('절감 효과는 면적, 작물, 단열과 열원에 따라 달라집니다. 에너팜 통합 시스템의 절감률은 전력과 공급 열량을 현장에서 측정해 확인할 계획입니다.','Savings vary with area, crops, insulation and heat source. The integrated system’s savings still need to be verified through field measurements.')],
    ['waste','solutions','폐열 활용|데이터센터|확장형|waste heat recovery|data center|extended model',
      t('인근 공장이나 데이터센터에서 나오는 열을 활용하는 후속 모델입니다. 현재는 개발 예정이며 거리, 온도, 배관 비용을 확인해야 합니다.','Recovering heat from nearby factories or data centers is planned for a later model. Distance, temperature and piping costs determine feasibility.')],
    ['projects','comparison','현장 사례|시공 실적|전북 김제|전남 고흥|적용 사례|where is it installed|compare sites|projects|Gimje|Goheung',
      t('관계사 KMET의 열원 공급 시공 사례입니다. 김제는 18,180㎡ 규모에 순환펌프를, 고흥은 21,708㎡ 규모에 압력식 펌프와 지열을 적용했습니다.','EnerFarm’s affiliate KMET installed the heat supply systems in Gimje (18,180 m², circulation pumps) and Goheung (21,708 m², pressurized pump and geothermal cooling).')],
    ['gallery','gallery','현장 사진|설비 이미지|갤러리|설비 사진|show me photos|equipment gallery|pictures',
      t('설비 사진에서 펌프, 제어반, 모니터링 화면을 선택해 확대할 수 있습니다.','Select a photo to enlarge the pumps, control panel or monitoring interface.')],
    ['pilot','partnership','협력 문의|실증 사업|AX DX|AI 예측|파트너십|partnership|pilot project|collaboration',
      t('사업 선정 후 협력사와 온도·열량·전력 데이터를 기록하고 AI 수요 예측과 장애 대응 시간을 현장에서 검증할 계획입니다.','Subject to project selection, EnerFarm plans to work with partners to record operating data and test energy forecasts and recovery times.')],
    ['research','research','관련 특허|등록 출원|patents|intellectual property',
      t('2026년 11월 자료에는 변온 축열 제어와 압력식 냉난방 관련 등록 특허 2건, 축열·제어반·폐열 관련 출원 3건이 있습니다. 관계사 기술을 포함합니다.','The November 2026 records list two granted patents and three filings for storage, heating and controls, including affiliate technology.')],
    ['price','contact','가격이 얼마인가요|설치비 얼마|비용 견적|도입 비용|얼마예요|what does it cost|pricing|how much does installation cost|price',
      t('온실 규모와 기존 설비에 따라 비용이 달라집니다. 재배 면적, 작물, 냉난방 장비를 알려주시면 담당자에게 보낼 문의 초안을 정리해 드릴게요.','Costs depend on the greenhouse size and existing equipment. I can help draft a request with the growing area, crops and heating system.')],
    ['contact','contact','전화번호|연락처|이메일|담당자 연결|문의처|contact|phone number|email address|talk to a person',
      t('도입·협력 문의는 아래 이메일이나 전화로 연락해 주세요.','Reach EnerFarm by email or phone for installation and partnership inquiries.')+'\n'+contact+'\n'+phone],
    ['faq','faq','자주 묻는 질문|FAQ|frequently asked questions',
      t('기존 설비 활용, 제품 선택, 장애 대응, 절감 효과와 도입 준비 사항을 확인할 수 있습니다.','The FAQ covers compatibility, equipment selection, outages, energy savings and consultation requirements.')]
  ];

  // Bilingual nearest-example classifier using character TF-IDF vectors.
  const grams = text => {
    const clean = text.toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
    const set = new Set();
    for(let n=1;n<=4;n++) for(let i=0;i<=clean.length-n;i++) set.add(clean.slice(i,i+n));
    return set;
  };
  const corpus = topics.flatMap(([id,,phrases])=>phrases.split('|').map(sample=>({id,terms:grams(sample)})));
  const df = new Map();
  for (const row of corpus) for (const term of row.terms) df.set(term,(df.get(term)||0)+1);
  const weights = new Map([...df].map(([term,count])=>[term,Math.log((1+corpus.length)/(1+count))**2]));
  const norm = terms => Math.sqrt([...terms].reduce((sum,w)=>sum+(weights.get(w)||5),0)) || 1;
  for (const row of corpus) row.length = norm(row.terms);
  const rules = [
    ['calculator',/계산기|열량\s*계산|calculator|calculate heat/],
    ['gallery',/사진|갤러리|이미지|photos?|pictures?|gallery/],
    ['research',/특허|patent/],
    ['projects',/김제|고흥|현장\s*사례|시공.*(현장|사례|실적)|gimje|goheung|projects?|case stud/],
    ['savings',/절감|난방비|전기료|전기요금|아낄|줄일|줄어|sav(e|ing)|bills?|reduce.*cost/],
    ['waste',/폐열|확장형|waste heat|data cent/],
    ['control',/장애|끊|고장|단절|정전|이중화|환경\s*제어|통신|인터넷|offline|power (loss|out)|internet|controller fail|backup|climate control/],
    ['retrofit',/기존|교체|호환|retrofit|existing|replace/],
    ['solutions',/기본형|에너지형|솔루션|제품.*추천|solutions?|essential|which (model|system)/],
    ['cycle',/온실의?\s*하루|일출|일몰|야간|day inside|sunrise|sunset/],
    ['pilot',/실증|사업.*협력|협업|파트너|ax\W*dx|pilot|partnership/],
    ['price',/비용|가격|견적|얼마|설치비|price|cost|quote|estimate/],
    ['pump',/펌프|냉난방|배관|압력식|pump|heating|cooling/],
    ['storage',/축열|남은\s*열|열\s*저장|storage|stored heat/],
    ['tech',/기술|technolog/],
    ['faq',/faq|자주\s*묻/],
    ['contact',/전화|이메일|연락|담당자|문의처|문의하기|문의해|contact|email|phone|call you/],
    ['about',/설립|대표|회사|주소|위치|어디|about|ceo|founde|where are you/]
  ];
  function classify(text) {
    const key = rules.find(([,pattern])=>pattern.test(text));
    if (key) return key[0];
    const query = grams(text), length = norm(query);
    let best=0.36, choice;
    for (const row of corpus) {
      let dot=0;
      for (const w of row.terms) if (query.has(w)) dot+=weights.get(w);
      const score = dot/(length*row.length);
      if (score>best) { best=score;choice=row.id; }
    }
    return choice;
  }
  const questions=t([
    '기존 온실에 설치할 수 있나요?', '난방비를 얼마나 줄일 수 있나요?', '기본형과 에너지형의 차이는 뭔가요?',
    '통신이 끊기면 어떻게 되나요?', '설치 비용은 얼마인가요?'
  ],[
    'Can I keep my existing equipment?', 'How much can I save?', 'Essential or Energy?',
    'What if the internet goes down?', 'What does installation cost?'
  ]);
  const choose = text => [text,()=>ask(text)];
  const menu = [guide,browse,true];
  function samples() {
    message(t('아래 질문을 선택하면 답변과 관련 화면을 확인할 수 있어요.','Choose a sample question to see an answer and related pages.'),
      t(['축열조는 어떻게 작동하나요?','김제와 고흥 비교','열량 계산기 열어줘','열원 공급 설비 사진','폐열을 활용할 수 있나요?','실증 협력 문의'],
        ['How does thermal storage work?','Compare Gimje and Goheung','Open the heat calculator','Show equipment photos','Can I use waste heat?','Pilot partnership']).map(choose));
  }
  function welcome() {
    message(t('어떤 내용을 찾으세요?\n“열량 계산기 열어줘”처럼 말씀하시면 바로 찾아드려요. 온실 도입 문의도 함께 정리할 수 있어요.',
      'How can I help?\nTry “Open the heat calculator” to go straight there. I can also help draft a greenhouse inquiry.'),
      [...questions.map(choose),choose(draftLabel),menu,[examples,samples]]);
  }
  let draft = null, lastTopic;
  const faqIndex = () => ({retrofit:0,solutions:1,control:2,savings:3,waste:4})[lastTopic];
  const fields = [
    [t('재배 작물','Crop'),t('어떤 작물을 재배하시나요?','Which crop do you grow?'),t(['토마토','딸기','상추'],['Tomatoes','Strawberries','Lettuce'])],
    [t('온실 면적','Greenhouse area'),t('온실 면적은 얼마인가요? 평이나 ㎡ 단위로 적어주세요.','How large is the greenhouse? Include the unit of area.'),t(['500평','1,000평','3,000㎡'],['500 m²','1,000 m²','3,000 m²'])],
    [t('현재 설비','Equipment'),t('현재 어떤 냉난방 설비를 쓰시나요?','What heating or cooling equipment do you use?'),t(['보일러','히트펌프','히트펌프와 축열조','신축 예정'],['Boiler','Heat pump','Heat pump and tank','New build'])],
    [t('상담 목적','Goal'),t('무엇을 상담받고 싶으세요?','What would you like to discuss?'),t(['설치 견적','냉난방비 절감','제어기 고장 대비','실증 협력'],['Installation quote','Energy savings','Backup control','Pilot project'])]
  ];
  const skip = t('건너뛰기','Skip');
  const cancel = t('초안 취소','Cancel draft');
  function begin() {
    if (draft) return promptField();
    draft=[];
    promptField();
  }
  const startDraft = [draftLabel,()=>ask(draftLabel),true];
  function promptField() {
    if(draft.length===fields.length) {
      const body = t('안녕하세요. 에너팜 도입 상담을 요청합니다.','Hello, I would like to discuss an EnerFarm installation.')+'\n\n'+
        draft.map((value,i)=>fields[i][0]+' · '+value).join('\n');
      const url = 'mailto:'+contact+'?subject='+encodeURIComponent(t('에너팜 도입 문의','EnerFarm inquiry'))+'&body='+encodeURIComponent(body);
      draft=null;
      message(body+'\n\n'+t('아직 발송되지 않았습니다. 메일 앱에서 내용을 확인하고 직접 보내주세요.','This draft has not been sent. Review and send it in your email app.'),[
        [t('메일 앱에서 열기','Open email app'),url,true],
        [t('초안 복사','Copy draft'),async()=>{
          try { await navigator.clipboard.writeText(body);message(t('초안을 복사했습니다.','Draft copied.')); }
          catch { message(t('초안 문구를 길게 누르거나 선택해서 복사해 주세요.','Select the draft text and copy it manually.')); }
        }],
        [t('다시 작성','Start over'),begin],call
      ]);
      return;
    }
    const item=fields[draft.length];
    const step=draft.length, snapshot=draft;
    const actions=[...item[2],skip,cancel].map(label=>[label,()=>{
      if(draft===snapshot && draft.length===step) ask(label);
    }]);
    message(`${step+1}/4  ${item[1]}`,actions);
  }
  function fit() {
    input.style.height='auto';
    input.style.height=Math.min(90,input.scrollHeight)+'px';
    $('#ask button').disabled=!input.value.trim();
  }
  function ask(raw) {
    const text = raw.trim();
    if (!text) return;
    if (/(?:\d[ .()\-]*){8,}|@|(?:로|길|번지)\s*\d+|(?:이름|성함|실명)(?:은|이|는|:|\s)|my name is|\d+\s+[a-z -]+(?:street|avenue|road)\b/i.test(text)) {
      message(t('개인정보로 보이는 내용을 빼고 다시 입력해 주세요.','Please remove personal details and try again.'));
      return;
    }
    if (draft && text.length>100) {
      message(t('이 항목은 100자 이내로 적어주세요.','Use up to 100 characters for this field.'));
      return;
    }
    message(text,[],true);
    const key=text.toLowerCase();
    if (draft) {
      for (const b of log.querySelectorAll('.choices button')) {
        if (b.closest('.turn')===log.lastElementChild.previousElementSibling) b.disabled=true;
      }
      if (/^(취소|그만|초안 취소|cancel( draft)?|stop)$/i.test(text)) {
        draft=null;message(t('초안 작성을 취소했습니다.','Draft canceled.'),[menu,startDraft]);return;
      }
      if (text===draftLabel) return promptField();
      draft.push(text===skip?t('미정','To be confirmed'):text);
      return promptField();
    }
    if (/초안|문의서|견적서|견적\s*(작성|요청)|상담\s*신청|draft|request a quote|prepare.*inquiry/i.test(key)) return begin();
    if (/둘러|사이트.*안내|목차|메뉴|tour|explore the site|site map/.test(key)) return browse();
    if (/상담 예시|examples?/.test(key)) return samples();
    if (/^(안녕(하세요)?|반가워요|hi|hello|help|도움말)[.!? ]*$/.test(key)) return welcome();
    const navigate=/열어|보여|이동|가줘|찾아줘|바로가기|들어가|띄워|\b(open|show|go to|take me|navigate)\b/.test(key);
    const id=classify(key) || (navigate && /그거|거기|해당|자세히|\b(it|there|details)\b/.test(key) ? lastTopic : null);
    const topic=topics.find(row=>row[0]===id);
    if (!topic) return message(t('어떤 내용인지 조금 더 알려주세요. 축열, 냉난방, 도입 비용처럼 궁금한 주제를 적어주시면 안내할게요.','Try a topic like heat storage, heating and cooling, or installation costs.'), [menu,[examples,samples],jump('contact')]);
    lastTopic=id;
    const [,section,,answer]=topic;
    const index = faqIndex();
    if(navigate) return go(section,undefined,index);
    const actions = section==='faq' && index!==undefined ? [] : [jump(section)];
    if(index!==undefined) actions.push([t('관련 FAQ','Related FAQ'),()=>go('faq',undefined,index)]);
    if (id==='contact'||id==='price') actions.push(mail,call);
    if (id==='storage') actions.push(jump('calculator'));
    if (id==='projects') actions.push(jump('gallery'));
    if (id==='pilot') actions.push(jump('pilot'));
    if (id==='tech') actions.push(jump('storage'),jump('pump'),jump('control'));
    if (id==='solutions'||id==='savings'||id==='retrofit'||id==='price'||id==='contact') actions.push(startDraft);
    message(answer,actions);
  }
  function submit() {
    const text=input.value;
    input.value='';fit();ask(text);
    if (!panel.hidden) input.focus({preventScroll:true});
  }
  $('#ask').onsubmit=e=>{e.preventDefault();submit()};
  input.oninput=fit;
  input.onkeydown=e=>{
    if (e.key==='Enter' && !e.shiftKey && !e.isComposing && e.keyCode!==229) {
      e.preventDefault();submit();
    }
  };
  $('#reset-chat').onclick=()=>{
    log.replaceChildren();
    draft=null;lastTopic=null;input.value='';fit();welcome();input.focus({preventScroll:true});
  };
  welcome();
})();
