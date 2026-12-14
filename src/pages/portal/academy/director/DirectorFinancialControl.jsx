import {useEffect,useState} from 'react';
import {financeRequest} from '../finance/financeApi';
import './financial-control.css';
const path='director/financial-control/';
const labels={FAST_TRACK_BATCH:'Fast-track all eligible earnings',FAST_TRACK_EARNING:'Fast-track release',SET_RESTRICTION:'Save restrictions',RELEASE_ALL:'Release wallet restrictions',HOLD_EARNING:'Hold earning',RELEASE_EARNING:'Release earning hold',REVERSE_EARNING:'Reverse earning',RESTORE_EARNING:'Restore earning',HOLD_WITHDRAWAL:'Hold withdrawal',RELEASE_WITHDRAWAL:'Release withdrawal hold',REJECT:'Reject withdrawal',CANCEL_WITHDRAWAL:'Cancel withdrawal',REVOKE:'Revoke approval'};
const fmt=(v,c)=>new Intl.NumberFormat('en',{style:'currency',currency:c}).format(Number(v||0));
const canFastTrack=(w,e)=>Boolean(
    w && e && e.fast_track_eligible === true &&
    w.is_active !== false &&
    !w.block &&
    !w.hold &&
    Number(w.frozen||0)===0 &&
    !e.held &&
    Number(e.reversed||0)===0 &&
    Number(e.amount)>0 &&
    ['PENDING','PENDING_FULFILLMENT','FULFILLED'].includes(e.status)
);

export default function DirectorFinancialControl(){
 const [rows,setRows]=useState([]),[kind,K]=useState('TEACHER'),[currency,C]=useState('NGN'),[query,Q]=useState(''),[id,I]=useState(null),[tab,T]=useState('Restrictions'),[overview,O]=useState(true),[loading,L]=useState(true),[error,E]=useState(''),[notice,N]=useState(''),[busy,U]=useState(false),[modal,M]=useState(null),[reason,S]=useState(''),[pin,P]=useState(''),[amount,A]=useState(''),[block,B]=useState(false),[hold,H]=useState(false),[frozen,F]=useState('0'),[expiry,X]=useState('');
 async function load(){L(true);try{const data=await financeRequest(path);if(!Array.isArray(data))throw Error('Unexpected wallet response');setRows(data);return true}catch(e){E(e.message);return false}finally{L(false)}}
 useEffect(()=>{load()},[]);
 const filtered=rows.filter(x=>x.kind===kind&&x.currency===currency&&`${x.name} ${x.email}`.toLowerCase().includes(query.toLowerCase()));
 const w=rows.find(x=>x.id===id); const active=rows.filter(x=>x.block||x.hold||Number(x.frozen)>0||(x.earnings||[]).some(e=>e.held)||(x.withdrawals||[]).some(e=>e.held&&['REQUESTED','APPROVED'].includes(e.status)));const cash=v=>fmt(v,currency);
 function choose(x){O(false);K(x.kind);C(x.currency);I(x.id);T('Earnings');B(x.block);H(x.hold);F(x.frozen);X(x.expires_at?new Date(new Date(x.expires_at).getTime()-new Date(x.expires_at).getTimezoneOffset()*60000).toISOString().slice(0,16):'');E('');N('')}
 function open(action,row,wallet=w){M({action,row,wallet,token:crypto.randomUUID()});S('');P('');A('');E('');N('')}
 const eligibleEarnings=(w?.earnings||[])
      .filter(e=>canFastTrack(w,e));

 const eligibleTotal=eligibleEarnings.reduce(
    (sum,e)=>sum+Math.round(Number(e.amount)*100),0
 )/100;

 const adjustment=modal&&['REVERSE_EARNING','RESTORE_EARNING'].includes(modal.action);
 const max=adjustment?Number(modal.action==='REVERSE_EARNING'?modal.row.net:modal.row.reversed):0;
 async function submit(e){e.preventDefault();if(busy||!modal?.wallet)return;U(true);E('');try{const {action,row,token}=modal;await financeRequest(path,{method:'POST',body:JSON.stringify({action:action==='RELEASE_ALL'?'SET_RESTRICTION':action,wallet_id:modal.wallet.id,withdrawal_id:action.includes('WITHDRAWAL')||['REJECT','REVOKE'].includes(action)?row?.id:undefined,earning_id:action.includes('EARNING')?row?.id:undefined,earning_type:row?.type,
    earnings:action==='FAST_TRACK_BATCH'
      ?row.items.map(x=>({id:x.id,type:x.type}))
      :undefined,amount,operation_id:token,block:action==='RELEASE_ALL'?false:block,hold:action==='RELEASE_ALL'?false:hold,frozen:action==='RELEASE_ALL'?'0':frozen,expires_at:action==='RELEASE_ALL'?null:expiry?new Date(expiry).toISOString():null,reason,pin})});M(null);P('');N(['FAST_TRACK_EARNING','FAST_TRACK_BATCH'].includes(action)
      ?`${fmt(row.amount,modal.wallet.currency)} released successfully into the available wallet.`
      :'Action recorded successfully.');if(action==='RELEASE_ALL'&&modal.wallet.id===id){B(false);H(false);F('0');X('')}await load()}catch(e){E(e.message);P('')}finally{U(false)}}
 const btn=(action,row,disabled=false)=><button type="button" className={
        ['FAST_TRACK_EARNING','FAST_TRACK_BATCH'].includes(action)
        ?'fc-fast-track'
        :['REVERSE_EARNING','REJECT','CANCEL_WITHDRAWAL'].includes(action)
        ?'fc-danger':'fc-secondary'
    } disabled={disabled||busy||loading} onClick={()=>open(action,row)}>{labels[action]}</button>;
 return <section className="fc-root"><header className="fc-header"><div><small>DIRECTOR · FINANCIAL GOVERNANCE</small><h2>Financial Control Centre</h2><p>Manage beneficiary entitlements, restrictions and payout decisions.</p></div><button className="fc-secondary" disabled={loading||busy} onClick={()=>{E('');load()}}>Refresh records</button></header>{!modal&&error&&<div role="alert" className="fc-error">{error}</div>}{notice&&<div role="status" className="fc-notice">{notice}</div>}<nav className="fc-tabs"><button aria-pressed={overview} onClick={()=>O(true)}>Active restrictions ({active.length})</button><button aria-pressed={!overview} onClick={()=>O(false)}>Beneficiary wallets</button></nav>{overview?<div className="fc-content"><h3>Active restrictions · all currencies and beneficiaries</h3>{!loading&&!active.length&&<div className="fc-empty">No active restrictions.</div>}{active.map(x=><article className="fc-record" key={x.id}><header><strong>{x.name} · {x.currency}</strong><span className="fc-tag">{x.kind==='TEACHER'?'Teacher':'Partner'}</span></header><p>{x.email}</p>{(x.block||x.hold||Number(x.frozen)>0)&&<><p>{[x.block&&'Withdrawals suspended',x.hold&&'Pending earnings held',Number(x.frozen)>0&&`Frozen ${fmt(x.frozen,x.currency)}`].filter(Boolean).join(' · ')}</p><small>Updated: {x.restriction_updated_at?new Date(x.restriction_updated_at).toLocaleString():'Not available'} · {x.expires_at?`Expires ${new Date(x.expires_at).toLocaleString()}`:'Manual release'}</small><div className="fc-actions"><button className="fc-primary" disabled={busy||loading} onClick={()=>open('RELEASE_ALL',null,x)}>Release wallet restrictions</button><button className="fc-secondary" onClick={()=>choose(x)}>Manage individually</button></div></>}{(x.earnings||[]).filter(e=>e.held).map(e=><div className="fc-actions" key={`${e.type}:${e.id}`}><span>Held earning #{e.id} · {fmt(e.amount,x.currency)}</span><button className="fc-secondary" disabled={busy||loading} onClick={()=>open('RELEASE_EARNING',e,x)}>Release earning hold</button></div>)}{(x.withdrawals||[]).filter(e=>e.held&&['REQUESTED','APPROVED'].includes(e.status)).map(e=><div className="fc-actions" key={e.id}><span>Held withdrawal #{e.id} · {fmt(e.amount,x.currency)}</span><button className="fc-secondary" disabled={busy||loading} onClick={()=>open('RELEASE_WITHDRAWAL',e,x)}>Release withdrawal hold</button></div>)}</article>)}</div>:<div className="fc-layout"><aside className="fc-directory"><h3>Beneficiary directory</h3><div className="fc-switch">{[['TEACHER','Teachers'],['REFERRAL','Partners']].map(([v,l])=><button key={v} aria-pressed={kind===v} onClick={()=>{K(v);I(null)}}>{l}</button>)}</div><div className="fc-switch">{['NGN','USD'].map(v=><button key={v} aria-pressed={currency===v} onClick={()=>{C(v);I(null)}}>{v}</button>)}</div><input aria-label="Search beneficiaries" placeholder="Search name or email" value={query} onChange={e=>Q(e.target.value)}/><small>{loading?'Loading wallets…':`${filtered.length} wallets`}</small><div className="fc-list">{filtered.map(x=><button key={x.id} aria-pressed={id===x.id} onClick={()=>choose(x)}><strong>{x.name}</strong><span>{x.email}</span><small>{x.block?'Withdrawals suspended':x.hold||Number(x.frozen)>0?'Restricted':'No financial restrictions'}</small></button>)}{!loading&&!filtered.length&&<p>No matching wallets.</p>}</div></aside><main className="fc-work">{!w?<div className="fc-empty"><h3>Select a beneficiary</h3><p>Choose a teacher or partner wallet to review balances and manage financial controls.</p></div>:<><div className="fc-identity"><div><small>{kind==='TEACHER'?'TEACHER':'REFERRAL PARTNER'} · LIVE · {currency}</small><h3>{w.name}</h3><p>{w.email}</p></div><span className="fc-tag">{w.block?'Suspended':w.hold||Number(w.frozen)>0?'Restricted':'Unrestricted'}</span></div><div className="fc-metrics">{[['Pending',w.pending],['Available',w.available],['Restricted',w.frozen_available],['Withdrawable',w.withdrawable],['Reserved',w.reserved],['Paid',w.withdrawn]].map(([l,v])=><div key={l}><small>{l}</small><strong>{cash(v)}</strong></div>)}</div><nav className="fc-tabs">{['Restrictions','Earnings','Withdrawals','Audit history'].map(v=><button key={v} aria-pressed={tab===v} onClick={()=>T(v)}>{v}</button>)}</nav>{tab==='Restrictions'&&<div className="fc-content"><h3>Wallet restrictions</h3><label className="fc-check"><input type="checkbox" checked={block} onChange={e=>B(e.target.checked)}/><span><strong>Suspend withdrawals</strong><small>Block payout requests and dispatch.</small></span></label><label className="fc-check"><input type="checkbox" checked={hold} onChange={e=>H(e.target.checked)}/><span><strong>Hold pending and incoming earnings</strong><small>Prevent normal earning release.</small></span></label><div className="fc-fields"><label>Freeze amount ({currency})<input type="number" min="0" max={w.available} step="0.01" value={frozen} onChange={e=>F(e.target.value)}/></label><label>Expires (optional)<input type="datetime-local" value={expiry} onChange={e=>X(e.target.value)}/></label></div><div className="fc-actions"><button className="fc-primary" disabled={loading||busy||frozen===''||Number(frozen)<0||Number(frozen)>Number(w.available)} onClick={()=>open('SET_RESTRICTION')}>Save restrictions</button>{btn('RELEASE_ALL')}</div><small>Releasing wallet restrictions does not release individual earning or withdrawal holds.</small></div>}{tab==='Earnings'&&<div className="fc-content"><h3>Individual earnings</h3>
    <div className="fc-bulk-release">
      <div>
        <small>ELIGIBLE FOR EARLY RELEASE</small>
        <strong>{cash(eligibleTotal)}</strong>
        <p>{eligibleEarnings.length} eligible earning records</p>
      </div>
      <button
        type="button"
        className="fc-fast-track"
        disabled={
          busy||loading||
          !eligibleEarnings.length||
          eligibleEarnings.length>100
        }
        onClick={()=>open('FAST_TRACK_BATCH',{
          amount:eligibleTotal,
          items:eligibleEarnings
        })}
      >
        Fast-track all eligible earnings
      </button>
      {eligibleEarnings.length>100&&
        <small>Release individual records until the batch contains 100 or fewer.</small>
      }
    </div>
    <div className="fc-fast-track-info">
      <small>DIRECTOR EXCLUSIVE</small>
      <strong>Fast-track earnings release</strong>
      <p>
        Authorize eligible funded earnings before their
        scheduled release date. Financial restrictions,
        payment clearance and audit requirements remain enforced.
      </p>
    </div><p>Adjust unpaid entitlements only. Pending adjusted earnings cannot release until fully restored; available adjustments require no withdrawal history.</p>{!(w.earnings||[]).length&&<div className="fc-empty">No earnings recorded for this wallet.</div>}{(w.earnings||[]).map(x=><article className="fc-record" key={`${x.type}:${x.id}`}><header><strong>{x.type==='term'?'Academic term entitlement':'Commission'} #{x.id}</strong><span className="fc-tag">{x.status}{x.held?' · HELD':''}</span></header><div className="fc-fields"><span>Original <strong>{cash(x.amount)}</strong></span>
    {x.release_due_at&&<span>
      Scheduled release
      <strong>{new Date(x.release_due_at).toLocaleString()}</strong>
    </span>}<span>Reversed <strong>{cash(x.reversed)}</strong></span><span>Net <strong>{cash(x.net)}</strong></span></div><div className="fc-actions">{['PENDING','PENDING_FULFILLMENT','FULFILLED'].includes(x.status)&&btn(x.held?'RELEASE_EARNING':'HOLD_EARNING',x)}{canFastTrack(w,x)&&btn('FAST_TRACK_EARNING',x)}
    {btn('REVERSE_EARNING',x,Number(x.net)<=0||!['PENDING','PENDING_FULFILLMENT','FULFILLED','AVAILABLE'].includes(x.status))}{btn('RESTORE_EARNING',x,Number(x.reversed)<=0)}</div></article>)}</div>}{tab==='Withdrawals'&&<div className="fc-content"><h3>Withdrawal requests</h3>{!w.withdrawals?.length&&<div className="fc-empty">No withdrawal requests recorded.</div>}{(w.withdrawals||[]).map(x=><article className="fc-record" key={x.id}><header><strong>Request #{x.id} · {cash(x.amount)}</strong><span className="fc-tag">{x.status}{x.held?' · HELD':''}</span></header>{['REQUESTED','APPROVED'].includes(x.status)?<div className="fc-actions">{btn(x.held?'RELEASE_WITHDRAWAL':'HOLD_WITHDRAWAL',x)}{btn('REJECT',x)}{btn('CANCEL_WITHDRAWAL',x)}{x.status==='APPROVED'&&btn('REVOKE',x)}</div>:<small>No undispatched withdrawal actions available.</small>}</article>)}</div>}{tab==='Audit history'&&<div className="fc-content"><h3>Financial audit history</h3>{!w.history?.length&&<div className="fc-empty">No financial interventions recorded.</div>}{(w.history||[]).map((x,i)=><article className="fc-record" key={i}><header><strong>{labels[x.action]||x.action}</strong><small>{new Date(x.created_at).toLocaleString()}</small></header><p>{x.reason}</p><small>Director #{x.actor_id}</small><details><summary>Transaction evidence</summary><pre>{JSON.stringify(x.evidence,null,2)}</pre></details></article>)}</div>}</>}</main></div>}{modal?.wallet&&<div className="fc-overlay"><form className="fc-modal" role="dialog" aria-modal="true" aria-label={labels[modal.action]} onSubmit={submit}><header><div><small>DIRECTOR AUTHORIZATION</small><h3>{labels[modal.action]}</h3></div><button type="button" className="fc-secondary" disabled={busy} onClick={()=>{M(null);P('');E('')}}>Close</button></header><p>{modal.wallet.name} · {modal.wallet.currency}{modal.action==='FAST_TRACK_BATCH'
      ?` · ${modal.row.items.length} earnings`
      :modal.row?` · Record #${modal.row.id}`:''}</p>{modal.action==='SET_RESTRICTION'&&<p>Withdrawals: {block?'suspended':'allowed'} · Pending hold: {hold?'on':'off'} · Freeze: {cash(frozen)} · Expiry: {expiry||'Manual release'}</p>}{['FAST_TRACK_EARNING','FAST_TRACK_BATCH'].includes(modal.action)&&
      <div className="fc-release-preview">
        <small>EARLY RELEASE AUTHORIZATION</small>
        <strong className="fc-release-amount">
          {fmt(modal.row.amount,modal.wallet.currency)}
        </strong>
        <div className="fc-release-flow">
          <span>Pending earnings</span>
          <span aria-hidden="true">→</span>
          <span>Available wallet</span>
        </div>
        <p>
          {modal.action==='FAST_TRACK_BATCH'
      ?`This releases all ${modal.row.items.length} selected eligible earnings.`
      :'This releases the entire selected earning.'}
          It does not initiate a bank transfer or change
          the standard commission holding period.
        </p>
        <p>
          Your identity, authorization reason, amount
          and release details will be recorded permanently.
        </p>
      </div>
    }
    {adjustment&&<label>Amount (maximum {cash(max)})<input required type="number" min="0.01" max={max} step="0.01" value={amount} onChange={e=>A(e.target.value)}/></label>}<label>Official reason<textarea required minLength={10} maxLength={4000} rows={3} value={reason} onChange={e=>S(e.target.value)}/></label><label>Director PIN<input required type="password" autoComplete="off" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={pin} onChange={e=>P(e.target.value.replace(/\D/g,''))}/></label>{error&&<div role="alert" className="fc-error">{error}</div>}<button className="fc-primary" disabled={busy||reason.trim().length<10||pin.length!==6}>{busy?'Processing…':
      ['FAST_TRACK_EARNING','FAST_TRACK_BATCH'].includes(modal.action)
      ?'Authorize fast-track release'
      :'Authorize action'}</button></form></div>}</section>
}
