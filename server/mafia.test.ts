import {describe,it,expect} from 'vitest';
import {createMafiaGame,advanceMafia,castMafiaVote,mafiaPublicState,submitNightAction} from './mafia';
const players=Array.from({length:6},(_,i)=>({id:String(i),name:'Player '+i}));
describe('Mafia game rules',()=>{
 it('requires 5 to 12 players',()=>{expect(()=>createMafiaGame(players.slice(0,4))).toThrow();expect(()=>createMafiaGame([...players,...players,...players])).toThrow();});
 it('hides secret roles from public state',()=>{const game=createMafiaGame(players);expect(mafiaPublicState(game).players.every(p=>!('role'in p))).toBe(true);});
 it('moves through night, discussion and voting',()=>{let game=createMafiaGame(players);game=advanceMafia(game);expect(game.phase).toBe('night');game=advanceMafia(game);expect(game.phase).toBe('discussion');game=advanceMafia(game);expect(game.phase).toBe('voting');});
 it('rejects invalid votes',()=>{const game=createMafiaGame(players);game.phase='voting';expect(()=>castMafiaVote(game,'0','0')).toThrow();});

 it('allows a doctor to protect the mafia target',()=>{const game=createMafiaGame(Array.from({length:7},(_,i)=>({id:String(i),name:'Player '+i})));game.phase='night';const mafia=game.players.find(p=>p.role==='mafia')!;const doctor=game.players.find(p=>p.role==='doctor')!;const target=game.players.find(p=>p.id!==mafia.id&&p.id!==doctor.id)!;submitNightAction(game,mafia.id,target.id);submitNightAction(game,doctor.id,target.id);advanceMafia(game);expect(target.alive).toBe(true);expect(game.phase).toBe('discussion');});
 it('does not expose hidden roles or night targets publicly',()=>{const game=createMafiaGame(players);game.phase='night';const mafia=game.players.find(p=>p.role==='mafia')!;submitNightAction(game,mafia.id,players.find(p=>p.id!==mafia.id)!.id);const view=mafiaPublicState(game) as any;expect(view.players.every((p:any)=>!('role'in p))).toBe(true);expect(view.nightActions).toBeUndefined();});
});
