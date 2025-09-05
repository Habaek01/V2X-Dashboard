// Basic prototype app.js - replace broker URL and spline iframe id/URL before deployment

// ----- CONFIG -----
const BROKER_WS = 'wss://broker.emqx.io:8084/mqtt'; // change to your broker (EMQX Cloud recommended)
const VEH_ID = 'V1'; // local vehicle id for this browser instance
const RSU_ID = 'TOLL01';

// ----- UI refs -----
const appDiv = document.getElementById('app');
const enterBtn = document.getElementById('enterBtn');
const splineFrame = document.getElementById('splineFrame');
const telemetryTableBody = document.querySelector('#telemetryTable tbody');
const logBox = document.getElementById('logBox');
const tollModeSpan = document.getElementById('tollMode');
const v2vBar = document.getElementById('v2vBar');
const v2iBar = document.getElementById('v2iBar');

// charts
const rssiCtx = document.getElementById('rssiChart').getContext('2d');
const pdrCtx = document.getElementById('pdrChart').getContext('2d');
const rssiChart = new Chart(rssiCtx, {type:'line',data:{labels:[],datasets:[{label:'RSSI (dBm)',data:[],borderColor:'#d9534f',fill:false}]},options:{scales:{y:{min:-140,max:-20}}}});
const pdrChart = new Chart(pdrCtx, {type:'line',data:{labels:[],datasets:[{label:'PDR',data:[],borderColor:'#28a745',fill:false}]},options:{scales:{y:{min:0,max:1}}}});

// mqtt client
let client = null;
function log(msg){ const t=new Date().toLocaleTimeString(); logBox.innerHTML = '['+t+'] ' + msg + '<br>' + logBox.innerHTML; }

enterBtn.addEventListener('click',()=>{
  // optionally set your spline scene url here
  // splineFrame.src = 'https://my.spline.design/your-scene';
  document.querySelector('.spline-wrapper').classList.add('hidden');
  appDiv.classList.remove('hidden');
  startMQTT();
});

function startMQTT(){
  log('Connecting to broker '+BROKER_WS);
  client = mqtt.connect(BROKER_WS, {clientId:'web_'+VEH_ID+'_'+Math.floor(Math.random()*1000)});
  client.on('connect', ()=>{
    log('MQTT connected');
    // subscribe to telemetry and pairing topics
    client.subscribe('v2x/+/telemetry');
    client.subscribe('v2x/+/pair/request');
    client.subscribe('v2x/+/pair/response');
    client.subscribe('rsu/+/beacon');
  });
  client.on('message',(topic,payload)=>{
    try{
      const msg = JSON.parse(payload.toString());
      handleMessage(topic,msg);
    }catch(e){ log('Invalid JSON on '+topic); }
  });
}

function handleMessage(topic,msg){
  log('Msg '+topic+' '+JSON.stringify(msg));
  if(topic.endsWith('/telemetry')){
    updateTelemetryRow(msg);
    // update charts (use 'distance' field if present)
    if(msg.distance!==undefined){
      const d = msg.distance;
      rssiChart.data.labels.push(d); rssiChart.data.datasets[0].data.push(msg.rssi||-60);
      pdrChart.data.labels.push(d); pdrChart.data.datasets[0].data.push(msg.pdr||1.0);
      if(rssiChart.data.labels.length>30){ rssiChart.data.labels.shift(); rssiChart.data.datasets[0].data.shift(); }
      if(pdrChart.data.labels.length>30){ pdrChart.data.labels.shift(); pdrChart.data.datasets[0].data.shift(); }
      rssiChart.update(); pdrChart.update();
    }
  } else if(topic.includes('/pair/request')){
    // show popup or auto-accept; for prototype auto-accept
    const from = msg.from || 'unknown';
    log('Pair request from '+from + ' (auto-accepting in prototype)');
    // respond
    client.publish('v2x/'+from+'/pair/response', JSON.stringify({to:VEH_ID, accept:true}));
    v2vBar.innerText = 'Paired with '+from;
  } else if(topic.includes('/pair/response')){
    if(msg.accept){ v2vBar.innerText = 'Paired with '+msg.to; log('Pair accepted by '+msg.to); }
  } else if(topic.includes('/beacon')){
    // RSU beacon - check distance and change mode
    const dist = msg.dist_m || msg.distance || 9999;
    if(dist < 100){ tollModeSpan.innerText = 'Class C (Active)'; v2iBar.innerText='Connected'; } else { tollModeSpan.innerText='Class A (Normal)'; v2iBar.innerText='Idle'; }
  }
}

function updateTelemetryRow(data){
  // simple display logic - replace or append row for vehicle id
  const id = data.veh || data.id || 'unknown';
  const existing = document.getElementById('row_'+id);
  const rowHtml = `<tr id="row_${id}"><td>${id}</td><td>${(data.speed||0)}</td><td>${(data.distance||data.dist||'--')}</td><td>${(data.rssi||'--')}</td><td>${(data.pdr||'--')}</td></tr>`;
  if(existing) existing.outerHTML = rowHtml; else telemetryTableBody.insertAdjacentHTML('beforeend', rowHtml);
}

// quick demo helper: simulated local telemetry publish (useful if no hardware connected)
function publishDemoTelemetry(){
  if(!client || !client.connected) return;
  const demo = {veh:'V2', distance:Math.floor(Math.random()*600), rssi:-40-Math.random()*40, pdr:Math.random().toFixed(2), speed:50+Math.floor(Math.random()*40)};
  client.publish('v2x/V2/telemetry', JSON.stringify(demo));
  log('Demo telemetry published');
}

// optional: run demo telemetry every 3s if using prototype without hardware
setInterval(()=>publishDemoTelemetry(), 3000);
