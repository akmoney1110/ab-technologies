import React, {useState} from "react";
import {Canvas} from "@react-three/fiber";
import {OrbitControls, ContactShadows} from "@react-three/drei";
function Block({p, size, color="#252b32", metal=.3, click, glow=false}) {
 return <mesh position={p} castShadow receiveShadow onClick={click ? e=>{e.stopPropagation();click();} : undefined}><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={metal} roughness={.45} emissive={glow?color:"#000000"} emissiveIntensity={glow ? .5 : 0}/></mesh>;
}
function Hardware({state:s,onInspect,onPower,disabled}) {
 const inspect=id=>()=>onInspect(id);
 return <>
 <Block p={[0,-.13,0]} size={[8,.25,4.8]} color="#78634e" metal={0}/>
 <Block p={[-1.25,1.65,-.65]} size={[3.6,2.05,.23]} click={inspect("monitor")}/>
 <Block p={[-1.25,1.65,-.51]} size={[3.38,1.82,.035]} color={s.poweredOn?"#254d70":"#080d12"} glow={s.poweredOn} click={inspect("monitor")}/>
 <Block p={[-1.25,.42,-.65]} size={[.24,.85,.25]} color="#6a7076"/>
 <Block p={[-1.25,.06,-.5]} size={[1.5,.12,.8]}/>
 <Block p={[-1.25,.11,1.15]} size={[3.5,.18,1.05]} click={inspect("keyboard")}/>
 {Array.from({length:65},(_,i)=><Block key={i} p={[-2.83+(i%13)*.263,.24,.74+Math.floor(i/13)*.20]} size={[.22,.10,.16]} color="#454b52" click={inspect("keyboard")}/>)}
 <mesh position={[1.05,.19,1.25]} scale={[.27,.17,.46]} castShadow><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#252b32"/></mesh>
 <Block p={[2.65,1.25,-.45]} size={[1.65,2.5,1.9]} color="#252b32"/>
 <Block p={[2.65,1.25,.53]} size={[1.52,2.35,.08]} color="#121820"/>
 <Block p={[2.65,1.17,.59]} size={[1.25,1.65,.04]} color="#234c40"/>
 <Block p={[2.35,1.55,.65]} size={[.55,.55,.13]} color={s.stage===1&&s.poweredOn?"#c5a66b":"#b0b7be"} click={inspect("cpu")}/>
 {Array.from({length:9},(_,i)=><Block key={i} p={[2.13+i*.055,1.55,.73]} size={[.025,.49,.025]} color="#555e66" click={inspect("cpu")}/>)}
 {[0,1].map(i=><Block key={i} p={[2.85+i*.17,1.55,.65]} size={[.11,.79,.13]} color={s.poweredOn&&s.inputCompleted&&!s.memoryCleared?"#4ade80":"#347d52"} click={inspect("ram")}/>)}
 <Block p={[2.65,.65,.66]} size={[1.05,.39,.15]} color={s.file?"#c5a66b":"#7a8289"} click={inspect("storage")}/>
 <mesh position={[2.65,2.22,.65]} rotation={[Math.PI/2,0,0]} onClick={e=>{e.stopPropagation();if(!disabled)onPower();}}><cylinderGeometry args={[.13,.13,.09,32]}/><meshStandardMaterial color={s.poweredOn?"#4ade80":"#7b8794"} emissive={s.poweredOn?"#166534":"#000000"}/></mesh>
 </>;
}
class SceneBoundary extends React.Component {state={failed:false};static getDerivedStateFromError(){return {failed:true}} render(){return this.state.failed?<p>3D preview unavailable. Use the workstation controls below.</p>:this.props.children}}
export default function ProcessingHardwareScene(props){const [reset,setReset]=useState(0);return <div className="fta3-scene"><div className="fta3-scene-head"><strong>Interactive hardware model</strong><button type="button" onClick={()=>setReset(v=>v+1)}>Reset view</button></div><div className="fta3-canvas"><SceneBoundary><Canvas key={reset} shadows camera={{position:[7,5,9],fov:42}} dpr={[1,1.5]} fallback={<p>3D unavailable. Use the controls below.</p>}><color attach="background" args={["#e7edf3"]}/><ambientLight intensity={1.5}/><directionalLight position={[3,7,5]} intensity={3} castShadow/><Hardware {...props}/><ContactShadows position={[0,-.27,0]} opacity={.35} scale={12} blur={2}/><OrbitControls target={[0,1,0]} minDistance={5} maxDistance={16} maxPolarAngle={Math.PI/2} enablePan={false}/></Canvas></SceneBoundary></div><p>Drag to rotate · Scroll or pinch to zoom · Select hardware to inspect</p><div className="fta3-inspect">{[["monitor","Monitor"],["keyboard","Keyboard"],["cpu","CPU"],["ram","RAM"],["storage","SSD"]].map(([id,label])=><button key={id} type="button" onClick={()=>props.onInspect(id)}>{label}</button>)}<button type="button" disabled={props.disabled} onClick={props.onPower}>{props.state.poweredOn?"Shut down":"Power on"}</button></div></div>}
