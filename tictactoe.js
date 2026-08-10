(() => {
  const boardEl = document.getElementById('board');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayBody = document.getElementById('overlayBody');
  const winsEl = document.getElementById('wins');
  const lossesEl = document.getElementById('losses');
  const tiesEl = document.getElementById('ties');

  const WINS = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,2,4],[2,4,6]
  ];

  let cells, gameOver, level = 'medium';
  let tally = { wins:0, losses:0, ties:0 };

  function render(){
    boardEl.innerHTML = '';
    cells.forEach((mark, i) => {
      const btn = document.createElement('button');
      btn.className = 'ttt-cell';
      btn.dataset.mark = mark || '';
      btn.textContent = mark || '';
      btn.disabled = !!mark || gameOver;
      btn.setAttribute('aria-label', `Cell ${i+1}${mark ? ', ' + mark : ', empty'}`);
      btn.addEventListener('click', () => playerMove(i));
      boardEl.appendChild(btn);
    });
  }

  function winner(bd){
    for(const [a,b,c] of WINS){
      if(bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) return bd[a];
    }
    if(bd.every(c => c)) return 'tie';
    return null;
  }

  function playerMove(i){
    if(gameOver || cells[i]) return;
    cells[i] = 'X';
    render();
    const w = winner(cells);
    if(w){ return finish(w); }
    setTimeout(cpuMove, 350);
  }

  function cpuMove(){
    if(gameOver) return;
    let move;
    if(level === 'easy') move = randomMove();
    else if(level === 'medium') move = Math.random() < 0.6 ? bestMove() : randomMove();
    else move = bestMove();

    cells[move] = 'O';
    render();
    const w = winner(cells);
    if(w) finish(w);
  }

  function randomMove(){
    const open = cells.map((c,i)=>c?null:i).filter(i=>i!==null);
    return open[Math.floor(Math.random()*open.length)];
  }

  function bestMove(){
    let bestScore = -Infinity, move = null;
    cells.forEach((c,i) => {
      if(c) return;
      cells[i] = 'O';
      const s = minimax(cells, 0, false);
      cells[i] = null;
      if(s > bestScore){ bestScore = s; move = i; }
    });
    return move;
  }

  function minimax(bd, depth, isMax){
    const w = winner(bd);
    if(w === 'O') return 10 - depth;
    if(w === 'X') return depth - 10;
    if(w === 'tie') return 0;

    if(isMax){
      let best = -Infinity;
      bd.forEach((c,i) => {
        if(c) return;
        bd[i] = 'O';
        best = Math.max(best, minimax(bd, depth+1, false));
        bd[i] = null;
      });
      return best;
    } else {
      let best = Infinity;
      bd.forEach((c,i) => {
        if(c) return;
        bd[i] = 'X';
        best = Math.min(best, minimax(bd, depth+1, true));
        bd[i] = null;
      });
      return best;
    }
  }

  function finish(w){
    gameOver = true;
    render();
    if(w === 'X'){ tally.wins++; showOverlay('YOU WIN', 'Nice reads. Play again?'); }
    else if(w === 'O'){ tally.losses++; showOverlay('CPU WINS', 'It got you this time.'); }
    else { tally.ties++; showOverlay('TIE GAME', 'Nobody blinked first.'); }
    updateTally();
  }

  function updateTally(){
    winsEl.textContent = tally.wins;
    lossesEl.textContent = tally.losses;
    tiesEl.textContent = tally.ties;
  }

  function showOverlay(title, body){
    overlayTitle.textContent = title;
    overlayBody.textContent = body;
    overlay.classList.add('show');
  }
  function hideOverlay(){ overlay.classList.remove('show'); }

  function newRound(){
    cells = Array(9).fill(null);
    gameOver = false;
    hideOverlay();
    render();
  }

  document.querySelectorAll('.diff-row button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-row button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      level = btn.dataset.level;
      newRound();
    });
  });

  document.getElementById('resetBtn').addEventListener('click', newRound);
  document.getElementById('restartBtn').addEventListener('click', newRound);

  newRound();
})();
