(() => {
  "use strict";

  const PI = Math.PI;
  const vec3 = (x=0,y=0,z=0) => [x,y,z];
  const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const scaleV = (a,n) => [a[0]*n,a[1]*n,a[2]*n];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const normalize = a => { const n=Math.hypot(...a)||1;return a.map(v=>v/n); };
  const ident = () => new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
  function multiply(a,b) {
    const o=new Float32Array(16);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
    return o;
  }
  function translate(x,y,z){const m=ident();m[12]=x;m[13]=y;m[14]=z;return m;}
  function scaleM(x,y,z){const m=ident();m[0]=x;m[5]=y;m[10]=z;return m;}
  function rotateX(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);}
  function rotateY(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);}
  function rotateZ(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);}
  function perspective(fov,aspect,near,far){
    const f=1/Math.tan(fov/2),nf=1/(near-far);
    return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);
  }
  function lookAt(eye,target,up){
    const z=normalize(sub(eye,target)),x=normalize(cross(up,z)),y=cross(z,x);
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-x[0]*eye[0]-x[1]*eye[1]-x[2]*eye[2],-y[0]*eye[0]-y[1]*eye[1]-y[2]*eye[2],-z[0]*eye[0]-z[1]*eye[1]-z[2]*eye[2],1]);
  }
  function transformPoint(m,p){
    return [m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
  }

  class SkyRenderer {
    constructor(canvas) {
      this.canvas=canvas;
      this.gl=canvas.getContext("webgl",{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:"high-performance"});
      if(!this.gl)throw new Error("WebGL is unavailable; SKY FALCONS requires WebGL support for its flight scene.");
      this.gl.enable(this.gl.DEPTH_TEST);
      this.gl.enable(this.gl.CULL_FACE);
      this.program=this.createProgram();
      this.uniforms={};
      for(const name of ["uViewProjection","uModel","uColor","uLight","uFogColor","uFogDistance","uEmission","uCamera","uGloss"])
        this.uniforms[name]=this.gl.getUniformLocation(this.program,name);
      this.position=this.gl.getAttribLocation(this.program,"aPosition");
      this.normal=this.gl.getAttribLocation(this.program,"aNormal");
      this.meshes={};
      this.buildPrimitives();
      this.models=new Map();
      this.lastGround=[];
    }

    createProgram(){
      const gl=this.gl;
      const compile=(type,source)=>{
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(`Flight renderer shader failed: ${gl.getShaderInfoLog(shader)}`);
        return shader;
      };
      const vs=compile(gl.VERTEX_SHADER,`
        attribute vec3 aPosition;
        attribute vec3 aNormal;
        uniform mat4 uViewProjection;
        uniform mat4 uModel;
        uniform vec3 uCamera;
        varying vec3 vNormal;
        varying vec3 vWorld;
        varying float vDistance;
        void main(){
          vec4 world=uModel*vec4(aPosition,1.0);
          vWorld=world.xyz;
          vNormal=normalize(mat3(uModel)*aNormal);
          vDistance=distance(world.xyz,uCamera);
          gl_Position=uViewProjection*world;
        }`);
      const fs=compile(gl.FRAGMENT_SHADER,`
        precision mediump float;
        uniform vec3 uColor;
        uniform vec3 uLight;
        uniform vec3 uFogColor;
        uniform float uFogDistance;
        uniform float uEmission;
        uniform float uGloss;
        varying vec3 vNormal;
        varying vec3 vWorld;
        varying float vDistance;
        void main(){
          vec3 n=normalize(vNormal);
          float diffuse=max(dot(n,normalize(uLight)),0.0);
          float spec=pow(max(dot(reflect(-normalize(uLight),n),normalize(vec3(.25,.55,.72))),0.0),mix(6.0,56.0,uGloss))*mix(.04,.3,uGloss);
          float lighting=.28+diffuse*.82+spec;
          vec3 color=uColor*lighting+uColor*uEmission;
          float fog=smoothstep(uFogDistance*.36,uFogDistance,vDistance);
          gl_FragColor=vec4(mix(color,uFogColor,fog),1.0);
        }`);
      const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(`Flight renderer program failed: ${gl.getProgramInfoLog(p)}`);
      return p;
    }

    buildPrimitives(){
      this.meshes.cube=this.createMesh(this.cubeTriangles());
      this.meshes.sphere=this.createMesh(this.sphereTriangles(12,9));
      this.meshes.cylinder=this.createMesh(this.cylinderTriangles(12));
      this.meshes.cone=this.createMesh(this.coneTriangles(12));
      this.meshes.plane=this.createMesh(this.planeTriangles());
      this.meshes.triangle=this.createMesh(this.triangleTriangles());
    }

    cubeTriangles(){
      const out=[];
      const faces=[
        [[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
        [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],
        [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],
        [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],
        [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],
        [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]
      ];
      for(const q of faces)this.quad(out,q[0],q[1],q[2],q[3]);
      return out;
    }
    sphereTriangles(lon,lat){
      const out=[];
      for(let j=0;j<lat;j++)for(let i=0;i<lon;i++){
        const p=(u,v)=>[Math.cos(u*2*PI)*Math.sin(v*PI),Math.cos(v*PI),Math.sin(u*2*PI)*Math.sin(v*PI)];
        const a=p(i/lon,j/lat),b=p((i+1)/lon,j/lat),c=p((i+1)/lon,(j+1)/lat),d=p(i/lon,(j+1)/lat);
        this.tri(out,a,b,c);this.tri(out,a,c,d);
      }
      return out;
    }
    cylinderTriangles(segments){
      const out=[];
      for(let i=0;i<segments;i++){
        const a=i/segments*2*PI,b=(i+1)/segments*2*PI;
        const p=(t,y)=>[Math.cos(t),y,Math.sin(t)];
        const a0=p(a,-1),a1=p(a,1),b0=p(b,-1),b1=p(b,1);
        this.quad(out,a0,b0,b1,a1);
        this.tri(out,[0,-1,0],b0,a0);this.tri(out,[0,1,0],a1,b1);
      }
      return out;
    }
    coneTriangles(segments){
      const out=[];
      for(let i=0;i<segments;i++){
        const a=i/segments*2*PI,b=(i+1)/segments*2*PI;
        const p=t=>[Math.cos(t),-1,Math.sin(t)];
        this.tri(out,[0,1,0],p(a),p(b));
        this.tri(out,[0,-1,0],p(b),p(a));
      }
      return out;
    }
    planeTriangles(){
      const out=[];this.quad(out,[-.5,0,-.5],[-.5,0,.5],[.5,0,.5],[.5,0,-.5]);return out;
    }
    triangleTriangles(){
      const out=[];this.tri(out,[-1,0,1],[1,0,1],[0,0,-1]);return out;
    }
    tri(out,a,b,c){
      const n=normalize(cross(sub(b,a),sub(c,a)));
      for(const p of [a,b,c])out.push(...p,...n);
    }
    quad(out,a,b,c,d){this.tri(out,a,b,c);this.tri(out,a,c,d);}
    createMesh(data){
      const gl=this.gl,b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      return {buffer:b,count:data.length/6};
    }

    modelFor(aircraft){
      const key=aircraft.shape;
      if(this.models.has(key))return this.models.get(key);
      const meshes={body:this.createMesh(this.bodyTriangles(aircraft)),wing:this.createMesh(this.wingTriangles(aircraft)),fin:this.createMesh(this.finTriangles(aircraft)),tail:this.createMesh(this.tailTriangles(aircraft))};
      this.models.set(key,meshes);return meshes;
    }
    bodyTriangles(a){
      const out=[],twin=a.engines>1,length=a.length;
      const rings=[[-length*.5,.08,.08],[-length*.38,.42,.42],[-length*.17,.7,.67],[length*.08,.68,.58],[length*.34,.57,.45],[length*.48,.18,.22],[length*.5,.035,.035]];
      for(let r=0;r<rings.length-1;r++){
        const [z0,x0,y0]=rings[r],[z1,x1,y1]=rings[r+1],steps=16;
        for(let i=0;i<steps;i++){
          const t0=i/steps*2*PI,t1=(i+1)/steps*2*PI;
          const point=(t,z,x,y)=>[Math.cos(t)*x,Math.sin(t)*y,z];
          this.quad(out,point(t0,z0,x0,y0),point(t1,z0,x0,y0),point(t1,z1,x1,y1),point(t0,z1,x1,y1));
        }
      }
      if(twin)for(const side of [-1,1]){
        const x=side*1.15;
        for(let i=0;i<16;i++){
          const t0=i/16*2*PI,t1=(i+1)/16*2*PI;
          const point=(t,z,r)=>[x+Math.cos(t)*r,Math.sin(t)*r,z];
          this.quad(out,point(t0,2.1,.55),point(t1,2.1,.55),point(t1,8.0,.38),point(t0,8.0,.38));
        }
      }
      return out;
    }
    wingTriangles(a){
      const span=a.span;
      const sweep=a.sweep;
      const out=[];
      for(const side of [-1,1]){
        const rootFront=[side*.48,-.35],tipFront=[side*span,-.5+sweep],tipBack=[side*(span*.91),2.3+sweep],rootBack=[side*.5,1.45];
        const top=.1,bottom=-.12;
        const topQuad=side>0?[rootFront,rootBack,tipBack,tipFront]:[rootFront,tipFront,tipBack,rootBack];
        this.quad(out,...topQuad.map(p=>[p[0],top,p[1]]));
        this.quad(out,...topQuad.map(p=>[p[0],bottom,p[1]]).reverse());
        this.quad(out,[rootFront[0],bottom,rootFront[1]],[tipFront[0],bottom,tipFront[1]],[tipFront[0],top,tipFront[1]],[rootFront[0],top,rootFront[1]]);
        this.quad(out,[tipBack[0],bottom,tipBack[1]],[rootBack[0],bottom,rootBack[1]],[rootBack[0],top,rootBack[1]],[tipBack[0],top,tipBack[1]]);
      }
      return out;
    }
    finTriangles(a){
      const out=[],twins=a.tails===2,span=twins?1.55:.06;
      for(const side of (twins?[-1,1]:[0])){
        const x=side*span,z0=3.1,z1=7.6,h=a.shape==="typhoon"||a.shape==="rafale"?2.0:2.55;
        const p=[[x,-.15,z0],[x+side*.35,h*.55,z0+.3],[x+side*.35,h,z1],[x,h,z1-.4],[x,.15,z0]];
        this.quad(out,p[0],p[1],p[2],p[4]);this.quad(out,p[2],p[3],p[4],p[0]);
        const q=p.map(v=>[-v[0],v[1],v[2]]).reverse();
        if(side===0)this.quad(out,q[0],q[1],q[2],q[4]);
      }
      return out;
    }
    tailTriangles(a){
      const out=[];
      for(const side of [-1,1]){
        const x=side*.45,z=3.9;
        this.quad(out,[x,-.05,z],[side*2.7,-.02,z+.9],[side*2.5,-.02,z+1.7],[x,.02,z+1.4]);
      }
      if(["typhoon","rafale"].includes(a.shape))for(const side of [-1,1])this.quad(out,[side*.5,.15,-1],[side*1.8,.14,-2],[side*1.2,.14,-2.4],[side*.5,.16,-1.6]);
      return out;
    }

    resize(){
      const dpr=Math.min(window.devicePixelRatio||1,1.6),w=Math.max(1,Math.round(innerWidth*dpr)),h=Math.max(1,Math.round(innerHeight*dpr));
      if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
      this.gl.viewport(0,0,w,h);
    }
    planeMatrix(x,y,z,heading,pitch=0,roll=0){
      return multiply(multiply(multiply(translate(x,y,z),rotateY(-heading*PI/180)),rotateX(pitch*1.05)),rotateZ(-roll*.72));
    }
    cameraPose(model,mode,state){
      let localEye,localTarget;
      if(mode==="HANGAR"){localEye=[0,6.8,17];localTarget=[0,1.5,0];}
      else if(mode==="COCKPIT"){localEye=[0,1.3,-2.0];localTarget=[0,1.25,-35];}
      else if(mode==="WING"){localEye=[-7,1.5,-.7];localTarget=[0,1,-24];}
      else if(mode==="NOSE"){localEye=[0,.75,-5.7];localTarget=[0,.65,-34];}
      else {localEye=[0,4.8,15];localTarget=[0,1.25,-1];}
      if(mode==="COCKPIT"&&state.canopyAngle>.12)localEye[1]+=state.canopyAngle*.13;
      return {eye:transformPoint(model,localEye),target:transformPoint(model,localTarget),up:normalize([model[4],model[5],model[6]])};
    }
    drawMesh(mesh,model,color,emission=0){
      const gl=this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
      gl.enableVertexAttribArray(this.position);gl.enableVertexAttribArray(this.normal);
      gl.vertexAttribPointer(this.position,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(this.normal,3,gl.FLOAT,false,24,12);
      gl.uniformMatrix4fv(this.uniforms.uModel,false,model);
      gl.uniform3fv(this.uniforms.uColor,this.color(color));
      gl.uniform1f(this.uniforms.uEmission,emission);
      gl.drawArrays(gl.TRIANGLES,0,mesh.count);
    }
    color(hex){
      const h=hex.replace("#","");return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
    }
    box(base,x,y,z,sx,sy,sz,color,emission=0){
      this.drawMesh(this.meshes.cube,multiply(multiply(base,translate(x,y,z)),scaleM(sx,sy,sz)),color,emission);
    }
    ellipsoid(base,x,y,z,sx,sy,sz,color,emission=0){
      this.drawMesh(this.meshes.sphere,multiply(multiply(base,translate(x,y,z)),scaleM(sx,sy,sz)),color,emission);
    }
    rod(base,x,y,z,sx,sy,sz,color){
      this.drawMesh(this.meshes.cylinder,multiply(multiply(base,translate(x,y,z)),scaleM(sx,sy,sz)),color);
    }
    drawAirframe(base,a,state,external){
      const gl=this.gl,m=this.modelFor(a),paint=state.aircraftColor||"#AAB5BD";
      this.drawMesh(m.body,base,paint);
      this.drawMesh(m.wing,base,paint);
      this.drawMesh(m.fin,base,"#65777A");
      this.drawMesh(m.tail,base,"#7F908E");
      for(const side of [-1,1]){
        this.ellipsoid(base,side*.37,.55,-2.65,.43,.22,1.6,"#17303A",0);
        this.box(base,side*1.1,.35,1.7,.16,.17,.75,"#273333");
        const gear=state.gearProgress;
        if(gear>.025){
          this.rod(base,side*1.1,-.2-.56*gear,1.5,.075,.65*gear,.075,"#697573");
          this.rod(base,side*1.1,-.24-.56*gear,1.65,.10,.55*gear,.10,"#A7AFAA");
          this.ellipsoid(base,side*1.1,-.48-.56*gear,1.9,.26,.27*gear,.12,"#252C2C");
        }
        const flap=multiply(multiply(base,translate(side*a.span*.6,.13,1.0)),rotateX(state.flapProgress*.52));
        this.box(flap,0,0,.25,.54,.055,.45,paint);
        const aileron=multiply(multiply(base,translate(side*a.span*.83,.13,.95)),rotateX(side*state.roll*.22));
        this.box(aileron,0,0,.15,.48,.05,.38,paint);
      }
      if(state.store===1){
        this.ellipsoid(base,0,-.28,1.1,.38,.28,2.4,"#87908A");
        for(const side of [-1,1])this.ellipsoid(base,side*2.15,-.2,.35,.3,.22,2.2,"#8A938C");
      }else if(state.store>=2){
        for(const side of [-1,1]){
          this.ellipsoid(base,side*1.8,-.25,.25,.19,.19,2.5,"#5E6A66");
          this.ellipsoid(base,side*2.5,-.22,.65,.16,.17,1.7,"#777F79");
        }
      }
      if(state.gearProgress>.025){
        const gear=state.gearProgress;
        this.rod(base,0,-.2-.54*gear,-4.6,.08,.55*gear,.08,"#A7AFAA");
        this.ellipsoid(base,0,-.48-.54*gear,-4.65,.22,.24*gear,.1,"#252C2C");
      }
      if(state.airbrake){
        const panel=multiply(multiply(base,translate(0,.62,2.1)),rotateX(-.52));
        this.box(panel,0,0,0,.82,.055,.9,"#87908A");
      }
      if(state.engine){
        const glow=state.throttle>96?"#FF9B42":"#DB9D55";
        const count=a.engines;
        for(let i=0;i<count;i++){
          const x=count===1?0:(i===0?-.63:.63),z=a.length*.5+.15;
          this.ellipsoid(base,x,0,z,.3,.3,state.throttle>96?1.5:.65,glow,state.throttle>96?1.1:.35);
        }
      }
      if(external&&state.canopyAngle<.83){
        const canopy=multiply(multiply(base,translate(0,.71+state.canopyAngle*.55,-2.45-state.canopyAngle*.7)),rotateX(-state.canopyAngle*.7));
        this.ellipsoid(canopy,0,0,0,.49,.28,1.65,"#3E737B",.18);
        this.rod(base,0,.99,-.75,.035,.028,2.4,"#9DA9A4");
      }
      if(external){
        this.ellipsoid(base,0,.95,-.2,.13,.09,.38,"#B7D7D1",.18);
      }
      gl.enable(gl.CULL_FACE);
    }
    drawCockpit(base,a,state){
      const dark="#172326",rubber="#090F11",metal="#53605E",screen=state.engine?"#48BC9D":"#263737",warning=state.fuel<15?"#FF603F":"#C5E33A";
      this.box(base,0,-.34,-2.1,2.2,.55,.92,dark);
      this.box(base,0,-.59,-1.45,2.4,.15,1.0,rubber);
      this.box(base,-.82,-.12,-2.72,.59,.42,.055,"#101819");
      this.box(base,.0,-.12,-2.73,.59,.42,.055,"#101819");
      this.box(base,.82,-.12,-2.72,.59,.42,.055,"#101819");
      this.box(base,-.82,-.12,-2.65,.46,.29,.035,screen,.38);
      this.box(base,.0,-.12,-2.66,.46,.29,.035,screen,.38);
      this.box(base,.82,-.12,-2.65,.46,.29,.035,screen,.38);
      for(let i=0;i<8;i++){
        this.ellipsoid(base,-1.47+(i%4)*.26,-.46-Math.floor(i/4)*.13,-2.22,.045,.045,.045,i===0&&state.engine?"#44D6A0":metal,i===0&&state.engine?.55:0);
      }
      this.ellipsoid(base,.93,-.42,-2.05,.075,.075,.06,warning,.65);
      this.ellipsoid(base,1.18,-.42,-2.05,.075,.075,.06,state.gear?"#49D39A":"#E89D3A",.45);
      this.ellipsoid(base,1.43,-.42,-2.05,.075,.075,.06,state.lights?"#4AAAC2":"#263737",.35);
      this.box(base,0,.75,-8.1,1.1,.035,.055,"#6E8281");
      this.box(base,0,.91,-7.85,.055,.34,.055,metal);
      for(const side of [-1,1]){
        this.box(base,side*2.35,-.3,-.7,.11,.24,8.5,dark);
        this.box(base,side*1.73,-.19,-1.6,.42,.45,1.1,metal);
        for(let i=0;i<5;i++)this.ellipsoid(base,side*(1.68+(i%2)*.15),-.13-Math.floor(i/2)*.13,-1.92+(i%3)*.25,.04,.04,.04,i===0&&state.engine?"#48BC9D":"#A2B0AA",i===0&&state.engine?.5:0);
      }
      this.box(base,0,-.12,.4,.75,1.15,.85,"#252F30");
      this.box(base,0,.48,.42,.54,.11,.63,"#394443");
      const stick=multiply(multiply(base,translate(0,-.08,-.2)),multiply(rotateZ(state.roll*.28),rotateX(state.pitch*.24)));
      this.rod(stick,0,0,0,.075,.55,.075,"#202B2C");
      this.ellipsoid(stick,0,.28,0,.18,.16,.2,"#151C1E");
      for(const side of [-1,1]){
        this.box(base,side*.87,-.57,-1.52,.38,.07,.45,"#414A49");
        this.rod(base,side*.77,-.32,-1.55,.045,.45,.045,"#9CA5A0");
      }
      const throttle=multiply(multiply(base,translate(-1.62,-.13,-1.62)),rotateZ(-state.throttle/100*.65));
      this.rod(throttle,0,.22,0,.055,.34,.055,state.engine?"#B8C6BA":"#596561");
      this.ellipsoid(throttle,0,.43,0,.15,.09,.16,state.throttle>96?"#E8A24E":"#303B3A",state.throttle>96?.3:0);
      this.box(base,0,-.76,-.85,1.7,.12,.43,"#242C2C");
    }
    drawRunway(origin,heading,mission){
      const gl=this.gl,forward=[Math.sin(heading*PI/180),0,-Math.cos(heading*PI/180)];
      const center=add(origin,scaleV(forward,710));
      const base=multiply(translate(center[0],.025,center[2]),rotateY(-heading*PI/180));
      this.drawMesh(this.meshes.plane,multiply(base,scaleM(46,1,1450)),"#394140");
      for(let i=0;i<42;i++){
        const z=-695+i*34;
        this.box(base,0,.035,z,.32,.018,10,"#C5C6B4");
      }
      for(const side of [-1,1])for(let i=0;i<54;i++){
        const z=-705+i*27;
        this.ellipsoid(base,side*25,.055,z,.13,.07,.13,i%4===0?"#D6BE83":"#C8D1BA",i%4===0?.12:0);
      }
      this.box(base,0,-.9,-740,55,.9,6,mission?.style==="carrier"?"#52636A":"#303938");
      for(const side of [-1,1]){
        this.box(base,side*65,3,-960,5,7,9,"#55625E");
        this.box(base,side*90,1.5,-910,2,1.5,3,"#69736D");
      }
    }
    drawHangar(state,phase){
      const base=ident(),floor=phase==="Night"?"#30393A":"#59615F",wall="#333C3D",beam="#67726F";
      this.drawMesh(this.meshes.plane,multiply(translate(0,-.08,0),scaleM(115,1,100)),floor);
      this.box(base,0,13,-48,57,.7,1.1,beam);
      this.box(base,0,13,48,57,.7,1.1,beam);
      this.box(base,0,14.2,0,57,.45,50,"#3B4445");
      this.box(base,-56,8,0,1,9,48,wall);
      this.box(base,56,8,0,1,9,48,wall);
      this.box(base,0,8,-49,55,9,1,wall);
      for(const x of [-48,-30,-12,12,30,48]){
        this.box(base,x,8,0,.65,9,.65,beam);
        this.box(base,x,13,0,.45,.45,48,beam);
        this.box(base,x,13.55,-4,.8,.18,12,"#D8CF9C",.42);
      }
      this.box(base,0,.12,3,44,.12,.3,"#D1CDAE",.1);
      for(const side of [-1,1]){
        this.box(base,side*53,4.2,0,.25,.035,72,"#C3A45F",.18);
        this.box(base,side*23,.08,0,.09,.04,43,"#C3A45F",.1);
      }
    }
    drawTerrain(center,phase,weather,state){
      const gl=this.gl;
      const ground=phase==="Night"?"#172326":weather==="Sandstorm"?"#85735C":"#696A58";
      this.drawMesh(this.meshes.plane,multiply(translate(center[0],-2,center[2]),scaleM(12000,1,12000)),ground);
      const seed=(x,z)=>{let n=Math.sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n);};
      const cell=520,baseX=Math.floor(center[0]/cell),baseZ=Math.floor(center[2]/cell);
      const radius=state.settings.quality==="Low"?2:state.settings.quality==="Medium"?3:4;
      for(let ix=-radius;ix<=radius;ix++)for(let iz=-radius-1;iz<=radius-1;iz++){
        const gx=baseX+ix,gz=baseZ+iz;
        if(Math.abs(gx)<2&&gz<1&&gz>-4)continue;
        const px=gx*cell+seed(gx,gz)*cell*.5,pz=gz*cell+seed(gx+3,gz-2)*cell*.5;
        const h=28+seed(gx-5,gz+8)*180;
        const mound=multiply(translate(px,h*.28,pz),scaleM(90+seed(gx+2,gz)*200,h,95+seed(gx,gz+5)*170));
        this.drawMesh(this.meshes.sphere,mound,phase==="Night"?"#313B3C":weather==="Sandstorm"?"#897455":"#817B63");
      }
      if(phase==="Night"){
        for(let i=0;i<36;i++){const x=center[0]+((i*417)%2500)-1250,z=center[2]-((i*167)%1100)-300;this.ellipsoid(ident(),x,.5,z,1.4,.3,1.4,"#D8B765",.9);}
      }
      gl.enable(gl.DEPTH_TEST);
    }
    drawClouds(center,phase,weather,quality){
      const detail=quality==="Low"?.5:quality==="Medium"?.75:1;
      const count=Math.floor((weather==="Clear"?6:weather==="Partly cloudy"?20:34)*detail),scale=weather==="Sandstorm"?1.5:1;
      for(let i=0;i<count;i++){
        const x=center[0]+(i*233)%2800-1400,z=center[2]-(i*149)%1500-350,y=220+(i*53)%180;
        const model=multiply(translate(x,y,z),scaleM((45+i%5*12)*scale,7+scale*5,25+scale*4));
        this.ellipsoid(model,0,0,0,1,1,1,phase==="Night"?"#5D6A72":"#CFD5D0",0);
        this.ellipsoid(model,-.65,.12,.1,.7,.78,.72,phase==="Night"?"#58656D":"#D9DED8",0);
        this.ellipsoid(model,.62,.08,-.1,.75,.72,.68,phase==="Night"?"#58656D":"#D9DED8",0);
      }
    }
    drawWeather(pose,weather,elapsed){
      if(weather!=="Rain"&&weather!=="Sandstorm")return;
      const forward=normalize(sub(pose.target,pose.eye)),right=normalize(cross(forward,pose.up)),up=normalize(cross(right,forward));
      for(let i=0;i<36;i++){
        const fx=((i*73+Math.floor(elapsed*13))%47)/47-.5;
        const fy=((i*37+Math.floor(elapsed*19))%41)/41-.5;
        const distance=weather==="Rain"?11+(i%7)*3:24+(i%6)*5;
        const p=add(add(add(pose.eye,scaleV(right,fx*16)),scaleV(up,fy*10)),scaleV(forward,distance));
        if(weather==="Rain")this.drawMesh(this.meshes.cylinder,multiply(multiply(translate(...p),rotateX(.14)),scaleM(.012,.22,.012)),"#9DC4CB",.12);
        else this.ellipsoid(ident(),p[0],p[1],p[2],.04,.025,.06,"#C5A477",.03);
      }
    }
    render(state,aircraft,phase){
      this.resize();
      const gl=this.gl,w=this.canvas.width,h=this.canvas.height;
      gl.clearDepth(1);gl.clearColor(.27,.39,.43,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const night=phase==="Night"||phase==="Evening",dawn=phase==="Sunrise"||phase==="Sunset";
      const sky=night?[.055,.10,.16]:dawn?[.49,.34,.30]:[.30,.48,.53],fog=night?[.10,.15,.19]:dawn?[.53,.48,.39]:[.43,.48,.43];
      gl.useProgram(this.program);
      const hangar=state.screen==="hangar",x=hangar?0:(state.positionX||0),z=hangar?0:(state.positionZ||0),y=hangar?1.55:Math.max(0,state.altitude*.3048)+1.55;
      const heading=hangar?Math.sin(performance.now()*.00016)*18:state.heading,plane=this.planeMatrix(x,y,z,heading,state.pitch,state.roll);
      const pose=this.cameraPose(plane,state.camera,state),view=lookAt(pose.eye,pose.target,pose.up);
      const proj=perspective((state.settings.fov||82)*PI/180,w/h,.1,18000);
      const vp=multiply(proj,view);
      gl.uniformMatrix4fv(this.uniforms.uViewProjection,false,vp);
      gl.uniform3fv(this.uniforms.uLight,normalize([-.42,.85,.25]));
      gl.uniform3fv(this.uniforms.uFogColor,fog);
      gl.uniform1f(this.uniforms.uFogDistance,state.settings.weather==="Sandstorm"?650:state.settings.weather==="Overcast"?1900:4200);
      gl.uniform1f(this.uniforms.uGloss,state.finish==="Gloss"?.98:state.finish==="Metallic"?.82:state.finish==="Matte"?.12:.52);
      gl.uniform3fv(this.uniforms.uCamera,pose.eye);
      gl.clearColor(...sky,1);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      if(hangar)this.drawHangar(state,phase);
      else{
        this.drawTerrain([x,0,z],phase,state.settings.weather,state);
        this.drawClouds([x,0,z],phase,state.settings.weather,state.settings.quality);
        if(state.distance<2600&&!state.everAirborne)this.drawRunway([0,0,0],270,state.mission);
      }
      if(!hangar)this.drawWeather(pose,state.settings.weather,state.elapsed);
      if(state.camera==="COCKPIT")this.drawCockpit(plane,aircraft,state);
      else this.drawAirframe(plane,aircraft,state,true);
      if(!hangar&&state.mission?.style==="intercept"&&!state.contactAcquired){
        const target=this.planeMatrix(state.targetX,state.targetY,state.targetZ,state.targetHeading,Math.sin(state.elapsed*.17)*.09,Math.cos(state.elapsed*.13)*.08);
        const targetState={...state,aircraftColor:"#A75447",engine:true,throttle:72,gear:false,gearProgress:0,canopyAngle:0,store:0,lights:true};
        this.drawAirframe(target,aircraft,targetState,true);
        this.ellipsoid(target,0,2.7,0,.32,.32,.32,"#E65C4D",.75);
      }
      if(state.lights){
        for(const side of [-1,1])this.ellipsoid(plane,side*aircraft.span*.47,.05,.6,.11,.08,.12,side<0?"#EF4F4F":"#50D5A7",.72);
        this.ellipsoid(plane,0,.1,8,.12,.1,.15,"#EBE4BF",.5);
      }
      if(state.canopyAngle>.04&&state.camera==="EXTERNAL"){
        const hinge=multiply(plane,translate(0,.85,-1.1));
        this.drawMesh(this.meshes.sphere,multiply(multiply(hinge,rotateX(-state.canopyAngle*.9)),scaleM(.54,.18,1.6)),"#4D8991",.18);
      }
    }
  }

  window.SkyRenderer=SkyRenderer;
})();
