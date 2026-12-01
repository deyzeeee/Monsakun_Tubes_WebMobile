'use strict';
// Bank soal: 6 kartu pilihan (3 distractor + 3 kartu pembentuk cerita).
// acceptedOrders berisi urutan indeks kartu yang sah. allowReverse hanya aktif
// bila urutan terbalik memang tetap masuk akal untuk soal tersebut.
const questions = [
  { prompt: '7 − 3 = ?', cards: ['Andi sekarang punya 4 apel.', 'Budi meminta 3 apel.', 'Andi punya 7 apel.', 'Andi membeli 3 apel lagi.', 'Andi punya 10 apel.', 'Andi membagikan semua apel.'], acceptedOrders: [[2,1,0]], allowReverse:false },
  { prompt: '5 + 2 = ?', cards: ['Siti memiliki 7 bunga.', 'Siti memetik 5 bunga.', 'Siti menemukan 2 bunga lagi.', 'Siti memberikan 2 bunga.', 'Siti memiliki 3 bunga.', 'Ada 5 bunga di taman.'], acceptedOrders: [[1,2,0]], allowReverse:false },
  { prompt: '9 − 4 = ?', cards: ['Ada 9 ikan di kolam.', 'Tersisa 5 ikan di kolam.', '4 ikan berenang pergi.', 'Ada 4 ikan datang.', 'Tersisa 13 ikan.', 'Kolam itu kosong.'], acceptedOrders: [[0,2,1]], allowReverse:false },
  { prompt: '3 + 4 = ?', cards: ['Raka mendapat 4 kelereng lagi.', 'Raka memiliki 3 kelereng.', 'Raka kini punya 7 kelereng.', 'Raka kehilangan 4 kelereng.', 'Raka punya 1 kelereng.', 'Raka memiliki 4 kelereng.'], acceptedOrders: [[1,0,2]], allowReverse:false },
  { prompt: '2 + 2 = ?', cards: ['A sekarang punya 4 kelereng.', 'A punya 2 kelereng.', 'B memberi A 2 kelereng.', 'A membeli 2 kelereng.', 'A memberikan 2 kelereng kepada B.', 'A punya 6 kelereng.'], acceptedOrders: [[1,2,0],[1,3,0]], allowReverse:false }
];
const $ = (id) => document.getElementById(id);
const welcome = $('welcome-screen'), quiz = $('quiz-screen'), result = $('result-screen');
let student = '', questionIndex = 0, score = 0, correctCount = 0, order = [], slotCards = [], selectedCard = null, startTime = 0, questionReview = [], pendingCorrect = false;
function shuffle(array) { const copy=[...array];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy; }
function showScreen(screen){[welcome,quiz,result].forEach(s=>s.classList.add('hidden'));screen.classList.remove('hidden');}
function nameKey(name){return name.trim().toLocaleLowerCase('id-ID');}
function startGame(name){student=name.trim();if(!student)return;const played=JSON.parse(localStorage.getItem('monsakunPlayed')||'{}');if(played[nameKey(student)]){alert('Nama ini sudah pernah mengikuti permainan di perangkat ini. Coba gunakan nama yang belum bermain.');return;}questionIndex=0;score=0;correctCount=0;questionReview=[];startTime=Date.now();$('student-display').textContent=student;showScreen(quiz);renderQuestion();}
function renderQuestion(){const q=questions[questionIndex];order=shuffle(q.cards.map((_,i)=>i));slotCards=Array(3).fill(null);selectedCard=null;$('question-counter').textContent=`Soal ${questionIndex+1} dari ${questions.length}`;$('progress-percent').textContent=`${Math.round((questionIndex+1)/questions.length*100)}%`;$('progress-bar').style.width=`${(questionIndex+1)/questions.length*100}%`;$('score-display').textContent=`⭐ ${score} poin`;$('question-title').textContent=q.prompt;$('answer-slots').innerHTML='';for(let i=0;i<3;i++){const slot=document.createElement('div');slot.className='answer-slot';slot.dataset.slot=i;slot.innerHTML=`<span class="slot-number">${i+1}</span><span class="slot-text">${['Langkah pertama','Langkah kedua','Langkah ketiga'][i]}</span>`;slot.addEventListener('dragover',e=>{e.preventDefault();slot.classList.add('drag-over')});slot.addEventListener('dragleave',()=>slot.classList.remove('drag-over'));slot.addEventListener('drop',e=>{e.preventDefault();slot.classList.remove('drag-over');placeCard(Number(e.dataTransfer.getData('text/plain')),i)});slot.addEventListener('click',()=>{if(selectedCard!==null)placeCard(selectedCard,i)});$('answer-slots').append(slot);}renderCards();$('check-answer').disabled=true;}
function renderCards(){
  const holder=$('story-cards');holder.innerHTML='';
  // Tray always keeps all card positions: a used card becomes an empty placeholder.
  order.forEach(cardId=>{
    const card=document.createElement('div');
    card.className='story-card'+(selectedCard===cardId?' selected':'');
    card.dataset.card=cardId;
    if(slotCards.includes(cardId)){
      card.classList.add('card-placeholder');
      card.textContent='Kartu digunakan';
      card.setAttribute('aria-label','Kartu ini sedang digunakan pada kolom jawaban');
      card.draggable=false;
    }else{
      card.textContent=questions[questionIndex].cards[cardId];
      card.draggable=true;
      card.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',String(cardId)));
      card.addEventListener('click',()=>{selectedCard=selectedCard===cardId?null:cardId;renderCards();});
    }
    holder.append(card);
  });
  holder.ondragover=e=>e.preventDefault();
  holder.ondrop=e=>{e.preventDefault();const data=e.dataTransfer.getData('text/plain');if(data.startsWith('slot:'))removeFromSlot(Number(data.slice(5)));};
  slotCards.forEach((cardId,slotIndex)=>{
    const slot=$('answer-slots').children[slotIndex];
    slot.classList.toggle('filled',cardId!==null);
    slot.querySelector('.slot-text').textContent=cardId===null?['Langkah pertama','Langkah kedua','Langkah ketiga'][slotIndex]:questions[questionIndex].cards[cardId];
    slot.dataset.card=cardId===null?'':cardId;
    slot.draggable=cardId!==null;
    slot.ondragstart=e=>{if(slotCards[slotIndex]!==null)e.dataTransfer.setData('text/plain',`slot:${slotIndex}`);};
    slot.ondragover=e=>e.preventDefault();
    slot.ondrop=e=>{e.preventDefault();const data=e.dataTransfer.getData('text/plain');if(data.startsWith('slot:'))moveSlotCard(Number(data.slice(5)),slotIndex);else placeCard(Number(data),slotIndex);};
    slot.onclick=()=>{if(selectedCard!==null)placeCard(selectedCard,slotIndex);else if(cardId!==null)removeFromSlot(slotIndex);};
  });
  $('check-answer').disabled=slotCards.some(v=>v===null);
}
function moveSlotCard(from,to){if(from===to)return;const id=slotCards[from];if(id===null)return;slotCards[from]=slotCards[to];slotCards[to]=id;selectedCard=null;renderCards();}
function placeCard(cardId,slotIndex){const old=slotCards.indexOf(cardId);if(old===slotIndex)return;if(old!==-1)slotCards[old]=null;slotCards[slotIndex]=cardId;selectedCard=null;renderCards();}
function removeFromSlot(index){slotCards[index]=null;selectedCard=null;renderCards();}
function resetQuestion(){slotCards=Array(3).fill(null);order=shuffle(questions[questionIndex].cards.map((_,i)=>i));selectedCard=null;renderQuestion();}
function checkAnswer(){
  const q=questions[questionIndex];
  const accepted=q.acceptedOrders.map(seq=>q.allowReverse?[seq,[...seq].reverse()]:[seq]).flat();
  const correct=accepted.some(seq=>seq.every((id,i)=>slotCards[i]===id));
  const validOrder=accepted.find(seq=>seq.every((id,i)=>slotCards[i]===id)) || accepted[0];
  pendingCorrect=correct;
  questionReview.push({
    prompt:q.prompt,
    correct,
    submitted:slotCards.map(id=>q.cards[id]),
    answer:validOrder.map(id=>q.cards[id]),
    alternatives:q.acceptedOrders.slice(1).map(seq=>seq.map(id=>q.cards[id]))
  });
  if(correct){
    correctCount++;
    score+=100;
  }
  $('score-display').textContent=`⭐ ${score} poin`;
  $('check-answer').disabled=true;
  $('reset-question').disabled=true;
  showFeedback(correct, validOrder.map(id=>q.cards[id]));
}
function showFeedback(correct, answerCards){
  const panel=$('feedback-panel');
  panel.classList.remove('hidden','is-correct','is-incorrect','feedback-enter');
  // Restart the entrance animation on every question.
  void panel.offsetWidth;
  panel.classList.add('feedback-enter',correct?'is-correct':'is-incorrect');
  $('feedback-icon').textContent=correct?'🎉':'💪';
  $('feedback-title').textContent=correct?'Jawaban kamu benar!':'Belum tepat, yuk belajar lagi!';
  $('feedback-message').textContent=correct?'Hebat! Kamu berhasil menyusun cerita dengan benar.':'Tidak apa-apa. Coba perhatikan salah satu susunan cerita yang benar, ya.';
  $('reveal-answer-btn').classList.toggle('hidden',correct);
  $('correct-answer-dropdown').hidden=true;
  $('correct-answer-list').innerHTML='';
  answerCards.forEach(text=>{
    const li=document.createElement('li');
    li.textContent=text;
    $('correct-answer-list').append(li);
  });
  $('continue-btn').textContent=questionIndex<questions.length-1?'Soal berikutnya →':'Lihat hasil →';
}
function revealCorrectAnswer(){
  const dropdown=$('correct-answer-dropdown');
  dropdown.hidden=false;
  dropdown.classList.remove('dropdown-enter');
  void dropdown.offsetWidth;
  dropdown.classList.add('dropdown-enter');
  $('reveal-answer-btn').classList.add('hidden');
}
function continueAfterFeedback(){
  $('feedback-panel').classList.add('hidden');
  if(questionIndex<questions.length-1){
    questionIndex++;
    renderQuestion();
    $('reset-question').disabled=false;
  }else{
    finishGame();
  }
}
function finishGame(){const elapsed=Math.round((Date.now()-startTime)/1000);const entry={name:student,score,correct:correctCount,elapsed,date:new Date().toISOString()};const board=JSON.parse(localStorage.getItem('monsakunLeaderboard')||'[]');board.push(entry);board.sort((a,b)=>b.score-a.score||a.elapsed-b.elapsed);localStorage.setItem('monsakunLeaderboard',JSON.stringify(board.slice(0,50)));const played=JSON.parse(localStorage.getItem('monsakunPlayed')||'{}');played[nameKey(student)]=entry;localStorage.setItem('monsakunPlayed',JSON.stringify(played));$('result-name').textContent=student;$('final-score').textContent=score;$('correct-count').textContent=`${correctCount}/${questions.length}`;renderLeaderboard(board);showScreen(result);}
function renderLeaderboard(board){const holder=$('leaderboard-list');holder.innerHTML='';board.slice(0,10).forEach((entry,i)=>{const row=document.createElement('div');row.className='leader-row'+(nameKey(entry.name)===nameKey(student)?' you':'');row.innerHTML=`<span class="leader-rank">${['🥇','🥈','🥉'][i]||i+1}</span><span class="leader-name"></span><span class="leader-score">${entry.score} pts</span>`;row.querySelector('.leader-name').textContent=entry.name;holder.append(row);});}
$('start-form').addEventListener('submit',e=>{e.preventDefault();startGame($('student-name').value);});$('check-answer').addEventListener('click',checkAnswer);$('reveal-answer-btn').addEventListener('click',revealCorrectAnswer);$('continue-btn').addEventListener('click',continueAfterFeedback);$('reset-question').addEventListener('click',resetQuestion);$('review-btn').addEventListener('click',()=>{const panel=$('review-panel');panel.classList.toggle('hidden');panel.innerHTML='<h3>Ringkasan jawaban</h3>'+questionReview.map((r,i)=>`<div class="review-item"><strong>${i+1}. ${r.prompt}</strong><br>${r.correct?'✅ Jawaban kamu benar.':'❌ Jawaban belum tepat.'}<br><small>Salah satu urutan yang benar: ${r.answer.join(' → ')}${r.alternatives.length?'<br>Alternatif: '+r.alternatives.map(a=>a.join(' → ')).join(' | '):''}</small></div>`).join('');});$('finish-btn').addEventListener('click',()=>{alert('Terima kasih sudah bermain!');$('review-panel').classList.add('hidden');});
