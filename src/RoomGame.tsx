import {useEffect,useMemo,useState} from 'react';
import {Chess} from 'chess.js';
import {api} from './lib/api';
import {connectRealtime} from './lib/realtime';
type Room={id:string;code:string;game:string;isHost:boolean};
const pieces:Record<string,string>={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
export default function RoomGame({room,onClose}:{room:Room;onClose:()=>void}){
 const [state,setState]=useState<any>(null),[role,setRole]=useState(''),[seat,setSeat]=useState(0),[selected,setSelected]=useState(''),[notice,setNotice]=useState('Подключение…');
 const [loading,setLoading]=useState(false);
 async function refresh(){try{const [g,r]=await Promise.all([api<any>('/rooms/'+room.id+'/game'),api<any>('/rooms/'+room.id)]);setState(g.state);setRole(g.myRole||'');setSeat(r.members.find((m:any)=>m.id===JSON.parse(localStorage.getItem('bgu_user')||'{}').id)?.seat??0);setNotice('')}catch(e){setNotice(e instanceof Error?e.message:'Не удалось загрузить игру.')}}
 useEffect(()=>{refresh();const s=connectRealtime();s.emit('room:join',room.id);s.on('game:state',(next:any)=>setState(next));return()=>s.disconnect()},[room.id]);
 async function start(){setLoading(true);try{await api('/rooms/'+room.id+'/start',{method:'POST'});await refresh()}catch(e){setNotice(e instanceof Error?e.message:'Не удалось начать игру.')}finally{setLoading(false)}}
 async function move(position:number){try{const x=await api<any>('/rooms/'+room.id+'/move',{method:'POST',body:JSON.stringify({position})});setState(x.state)}catch(e){setNotice(e instanceof Error?e.message:'Ход отклонён.')}}
 async function chessMove(from:string,to:string){try{const x=await api<any>('/rooms/'+room.id+'/move',{method:'POST',body:JSON.stringify({from,to,promotion:'q'})});setState(x.state);setSelected('')}catch(e){setNotice(e instanceof Error?e.message:'Ход отклонён.')}}
 const chess=useMemo(()=>{if(room.game!=='chess'||!state?.fen)return null;try{return new Chess(state.fen)}catch{return null}},[room.game,state?.fen]);
 const chessSquares=useMemo(()=>{if(!chess)return[];return chess.board().flatMap((rank,r)=>rank.map((p,f)=>({square:'abcdefgh'[f]+(8-r),piece:p?pieces[(p.color==='w'?'w':'b')+p.type]:''})))},[chess]);
 async function mafiaAction(path:string,body?:any){try{const x=await api<any>('/rooms/'+room.id+'/mafia/'+path,{method:'POST',body:JSON.stringify(body||{})});if(x.state)setState(x.state);await refresh()}catch(e){setNotice(e instanceof Error?e.message:'Действие недоступно.')}}
 const title=room.game==='tic-tac-toe'?'Крестики-нолики':room.game==='chess'?'Шахматы':'Мафия';
 return <section className="game-panel room-game"><div className="game-panel-head"><div><span className="eyebrow">ОНЛАЙН-КОМНАТА · {room.code}</span><h2>{title}</h2></div><button className="secondary-button" onClick={onClose}>Закрыть</button></div>
 {!state&&<p className="fine-print">{notice}</p>}
 {state&&room.game==='tic-tac-toe'&&<><p>{state.winner==='X'?'Победили крестики':state.winner==='O'?'Победили нолики':state.winner==='draw'?'Ничья':state.turn===seat?'Твой ход':'Ход соперника'}</p><div className="board">{state.board.map((cell:string|null,i:number)=><button key={i} className={'cell '+(cell?'cell-'+cell.toLowerCase():'')} disabled={!!cell||!!state.winner||state.turn!==seat} onClick={()=>move(i)}>{cell}</button>)}</div></>}
 {state&&room.game==='chess'&&<><p>{state.status==='checkmate'?'Мат':state.status==='draw'?'Ничья':chess?.turn()===(seat===0?'w':'b')?'Твой ход':'Ход соперника'}</p><div className="chess-board">{chessSquares.map((sq:any)=>{const own=chess?.get(sq.square as any)?.color===(seat===0?'w':'b');const legal=selected?chess?.moves({square:selected as any,verbose:true}).some((m:any)=>m.to===sq.square):false;return <button key={sq.square} className={'chess-square '+((Number(sq.square[1])+sq.square.charCodeAt(0))%2?'dark':'light')+(selected===sq.square?' selected':'')+(legal?' legal':'')} onClick={()=>{if(selected&&legal)chessMove(selected,sq.square);else if(own)setSelected(sq.square);else setSelected('')}}>{sq.piece}</button>})}</div><p className="fine-print">Ходы проверяются сервером. Превращение пешки по умолчанию — в ферзя.</p></>}
 {state&&room.game==='mafia'&&<><p>Фаза: <b>{state.phase}</b> · Раунд {state.round}</p><p>Твоя роль: <b>{role||'не назначена'}</b></p><div className="mafia-players">{state.players?.map((p:any)=><div className="social-person" key={p.id}><span>{p.name} {p.alive?'':'(выбыл)'}</span>{state.phase==='voting'&&p.alive&&p.id!==JSON.parse(localStorage.getItem('bgu_user')||'{}').id&&<button className="secondary-button" onClick={()=>mafiaAction('vote',{target:p.id})}>Голосовать</button>}</div>)}</div>{room.isHost&&state.phase!=='finished'&&<button className="primary-button" onClick={()=>mafiaAction('advance')}>Следующая фаза</button>}<p className="fine-print">Ночная фаза и действия ролей будут подключены следующим этапом; сейчас доступны распределение ролей, обсуждение и голосование.</p></>}
 {state&&room.game==='tic-tac-toe'&&room.isHost&&<button className="secondary-button" onClick={start}>Перезапустить матч</button>}
 {notice&&<p className="fine-print">{notice}</p>}
 </section>;
}
