export type MafiaRole='mafia'|'doctor'|'detective'|'citizen';
export type MafiaPhase='lobby'|'night'|'discussion'|'voting'|'finished';
export interface MafiaPlayer{id:string;name:string;role:MafiaRole;alive:boolean}
export interface MafiaGame{phase:MafiaPhase;players:MafiaPlayer[];round:number;votes:Record<string,string>;nightActions:{mafiaTarget?:string;doctorTarget?:string;detectiveTarget?:string};detectiveResults:Record<string,string>;winner:'town'|'mafia'|null;log:string[]}
export function createMafiaGame(input:{id:string;name:string}[]):MafiaGame{
 if(input.length<5||input.length>12)throw new Error('Для мафии нужно от 5 до 12 игроков.');
 const roles:MafiaRole[]=['mafia','mafia',...(input.length>=7?['doctor' as const]:[]),...(input.length>=8?['detective' as const]:[])];
 while(roles.length<input.length)roles.push('citizen');
 for(let i=roles.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[roles[i],roles[j]]=[roles[j],roles[i]];}
 return{phase:'lobby',players:input.map((p,i)=>({...p,role:roles[i],alive:true})),round:0,votes:{},nightActions:{},detectiveResults:{},winner:null,log:['Игра создана. Роли распределены.']};
}
export function mafiaPublicState(game:MafiaGame){return{phase:game.phase,players:game.players.map(({role,...p})=>p),round:game.round,winner:game.winner,log:game.log}}
export function submitNightAction(game:MafiaGame,actor:string,target:string):MafiaGame{
 if(game.phase!=='night')throw new Error('Сейчас не ночь.');
 const player=game.players.find(p=>p.id===actor),victim=game.players.find(p=>p.id===target);
 if(!player?.alive||!victim?.alive)throw new Error('Игрок недоступен.');
 if(player.role==='mafia')game.nightActions.mafiaTarget=target;
 else if(player.role==='doctor')game.nightActions.doctorTarget=target;
 else if(player.role==='detective')game.nightActions.detectiveTarget=target;
 else throw new Error('У этой роли нет ночного действия.');
 return game;
}
export function castMafiaVote(game:MafiaGame,voter:string,target:string):MafiaGame{
 if(game.phase!=='voting')throw new Error('Сейчас голосование недоступно.');
 const a=game.players.find(p=>p.id===voter),b=game.players.find(p=>p.id===target);
 if(!a?.alive||!b?.alive||voter===target)throw new Error('Недопустимый голос.');
 game.votes[voter]=target;return game;
}
function checkWinner(game:MafiaGame){const alive=game.players.filter(p=>p.alive),mafia=alive.filter(p=>p.role==='mafia').length;if(!mafia){game.winner='town';game.phase='finished'}else if(mafia>=alive.length-mafia){game.winner='mafia';game.phase='finished'}}
export function advanceMafia(game:MafiaGame):MafiaGame{
 if(game.phase==='lobby'){game.phase='night';game.round=1;game.votes={};}
 else if(game.phase==='night'){
  const target=game.nightActions.mafiaTarget;
  if(target&&target!==game.nightActions.doctorTarget){const p=game.players.find(x=>x.id===target);if(p?.alive){p.alive=false;game.log.push(p.name+' выбыл из игры.')}}else if(target)game.log.push('Ночное нападение предотвращено.');
  const detective=game.players.find(p=>p.role==='detective'&&p.alive),checked=game.nightActions.detectiveTarget?game.players.find(p=>p.id===game.nightActions.detectiveTarget):undefined;
  if(detective&&checked)game.detectiveResults[detective.id]=checked.role==='mafia'?'mafia':'not-mafia';
  game.nightActions={};checkWinner(game);if(!game.winner)game.phase='discussion';
 }
 else if(game.phase==='discussion'){game.phase='voting';game.votes={};}
 else if(game.phase==='voting'){
  const counts=new Map<string,number>();Object.values(game.votes).forEach(id=>counts.set(id,(counts.get(id)||0)+1));
  const top=[...counts].sort((a,b)=>b[1]-a[1]);const out=top.length&&top[0][1]>(top[1]?.[1]??0)?top[0][0]:null;
  if(out){const p=game.players.find(x=>x.id===out);if(p?.alive){p.alive=false;game.log.push(p.name+' покидает игру.')}}else game.log.push('Голосование завершилось ничьей.');
  checkWinner(game);if(!game.winner){game.phase='night';game.round++}game.votes={};
 }
 return game;
}
