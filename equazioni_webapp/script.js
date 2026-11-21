const $ = id => document.getElementById(id);
const leftNumberEl=$('leftNumber'), rightNumberEl=$('rightNumber');
const leftBlocksEl=$('leftBlocks'), rightBlocksEl=$('rightBlocks'), xBlocksEl=$('xBlocks');
const tileTray=$('tileTray'), xBox=$('xBox'), beam=$('beam'), feedback=$('feedback');
const resetBtn=$('resetBtn'), checkBtn=$('checkBtn'), nextBtn=$('nextBtn');
const scoreEl=$('score'), instruction=$('instruction');
const aChoice=$('aChoice'), bChoice=$('bChoice'), createBtn=$('createBtn'), setupError=$('setupError');

let a=5, b=8, solution=3, selected=0, score=0, solved=false, pool=12;

function fillChoices(){
  for(let n=0;n<=20;n++){
    const oa=document.createElement('option'); oa.value=n; oa.textContent=n; aChoice.appendChild(oa);
    const ob=document.createElement('option'); ob.value=n; ob.textContent=n; bChoice.appendChild(ob);
  }
  aChoice.value='5'; bChoice.value='8';
}
function cube(color='blue', draggable=false, id=null){
  const el=document.createElement('div');
  el.className='cube'+(color==='green'?' green':color==='purple'?' purple':'');
  if(draggable){
    el.draggable=true; el.dataset.tileId=String(id); el.tabIndex=0; el.setAttribute('role','button');
    el.setAttribute('aria-label','Aggiungi un quadratino a x');
    el.addEventListener('click',()=>addTile(id));
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();addTile(id);}});
    el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',String(id));e.dataTransfer.effectAllowed='move';});
  }
  return el;
}
function render(){
  leftNumberEl.textContent=a; rightNumberEl.textContent=b;
  leftBlocksEl.replaceChildren(); rightBlocksEl.replaceChildren(); xBlocksEl.replaceChildren(); tileTray.replaceChildren();
  for(let i=0;i<a;i++) leftBlocksEl.appendChild(cube('blue'));
  for(let i=0;i<b;i++) rightBlocksEl.appendChild(cube('green'));
  for(let i=0;i<selected;i++) xBlocksEl.appendChild(cube('purple'));
  for(let i=selected;i<pool;i++) tileTray.appendChild(cube('blue',true,i));
  const diff=a+selected-b, tilt=Math.max(-13,Math.min(13,diff*2.2));
  beam.style.setProperty('--beamTilt',`${tilt}deg`);
  document.querySelector('.pan-left').style.setProperty('--leftTilt',`${tilt*.65}deg`);
  document.querySelector('.pan-right').style.setProperty('--rightTilt',`${-tilt*.65}deg`);
  xBox.classList.toggle('correct-flash',solved);
}
function addTile(id){
  if(solved||selected>=pool||!tileTray.querySelector(`[data-tile-id="${id}"]`))return;
  selected++; feedback.className='feedback';
  feedback.textContent=`Hai aggiunto ${selected} quadratin${selected===1?'o':'i'}!`;
  render();
}
function removeTile(){if(solved||selected<=0)return;selected--;feedback.className='feedback';feedback.textContent='Hai tolto un quadratino da x.';render();}
xBox.addEventListener('click',removeTile);
xBox.addEventListener('dragover',e=>e.preventDefault());
xBox.addEventListener('dragleave',()=>xBox.style.transform='');
xBox.addEventListener('drop',e=>{e.preventDefault();xBox.style.transform='';addTile(Number(e.dataTransfer.getData('text/plain')));});
function reset(){
  selected=0;solved=false;checkBtn.classList.remove('hidden');nextBtn.classList.add('hidden');
  feedback.className='feedback';feedback.textContent='Scegli i quadratini e mettili nel contenitore x.';
  instruction.innerHTML='Aggiungi i quadratini nel contenitore di <b>x</b>, finché la bilancia non è in equilibrio!';
  render();
}
function createEquation(){
  const newA=Number(aChoice.value), newB=Number(bChoice.value);
  if(newB<=newA){setupError.textContent='Scegli un numero dopo = più grande del numero prima del +.';return;}
  a=newA;b=newB;solution=b-a;pool=Math.max(12,solution+5);
  setupError.textContent='';reset();
  feedback.textContent=`Ecco la tua equazione: ${a} + x = ${b}. Quanti quadratini mancano?`;
}
function check(){
  if(solved)return;
  if(selected===solution){
    solved=true;score++;scoreEl.textContent=score;feedback.className='feedback good';
    feedback.textContent=`Fantastico! ${a} + ${selected} = ${b}. Hai scoperto che x = ${solution}!`;
    instruction.textContent='La bilancia è in perfetto equilibrio!';
    checkBtn.classList.add('hidden');nextBtn.classList.remove('hidden');render();
  }else{
    feedback.className='feedback try';
    feedback.textContent=selected<solution?'Non è ancora in equilibrio: prova ad aggiungere un altro quadratino!':'C’è troppo peso sul lato di x. Tocca x per togliere quadratini.';
  }
}
function randomExercise(){
  const aa=Math.floor(Math.random()*10), xx=1+Math.floor(Math.random()*10);
  a=aa;b=aa+xx;solution=xx;pool=Math.max(12,solution+5);
  aChoice.value=String(a);bChoice.value=String(b);setupError.textContent='';reset();
}
createBtn.addEventListener('click',createEquation);
resetBtn.addEventListener('click',reset);
checkBtn.addEventListener('click',check);
nextBtn.addEventListener('click',randomExercise);
fillChoices();render();