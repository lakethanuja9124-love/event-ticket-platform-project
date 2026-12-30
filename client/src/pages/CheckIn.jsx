import {useState} from 'react';
import {QrCode,CheckCircle2} from 'lucide-react';
import api from '../services/api';

export default function CheckIn(){
  const [code,setCode]=useState('');
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState(null);
  const [error,setError]=useState('');

  const submit=async(e)=>{
    e.preventDefault();
    setBusy(true);setError('');setResult(null);
    try{
      const {data}=await api.patch(`/bookings/ticket/${code.trim().toUpperCase()}/checkin`);
      setResult(data);
    }catch(e){
      setError(e.response?.data?.message||'Could not check in ticket');
    }finally{setBusy(false)}
  };

  return <section className="container page-section">
    <div className="page-intro">
      <div className="eyebrow dark">ORGANIZER TOOLS</div>
      <h1>Ticket <em>check-in.</em></h1>
      <p>Enter the booking code shown on an attendee's digital ticket.</p>
    </div>
    <div className="auth-card centered">
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Booking code</span>
          <input value={code} onChange={e=>setCode(e.target.value)} required placeholder="GTHR-XXXXXX" />
        </label>
        {error&&<div className="form-error">{error}</div>}
        {result&&<div className="checkin-success"><CheckCircle2/><b>{result.message}</b></div>}
        <button className="btn btn-primary btn-block" disabled={busy}>
          <QrCode size={17}/>{busy?'Checking in…':'Check in ticket'}
        </button>
      </form>
    </div>
  </section>
}
