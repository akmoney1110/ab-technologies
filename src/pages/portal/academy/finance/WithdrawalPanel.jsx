import {MoreVertical, Trash2, X} from 'lucide-react';
import {
    Wallet, Landmark, ShieldCheck, ArrowUpRight,
    History, Clock3, CheckCircle2, AlertCircle,
    Plus, LockKeyhole, ChevronDown, CreditCard
} from 'lucide-react';
import './teacherWithdrawalPremium.css';
import {useEffect,useState,useRef} from 'react';
import {financeRequest} from './financeApi';
import './withdrawal.css';
export default function WithdrawalPanel({wallet,currency,mode,onRefresh}) {
 const [banks,B]=useState([]),[recipients,R]=useState([]),[history,H]=useState([]),[bank,S]=useState(''),[account,A]=useState(''),[name,N]=useState(''),[pin,P]=useState(''),[recipient,T]=useState(''),[amount,M]=useState(''),[busy,U]=useState(false),[error,E]=useState(''),[notice,Q]=useState('');
 const [filter,setFilter]=useState('ALL');
 const [adding,setAdding]=useState(false);
 const [removing,setRemoving]=useState(null);

 const pending=useRef(null), lock=useRef(false);
 const base=`wallets/${wallet?.id}/`;
 const supported=currency==='NGN' && wallet?.environment==='LIVE' && !!wallet?.id;
 const enabled=supported && wallet.is_active &&
     wallet.withdrawals_enabled && !wallet.financially_suspended;

 const minimumWithdrawal=50;
 const withdrawable=Number(wallet?.withdrawable ?? 0);

 const validAmount=/^\d+(\.\d{1,2})?$/.test(amount) &&
     Number.isFinite(Number(amount)) &&
     Number(amount)>=minimumWithdrawal &&
     Number(amount)<=withdrawable;
 async function load(){ const [r,h]=await Promise.all([financeRequest(base+'recipients/'),financeRequest(base+'withdrawals/')]); R(r);H(h); }
 useEffect(()=>{if(!supported)return;let active=true;Promise.all([financeRequest(base+'recipients/'),financeRequest(base+'withdrawals/')]).then(([r,h])=>{if(active){R(r);H(h)}}).catch(e=>{if(active)E(e.message)});if(mode==='bank')financeRequest(base+'banks/').then(b=>{if(active)B(b)}).catch(e=>{if(active)E(e.message)});return()=>{active=false}},[base,supported,mode]);
 async function action(fn){if(lock.current)return;lock.current=true;U(true);E('');Q('');try{await fn()}catch(e){E(e.message)}finally{P('');U(false);lock.current=false}}
 const post=(path,data)=>financeRequest(path,{method:'POST',body:JSON.stringify({...data,pin})});
 const validPin=/^\d{6}$/.test(pin);

 const money = value => new Intl.NumberFormat('en-NG',{
    style:'currency',
    currency:'NGN',
    minimumFractionDigits:2
 }).format(Number(value ?? 0));

 const statusLabels = {
    SUCCESS:'Successful',
    PROCESSING:'Processing',
    REQUESTED:'Requested',
    APPROVED:'Approved',
    FAILED:'Failed',
    REVERSED:'Reversed',
    CANCELLED:'Cancelled',
    REJECTED:'Rejected'
 };

 const filteredHistory = [...history]
    .filter(h => {
        if(filter==='ALL') return true;
        if(filter==='PENDING') return [
            'REQUESTED','APPROVED','PROCESSING'
        ].includes(h.status);
        return h.status===filter;
    })
    .sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));

 const premium = ['TEACHER', 'REFERRAL'].includes(wallet?.kind);

 if(premium && supported) return (
    <div className="tf-payments">

        {notice && (
            <div className="tf-payment-notice" role="status">
                <CheckCircle2 size={19}/>{notice}
            </div>
        )}

        {error && (
            <div className="tf-payment-error" role="alert">
                <AlertCircle size={19}/>{error}
            </div>
        )}

        {mode==='bank' ? (
            <>
                <div className="tf-payment-heading">
                    <div>
                        <span>PAYMENT DESTINATIONS</span>
                        <h3>Your bank accounts</h3>
                        <p>Manage your verified withdrawal accounts.</p>
                    </div>
                    <Landmark size={26}/>
                </div>

                <div className="tf-bank-grid">
                    {recipients.map(r=>(
                        <article className="tf-bank-card" key={r.id}>
                            <div className="tf-bank-top">
                                <Landmark size={27}/>
                                <span>
                                    <ShieldCheck size={14}/>
                                    Saved account
                                </span>

                                <details className="tf-bank-menu">
                                    <summary aria-label="Bank account options">
                                        <MoreVertical size={20}/>
                                    </summary>

                                    <div className="tf-bank-menu-options">
                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={e=>{
                                                e.currentTarget.closest('details').open=false;
                                                P('');
                                                E('');
                                                Q('');
                                                setRemoving(r);
                                            }}
                                        >
                                            <Trash2 size={16}/>
                                            Remove bank account
                                        </button>
                                    </div>
                                </details>
                            </div>

                            <small>BANK NAME</small>
                            <h4>{r.bank_name}</h4>

                            <div className="tf-bank-number">
                                •••• •••• {r.account_last_four}
                            </div>

                            <div className="tf-bank-bottom">
                                <div>
                                    <small>ACCOUNT HOLDER</small>
                                    <strong>{r.account_name}</strong>
                                </div>
                                <span>NGN</span>
                            </div>
                        </article>
                    ))}

                    <button
                        type="button"
                        className="tf-add-bank"
                        aria-expanded={adding}
                        onClick={()=>setAdding(v=>!v)}
                    >
                        <span><Plus size={26}/></span>
                        <strong>Add bank account</strong>
                        <small>Register a payment destination</small>
                    </button>
                </div>

                {!recipients.length && (
                    <p className="tf-payment-help">
                        Add and verify a bank account before requesting
                        your first withdrawal.
                    </p>
                )}

                {adding && (
                    <fieldset disabled={busy} className="tf-payment-form">
                        <legend>New bank account</legend>

                        <label>
                            Select your bank
                            <select
                                value={bank}
                                onChange={e=>{
                                    S(e.target.value);
                                    N('');
                                }}
                            >
                                <option value="">Choose your bank</option>
                                {banks.map(b=>(
                                    <option key={b.code} value={b.code}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Account number
                            <input
                                inputMode="numeric"
                                maxLength={10}
                                placeholder="10-digit account number"
                                value={account}
                                onChange={e=>{
                                    A(e.target.value.replace(/\D/g,''));
                                    N('');
                                }}
                            />
                        </label>

                        {name && (
                            <div className="tf-verified-name">
                                <CheckCircle2 size={22}/>
                                <div>
                                    <small>VERIFIED ACCOUNT HOLDER</small>
                                    <strong>{name}</strong>
                                </div>
                            </div>
                        )}

                        <label>
                            Security PIN
                            <input
                                type="password"
                                inputMode="numeric"
                                autoComplete="off"
                                maxLength={6}
                                placeholder="Enter your six-digit PIN"
                                value={pin}
                                onChange={e=>P(e.target.value)}
                            />
                        </label>

                        <div className="tf-form-actions">
                            <button
                                type="button"
                                className="tf-payment-secondary"
                                disabled={!bank||!/^\d{10}$/.test(account)||!validPin}
                                onClick={()=>action(async()=>{
                                    const r=await post(base+'resolve/',{
                                        bank_code:bank,
                                        account_number:account
                                    });
                                    N(r.account_name);
                                })}
                            >
                                <ShieldCheck size={17}/>
                                Verify account
                            </button>

                            <button
                                type="button"
                                className="tf-payment-primary"
                                disabled={!name||!validPin}
                                onClick={()=>action(async()=>{
                                    await post(base+'recipients/',{
                                        bank_code:bank,
                                        account_number:account
                                    });
                                    A('');
                                    N('');
                                    await load();
                                    S('');
                                    setAdding(false);
                                    Q('Verified bank account saved.');
                                })}
                            >
                                Save verified account
                            </button>
                        </div>

                        <p className="tf-payment-help">
                            Enter your security PIN again after verification
                            to save the account.
                        </p>
                    </fieldset>
                )}

                {removing && (
                    <div className="tf-remove-overlay">
                        <section
                            className="tf-remove-dialog"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="tf-remove-title"
                        >
                            <div className="tf-remove-header">
                                <div className="tf-remove-icon">
                                    <Trash2 size={25}/>
                                </div>

                                <button
                                    type="button"
                                    aria-label="Close confirmation"
                                    disabled={busy}
                                    onClick={()=>{
                                        setRemoving(null);
                                        P('');
                                        E('');
                                    }}
                                >
                                    <X size={22}/>
                                </button>
                            </div>

                            <h3 id="tf-remove-title">
                                Remove bank account?
                            </h3>

                            <p>
                                This account will no longer be available
                                for future withdrawals. Your previous
                                transaction records will be preserved.
                            </p>

                            <div className="tf-remove-account">
                                <Landmark size={23}/>
                                <div>
                                    <strong>{removing.bank_name}</strong>
                                    <small>
                                        •••• {removing.account_last_four}
                                        {' · '}{removing.account_name}
                                    </small>
                                </div>
                            </div>

                            <label>
                                Security PIN
                                <input
                                    autoFocus
                                    type="password"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    maxLength={6}
                                    disabled={busy}
                                    placeholder="Enter your six-digit PIN"
                                    value={pin}
                                    onChange={e=>P(
                                        e.target.value.replace(/\\D/g,'')
                                    )}
                                />
                            </label>

                            {error && (
                                <div
                                    className="tf-payment-error"
                                    role="alert"
                                >
                                    {error}
                                </div>
                            )}

                            <div className="tf-remove-actions">
                                <button
                                    type="button"
                                    className="tf-payment-secondary"
                                    disabled={busy}
                                    onClick={()=>{
                                        setRemoving(null);
                                        P('');
                                        E('');
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="tf-remove-confirm"
                                    disabled={busy||!validPin}
                                    onClick={()=>action(async()=>{
                                        await post(
                                            base+'recipients/remove/',
                                            {recipient_id:removing.id}
                                        );

                                        R(rows=>rows.filter(
                                            r=>r.id!==removing.id
                                        ));

                                        if(String(recipient)===String(removing.id)){
                                            T('');
                                        }

                                        setRemoving(null);
                                        Q('Bank account removed successfully.');
                                    })}
                                >
                                    <Trash2 size={16}/>
                                    {busy?'Removing…':'Remove account'}
                                </button>
                            </div>
                        </section>
                    </div>
                )}

                <div className="tf-security-note">
                    <ShieldCheck size={25}/>
                    <div>
                        <strong>Protected payment destinations</strong>
                        <p>
                            Bank accounts are verified before registration.
                            Sensitive actions require your security PIN.
                        </p>
                    </div>
                </div>
            </>
        ) : (
            <>
                <div className="tf-payment-heading">
                    <div>
                        <span>{wallet?.kind === 'REFERRAL' ? 'PARTNER PAYMENTS' : 'FACULTY PAYMENTS'}</span>
                        <h3>Manage withdrawals</h3>
                        <p>Request payments and track your transactions.</p>
                    </div>
                    <ArrowUpRight size={27}/>
                </div>

                <div className="tf-withdraw-summary">
                    <div className="tf-withdraw-balance">
                        <div>
                            <small>AVAILABLE FOR WITHDRAWAL</small>
                            <Wallet size={25}/>
                        </div>
                        <h3>{money(withdrawable)}</h3>
                        <p>Minimum withdrawal: {money(minimumWithdrawal)}</p>
                    </div>

                    <div className="tf-payment-stat">
                        <CheckCircle2 size={23}/>
                        <small>Paid withdrawals in history</small>
                        <strong>{money(history
                            .filter(h=>h.status==='SUCCESS')
                            .reduce((n,h)=>n+Number(h.amount),0))}</strong>
                    </div>

                    <div className="tf-payment-stat">
                        <Clock3 size={23}/>
                        <small>Pending requests in history</small>
                        <strong>{history.filter(h=>[
                            'REQUESTED','APPROVED','PROCESSING'
                        ].includes(h.status)).length}</strong>
                    </div>
                </div>

                <fieldset disabled={busy} className="tf-payment-form">
                    <legend>Request a withdrawal</legend>

                    {!enabled && (
                        <div className="tf-payment-warning">
                            Withdrawals are not enabled for this wallet.
                        </div>
                    )}

                    {enabled && withdrawable<minimumWithdrawal && (
                        <div className="tf-payment-warning">
                            Your balance is below the minimum withdrawal amount.
                        </div>
                    )}

                    <div className="tf-form-grid">
                        <label>
                            Destination bank account
                            <select
                                value={recipient}
                                onChange={e=>T(e.target.value)}
                            >
                                <option value="">
                                    Select verified account
                                </option>
                                {recipients.map(r=>(
                                    <option key={r.id} value={r.id}>
                                        {r.bank_name} · ••••{r.account_last_four}
                                        {' · '}{r.account_name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Withdrawal amount
                            <div className="tf-amount-input">
                                <span>₦</span>
                                <input
                                    inputMode="decimal"
                                    value={amount}
                                    aria-invalid={!!amount&&!validAmount}
                                    placeholder="0.00"
                                    onChange={e=>M(e.target.value)}
                                />
                            </div>
                            {amount&&!validAmount && (
                                <small className="tf-validation" role="alert">
                                    {Number(amount)<minimumWithdrawal
                                        ? 'Minimum withdrawal is ₦50.00.'
                                        : Number(amount)>withdrawable
                                        ? 'Amount exceeds available balance.'
                                        : 'Enter a valid amount.'}
                                </small>
                            )}
                        </label>

                        <label>
                            Security PIN
                            <input
                                type="password"
                                inputMode="numeric"
                                autoComplete="off"
                                maxLength={6}
                                placeholder="Six-digit security PIN"
                                value={pin}
                                onChange={e=>P(e.target.value)}
                            />
                        </label>
                    </div>

                    <button
                        type="button"
                        className="tf-payment-primary"
                        disabled={!enabled||!recipient||!validPin||!validAmount}
                        onClick={()=>action(async()=>{
                            const payload={
                                recipient_id:Number(recipient),
                                amount
                            };
                            const key=JSON.stringify(payload);
                            const storageKey=`fta-withdrawal-${wallet.id}`;
                            let old=JSON.parse(
                                sessionStorage.getItem(storageKey)||'null'
                            );

                            if(old&&old.key!==key) throw Error(
                                'An earlier request is unresolved. Retry its original amount and recipient before making another request.'
                            );

                            if(!old){
                                old={key,id:crypto.randomUUID()};
                                sessionStorage.setItem(
                                    storageKey,JSON.stringify(old)
                                );
                            }

                            pending.current=old;

                            await post(base+'withdrawals/request/',{
                                ...payload,
                                request_id:old.id
                            });

                            sessionStorage.removeItem(storageKey);
                            pending.current=null;
                            M('');
                            Q('Withdrawal submitted. Eligible payments are processed automatically.');
                            await load();
                            onRefresh?.();
                        })}
                    >
                        <ArrowUpRight size={18}/>
                        {busy?'Please wait…':'Request withdrawal'}
                    </button>

                    <p className="tf-pin-note">
                        <LockKeyhole size={13}/>
                        Protected by your financial security PIN
                    </p>
                </fieldset>

                <section className="tf-history">
                    <div className="tf-payment-heading">
                        <div>
                            <span>TRANSACTION RECORDS</span>
                            <h3>Withdrawal history</h3>
                            <p>Track your previous withdrawal requests.</p>
                        </div>
                        <History size={25}/>
                    </div>

                    <div className="tf-history-filters">
                        {[
                            ['ALL','All transactions'],
                            ['SUCCESS','Successful'],
                            ['PENDING','Pending'],
                            ['FAILED','Failed'],
                            ['REVERSED','Reversed']
                        ].map(([key,label])=>(
                            <button
                                type="button"
                                key={key}
                                aria-pressed={filter===key}
                                className={filter===key?'active':''}
                                onClick={()=>setFilter(key)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="tf-history-list">
                        {filteredHistory.map(h=>(
                            <article
                                key={h.id}
                                className="tf-transaction"
                            >
                                <div className="tf-transaction-main">
                                    <div className={
                                        'tf-transaction-icon '+h.status.toLowerCase()
                                    }>
                                        {h.status==='SUCCESS'
                                            ? <CheckCircle2 size={22}/>
                                            : h.status==='FAILED'
                                            ? <AlertCircle size={22}/>
                                            : <ArrowUpRight size={22}/>}
                                    </div>

                                    <div className="tf-transaction-title">
                                        <strong>Bank withdrawal</strong>
                                        <small>
                                            {new Date(h.created_at)
                                                .toLocaleString('en-GB',{
                                                    day:'numeric',
                                                    month:'short',
                                                    year:'numeric',
                                                    hour:'2-digit',
                                                    minute:'2-digit'
                                                })}
                                        </small>
                                    </div>

                                    <div className="tf-transaction-value">
                                        <strong>{money(h.amount)}</strong>
                                        <span className={
                                            'tf-transaction-status '+h.status.toLowerCase()
                                        }>
                                            {statusLabels[h.status]||h.status}
                                        </span>
                                    </div>
                                </div>

                                <details className="tf-transaction-details">
                                    <summary>
                                        Transaction details
                                        <ChevronDown size={15}/>
                                    </summary>

                                    <div className="tf-detail-grid">
                                        <div>
                                            <small>Request ID</small>
                                            <strong>{h.id}</strong>
                                        </div>

                                        {h.transfer_fee!=null && (
                                            <div>
                                                <small>Transfer fee</small>
                                                <strong>{money(h.transfer_fee)}</strong>
                                            </div>
                                        )}

                                        {h.provider_reference && (
                                            <div>
                                                <small>Transfer reference</small>
                                                <strong>{h.provider_reference}</strong>
                                            </div>
                                        )}

                                        {h.completed_at && (
                                            <div>
                                                <small>Completed</small>
                                                <strong>{new Date(h.completed_at)
                                                    .toLocaleString('en-GB')}</strong>
                                            </div>
                                        )}
                                    </div>

                                    {['REQUESTED','APPROVED'].includes(h.status) && (
                                        <div className="tf-cancel-area">
                                            <label>
                                                Security PIN to cancel
                                                <input
                                                    type="password"
                                                    inputMode="numeric"
                                                    maxLength={6}
                                                    autoComplete="off"
                                                    value={pin}
                                                    onChange={e=>P(e.target.value)}
                                                />
                                            </label>

                                            <button
                                                type="button"
                                                className="tf-cancel-button"
                                                disabled={busy||!validPin}
                                                onClick={()=>action(async()=>{
                                                    await post(
                                                        base+`withdrawals/${h.id}/cancel/`,{}
                                                    );
                                                    Q('Withdrawal cancelled.');
                                                    await load();
                                                    onRefresh?.();
                                                })}
                                            >
                                                Cancel request
                                            </button>
                                        </div>
                                    )}
                                </details>
                            </article>
                        ))}

                        {!filteredHistory.length && (
                            <div className="tf-payment-empty">
                                <History size={32}/>
                                <strong>No matching transactions</strong>
                                <p>Your withdrawal records will appear here.</p>
                            </div>
                        )}
                    </div>
                </section>
            </>
        )}
    </div>
 );

 if(!supported)return <p>LIVE NGN wallet unavailable. USD bank withdrawals are not supported.</p>;
 return <div className="fta-withdrawal"><p role="status">{notice}</p>{error&&<p role="alert" className="fta-withdrawal-error">{error}</p>}
 {mode==='bank'? <><h3>Verified bank accounts</h3>{recipients.map(r=><p key={r.id}>{r.bank_name} · ••••{r.account_last_four} · {r.account_name}</p>)}<fieldset disabled={busy}><legend>Add a bank account</legend><label>Bank<select value={bank} onChange={e=>{S(e.target.value);N('')}}><option value="">Select bank</option>{banks.map(b=><option key={b.code} value={b.code}>{b.name}</option>)}</select></label><label>Account number<input inputMode="numeric" maxLength={10} value={account} onChange={e=>{A(e.target.value.replace(/\D/g,''));N('')}}/></label>{name&&<p>Verified account: <strong>{name}</strong></p>}<label>Security PIN<input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={e=>P(e.target.value)}/></label><button disabled={!bank||!/^\d{10}$/.test(account)||!validPin} onClick={()=>action(async()=>{const r=await post(base+'resolve/',{bank_code:bank,account_number:account});N(r.account_name)})}>Verify account</button><button disabled={!name||!validPin} onClick={()=>action(async()=>{await post(base+'recipients/',{bank_code:bank,account_number:account});A('');N('');await load();Q('Verified bank account saved.')})}>Save verified account</button></fieldset></>:<><h3>Request withdrawal</h3><p>Withdrawable balance: ₦{withdrawable.toFixed(2)}</p>
    <p>Minimum withdrawal: ₦{minimumWithdrawal.toFixed(2)}</p>
    {withdrawable<minimumWithdrawal&&
        <p>Your withdrawable balance is below the minimum withdrawal amount.</p>
    }{!enabled&&<p>Withdrawals are not enabled for this wallet.</p>}<fieldset disabled={busy}><legend>Withdrawal details</legend><label>Recipient<select value={recipient} onChange={e=>T(e.target.value)}><option value="">Select verified account</option>{recipients.map(r=><option key={r.id} value={r.id}>{r.bank_name} · ••••{r.account_last_four} · {r.account_name}</option>)}</select></label><label>Amount (NGN)<input inputMode="decimal"
        value={amount}
        aria-invalid={!!amount&&!validAmount}
        placeholder="Minimum ₦50.00"
        onChange={e=>M(e.target.value)}/>
        {amount&&!validAmount&&
            <small role="alert">
                {Number(amount)<minimumWithdrawal
                    ? 'Minimum withdrawal is ₦50.00.'
                    : Number(amount)>withdrawable
                    ? 'Amount exceeds your withdrawable balance.'
                    : 'Enter a valid amount with up to two decimal places.'}
            </small>
        }</label><label>Security PIN<input type="password" inputMode="numeric" autoComplete="off" maxLength={6} value={pin} onChange={e=>P(e.target.value)}/></label><button disabled={!enabled||!recipient||!validPin||!validAmount} onClick={()=>action(async()=>{const payload={recipient_id:Number(recipient),amount};const key=JSON.stringify(payload);const storageKey=`fta-withdrawal-${wallet.id}`;let old=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(old&&old.key!==key)throw Error('An earlier request is unresolved. Retry its original amount and recipient before making another request.');if(!old){old={key,id:crypto.randomUUID()};sessionStorage.setItem(storageKey,JSON.stringify(old))}pending.current=old;await post(base+'withdrawals/request/',{...payload,request_id:old.id});sessionStorage.removeItem(storageKey);pending.current=null;M('');Q('Withdrawal submitted. Eligible payments are processed automatically.');await load();onRefresh?.()})}>Request withdrawal</button></fieldset><h3>Withdrawal history</h3>{history.map(h=><div className="fta-withdrawal-row" key={h.id}><span>₦{h.amount} · {h.status} · {new Date(h.created_at).toLocaleString()}</span>{['REQUESTED','APPROVED'].includes(h.status)&&<button disabled={busy||!validPin} onClick={()=>action(async()=>{await post(base+`withdrawals/${h.id}/cancel/`,{});Q('Withdrawal cancelled.');await load();onRefresh?.()})}>Cancel request</button>}</div>)}</>}
 </div>
}
