import {describe,it,expect} from 'vitest';
import {createMafiaGame,advanceMafia,castMafiaVote,mafiaPublicState} from './mafia';
const players=Array.from({length:6},(_,i)=>({id:String(i),name:'Player '+i}));
describe('Mafia game rules',()=>{
 it('requires 5 to 12 players',()=>{expect(()=>createMafiaGame(players.slice(0,4))).toThrow();expect(()=>createMafiaGame([...players,...players,...players])).toThrow();});
 it('hides secret roles from public state',()=>{const game=createMafiaGame(players);expect(mafiaPublicState(game).players.every(p=>!('role'in p))).toBe(true);});
 it('moves through night, discussion and voting',()=>{let game=createMafiaGame(players);game=advanceMafia(game);expect(game.phase).toBe('night');game=advanceMafia(game);expect(game.phase).toBe('discussion');game=advanceMafia(game);expect(game.phase).toBe('voting');});
 it('rejects invalid votes',()=>{const game=createMafiaGame(players);game.phase='voting';expect(()=>castMafiaVote(game,'0','0')).toThrow();});
});
