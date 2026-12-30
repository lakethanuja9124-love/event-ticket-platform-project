import {useEffect,useState} from 'react';import {Link,useLocation,useParams} from 'react-router-dom';import {QRCodeSVG} from 'qrcode.react';import {CalendarDays,MapPin,Ticket as TicketIcon,ArrowLeft,Download,CheckCircle2} from 'lucide-react';import api from '../services/api';
export function MyTickets(){
  const [bookings,setBookings]=useState([]);
  const [loading,setLoading]=useState(true);
  const [cancelling,setCancelling]=useState('');
  useEffect(()=>{api.get('/bookings/mine').then(r=>setBookings(r.data.bookings)).finally(()=>setLoading(false))},[]);
  const cancel=async(booking)=>{
    if(!confirm(`Cancel ${booking.quantity} ticket(s) for ${booking.event?.title||'this event'}?`))return;
    setCancelling(booking._id);
    try{
      await api.patch(`/bookings/ticket/${booking.bookingCode}/cancel`);
      setBookings(items=>items.map(item=>item._id===booking._id?{...item,status:'cancelled'}:item));
    }catch(e){
      alert(e.response?.data?.message||'Could not cancel booking');
    }finally{setCancelling('')}
  };
  return <section className="container page-section">
    <div className="page-intro"><div className="eyebrow dark">YOUR EXPERIENCES</div><h1>My <em>tickets.</em></h1><p>All your bookings, together in one place.</p></div>
    {loading?<div className="page-loader">Loading tickets…</div>:!bookings.length?<div className="empty-state large"><TicketIcon/><h3>No tickets yet</h3><p>Your next great experience is waiting.</p><Link className="btn btn-primary" to="/events">Explore events</Link></div>:
    <div className="ticket-list">{bookings.map(b=><div className="ticket-row" key={b._id}>
      <div className="ticket-thumb" style={{backgroundImage:`url(${b.event?.image})`}}/>
      <div className="ticket-row-info"><span className={`status ${b.status}`}>{b.status}</span><h3>{b.event?.title||'Event'}</h3><p><CalendarDays size={14}/>{new Date(b.event?.startAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})} · <MapPin size={14}/>{b.event?.city}</p><small>{b.quantity} ticket(s) · {b.bookingCode}</small></div>
      <div className="ticket-row-action"><b>{b.total===0?'Free':`₹${b.total}`}</b><div className="ticket-actions"><Link className="btn btn-outline btn-sm" to={`/ticket/${b.bookingCode}`}>View ticket</Link>{b.status==='confirmed'&&new Date(b.event?.startAt)>new Date()&&<button className="btn btn-danger btn-sm" disabled={cancelling===b._id} onClick={()=>cancel(b)}>{cancelling===b._id?'Cancelling…':'Cancel'}</button>}</div></div>
    </div>)}</div>}
  </section>
}
export function TicketPage(){const {code}=useParams(),loc=useLocation();const [data,setData]=useState(null),[error,setError]=useState('');useEffect(()=>{api.get(`/bookings/ticket/${code}`).then(r=>setData(r.data)).catch(e=>setError(e.response?.data?.message||'Ticket unavailable'))},[code]);const download=()=>{const svg=document.querySelector('#ticket-qr svg');if(!svg)return;const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${code}-qr.svg`;a.click();URL.revokeObjectURL(url)};if(!data)return <div className="page-loader">{error||'Loading ticket…'}</div>;const {booking}=data;return <section className="container ticket-page"><Link to="/my-tickets" className="back-link"><ArrowLeft size={16}/> My tickets</Link><div className="ticket-success"><CheckCircle2/><span>BOOKING CONFIRMED</span><h1>You're on the <em>list.</em></h1><p>Keep this ticket handy. Show the QR code to the event organizer at entry.</p></div><div className="digital-ticket"><div className="digital-ticket-left"><div className="eyebrow dark">GATHERLY · ADMISSION PASS</div><h2>{booking.event.title}</h2><p className="ticket-code">BOOKING ID · {booking.bookingCode}</p><div className="ticket-facts"><div><small>DATE & TIME</small><b>{new Date(booking.event.startAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</b></div><div><small>VENUE</small><b>{booking.event.venue}, {booking.event.city}</b></div><div><small>ATTENDEES</small><b>{booking.quantity} ticket(s)</b></div><div><small>AMOUNT PAID</small><b>{booking.total===0?'Free':`₹${booking.total}`}</b></div></div><span className="status confirmed">{booking.status}</span></div><div className="digital-ticket-qr"><div id="ticket-qr"><QRCodeSVG value={JSON.stringify({bookingCode:booking.bookingCode,eventId:booking.event._id,quantity:booking.quantity})} size={176} level="H" includeMargin/></div><b>Scan at the entrance</b><small>Unique ticket QR · Keep it private</small><button className="btn btn-outline btn-sm" onClick={download}><Download size={15}/> Download QR</button></div></div><p className="secure-note centered">This is a demo ticketing system. Payment is simulated; no real payment was collected.</p></section>}
