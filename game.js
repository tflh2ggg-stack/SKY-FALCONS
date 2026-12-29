(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const canvas = $("#world");
  const ctx = canvas.getContext("2d");
  const renderer = new window.SkyRenderer($("#scene3d"));
  const flight = $("#flightScreen");
  const save = (key, value) => localStorage.setItem(`skyfalcons.${key}`, JSON.stringify(value));
  const load = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(`skyfalcons.${key}`)) ?? fallback; }
    catch { return fallback; }
  };

  const aircraft = [
    {name:"F-16C FALCON",kind:"MULTIROLE FIGHTER",subtitle:"LIGHTWEIGHT · SINGLE ENGINE · HIGH AGILITY",description:"A responsive single-engine multirole profile. Light handling and a broad operating envelope reward precise control.",speed:310,stall:112,maxSpeed:720,thrust:78,mass:9.2,fuelMass:3.1,maxG:9,range:1420,turn:1.25,span:5.1,sweep:2.2,length:16,engines:1,tails:1,audioTone:34,shape:"falcon",stores:[["Clean training fit",0],["Centerline fuel tank",1600],["Instrumented training pods",840]]},
    {name:"F/A-18C HORNET",kind:"CARRIER MULTIROLE",subtitle:"CARRIER CAPABLE · TWIN ENGINE · STABLE APPROACH",description:"A twin-engine carrier-capable profile with steady approach handling and robust low-speed control.",speed:335,stall:118,maxSpeed:680,thrust:86,mass:14.5,fuelMass:4.7,maxG:7.5,range:1260,turn:.98,span:6.5,sweep:1.55,length:18,engines:2,tails:2,audioTone:28,shape:"hornet",stores:[["Clean training fit",0],["Twin external tanks",3100],["Training pod & tank",1750]]},
    {name:"F-15C EAGLE",kind:"AIR SUPERIORITY",subtitle:"TWIN ENGINE · HIGH THRUST · FAST CLIMB",description:"A large twin-engine air-superiority profile with strong energy retention and a high service-speed envelope.",speed:365,stall:145,maxSpeed:810,thrust:96,mass:18.2,fuelMass:6.1,maxG:9,range:1960,turn:.85,span:8.1,sweep:1.9,length:20,engines:2,tails:2,audioTone:25,shape:"eagle",stores:[["Clean training fit",0],["Centerline fuel tank",2100],["Instrumented training pods",910]]},
    {name:"EUROFIGHTER TYPHOON",kind:"CANARD MULTIROLE",subtitle:"DELTA WING · CANARD · RESPONSIVE CONTROL",description:"A twin-engine canard-delta profile with quick roll response and energetic climb performance.",speed:350,stall:135,maxSpeed:790,thrust:92,mass:15.8,fuelMass:5.0,maxG:9,range:1800,turn:1.12,span:5.8,sweep:2.9,length:17,engines:2,tails:1,audioTone:31,shape:"typhoon",stores:[["Clean training fit",0],["External fuel tank",1800],["Reconnaissance pod",530]]},
    {name:"F-22 RAPTOR",kind:"LOW-OBSERVABLE AIR SUPERIORITY",subtitle:"TWIN ENGINE · TWIN TAIL · HIGH ALTITUDE",description:"A stealth-oriented twin-engine profile with strong thrust, high-altitude performance and deliberate energy management.",speed:390,stall:142,maxSpeed:920,thrust:112,mass:19.7,fuelMass:6.5,maxG:9.5,range:1750,turn:1.0,span:7.2,sweep:2.7,length:19,engines:2,tails:2,audioTone:22,shape:"raptor",stores:[["Clean internal-bay training fit",0],["External ferry tank",2400],["Instrumented training pods",680]]},
    {name:"F-35A LIGHTNING",kind:"LOW-OBSERVABLE MULTIROLE",subtitle:"SINGLE ENGINE · DIGITAL COCKPIT · MULTIROLE",description:"A single-engine, stealth-oriented multirole training profile with stable control response and broad systems practice.",speed:330,stall:125,maxSpeed:760,thrust:98,mass:13.3,fuelMass:4.0,maxG:7.5,range:1660,turn:.92,span:5.4,sweep:2.35,length:16,engines:1,tails:2,audioTone:26,shape:"stealth",stores:[["Clean internal-bay training fit",0],["Ferry tank",1700],["Reconnaissance pod",610]]},
    {name:"RAFALE C",kind:"CANARD MULTIROLE",subtitle:"TWIN ENGINE · CANARD DELTA · NAVAL VARIANT PROFILE",description:"A compact twin-engine delta profile with canards, balanced control response and carrier-pattern practice.",speed:340,stall:128,maxSpeed:780,thrust:88,mass:10.6,fuelMass:3.8,maxG:9,range:1850,turn:1.13,span:5.4,sweep:2.65,length:16,engines:2,tails:1,audioTone:30,shape:"rafale",stores:[["Clean training fit",0],["External fuel tank",1900],["Reconnaissance pod",540]]},
    {name:"SU-27 FLANKER",kind:"AIR SUPERIORITY",subtitle:"TWIN ENGINE · LONG RANGE · HIGH ENERGY",description:"A large twin-tail air-superiority profile with a high lift wing and long-range handling characteristics.",speed:360,stall:140,maxSpeed:820,thrust:98,mass:19.2,fuelMass:5.8,maxG:8.5,range:1900,turn:.96,span:7.1,sweep:1.9,length:20,engines:2,tails:2,audioTone:24,shape:"flanker",stores:[["Clean training fit",0],["Twin ferry tanks",2700],["Instrumented training pods",940]]},
    {name:"MIG-29 FULCRUM",kind:"POINT-DEFENSE FIGHTER",subtitle:"TWIN ENGINE · COMPACT AIRFRAME · RAPID RESPONSE",description:"A compact twin-engine interceptor profile with quick acceleration and a short-range point-defense training envelope.",speed:340,stall:130,maxSpeed:790,thrust:90,mass:11.0,fuelMass:3.4,maxG:8.5,range:900,turn:1.18,span:5.7,sweep:2.1,length:17,engines:2,tails:2,audioTone:27,shape:"mig29",stores:[["Clean training fit",0],["Centerline ferry tank",1300],["Instrumented training pods",720]]},
    {name:"A-10C THUNDERBOLT",kind:"CLOSE AIR SUPPORT",subtitle:"TWIN ENGINE · STRAIGHT WING · LOW-SPEED CONTROL",description:"A rugged subsonic attack-aircraft training profile with a straight wing, lower acceleration and forgiving low-speed handling.",speed:230,stall:95,maxSpeed:420,thrust:42,mass:11.3,fuelMass:3.8,maxG:5,range:800,turn:.58,span:8.5,sweep:.75,length:16,engines:2,tails:1,audioTone:20,shape:"warthog",afterburner:false,stores:[["Clean training fit",0],["Centerline ferry tank",1500],["Reconnaissance pod",510]]},
    {name:"T-38 TALON",kind:"ADVANCED TRAINER",subtitle:"TWIN ENGINE · TWO-SEAT PROFILE · TRAINING SORTIES",description:"A light twin-engine jet trainer profile with a narrow wing and predictable handling for instrument practice.",speed:275,stall:100,maxSpeed:620,thrust:45,mass:5.6,fuelMass:1.8,maxG:7,range:700,turn:1.05,span:4.8,sweep:1.7,length:14,engines:2,tails:1,audioTone:36,shape:"trainer",afterburner:true,stores:[["Clean training fit",0],["Centerline ferry tank",920],["Training pod",410]]}
  ];
  const missions = [
    {name:"DESERT PATROL",type:"ROUTE & NAVIGATION",time:"12 MIN",description:"Navigate three training-sector checkpoints over the open desert. Maintain safe altitude, follow the route markers and return to the airfield for a full-stop landing.",objective:"VISIT ALL 3 PATROL CHECKPOINTS",checkpoints:3,style:"patrol"},
    {name:"HIGH DESERT CLIMB",type:"FLIGHT TRAINING",time:"10 MIN",description:"Climb through the marked altitude gates, practice stable turns and return to the runway. Keep your speed and energy under control throughout the profile.",objective:"REACH 12,000 FT AND RETURN",checkpoints:1,style:"climb"},
    {name:"CARRIER QUALIFICATION",type:"DECK OPERATIONS",time:"15 MIN",description:"A fictional, instrumented deck-operations exercise. Build speed, raise the gear after liftoff, fly the coastal approach and touch down slowly on the marked recovery zone.",objective:"COMPLETE TAKEOFF & DECK APPROACH",checkpoints:1,style:"carrier"},
    {name:"RED FLAG INTERCEPT",type:"AI CONTACT · TRAINING ONLY",time:"12 MIN",description:"Intercept a maneuvering, unarmed training aircraft in the high desert. Climb to its altitude, close to visual range, identify the contact, then return to the airfield.",objective:"ACQUIRE THE AI TRAINING CONTACT",checkpoints:1,style:"intercept"}
  ];
  const phaseNames=["Sunrise","Morning","Midday","Afternoon","Sunset","Evening","Night"];
  const settings = load("settings", {quality:"High",time:"Morning",weather:"Clear",volume:65,engineVolume:80,warnings:"On",assistance:"Standard",difficulty:"Standard",fov:82});
  const savedAircraft = load("aircraft", {});
  const career = load("career", {xp:0,sorties:0,history:[]});
  const state = {
    screen:"menu",selectedAircraft:0,selectedMission:0,mission:missions[0],active:false,paused:false,engine:false,afterburner:false,beforeburnerThrottle:0,
    throttle:0,speed:0,altitude:0,verticalSpeed:0,pitch:0,roll:0,yaw:0,heading:270,fuel:100,
    gear:true,gearProgress:1,flaps:0,flapProgress:0,airbrake:false,lights:true,canopy:false,canopyAngle:0,camera:"COCKPIT",distance:0,positionX:0,positionZ:0,checkpoints:0,score:0,
    startTime:0,elapsed:0,lastUpdate:0,lastWarning:0,warning:"",warningUntil:0,engineHealth:1,engineTemp:20,gForce:1,overGTime:0,everAirborne:false,
    targetX:0,targetY:792,targetZ:0,targetHeading:270,targetRange:Infinity,contactAcquired:false,
    aircraftColor:"#AAB5BD",finish:"Satin",store:0,clouds:[],stars:[],audio:null,audioOn:true,
    settings,lastPhase:0,phaseOrigin:0,missionEnded:false
  };
  const weatherSettings = {Clear:{cloud:0,wind:1}, "Partly cloudy":{cloud:.38,wind:1.15},Overcast:{cloud:.78,wind:1.5},Sandstorm:{cloud:.95,wind:2.6},Rain:{cloud:.8,wind:2}};

  function setScreen(name) {
    $$(".screen").forEach(s => s.classList.remove("active"));
    const target = $(`#${name}Screen`);
    if (!target) return;
    target.classList.add("active");
    state.screen = name;
    $("#app").classList.toggle("hangar-3d",name==="hangar");
    const render3d=name==="flight"||name==="hangar";
    canvas.style.display=render3d?"none":"block";
    $("#scene3d").style.display=render3d?"block":"none";
    $("#topStatus").textContent = name === "flight" ? (state.engine ? "SORTIE ACTIVE" : "COLD & DARK") : name === "hangar" ? "HANGAR · BAY 01" : "STANDBY";
    flight.classList.toggle("external", state.camera !== "COCKPIT");
    if (name === "flight") draw();
  }
  function toggleCanopy() {
    if(state.speed>30||state.altitude>100){issueWarning("CANOPY · REDUCE SPEED");return;}
    state.canopy=!state.canopy;
    $("#canopyButtonLabel").textContent=state.canopy?"OPEN":"CLOSED";
    state.audio?.tone(state.canopy?390:290,.24);controlSound();
  }

  function setMission(index) {
    state.selectedMission = index;
    state.mission = missions[index];
    $$(".mission-card").forEach((el,i) => el.classList.toggle("selected", i === index));
  }

  function showHangar() {
    setScreen("hangar");
    renderAircraft();
    state.camera = "HANGAR";
  }

  function renderAircraft() {
    const a = aircraft[state.selectedAircraft];
    const saved = savedAircraft[a.name] || {};
    state.aircraftColor = saved.color || state.aircraftColor;
    state.finish = saved.finish || "Satin";
    state.store = saved.store ?? 0;
    $("#aircraftName").textContent = a.name;
    $("#aircraftClass").textContent = a.kind;
    $("#aircraftSubtitle").textContent = a.subtitle;
    $("#aircraftDescription").textContent = a.description;
    $("#hangarIndex").textContent = `${String(state.selectedAircraft+1).padStart(2,"0")} / ${String(aircraft.length).padStart(2,"0")}`;
    $("#paintColor").value = state.aircraftColor;
    $("#paintText").value = state.aircraftColor.toUpperCase();
    $("#paintHex").textContent = state.aircraftColor.toUpperCase();
    $("#paintFinish").value = state.finish;
    $("#hangarAircraft").style.filter = `drop-shadow(0 11px 6px rgba(0,0,0,.42)) drop-shadow(0 0 16px ${state.aircraftColor}40)`;
    $("#hangarAircraft").style.setProperty("--paint", state.aircraftColor);
    $("#aircraftSpecs").innerHTML = [["MAX SPEED",`${a.maxSpeed} KT`],["ENGINE",`${a.thrust} kN`],["FERRY RANGE",`${a.range} NM`],["TURN RESPONSE",`${a.turn.toFixed(2)}×`]].map(([k,v])=>`<div class="spec"><span>${k}</span><b>${v}</b></div>`).join("");
    $("#loadout").innerHTML = a.stores.map(([name,weight],i)=>`<option value="${i}">${name}</option>`).join("");
    $("#loadout").value = String(Math.min(state.store,a.stores.length-1));
    state.store = Number($("#loadout").value);
    $("#paintFinish").value = state.finish;
    updateStoreWeight();
  }

  function updateStoreWeight() {
    const a = aircraft[state.selectedAircraft];
    const stores = a.stores[state.store] || a.stores[0];
    $("#loadoutWeight").textContent = `${stores[1].toLocaleString()} LB`;
  }

  function saveAircraftConfig() {
    const a = aircraft[state.selectedAircraft];
    savedAircraft[a.name] = {color:state.aircraftColor,finish:state.finish,store:state.store};
    save("aircraft",savedAircraft);
    $("#saveNote").textContent = "CONFIGURATION SAVED · READY FOR SORTIE";
    setTimeout(()=> { if ($("#saveNote")) $("#saveNote").textContent = "CUSTOM LIVERIES SAVED LOCALLY ON THIS DEVICE"; },2400);
  }

  function openBriefing() {
    state.mission = missions[state.selectedMission];
    $("#briefTitle").textContent = state.mission.name;
    $("#briefDescription").textContent = state.mission.description;
    $("#briefAircraft").textContent = aircraft[state.selectedAircraft].name;
    setScreen("briefing");
  }

  function startSortie(mission) {
    state.mission = mission || {name:"FREE FLIGHT",objective:"EXPLORE THE TRAINING SECTOR",checkpoints:0,style:"free"};
    state.selectedMission = missions.indexOf(state.mission);
    state.active = true;state.paused = false;state.engine = false;state.afterburner=false;state.throttle = 0;
    $("#touchThrottle").value="0";$("#touchThrottleValue").textContent="0%";
    state.speed = 0;state.altitude = 0;state.verticalSpeed = 0;state.pitch = 0;state.roll = 0;
    state.yaw = 0;state.heading = 270;state.fuel = 100;state.gear = true;state.flaps = 0;
    state.airbrake = false;state.canopy=false;state.canopyAngle=0;state.camera="COCKPIT";state.gearProgress=1;state.flapProgress=0;state.distance = 0;state.positionX=0;state.positionZ=0;state.checkpoints = 0;state.score = 0;state.everAirborne=false;
    state.contactAcquired=false;state.targetHeading=270;state.targetY=2600*.3048;
    state.targetX=state.positionX+Math.sin(state.targetHeading*Math.PI/180)*2200;
    state.targetZ=state.positionZ-Math.cos(state.targetHeading*Math.PI/180)*2200;
    state.targetRange=Math.hypot(state.targetX-state.positionX,state.targetZ-state.positionZ,state.targetY-(state.altitude*.3048+1.55));
    state.startTime = performance.now();state.lastUpdate = state.startTime;state.elapsed = 0;state.missionEnded = false;
    state.phaseOrigin=Math.max(0,phaseNames.indexOf(settings.time));state.lastPhase=0;
    state.engineHealth=1;state.engineTemp=20;state.gForce=1;state.overGTime=0;state.lastWarning=0;state.warning="";state.audio?.stop();
    $("#flightMissionName").textContent = state.mission.name;
    $("#objectiveText").textContent = state.mission.objective;
    $("#objectiveProgress").style.width = "0%";
    $("#pauseOverlay").classList.remove("active");$("#resultOverlay").classList.remove("active");
    $("#engineButtonLabel").textContent = "START";$("#engineReadout").textContent = "OFF";
    $("#gearButtonLabel").textContent="DOWN";$("#flapButtonLabel").textContent="RETRACTED";
    $("#airbrakeButtonLabel").textContent="RETRACTED";$("#cameraButtonLabel").textContent="COCKPIT";
    $("#canopyButtonLabel").textContent="CLOSED";$("#lightsButtonLabel").textContent="ON";
    $("#contactReadout").textContent="";
    setScreen("flight");updateHUD();draw();
  }

  function endSortie(success,reason) {
    if (state.missionEnded) return;
    state.missionEnded = true;state.active = false;state.audio?.stop();
    career.sorties++;
    career.xp += success ? 500 : 100;
    career.history.unshift({mission:state.mission.name,success,score:state.score,seconds:Math.round(state.elapsed),aircraft:aircraft[state.selectedAircraft].name});
    career.history=career.history.slice(0,20);
    save("career",career);
    $("#careerXP").textContent=String(career.xp).padStart(4,"0");
    $("#resultTitle").textContent = success ? "MISSION COMPLETE" : "SORTIE ENDED";
    $("#resultDescription").textContent = reason || (success ? "Good work, pilot. Your flight profile has been recorded." : "The sortie ended before all training objectives were met.");
    $("#resultTime").textContent = formatTime(state.elapsed);
    $("#resultScore").textContent = String(state.score);
    $("#resultStatus").textContent = success ? "COMPLETE" : "INCOMPLETE";
    $("#pauseOverlay").classList.remove("active");$("#resultOverlay").classList.add("active");
  }

  function formatTime(s) {
    const n = Math.max(0,Math.floor(s));
    return `${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
  }

  function ensureAudio() {
    if (!state.audioOn) return;
    if (!state.audio) state.audio = new FlightAudio();
    state.audio.start();
  }

  class FlightAudio {
    constructor() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();this.master = this.ctx.createGain();this.master.gain.value=(settings.volume/100)*.3;this.master.connect(this.ctx.destination);
      this.osc1 = this.ctx.createOscillator();this.osc2 = this.ctx.createOscillator();
      this.osc1.type="sawtooth";this.osc2.type="triangle";this.osc2.detune.value=-8;
      this.filter=this.ctx.createBiquadFilter();this.filter.type="lowpass";this.filter.frequency.value=220;
      this.engineGain=this.ctx.createGain();this.engineGain.gain.value=0;
      this.osc1.connect(this.filter);this.osc2.connect(this.filter);this.filter.connect(this.engineGain);this.engineGain.connect(this.master);
      this.osc1.start();this.osc2.start();this.lastWarning={};
    }
    start() {
      if (!this.ctx) return;
      if (this.ctx.state==="suspended") this.ctx.resume();
      this.update();
    }
    update() {
      if (!this.ctx) return;
      const t=this.ctx.currentTime;
      const intensity=state.engine ? .045+state.throttle/100*.13 : 0;
      const profile=aircraft[state.selectedAircraft];
      const cabin=state.camera==="COCKPIT"?.55:1;
      this.engineGain.gain.setTargetAtTime(intensity*(settings.engineVolume/100)*cabin,t,.18);
      this.osc1.frequency.setTargetAtTime(profile.audioTone+state.throttle*1.1+state.speed*.14,t,.12);
      this.osc2.frequency.setTargetAtTime(profile.audioTone*1.18+state.throttle*.9+state.speed*.12,t,.12);
      this.filter.frequency.setTargetAtTime(120+state.throttle*9,t,.15);
    }
    tone(freq,duration=.18) {
      if (!this.ctx || !state.audioOn) return;
      const osc=this.ctx.createOscillator(),gain=this.ctx.createGain(),t=this.ctx.currentTime;
      osc.type="sine";osc.frequency.value=freq;gain.gain.setValueAtTime(.001,t);
      gain.gain.exponentialRampToValueAtTime(.13,t+.015);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
      osc.connect(gain);gain.connect(this.master);osc.start(t);osc.stop(t+duration+.03);
    }
    alert(kind) {
      if (!this.ctx || settings.warnings==="Off") return;
      const now=performance.now();
      if (now-(this.lastWarning[kind]||0)<3500) return;
      this.lastWarning[kind]=now;
      if(kind.startsWith("PULL UP")) { this.tone(760,.1);setTimeout(()=>this.tone(520,.16),160); }
      else if(kind==="STALL") {this.tone(390,.36);}
      else {this.tone(kind==="FUEL LOW"?510:620,.18);}
    }
    stop(){if(this.ctx){this.engineGain.gain.setTargetAtTime(0,this.ctx.currentTime,.12);}}
  }

  function controlSound() {
    ensureAudio();
    state.audio?.tone(520,.07);
  }

  function toggleEngine() {
    if (!state.active) return;
    if(!state.engine&&state.fuel<=0){issueWarning("ENGINE START · FUEL EMPTY");return;}
    if(!state.engine&&state.engineHealth<=.15){issueWarning("ENGINE START · ENGINE FAILURE");return;}
    state.engine=!state.engine;
    if(!state.engine){state.throttle=0;state.audio?.stop();}
    else {ensureAudio();state.audio?.tone(260,.28);}
    $("#engineButtonLabel").textContent=state.engine?"SHUTDOWN":"START";
    $("#engineReadout").textContent=state.engine?"RUNNING":"OFF";
    $("#topStatus").textContent=state.engine?"SORTIE ACTIVE":"COLD & DARK";
    controlSound();updateHUD();
  }

  function toggleCamera() {
    state.camera=state.camera==="COCKPIT"?"EXTERNAL":"COCKPIT";
    $("#cameraButtonLabel").textContent=state.camera;flight.classList.toggle("external",state.camera!=="COCKPIT");
    $("#flightHint").textContent=state.camera==="COCKPIT"?"W / S PITCH  ·  A / D ROLL  ·  SHIFT / CTRL THROTTLE  ·  C CAMERA":"EXTERNAL VIEW  ·  C COCKPIT  ·  W / S PITCH  ·  A / D ROLL";
    controlSound();draw();
  }
  function setCamera(mode) {
    state.camera=mode;
    $("#cameraButtonLabel").textContent=mode;
    flight.classList.toggle("external",mode!=="COCKPIT");
    $("#flightHint").textContent=mode==="COCKPIT"?"W / S PITCH  ·  A / D ROLL  ·  SHIFT / CTRL THROTTLE  ·  C CAMERA":`${mode} CAMERA  ·  C COCKPIT  ·  W / S PITCH  ·  A / D ROLL`;
  }

  function toggleGear() {
    state.gear=!state.gear;$("#gearButtonLabel").textContent=state.gear?"DOWN":"UP";
    state.audio?.tone(state.gear?440:360,.16);updateHUD();
  }
  function toggleFlaps() {
    state.flaps=state.flaps?0:20;$("#flapButtonLabel").textContent=state.flaps?"20° EXTENDED":"RETRACTED";
    state.audio?.tone(460,.13);updateHUD();
  }
  function toggleAirbrake() {
    state.airbrake=!state.airbrake;$("#airbrakeButtonLabel").textContent=state.airbrake?"EXTENDED":"RETRACTED";
    state.audio?.tone(340,.17);updateHUD();
  }

  function updateHUD() {
    $("#speedReadout").textContent=String(Math.round(state.speed));
    $("#altReadout").textContent=String(Math.max(0,Math.round(state.altitude)));
    $("#vsReadout").textContent=String(Math.round(state.verticalSpeed));
    $("#headingReadout").textContent=String(Math.round((state.heading+360)%360)).padStart(3,"0");
    $("#throttleReadout").textContent=String(Math.round(state.throttle));
    $("#fuelReadout").textContent=String(Math.max(0,Math.round(state.fuel)));
    $("#gReadout").textContent=state.gForce.toFixed(1);
    $("#engineTempReadout").textContent=String(Math.round(state.engineTemp));
    $("#throttleBar").style.width=`${state.throttle}%`;
    $("#engineReadout").textContent=state.engine?"RUNNING":"OFF";
    $("#gearReadout").textContent=`${state.gear?"DOWN":"UP"} · ${state.flaps}°`;
    const m=state.mission,required=m.checkpoints||0;
    if(m.style==="patrol") {
      $("#objectiveProgress").style.width=`${Math.min(100,state.checkpoints/required*100)}%`;
      $("#objectiveText").textContent=state.checkpoints>=required?"RETURN TO THE AIRFIELD AND LAND":`VISIT PATROL CHECKPOINT ${Math.min(state.checkpoints+1,required)} / ${required}`;
    } else if(m.style==="climb") {
      $("#objectiveProgress").style.width=`${Math.min(100,state.altitude/12000*100)}%`;
      $("#objectiveText").textContent=state.altitude>=12000?"DESCEND AND LAND AT THE AIRFIELD":"REACH THE 12,000 FT ALTITUDE GATE";
    } else if(m.style==="carrier") {
      const progress=state.speed>150&&!state.gear?30:state.altitude>800?55:state.speed<180&&state.gear?80:0;
      $("#objectiveProgress").style.width=`${progress}%`;
      $("#objectiveText").textContent=progress===0?"TAKE OFF · RAISE GEAR AFTER LIFTOFF":progress<80?"FLY THE COASTAL RECOVERY PATTERN":"SLOW DOWN AND LAND ON THE DECK";
    } else if(m.style==="intercept") {
      $("#objectiveProgress").style.width=state.contactAcquired?"70%":`${Math.max(0,Math.min(65,(2200-state.targetRange)/2200*65))}%`;
      $("#objectiveText").textContent=state.contactAcquired?"CONTACT IDENTIFIED · RETURN TO BASE":"CLOSE TO 0.6 NM AND IDENTIFY THE TRAINING CONTACT";
      $("#contactReadout").textContent=state.contactAcquired?"CONTACT IDENTIFIED · UNARMED TRAINING AIRCRAFT":`AI CONTACT · ${Math.max(0,state.targetRange/1852).toFixed(1)} NM · ${Math.round((state.targetY/.3048-state.altitude)/100)*100} FT RELATIVE`;
    } else {
      $("#objectiveText").textContent="EXPLORE · TAKE OFF · LAND WHEN READY";
      $("#objectiveProgress").style.width=state.speed>150&&!state.gear?"55%":"0%";
    }
  }

  function issueWarning(message) {
    const now=performance.now();
    if(now<state.warningUntil)return;
    state.warning=message;state.warningUntil=now+1900;
    $("#warningText").textContent=message;
    state.audio?.alert(message);
  }

  function checkMission() {
    const m=state.mission;
    if(m.style==="patrol"&&state.checkpoints<m.checkpoints&&state.distance>(state.checkpoints+1)*1600) {
      state.checkpoints++;state.score+=250;state.audio?.tone(780,.18);
    }
    if(m.style==="climb"&&state.altitude>=12000) state.score=Math.max(state.score,500);
    if(m.style==="carrier"&&state.speed>150&&!state.gear) state.score=Math.max(state.score,250);
    if(m.style==="intercept"&&state.contactAcquired) state.score=Math.max(state.score,500);
    const landing=state.everAirborne&&state.speed<185&&state.gear&&state.altitude<80&&state.altitude>=0;
    if(landing&&state.elapsed>10) {
      if(m.style==="patrol"&&state.checkpoints>=m.checkpoints) endSortie(true,"All route checkpoints complete. Safe recovery confirmed.");
      else if(m.style==="climb"&&state.altitude<12000) endSortie(false,"Return to the altitude gate before recovering at the airfield.");
      else if(m.style==="carrier"&&state.speed<170) endSortie(true,"Deck-approach profile complete. Recovery confirmed.");
      else if(m.style==="intercept"&&state.contactAcquired) endSortie(true,"Training contact identified and safely recovered at the airfield.");
      else if(m.style==="free") endSortie(true,"Smooth recovery, pilot. Flight time and aircraft systems were recorded.");
    }
  }

  function update(dt) {
    if(!state.active||state.paused)return;
    const a=aircraft[state.selectedAircraft];
    const maxTemp=a.maxTemp||780;
    const drag=(state.gear?.11:0)+(state.flaps?.075:0)+(state.airbrake?.22:0);
    const stores=a.stores[state.store]?.[1]||0;
    const grossMass=a.mass+a.fuelMass*state.fuel/100+stores/2204.62;
    const density=Math.exp(-state.altitude/29000);
    const afterburner=state.afterburner&&a.afterburner!==false;
    if(state.engine&&state.fuel>0) {
      const thrust=a.thrust*(state.throttle/100)*(afterburner?1.33:1)*density*state.engineHealth;
      const speedPower=thrust/(grossMass*.3);
      const difficultyScale=settings.difficulty==="Realistic"?1.25:settings.difficulty==="Relaxed"?.78:1;
      const inducedDrag=Math.abs(state.pitch)*Math.min(1,state.speed/(a.stall*1.3))*1.15;
      const storeDrag=stores/42000;
      state.speed+=(speedPower-((state.speed*state.speed)/(a.maxSpeed*a.maxSpeed)*17*difficultyScale)-drag*17-storeDrag-inducedDrag)*dt;
      state.speed=Math.max(0,Math.min(state.speed,a.maxSpeed*1.04));
    } else state.speed=Math.max(0,state.speed-dt*4);
    const wind=(weatherSettings[settings.weather]||weatherSettings.Clear).wind;
    const stallSpeed=a.stall-(state.flaps?12:0);
    const controlAuthority=Math.max(.18,Math.min(1.15,state.speed/(stallSpeed*1.35)));
    const targetV=state.pitch*Math.max(.15,state.speed/stallSpeed)*a.turn*1050*controlAuthority;
    const lift=state.speed>stallSpeed?Math.min(220,(state.speed-stallSpeed)*.32):0;
    const stallDrop=Math.max(0,1-state.speed/stallSpeed)*900;
    const assist=settings.assistance==="Assisted"?.87:settings.assistance==="Realistic"?.25:.63;
    state.verticalSpeed+=(targetV+lift-stallDrop-state.verticalSpeed*assist)*dt*1.45;
    state.verticalSpeed+=(Math.sin(state.heading*.025+state.elapsed)*wind*5+Math.sin(state.roll*.08)*2)*dt;
    state.altitude=Math.max(0,Math.min(60000,state.altitude+state.verticalSpeed*dt/60));
    if(state.altitude>100)state.everAirborne=true;
    state.heading=(state.heading+state.roll*a.turn*dt*7+state.yaw*dt*2+360)%360;
    const turnRate=Math.abs(state.roll)*a.turn*7*Math.PI/180;
    state.gForce=Math.sqrt(1+((state.speed*.514*turnRate)/9.81)**2)+Math.abs(state.pitch)*.15;
    state.distance+=state.speed*dt*.514;
    state.positionX+=Math.sin(state.heading*Math.PI/180)*state.speed*.514*dt;
    state.positionZ-=Math.cos(state.heading*Math.PI/180)*state.speed*.514*dt;
    if(state.mission.style==="intercept"&&!state.contactAcquired){
      state.targetHeading=(270+Math.sin(state.elapsed*.11)*12+360)%360;
      state.targetX+=Math.sin(state.targetHeading*Math.PI/180)*220*.514*dt;
      state.targetZ-=Math.cos(state.targetHeading*Math.PI/180)*220*.514*dt;
      state.targetRange=Math.hypot(state.targetX-state.positionX,state.targetZ-state.positionZ,state.targetY-(state.altitude*.3048+1.55));
    }
    state.canopyAngle+=(Number(state.canopy)-state.canopyAngle)*Math.min(1,dt*1.6);
    state.gearProgress+=(Number(state.gear)-state.gearProgress)*Math.min(1,dt*2.6);
    state.flapProgress+=(Number(state.flaps>0)-state.flapProgress)*Math.min(1,dt*2.2);
    const fuelScale=settings.difficulty==="Realistic"?1.3:settings.difficulty==="Relaxed"?.75:1;
    const ambient=15-state.altitude/3000;
    const tempTarget=state.engine?state.throttle*5.5+(afterburner?220:0):0;
    const cooling=state.engine?.018:.065;
    state.engineTemp+=((state.engine?ambient+tempTarget-state.engineTemp:ambient-state.engineTemp)*cooling*dt);
    state.engineTemp=Math.max(ambient,state.engineTemp);
    state.fuel=Math.max(0,state.fuel-dt*(state.engine?(.004+state.throttle*.00022+(afterburner?.012:0))*(a.engines>1?1.15:1):0)*fuelScale);
    if(state.fuel<=0&&state.engine){state.engine=false;state.throttle=0;state.audio?.stop();issueWarning("ENGINE FLAMEOUT · FUEL EMPTY");}
    if(state.engineTemp>maxTemp)state.engineHealth=Math.max(.15,state.engineHealth-(state.engineTemp-maxTemp)*.000015*dt);
    state.elapsed+=dt;
    const phase=Math.floor(state.elapsed/300);
    if(phase!==state.lastPhase){state.lastPhase=phase;if(phase){settings.time=phaseNames[(state.phaseOrigin+phase)%phaseNames.length];save("settings",settings);}}
    if(state.altitude<150&&state.speed>220&&state.elapsed>25) issueWarning("PULL UP · TERRAIN PROXIMITY");
    else if(state.speed<stallSpeed*1.12&&state.speed>55&&state.altitude>300) issueWarning("STALL · INCREASE AIRSPEED");
    else if(state.speed>a.maxSpeed*.97) issueWarning("OVERSPEED");
    else if(state.fuel<15&&state.fuel>0) issueWarning("FUEL LOW");
    else if(!state.gear&&state.speed<210&&state.altitude<800&&state.speed>95) issueWarning("GEAR · CHECK CONFIGURATION");
    else if(state.engineTemp>maxTemp)issueWarning("ENGINE OVERHEAT");
    else if(state.gForce>a.maxG){state.overGTime+=dt;issueWarning("G LIMIT · REDUCE LOAD");}
    else state.overGTime=Math.max(0,state.overGTime-dt*.5);
    if(state.overGTime>2)state.engineHealth=Math.max(.15,state.engineHealth-dt*.01);
    if(state.engineHealth<=.15&&state.engine){state.engine=false;state.throttle=0;state.audio?.stop();issueWarning("ENGINE FAILURE · REDUCE LOAD");}
    if(state.altitude<=0&&state.speed>190&&state.elapsed>7) {state.score=Math.max(0,state.score-50);state.verticalSpeed=0;state.altitude=0;}
    checkMission();updateHUD();
    if(state.audio)state.audio.update();
    draw();
  }

  function setCanvasSize() {
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
    canvas.style.width=`${innerWidth}px`;canvas.style.height=`${innerHeight}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }

  function getPhase() {
    if(state.active) return phaseNames[(state.phaseOrigin+Math.floor(state.elapsed/300))%phaseNames.length];
    return settings.time;
  }

  function draw() {
    if(!ctx)return;
    if(state.screen==="flight"||state.screen==="hangar"){renderer.render(state,aircraft[state.selectedAircraft],getPhase());return;}
    const w=innerWidth,h=innerHeight;
    const playing=state.screen==="flight"&&state.active;
    const phase=getPhase(),night=phase==="Night"||phase==="Evening",dawn=phase==="Sunrise"||phase==="Sunset";
    const palette=night?["#0c1827","#243a4b","#172e32"]:dawn?["#bc8271","#f0b987","#596c66"]:["#5a8290","#b1c2b9","#7b887c"];
    const horizon=Math.max(h*.31,Math.min(h*.68,h*.49+state.pitch*(playing?24:0)+state.altitude/1300));
    const sky=ctx.createLinearGradient(0,0,0,horizon);
    sky.addColorStop(0,palette[0]);sky.addColorStop(.78,palette[1]);sky.addColorStop(1,palette[2]);
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const phaseSun={Sunrise:.24,Morning:.35,Midday:.5,Afternoon:.61,Sunset:.78,Evening:.84,Night:.82}[phase]||.35;
    const sunX=w*phaseSun,sunY=horizon*.58;
    const glow=ctx.createRadialGradient(sunX,sunY,5,sunX,sunY,Math.max(w,h)*.22);
    glow.addColorStop(0,night?"rgba(146,183,224,.13)":"rgba(255,235,194,.28)");glow.addColorStop(1,"rgba(255,230,190,0)");
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,horizon);
    ctx.beginPath();ctx.arc(sunX,sunY,night?15:24,0,Math.PI*2);ctx.fillStyle=night?"#dce4ef":"#f8e5bb";ctx.fill();
    if(night) {
      for(let i=0;i<60;i++){const x=((i*137.5)%w),y=((i*59.7)%Math.max(1,horizon));ctx.fillStyle=`rgba(225,234,239,${.18+(i%5)*.09})`;ctx.fillRect(x,y,1,1);}
    }
    drawClouds(w,h,horizon,phase);
    ctx.fillStyle=night?"#253837":"#65766b";
    ctx.beginPath();ctx.moveTo(0,horizon);
    const wind=(weatherSettings[settings.weather]||weatherSettings.Clear).wind;
    for(let x=0;x<=w+10;x+=12){const dist=((x/w)*2-1), ridges=Math.sin(x*.0037+state.heading*.02)*h*.035+Math.sin(x*.009+state.heading*.014)*h*.018;ctx.lineTo(x,horizon+Math.abs(dist)*h*.12+ridges+(x%83)*.045);}
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();
    const ground=ctx.createLinearGradient(0,horizon,0,h);
    ground.addColorStop(0,night?"#263536":"#81816d");ground.addColorStop(.4,night?"#111d20":"#766f5b");ground.addColorStop(1,"#303a32");
    ctx.fillStyle=ground;ctx.fill();
    drawTerrain(w,h,horizon,phase);
    if(playing)drawRunway(w,h,horizon);
    if(playing&&state.camera==="EXTERNAL")drawAircraft(w,h);
    if(playing&&state.camera==="COCKPIT")drawCockpit(w,h);
    if(playing)drawMissionMarkers(w,h,horizon);
    if(settings.weather==="Rain"&&playing)drawRain(w,h);
    if(settings.weather==="Sandstorm"&&playing)drawSand(w,h);
    if(state.screen==="menu")drawMenuAircraft(w,h);
    if(state.screen==="hangar")drawHangarScene(w,h);
  }

  function drawClouds(w,h,horizon,phase) {
    const amount=(weatherSettings[settings.weather]||weatherSettings.Clear).cloud;
    const isMenu=state.screen==="menu"||state.screen==="hangar";
    const qualityScale={Low:.45,Medium:.7,High:1}[settings.quality]||1;
    const count=Math.floor((10+amount*34)*qualityScale);
    for(let i=0;i<count;i++){
      const drift=state.active?state.elapsed*state.speed*.015:performance.now()*.0006;
      const x=(((i*197+(i%3)*31+drift)% (w+260))-130);
      const y=horizon*(.13+(i*37%100)/145);
      const scale=22+(i*53%65)+(amount*18);
      const alpha=(.08+amount*.25)*(phase==="Night"?.35:1);
      ctx.fillStyle=`rgba(224,231,222,${alpha})`;
      ctx.beginPath();ctx.ellipse(x,y,scale*1.4,scale*.33,0,0,Math.PI*2);ctx.ellipse(x-scale*.46,y+scale*.06,scale*.72,scale*.31,0,0,Math.PI*2);ctx.ellipse(x+scale*.42,y+scale*.02,scale*.9,scale*.28,0,0,Math.PI*2);ctx.fill();
    }
  }
  function drawTerrain(w,h,horizon,phase) {
    const nearY=horizon+Math.max(30,(h-horizon)*.39);
    ctx.fillStyle=phase==="Night"?"#c5cecc":"#a59b7c";ctx.globalAlpha=.13;
    for(let i=0;i<18;i++){
      const t=i/18,x=(i*127+state.heading*11)%w,y=nearY+(i%4)*16;
      ctx.beginPath();ctx.ellipse(x,y,9+t*17,2+t*4,.04,0,Math.PI*2);ctx.fill();
    }ctx.globalAlpha=1;
    if(state.altitude>6000&&state.active){
      ctx.save();ctx.globalAlpha=.13;ctx.fillStyle="#e4ede8";
      for(let i=0;i<9;i++){let x=(i*173+state.heading*4)%w;ctx.beginPath();ctx.ellipse(x,horizon+25+i%3*13,22+i*5,4+i%4,0,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    }
  }
  function drawRunway(w,h,horizon) {
    const dist=Math.max(0,1-state.speed/500);
    const rw=Math.max(7,w*.26*dist), y=horizon+Math.max(5,(h-horizon)*(.15+Math.min(1,state.altitude/14000)*.62));
    const mid=w*.5-state.roll*w*.12;
    ctx.fillStyle="#30383a";ctx.beginPath();ctx.moveTo(mid-rw*.5,y);ctx.lineTo(mid+rw*.5,y);ctx.lineTo(w*.94,h);ctx.lineTo(w*.06,h);ctx.closePath();ctx.fill();
    ctx.strokeStyle="#c8c4a5";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(mid-rw*.5,y);ctx.lineTo(w*.06,h);ctx.moveTo(mid+rw*.5,y);ctx.lineTo(w*.94,h);ctx.stroke();
    ctx.strokeStyle="rgba(231,231,209,.78)";ctx.lineWidth=Math.max(1,rw*.027);ctx.setLineDash([Math.max(2,rw*.1),Math.max(2,rw*.08)]);
    ctx.beginPath();ctx.moveTo(mid,y);ctx.lineTo(w*.5,h);ctx.stroke();ctx.setLineDash([]);
    if(state.mission?.style==="carrier") {
      ctx.fillStyle="#566265";ctx.fillRect(w*.06,h*.79,w*.88,h*.14);
      ctx.strokeStyle="#ebd5a5";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.2,h*.85);ctx.lineTo(w*.8,h*.82);ctx.stroke();
    }
  }
  function drawCockpit(w,h) {
    const roll=state.roll*.014,pitch=state.pitch*3;
    ctx.save();ctx.translate(w/2,h*.83);ctx.rotate(roll);
    ctx.fillStyle="rgba(14,24,27,.91)";
    ctx.beginPath();ctx.moveTo(-w*.54,h*.17);ctx.quadraticCurveTo(-w*.31,-h*.06,-w*.16,-h*.045);ctx.lineTo(-w*.085,-h*.14);ctx.quadraticCurveTo(0,-h*.21,w*.085,-h*.14);ctx.lineTo(w*.16,-h*.045);ctx.quadraticCurveTo(w*.34,-h*.07,w*.54,h*.17);ctx.lineTo(w*.54,h*.4);ctx.lineTo(-w*.54,h*.4);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(201,218,206,.38)";ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle="rgba(42,53,53,.96)";
    ctx.beginPath();ctx.moveTo(-w*.21,h*.1);ctx.lineTo(-w*.1,-h*.035);ctx.lineTo(w*.1,-h*.035);ctx.lineTo(w*.21,h*.1);ctx.lineTo(w*.18,h*.17);ctx.lineTo(-w*.18,h*.17);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(145,207,206,.52)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-h*.05);ctx.lineTo(0,h*.09);ctx.moveTo(-w*.19,h*.1);ctx.lineTo(w*.19,h*.1);ctx.stroke();
    ctx.fillStyle="#d4e5cf";ctx.font=`${Math.max(9,w*.009)}px monospace`;ctx.textAlign="center";ctx.fillText("FALCON 01 · FLIGHT CONTROL",0,h*.145);
    ctx.fillStyle="#a5d7ca";ctx.font=`${Math.max(8,w*.008)}px monospace`;
    ctx.fillText(`HDG ${String(Math.round(state.heading)%360).padStart(3,"0")}°   ALT ${Math.round(state.altitude)} FT   ${Math.round(state.speed)} KT`,0,h*.184);
    ctx.restore();
    // A restrained flight-path cue remains visible through the glazing.
    ctx.save();ctx.translate(w/2,h*.49+pitch);
    ctx.strokeStyle="rgba(211,240,217,.72)";ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(-w*.027,0);ctx.lineTo(-w*.008,0);ctx.moveTo(w*.008,0);ctx.lineTo(w*.027,0);ctx.moveTo(0,-w*.01);ctx.lineTo(0,w*.01);ctx.stroke();
    ctx.restore();
  }
  function drawAircraft(w,h) {
    const x=w/2-state.roll*w*.4,y=h*.58+state.pitch*1.3;
    ctx.save();ctx.translate(x,y);ctx.rotate(state.roll*.005);
    const paint=state.aircraftColor;
    ctx.fillStyle=paint;ctx.strokeStyle="rgba(228,237,223,.78)";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,-h*.105);ctx.lineTo(w*.025,-h*.005);ctx.lineTo(w*.1,h*.04);ctx.lineTo(w*.12,h*.07);ctx.lineTo(w*.026,h*.048);ctx.lineTo(w*.02,h*.11);ctx.lineTo(0,h*.13);ctx.lineTo(-w*.02,h*.11);ctx.lineTo(-w*.026,h*.048);ctx.lineTo(-w*.12,h*.07);ctx.lineTo(-w*.1,h*.04);ctx.lineTo(-w*.025,-h*.005);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#7ca8a7";ctx.beginPath();ctx.ellipse(0,-h*.025,w*.009,h*.025,0,0,Math.PI*2);ctx.fill();
    if(state.throttle>96&&state.engine){ctx.fillStyle="rgba(246,175,88,.8)";ctx.beginPath();ctx.moveTo(-w*.009,h*.115);ctx.lineTo(0,h*.17+Math.random()*h*.015);ctx.lineTo(w*.009,h*.115);ctx.fill();}
    ctx.restore();
  }
  function drawMissionMarkers(w,h,horizon) {
    const total=state.mission?.checkpoints||0;
    if(total&&state.checkpoints<total) {
      const index=state.checkpoints+1;
      const angle=Math.sin(state.heading*.02+index)*w*.22;
      const x=w*.5+angle,y=Math.max(horizon+16,h*.35+Math.cos(state.elapsed*.4)*24);
      ctx.strokeStyle="rgba(197,227,58,.8)";ctx.lineWidth=1;ctx.setLineDash([4,5]);
      ctx.beginPath();ctx.moveTo(w/2,horizon);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle="#d8ee7e";ctx.strokeRect(x-14,y-14,28,28);ctx.fillStyle="#eff6dd";ctx.font="10px monospace";ctx.textAlign="center";ctx.fillText(`CP ${index}`,x,y-22);
      const d=Math.max(0,((index*1600-state.distance)/1852));ctx.fillText(`${d.toFixed(1)} NM`,x,y+31);
    }
    if(state.camera==="COCKPIT") {
      const x=w/2-state.roll*w*.15,y=h*.49+state.pitch*3;
      ctx.strokeStyle="rgba(192,225,195,.8)";ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(x-25,y);ctx.lineTo(x-8,y);ctx.moveTo(x+8,y);ctx.lineTo(x+25,y);ctx.moveTo(x,y-8);ctx.lineTo(x,y+8);ctx.stroke();
    }
  }
  function drawRain(w,h) {
    ctx.strokeStyle="rgba(191,216,224,.23)";ctx.lineWidth=1;
    for(let i=0;i<65;i++){const x=(i*193+performance.now()*.15)%w,y=(i*89+performance.now()*.35)%h;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+11);ctx.stroke();}
    ctx.fillStyle="rgba(116,155,163,.08)";ctx.fillRect(0,0,w,h);
  }
  function drawSand(w,h) {
    ctx.fillStyle="rgba(201,162,100,.10)";ctx.fillRect(0,0,w,h);
    for(let i=0;i<42;i++){let x=(i*143+performance.now()*.08)%w,y=(i*71)%h;ctx.fillStyle="rgba(221,196,151,.21)";ctx.fillRect(x,y,2,1);}
  }
  function drawMenuAircraft(w,h) {
    ctx.save();ctx.translate(w*.68,h*.55);ctx.rotate(-.16);
    ctx.scale(Math.min(w/1100,1),Math.min(w/1100,1));
    const grad=ctx.createLinearGradient(-240,-30,260,70);grad.addColorStop(0,"#42504f");grad.addColorStop(.44,"#c4cfca");grad.addColorStop(.63,"#7f908c");grad.addColorStop(1,"#354344");
    ctx.shadowColor="#adc9c3";ctx.shadowBlur=33;ctx.fillStyle=grad;ctx.strokeStyle="rgba(231,240,228,.72)";ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-270,-4);ctx.lineTo(-68,-25);ctx.lineTo(60,-205);ctx.lineTo(102,-204);ctx.lineTo(116,-25);ctx.lineTo(272,-5);ctx.lineTo(288,5);ctx.lineTo(112,16);ctx.lineTo(100,136);ctx.lineTo(71,142);ctx.lineTo(38,20);ctx.lineTo(-80,18);ctx.lineTo(-195,90);ctx.lineTo(-213,84);ctx.lineTo(-151,9);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#23363a";ctx.beginPath();ctx.ellipse(15,-26,19,45,-.03,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function drawHangarScene(w,h) {
    ctx.save();ctx.fillStyle="rgba(0,0,0,.24)";ctx.fillRect(0,0,w,h);
    const vanishing={x:w*.5,y:h*.59};
    ctx.strokeStyle="rgba(197,227,58,.12)";ctx.lineWidth=1;
    for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(vanishing.x,vanishing.y);ctx.lineTo(vanishing.x+i*w*.1,h);ctx.stroke();}
    for(let i=0;i<7;i++){const y=vanishing.y+Math.pow(i/6,1.8)*(h-vanishing.y);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    const g=ctx.createRadialGradient(w/2,h*.5,5,w/2,h*.5,w*.38);g.addColorStop(0,"rgba(221,225,183,.12)");g.addColorStop(1,"rgba(10,18,22,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.restore();
  }

  let lastFrame=performance.now();
  function frame(now) {
    const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
    if(state.active&&!state.paused)update(dt);
    else if(state.screen==="flight"||state.screen==="hangar")draw();
    const mm=Math.floor(new Date().getMinutes()).toString().padStart(2,"0"),ss=Math.floor(new Date().getSeconds()).toString().padStart(2,"0");
    $("#topClock").textContent=`LOCAL ${new Date().getHours().toString().padStart(2,"0")}:${mm}`;
    if(state.screen==="flight")$("#flightTime").textContent=`${formatTime(state.elapsed)}Z`;
    if(state.warning&&performance.now()>state.warningUntil){state.warning="";$("#warningText").textContent="";}
    requestAnimationFrame(frame);
  }

  function updateControls() {
    $$("[data-setting]").forEach(el=>{
      const key=el.dataset.setting;
      if(settings[key]!==undefined)el.value=settings[key];
      const readout=el.parentElement.querySelector(".range-value");
      if(readout)readout.textContent=`${el.value}${key==="fov"?"°":"%"}`;
      el.addEventListener("input",()=>{
        settings[key]=el.type==="range"?Number(el.value):el.value;
        if(readout)readout.textContent=`${el.value}${key==="fov"?"°":"%"}`;
        save("settings",settings);
        if(key==="volume"&&state.audio?.master)state.audio.master.gain.setTargetAtTime(Number(el.value)/100*.3,state.audio.ctx.currentTime,.1);
        $("#settingsNote").textContent="SETTING APPLIED · SAVED LOCALLY";
      });
    });
  }

  function wireEvents() {
    document.addEventListener("click",e=>{
      const screen=e.target.closest("[data-screen]")?.dataset.screen;
      const action=e.target.closest("[data-action]")?.dataset.action;
      if(screen){if(screen==="hangar")showHangar();else if(screen==="missions"){setScreen("missions");setMission(state.selectedMission);}else setScreen(screen);return;}
      if(action==="quick-flight"){state.selectedMission=0;startSortie({name:"QUICK FLIGHT",objective:"EXPLORE · TAKE OFF · LAND WHEN READY",checkpoints:0,style:"free"});}
      if(action==="campaign"){setScreen("missions");setMission(0);}
      if(action==="launch"){saveAircraftConfig();openBriefing();}
    });
    $("#previousAircraft").addEventListener("click",()=>{state.selectedAircraft=(state.selectedAircraft+aircraft.length-1)%aircraft.length;renderAircraft();controlSound();});
    $("#nextAircraft").addEventListener("click",()=>{state.selectedAircraft=(state.selectedAircraft+1)%aircraft.length;renderAircraft();controlSound();});
    $("#paintColor").addEventListener("input",e=>{state.aircraftColor=e.target.value.toUpperCase();$("#paintText").value=state.aircraftColor;$("#paintHex").textContent=state.aircraftColor;$("#hangarAircraft").style.setProperty("--paint",state.aircraftColor);});
    $("#paintText").addEventListener("change",e=>{const val=e.target.value.trim();if(/^#[0-9a-f]{6}$/i.test(val)){state.aircraftColor=val.toUpperCase();$("#paintColor").value=val;$("#paintHex").textContent=val.toUpperCase();$("#hangarAircraft").style.setProperty("--paint",val);}else{e.target.value=state.aircraftColor;$("#saveNote").textContent="INVALID HEX COLOR · USE #RRGGBB";}});
    $("#paintFinish").addEventListener("change",e=>{state.finish=e.target.value;});
    $("#loadout").addEventListener("change",e=>{state.store=Number(e.target.value);updateStoreWeight();});
    $("#saveAircraft").addEventListener("click",saveAircraftConfig);
    missions.forEach((m,i)=>{
      const el=document.createElement("button");el.className="mission-card";el.type="button";el.innerHTML=`<span class="mission-number">OP-${String(i+1).padStart(2,"0")} · ${m.time}</span><h3>${m.name}</h3><p>${m.description}</p><span class="mission-type">${m.type}</span>`;
      el.addEventListener("click",()=>setMission(i));$("#missionGrid").append(el);
    });
    $("#briefMission").addEventListener("click",()=>openBriefing());
    $("#startMission").addEventListener("click",()=>startSortie(state.mission));
    $("#exitFlight").addEventListener("click",()=>{$("#pauseOverlay").classList.add("active");state.paused=true;});
    $("#resumeFlight").addEventListener("click",()=>{$("#pauseOverlay").classList.remove("active");state.paused=false;state.lastUpdate=performance.now();});
    $("#pauseExit").addEventListener("click",()=>endSortie(false,"You ended the sortie from the pause menu."));
    $("#resultMenu").addEventListener("click",()=>{$("#resultOverlay").classList.remove("active");setScreen("menu");});
    $("#resultHangar").addEventListener("click",()=>{$("#resultOverlay").classList.remove("active");showHangar();});
    $("#soundToggle").addEventListener("click",()=>{state.audioOn=!state.audioOn;$("#soundLabel").textContent=state.audioOn?"AUDIO ON":"AUDIO OFF";if(!state.audioOn)state.audio?.stop();else ensureAudio();});
    $$(".touch-direction").forEach(button=>{
      const axis=button.dataset.touchAxis,value=Number(button.dataset.touchValue);
      button.addEventListener("pointerdown",e=>{e.preventDefault();button.setPointerCapture(e.pointerId);state[axis]=value;});
      const release=()=>{if(state[axis]===value)state[axis]=0;};
      button.addEventListener("pointerup",release);button.addEventListener("pointercancel",release);button.addEventListener("lostpointercapture",release);
    });
    $("#touchThrottle").addEventListener("input",e=>{
      state.throttle=Number(e.target.value);$("#touchThrottleValue").textContent=`${state.throttle}%`;
      if(state.engine)ensureAudio();
    });
    const touchAfterburner=$("#touchAfterburner");
    touchAfterburner.addEventListener("pointerdown",e=>{
      e.preventDefault();touchAfterburner.setPointerCapture(e.pointerId);
      if(aircraft[state.selectedAircraft].afterburner===false){issueWarning("AFTERBURNER NOT FITTED");return;}
      state.beforeburnerThrottle=state.throttle;state.afterburner=true;state.throttle=100;
      $("#touchThrottle").value="100";$("#touchThrottleValue").textContent="100%";
    });
    const releaseTouchAfterburner=()=>{
      if(state.afterburner){state.afterburner=false;state.throttle=Math.min(state.beforeburnerThrottle,95);$("#touchThrottle").value=String(state.throttle);$("#touchThrottleValue").textContent=`${state.throttle}%`;}
    };
    touchAfterburner.addEventListener("pointerup",releaseTouchAfterburner);
    touchAfterburner.addEventListener("pointercancel",releaseTouchAfterburner);
    touchAfterburner.addEventListener("lostpointercapture",releaseTouchAfterburner);
    $$("[data-flight]").forEach(btn=>btn.addEventListener("click",()=>{
      const action=btn.dataset.flight;
      if(action==="engine")toggleEngine();
      if(action==="gear")toggleGear();
      if(action==="flaps")toggleFlaps();
      if(action==="airbrake")toggleAirbrake();
      if(action==="camera")toggleCamera();
      if(action==="canopy")toggleCanopy();
      if(action==="lights"){state.lights=!state.lights;$("#lightsButtonLabel").textContent=state.lights?"ON":"OFF";controlSound();}
      if(action==="pause"){$("#pauseOverlay").classList.add("active");state.paused=true;}
    }));
    document.addEventListener("keydown",e=>{
      if(["INPUT","SELECT","TEXTAREA"].includes(document.activeElement.tagName))return;
      if(state.screen!=="flight"||!state.active)return;
      const k=e.key.toLowerCase();
      if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))e.preventDefault();
      if(k==="escape"){state.paused=!state.paused;$("#pauseOverlay").classList.toggle("active",state.paused);return;}
      if(state.paused)return;
      ensureAudio();
      if(k==="w"||k==="arrowup")state.pitch=1;
      if(k==="s"||k==="arrowdown")state.pitch=-1;
      if(k==="a"||k==="arrowleft")state.roll=-1;
      if(k==="d"||k==="arrowright")state.roll=1;
      if(k==="q")state.yaw=-.5;
      if(k==="e")state.yaw=.5;
      if(k==="shift")state.throttle=Math.min(100,state.throttle+4);
      if(k==="control")state.throttle=Math.max(0,state.throttle-4);
      if(k==="f"&&!e.repeat&&aircraft[state.selectedAircraft].afterburner===false){issueWarning("AFTERBURNER NOT FITTED");}
      else if(k==="f"&&!e.repeat){state.beforeburnerThrottle=state.throttle;state.afterburner=true;state.throttle=100;}
      if(k==="g")toggleGear();
      if(k==="h")toggleCanopy();
      if(k==="r")toggleFlaps();
      if(k==="b")toggleAirbrake();
      if(k==="c")toggleCamera();
      if(k==="v"){state.camera="WING";$("#cameraButtonLabel").textContent=state.camera;flight.classList.add("external");}
      if(k==="n")setCamera("NOSE");
      if(k===" "){
        if(state.mission.style==="intercept"){
          if(state.targetRange<=1111){state.contactAcquired=true;state.score+=500;state.audio?.tone(780,.2);}
          else issueWarning("CONTACT OUT OF RANGE");
        }else{
          state.score+=100;state.audio?.tone(780,.12);
          if(state.mission?.style==="patrol"&&state.checkpoints<state.mission.checkpoints)state.checkpoints++;
        }
      }
      updateHUD();
    });
    document.addEventListener("keyup",e=>{
      const k=e.key.toLowerCase();
      if(k==="q"||k==="e")state.yaw=0;
      if(k==="w"||k==="arrowup"||k==="s"||k==="arrowdown")state.pitch=0;
      if(k==="a"||k==="arrowleft"||k==="d"||k==="arrowright")state.roll=0;
      if(k==="f"&&state.afterburner){state.afterburner=false;state.throttle=Math.min(state.beforeburnerThrottle,95);}
    });
    window.addEventListener("resize",setCanvasSize);
  }

  $("#careerXP").textContent=String(career.xp).padStart(4,"0");
  updateControls();wireEvents();renderAircraft();setCanvasSize();requestAnimationFrame(frame);
})();
