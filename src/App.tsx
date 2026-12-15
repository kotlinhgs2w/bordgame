import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Bot, ChevronDown, CircleHelp, Crown, Gamepad2, Grid2X2, Menu, Search, ShieldCheck, Sparkles, Trophy, Users, X as XIcon } from 'lucide-react';
import { chooseBotMove, getWinner, type Board, type Mark } from './games/tic-tac-toe';
import SocialHub from './SocialHub';

type Game = { id: string; name: string; category: string; players: string; description: string; tag: string; tone: string };
const games: Game[] = [
  { id: 'mafia', name: 'Мафия', category: 'Социальные', players: '5–12 игроков', description: 'Убедите город в своей правоте. Найдите тех, кто скрывается в тени.', tag: 'Онлайн-комната', tone: 'violet' },
  { id: 'chess', name: 'Шахматы', category: 'Стратегии', players: '2 игрока', description: 'Классическая стратегия, где каждый ход меняет всё.', tag: 'Онлайн-комната', tone: 'blue' },
  { id: 'tic-tac-toe', name: 'Крестики-нолики', category: 'На двоих', players: '1–2 игрока', description: 'Короткая партия, большая битва умов. Сыграй против бота.', tag: 'Можно играть', tone: 'cyan' },
  { id: 'connect-four', name: 'Четыре в ряд', category: 'Логические', players: '2 игрока', description: 'Собери линию раньше соперника и контролируй поле.', tag: 'Скоро', tone: 'orange' },
  { id: 'reversi', name: 'Реверси', category: 'Стратегии', players: '2 игрока', description: 'Переворачивай фишки и меняй баланс сил на доске.', tag: 'Скоро', tone: 'green' },
  { id: 'battleship', name: 'Морской бой', category: 'Для компании', players: '2 игрока', description: 'Проверь интуицию и найди флот соперника.', tag: 'Скоро', tone: 'pink' },
];
const categories = ['Все игры', 'Социальные', 'Логические', 'Стратегии', 'Карточные', 'Для компании', 'На двоих'];

function TicTacToe() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [turn, setTurn] = useState<Mark>('X');
  const [thinking, setThinking] = useState(false);
  const result = getWinner(board);

  useEffect(() => {
    if (turn !== 'O' || result) return;
    setThinking(true);
    const timer = window.setTimeout(() => {
      const move = chooseBotMove(board);
      if (move !== null) setBoard((current) => current.map((cell, index) => index === move ? 'O' : cell));
      setTurn('X');
      setThinking(false);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [turn, board, result]);

  function play(index: number) {
    if (board[index] || result || turn !== 'X') return;
    setBoard((current) => current.map((cell, i) => i === index ? 'X' : cell));
    setTurn('O');
  }
  function reset() { setBoard(Array(9).fill(null)); setTurn('X'); setThinking(false); }
  const status = result === 'X' ? 'Ты победил!' : result === 'O' ? 'Бот победил' : result === 'draw' ? 'Ничья' : thinking ? 'Бот думает…' : 'Твой ход';
  return <section className="game-panel" id="play">
    <div className="game-panel-head"><div><span className="eyebrow">БЫСТРАЯ ПАРТИЯ · ПРОТИВ БОТА</span><h2>Крестики-нолики</h2></div><span className="live-dot">Локальная игра</span></div>
    <div className="game-content">
      <div className="board" role="grid" aria-label="Игровое поле крестики-нолики">
        {board.map((cell, index) => <button key={index} className={`cell ${cell ? `cell-${cell.toLowerCase()}` : ''}`} onClick={() => play(index)} disabled={!!cell || !!result || turn !== 'X'} aria-label={`Клетка ${index + 1}: ${cell ?? 'пусто'}`}>{cell}</button>)}
      </div>
      <div className="game-info">
        <div className="turn-card"><span className="eyebrow">СОСТОЯНИЕ МАТЧА</span><strong>{status}</strong><p>{result ? 'Хорошая партия. Сыграем ещё?' : 'Ты играешь за X. Бот играет за O.'}</p></div>
        <div className="player-row"><span className="player-avatar human">X</span><div><b>Ты</b><small>Игрок · первый ход</small></div><span className="player-mark">X</span></div>
        <div className="player-row"><span className="player-avatar robot"><Bot size={19}/></span><div><b>Universe Bot</b><small>Минимакс · без внешнего AI</small></div><span className="player-mark bot-mark">O</span></div>
        <button className="primary-button full" onClick={reset}>Новая партия <ArrowUpRight size={17}/></button>
        <p className="fine-print"><ShieldCheck size={14}/> Правила и ходы проверяются локальным игровым модулем.</p>
      </div>
    </div>
  </section>;
}

export default function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все игры');
  const [activeGame, setActiveGame] = useState('tic-tac-toe');
  const [mobileOpen, setMobileOpen] = useState(false);
  const filtered = useMemo(() => games.filter((game) => (category === 'Все игры' || game.category === category) && (game.name.toLowerCase().includes(query.toLowerCase()) || game.description.toLowerCase().includes(query.toLowerCase()))), [category, query]);
  return <div className="app-shell">
    <header className="topbar"><a className="brand" href="#" aria-label="BOARDGAMES UNIVERSE"><span className="brand-mark"><Grid2X2 size={20}/></span><span>BOARDGAMES<span className="brand-light"> UNIVERSE</span></span></a>
      <nav className={mobileOpen ? 'nav nav-open' : 'nav'}><a className="nav-active" href="#catalog" onClick={() => setMobileOpen(false)}>Игры</a><a href="#play" onClick={() => setMobileOpen(false)}>Быстрая игра</a><a href="#about" onClick={() => setMobileOpen(false)}>О проекте</a></nav>
      <div className="top-actions"><span className="free-pill"><Sparkles size={13}/> Всегда бесплатно</span><button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Открыть меню">{mobileOpen ? <XIcon/> : <Menu/>}</button><button className="profile-button" onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}><span className="profile-avatar">G</span><span>Гость</span><ChevronDown size={14}/></button></div>
    </header>
    <main>
      <section className="hero">
        <div className="hero-copy"><div className="hero-kicker"><span className="kicker-line"/> ТВОЯ ВСЕЛЕННАЯ ИГР</div><h1>Большие игры.<br/><span>Большие моменты.</span></h1><p>Собирай друзей, бросай вызов стратегиям и открывай новые настольные миры. Играй бесплатно — просто ради удовольствия.</p><div className="hero-actions"><a className="primary-button" href="#catalog">Исследовать игры <ArrowUpRight size={17}/></a><a className="secondary-button" href="#play"><Gamepad2 size={17}/> Играть сейчас</a></div><div className="hero-footnote"><span><ShieldCheck size={15}/> Бесплатно и без подписок</span><span><Users size={15}/> С друзьями или против бота</span></div></div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-glow"/><div className="floating-tile tile-chess">♞</div><div className="floating-tile tile-cards">✦</div><div className="floating-tile tile-dice">⚄</div><div className="universe-core"><div className="core-grid"><span>✕</span><span>○</span><span>◇</span><span>♜</span></div><div className="core-caption">PLAY YOUR WAY</div></div><div className="art-label"><span className="live-dot"/> GAME ON</div></div>
      </section>
      <section className="stats-strip"><div><strong>50</strong><span>игр в планах</span></div><div><strong>∞</strong><span>способов играть</span></div><div><strong>0 ₽</strong><span>стоимость участия</span></div><div className="stats-note"><span className="status-dot"/> Проект активно развивается</div></section>
      <section className="catalog-section" id="catalog"><div className="section-heading"><div><span className="eyebrow">ВЫБИРАЙ СВОЁ ПРИКЛЮЧЕНИЕ</span><h2>Игровая коллекция<span className="heading-dot">.</span></h2><p>От быстрых дуэлей до больших стратегий — найди игру под настроение.</p></div><div className="catalog-search"><Search size={17}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Найти игру..." aria-label="Поиск игр"/></div></div>
        <div className="category-list">{categories.map((item) => <button key={item} className={category === item ? 'category-chip selected' : 'category-chip'} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <div className="game-grid">{filtered.map((game) => <article key={game.id} className={`game-card tone-${game.tone}`}><div className="card-art"><div className="art-symbol">{game.id === 'chess' ? '♞' : game.id === 'tic-tac-toe' ? '×○' : game.id === 'mafia' ? '◈' : game.id === 'connect-four' ? '●' : game.id === 'reversi' ? '◉' : '⌁'}</div><span className={['tic-tac-toe','chess','mafia'].includes(game.id) ? 'game-status ready' : 'game-status'}>{game.tag}</span></div><div className="card-body"><div className="card-meta"><span>{game.category}</span><span>{game.players}</span></div><h3>{game.name}</h3><p>{game.description}</p><button className={['tic-tac-toe','chess','mafia'].includes(game.id) ? 'card-link available' : 'card-link'} onClick={() => { if (game.id === 'tic-tac-toe') { setActiveGame(game.id); document.getElementById('play')?.scrollIntoView({ behavior: 'smooth' }); } else if (game.id==='chess'||game.id==='mafia') document.getElementById('account')?.scrollIntoView({behavior:'smooth'}); }}>{game.id === 'tic-tac-toe' ? 'Играть сейчас' : game.id==='chess'||game.id==='mafia' ? 'Создать комнату' : 'В планах'} <ArrowUpRight size={16}/></button></div></article>)}</div>
        {filtered.length === 0 && <div className="empty-state"><CircleHelp size={28}/><b>Ничего не найдено</b><span>Попробуй изменить запрос или категорию.</span></div>}
      </section>
      <SocialHub/>\n      {activeGame === 'tic-tac-toe' && <TicTacToe/>}
      <section className="about-section" id="about"><div className="about-icon"><Crown size={24}/></div><div><span className="eyebrow">СОЗДАНО ДЛЯ ИГРОКОВ</span><h2>Игра объединяет.</h2><p>BOARDGAMES UNIVERSE — независимый проект, который растёт шаг за шагом. Никаких платных игровых функций: только игры, друзья и честное соревнование.</p></div><div className="about-badge"><Trophy size={18}/><span>Твой следующий<br/>любимый матч</span></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Grid2X2 size={17}/></span> BOARDGAMES UNIVERSE</a><span>Сделано с любовью к настольным играм.</span><span>© 2026 · Бесплатно для всех</span></footer>
  </div>;
}
