export type MafiaRole='mafia'|'doctor'|'detective'|'citizen';
export type MafiaPhase='lobby'|'night'|'discussion'|'voting'|'finished';
export interface MafiaPlayer{id:string;name:string;role:MafiaRole;alive:boolean}
export interface MafiaGame{phase:MafiaPhase;players:MafiaPlayer[];round:number;votes:Record<string,string>;winner:'town'|'mafia'|null;log:string[]}
export function createMafiaGame(input:{id:string;name:string}[]):MafiaGame{
 if(input.length<5||input.length>12)throw new Error('Для мафии нужно от 5 до 12 игроков.');
 const roles:MafiaRole[]=['mafia','mafia',...(input.length>=7?['doctor' as const]:[]),...(input.length>=8?['detective' as const]:[])];
 while(roles.length<input.length)roles.push('citizen');
 for(let i=roles.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[roles[i],roles[j]]=[roles[j],roles[i]];}
 return{phase:'lobby',players:input.map((p,i)=>({...p,role:roles[i],alive:true})),round:0,votes:{},winner:null,log:['Игра создана. Роли распределены.']};
}
export function mafiaPublicState(game:MafiaGame){return{...game,players:game.players.map(({role,...p})=>p)}}
export function castMafiaVote(game:MafiaGame,voter:string,target:string):MafiaGame{
 if(game.phase!=='voting')throw new Error('Сейчас голосование недоступно.');
 const a=game.players.find(p=>p.id===voter),b=game.players.find(p=>p.id===target);
 if(!a?.alive||!b?.alive||voter===target)throw new Error('Недопустимый голос.');
 game.votes[voter]=target;return game;
}
export function advanceMafia(game:MafiaGame):MafiaGame{
 if(game.phase==='lobby'){game.phase='night';game.round=1;game.votes={};}
 else if(game.phase==='night'){game.phase='discussion';game.votes={};}
 else if(game.phase==='discussion'){game.phase='voting';game.votes={};}
 else if(game.phase==='voting'){
  const counts=new Map<string,number>();Object.values(game.votes).forEach(id=>counts.set(id,(counts.get(id)||0)+1));
  const top=[...counts].sort((a,b)=>b[1]-a[1]);const out=top.length&&top[0][1]>(top[1]?.[1]??0)?top[0][0]:null;
  if(out){const p=game.players.find(x=>x.id===out);if(p)p.alive=false;game.log.push(p?p.name+' покидает игру.':'Ничья голосов.');}
  const alive=game.players.filter(p=>p.alive),mafia=alive.filter(p=>p.role==='mafia').length;
  if(!mafia){game.winner='town';game.phase='finished'}else if(mafia>=alive.length-mafia){game.winner='mafia';game.phase='finished'}else{game.phase='night';game.round++}
  game.votes={};
 }
 return game;
}
