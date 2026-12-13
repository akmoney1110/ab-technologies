import {useEffect,useState} from 'react';
import {financeRequest} from '../finance/financeApi';
import './announcements.css';
export default function DashboardAnnouncements(){const [rows,R]=useState([]),[error,E]=useState('');useEffect(()=>{let active=true;financeRequest('announcements/?location=DASHBOARD').then(d=>{if(active)R(d)}).catch(e=>{if(active)E(e.message)});return()=>{active=false}},[]);if(!rows.length&&!error)return null;return <section className="fta-ann"><h2>Office of the Director</h2>{error&&<p role="alert">{error}</p>}{rows.map(a=><article key={a.id}><small>{a.priority}</small><h3>{a.title}</h3><p style={{whiteSpace:'pre-wrap'}}>{a.message}</p></article>)}</section>}
