import {useEffect,useRef,useState} from "react";
import {LotusLanternLight} from "../lib/bluetoothLight";
import {useTwin} from "../store/twin";

const presets=["#ff315f","#ff4fd8","#7b61ff","#25b7ff","#20e3b2","#46ef55","#f5ef4a","#ffffff"];
const rgbToHex=(r:number,g:number,b:number)=>`#${[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("")}`;
const hslToHex=(h:number,s:number,l:number)=>{s/=100;l/=100;const k=(n:number)=>(n+h/30)%12;const a=s*Math.min(l,1-l);const f=(n:number)=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return rgbToHex(255*f(0),255*f(8),255*f(4))};

export function BluetoothLightControl(){
  const twin=useTwin();
  const light=useRef(new LotusLanternLight());
  const audio=useRef<{context:AudioContext;stream:MediaStream;frame:number}|null>(null);
  const lastWrite=useRef(0);
  const [brightness,setBrightness]=useState(100);
  const [notice,setNotice]=useState("");
  const color=twin.lightColors["light-01"];
  const supported=LotusLanternLight.supported();

  const disconnected=()=>{twin.setBluetooth(false);twin.setMusicMode(false);setNotice("انقطع اتصال Bluetooth.")};
  const connect=async()=>{try{setNotice("اختر وحدة LED التي تظهر في تطبيق Lotus Lantern…");const name=await light.current.connect(disconnected);twin.setBluetooth(true,name);setNotice(`متصل بـ ${name}`)}catch(error){setNotice(error instanceof Error?error.message:"تعذر الاتصال بالمصباح.")}};
  const sendPower=async(on:boolean)=>{try{await light.current.power(on);twin.setDigitalLight("light-01",on);setNotice(on?"تم تشغيل المصباح.":"تم إطفاء المصباح.")}catch(error){setNotice(error instanceof Error?error.message:"تعذر إرسال الأمر.")}};
  const sendColor=async(next:string,level=brightness)=>{twin.setLightColor("light-01",next);twin.setDigitalLight("light-01",true);if(!light.current.connected)return;try{await light.current.color(next);await light.current.brightness(level)}catch{setNotice("تعذر إرسال اللون إلى المصباح.")}};
  const stopMusic=()=>{if(audio.current){cancelAnimationFrame(audio.current.frame);audio.current.stream.getTracks().forEach(track=>track.stop());void audio.current.context.close();audio.current=null}twin.setMusicMode(false)};
  const startMusic=async()=>{if(twin.musicMode){stopMusic();return}try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const context=new AudioContext();const analyser=context.createAnalyser();analyser.fftSize=256;context.createMediaStreamSource(stream).connect(analyser);const data=new Uint8Array(analyser.frequencyBinCount);twin.setMusicMode(true);const render=()=>{analyser.getByteFrequencyData(data);const level=data.reduce((sum,value)=>sum+value,0)/data.length/255;const now=performance.now();if(level>.04&&now-lastWrite.current>130){lastWrite.current=now;const musicColor=hslToHex((now/28)%360,88,48+Math.min(18,level*28));twin.setLightColor("light-01",musicColor);twin.setDigitalLight("light-01",true);void light.current.color(musicColor,Math.max(.18,Math.min(1,level*2.8))).catch(()=>stopMusic())}if(audio.current)audio.current.frame=requestAnimationFrame(render)};audio.current={context,stream,frame:requestAnimationFrame(render)};setNotice("وضع الموسيقى يعمل من ميكروفون الجهاز.")}catch{setNotice("يلزم السماح باستخدام الميكروفون لتشغيل وضع الموسيقى.")}};
  useEffect(()=>()=>{stopMusic();light.current.disconnect()},[]);

  return <section className="bluetooth-card"><div className="section-heading"><div><p className="kicker">اتصال مباشر بدون أجهزة إضافية</p><h2>مصباح Lotus Lantern</h2></div><span className={`bt-dot ${twin.bluetoothConnected?"connected":""}`}>ᛒ</span></div>
    {!supported?<p className="bt-warning">هذا المتصفح لا يدعم Web Bluetooth. استخدم Chrome أو Edge على Android أو الكمبيوتر.</p>:<button className={`connect-button ${twin.bluetoothConnected?"connected":""}`} onClick={twin.bluetoothConnected?()=>{light.current.disconnect();twin.setBluetooth(false)}:connect}>{twin.bluetoothConnected?`قطع الاتصال · ${twin.bluetoothName}`:"اتصال بوحدة BLEDOB"}</button>}
    <div className="power-row"><button disabled={!twin.bluetoothConnected} onClick={()=>sendPower(true)}>تشغيل</button><button disabled={!twin.bluetoothConnected} onClick={()=>sendPower(false)}>إطفاء</button></div>
    <div className="color-control"><label className="color-wheel" style={{background:`radial-gradient(circle,#fff0 34%,#06131b 36%),conic-gradient(from 90deg,#f33,#ff0,#2f5,#2df,#34f,#e3f,#f33)`}}><input aria-label="اختيار لون المصباح" type="color" value={color} onChange={event=>sendColor(event.target.value)}/><span style={{background:color}}/></label><div><p>لون المصباح</p><strong>{color.toUpperCase()}</strong><input aria-label="سطوع المصباح" type="range" min="10" max="100" value={brightness} onChange={event=>setBrightness(Number(event.target.value))} onPointerUp={()=>sendColor(color)}/><small>السطوع {brightness}٪</small></div></div>
    <div className="color-presets">{presets.map(preset=><button key={preset} aria-label={`اختيار اللون ${preset}`} className={color===preset?"active":""} style={{background:preset}} onClick={()=>sendColor(preset)}/>)}</div>
    <button className={`music-button ${twin.musicMode?"active":""}`} disabled={!twin.bluetoothConnected} onClick={startMusic}>{twin.musicMode?"■ إيقاف وضع الموسيقى":"♫ تشغيل الإضاءة مع الموسيقى"}</button>
    <p className="bt-note">يحوّل ميكروفون الهاتف أو الكمبيوتر إيقاع الصوت إلى ألوان وسطوع متغير.</p>{notice&&<p className="notice" role="status">{notice}</p>}
  </section>
}
