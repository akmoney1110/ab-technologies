import {useState} from 'react';
import {financeRequest} from './financeApi';
export default function WalletConversion({wallet,onRefresh}) {
 const [amount,setAmount]=useState(''), [pin,setPin]=useState(''), [q,setQ]=useState(null), [busy,setBusy]=useState(false), [message,setMessage]=useState('');
 async function submit(execute) {
  setBusy(true);setMessage('');
  try {
   const result=await financeRequest(`conversion/${wallet.id}/${execute?'execute':'quote'}/`,{method:'POST',body:JSON.stringify(execute?{token:q.token,request_id:q.id,pin}:{amount})});
   if(execute){setQ(null);setPin('');setAmount('');setMessage(`Converted successfully: ₦${result.ngn}. Select NGN to withdraw.`);onRefresh();}
   else setQ({...result,id:crypto.randomUUID()});
  } catch(e){setMessage(e.message);} finally{setBusy(false);setPin('');}
 }
 return <section className="fta-fin-panel"><h2>Convert USD to NGN</h2><p>Convert available earnings to naira for bank withdrawal.</p><label>USD amount <input type="number" min="0.01" step="0.01" value={amount} disabled={busy||!!q} onChange={e=>setAmount(e.target.value)}/></label><button disabled={busy||!!q||!amount} onClick={()=>submit(false)}>Get quote</button>{q&&<><p>${q.usd} → ₦{q.ngn} (₦{q.rate}/USD). Quote valid for 2 minutes.</p><label>Security PIN <input type="password" inputMode="numeric" maxLength={6} value={pin} onChange={e=>setPin(e.target.value)}/></label><button disabled={busy||pin.length!==6} onClick={()=>submit(true)}>Confirm conversion</button><button disabled={busy} onClick={()=>{setQ(null);setPin('');}}>Cancel quote</button></>}<p role="status">{message}</p></section>;
}
