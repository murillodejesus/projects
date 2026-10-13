const STORAGE_KEY = 'ata-sacramental-v4';
const ONLINE_COUNT = 30;
const TESTEMUNHOS_COUNT = 15;

const dynLists = ['list-desob','list-chamados','list-familias','list-confirm','list-crianca','list-aaronico'];

/* ---------- Grades numeradas (Membros online / Testemunhos) ---------- */
function buildNumberedGrid(gridId, idPrefix, count){
  const grid = document.getElementById(gridId);
  if(!grid) return;
  grid.innerHTML = '';
  for(let i = 1; i <= count; i++){
    const wrap = document.createElement('div');
    wrap.className = 'numbered-field';

    const idx = document.createElement('span');
    idx.className = 'idx';
    idx.textContent = i + '.';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = idPrefix + i;
    input.addEventListener('input', scheduleSave);

    wrap.appendChild(idx);
    wrap.appendChild(input);
    grid.appendChild(wrap);
  }
}

/* ---------- Listas dinâmicas (adicionar/remover nome) ---------- */
function makeRow(listId, value, placeholder){
  const row = document.createElement('div');
  row.className = 'dyn-row';

  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = placeholder || '';
  input.value = value || '';
  input.addEventListener('input', scheduleSave);

  const rm = document.createElement('button');
  rm.className = 'rm-btn';
  rm.type = 'button';
  rm.innerHTML = '✕';
  rm.addEventListener('click', () => { row.remove(); scheduleSave(); });

  row.appendChild(input);
  row.appendChild(rm);
  document.getElementById(listId).appendChild(row);
}

document.querySelectorAll('.add-link').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    makeRow(btn.dataset.list, '', btn.dataset.ph);
    scheduleSave();
  });
});

/* ---------- Checkboxes de seção (abre/fecha bloco, e opcionalmente esconde outro bloco) ---------- */
document.querySelectorAll('.sec-toggle').forEach(cb=>{
  cb.addEventListener('change', ()=>{
    const target = document.getElementById(cb.dataset.target);
    target.classList.toggle('open', cb.checked);
    if(cb.dataset.hide){
      cb.dataset.hide.split(/\s+/).filter(Boolean).forEach(id=>{
        const hideEl = document.getElementById(id);
        if(hideEl) hideEl.style.display = cb.checked ? 'none' : '';
      });
    }
    scheduleSave();
  });
});

/* ---------- Estado / Autosave ---------- */
function getSimpleFieldIds(){
  return Array.from(document.querySelectorAll('#sheet input[id^="f_"], #sheet textarea[id^="f_"]')).map(el=>el.id);
}

function collectState(){
  const state = {fields:{}, lists:{}, toggles:{}};
  getSimpleFieldIds().forEach(id=>{
    state.fields[id] = document.getElementById(id).value;
  });
  dynLists.forEach(listId=>{
    state.lists[listId] = Array.from(document.querySelectorAll('#'+listId+' input')).map(i=>i.value);
  });
  document.querySelectorAll('.sec-toggle').forEach(cb=>{
    state.toggles[cb.dataset.target] = cb.checked;
  });
  return state;
}

function applyState(state){
  if(!state) return;
  getSimpleFieldIds().forEach(id=>{
    if(state.fields && state.fields[id] !== undefined){
      document.getElementById(id).value = state.fields[id];
    }
  });
  dynLists.forEach(listId=>{
    document.getElementById(listId).innerHTML = '';
    const vals = (state.lists && state.lists[listId]) || [];
    vals.forEach(v => makeRow(listId, v));
  });
  document.querySelectorAll('.sec-toggle').forEach(cb=>{
    const key = cb.dataset.target;
    const checked = state.toggles && state.toggles[key] !== undefined ? state.toggles[key] : cb.checked;
    cb.checked = checked;
    document.getElementById(key).classList.toggle('open', checked);
    if(cb.dataset.hide){
      cb.dataset.hide.split(/\s+/).filter(Boolean).forEach(id=>{
        const hideEl = document.getElementById(id);
        if(hideEl) hideEl.style.display = checked ? 'none' : '';
      });
    }
  });
}

let saveTimer = null;
function scheduleSave(){
  clearTimeout(saveTimer);
  document.getElementById('saveStatus').textContent = 'Salvando...';
  saveTimer = setTimeout(()=>{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(collectState()));
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(now.getMinutes()).padStart(2,'0');
    document.getElementById('saveStatus').textContent = 'Salvo automaticamente às ' + hh + ':' + mm;
  }, 500);
}

function bindAutosave(){
  document.querySelectorAll('#sheet input, #sheet textarea').forEach(el=>{
    el.addEventListener('input', scheduleSave);
  });
}

function loadState(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw){
    try{ applyState(JSON.parse(raw)); }catch(e){ console.error(e); }
  }
}

/* ---------- Limpar ata ---------- */
document.getElementById('btnClear').addEventListener('click', ()=>{
  if(!confirm('Isso vai apagar todos os dados preenchidos nesta ata. Deseja continuar?')) return;
  localStorage.removeItem(STORAGE_KEY);

  document.querySelectorAll('#sheet input, #sheet textarea').forEach(el=> el.value = '');
  dynLists.forEach(id => document.getElementById(id).innerHTML = '');

  document.querySelectorAll('.sec-toggle').forEach(cb=>{
    cb.checked = false;
    document.getElementById(cb.dataset.target).classList.remove('open');
    if(cb.dataset.hide){
      cb.dataset.hide.split(/\s+/).filter(Boolean).forEach(id=>{
        const hideEl = document.getElementById(id);
        if(hideEl) hideEl.style.display = '';
      });
    }
  });

  document.getElementById('saveStatus').textContent = 'Ata limpa';
});

/* =========================================================================
   PREPARAÇÃO PARA IMPRESSÃO / PDF
   - troca cada <textarea> por uma <div> "espelho" com o mesmo texto e o
     mesmo visual (fonte, linhas pautadas, etc), pois o html2canvas (usado
     no botão Baixar PDF) não renderiza bem textareas com várias linhas —
     mostra o texto cortado/deslocado e ícones de scroll indevidos.
   - esconde a barra "Reunião de Jejum e Testemunhos" quando o checkbox
     está desmarcado, já que ela não tem utilidade no papel nesse caso.
   ========================================================================= */
function makeTextareaMirror(ta){
  const cs = getComputedStyle(ta);
  const div = document.createElement('div');
  div.className = 'pdf-mirror';
  div.textContent = ta.value;
  [
    'fontFamily','fontSize','fontStyle','fontWeight','color','lineHeight',
    'paddingTop','paddingRight','paddingBottom','paddingLeft',
    'borderTop','borderRight','borderBottom','borderLeft','borderRadius',
    'backgroundImage','backgroundPosition','backgroundSize','backgroundRepeat','backgroundColor',
    'width','boxSizing'
  ].forEach(p=>{ div.style[p] = cs[p]; });
  div.style.whiteSpace = 'pre-wrap';
  div.style.wordBreak = 'break-word';
  div.style.minHeight = ta.offsetHeight + 'px';
  return div;
}

function prepareForOutput(){
  // Esconde a barra de testemunho se não estiver marcada
  const cb = document.getElementById('cbTestemunho');
  const bar = document.querySelector('.testimony-toggle');
  if(bar){
    if(cb && !cb.checked){
      bar.dataset.pdfHidden = '1';
      bar.style.display = 'none';
    }
  }
  // Espelha cada textarea numa div com o mesmo conteúdo/estilo
  document.querySelectorAll('#sheet textarea').forEach(ta=>{
    const mirror = makeTextareaMirror(ta);
    ta.insertAdjacentElement('afterend', mirror);
    ta.style.display = 'none';
    ta.dataset.pdfMirrored = '1';
  });
}

function restoreAfterOutput(){
  const bar = document.querySelector('.testimony-toggle');
  if(bar && bar.dataset.pdfHidden){
    bar.style.display = '';
    delete bar.dataset.pdfHidden;
  }
  document.querySelectorAll('#sheet .pdf-mirror').forEach(m => m.remove());
  document.querySelectorAll('#sheet textarea[data-pdf-mirrored]').forEach(ta=>{
    ta.style.display = '';
    delete ta.dataset.pdfMirrored;
  });
}

// Cobre também o botão "Imprimir" (impressão nativa do navegador)
window.addEventListener('beforeprint', prepareForOutput);
window.addEventListener('afterprint', restoreAfterOutput);

document.getElementById('btnPrint').addEventListener('click', ()=> window.print());

/* ---------- Exportar PDF real ---------- */
document.getElementById('btnPdf').addEventListener('click', ()=>{
  const el = document.getElementById('sheet');
  const data = document.getElementById('f_data').value;
  const filename = 'Ata-Sacramental-SaoBentoDoSul' + (data ? '-' + data : '') + '.pdf';

  prepareForOutput();
  document.body.classList.add('pdf-mode');

  // Margem única de 8mm aplicada pelo próprio gerador em TODAS as páginas
  // (evita a margem "dobrada" na 1ª página e a falta de margem nas seguintes)
  const opt = {
    margin: 8,
    filename: filename,
    image: { type:'jpeg', quality:0.98 },
    html2canvas: { scale:2, useCORS:true },
    jsPDF: { unit:'mm', format:'a4', orientation:'portrait' },
    pagebreak: { mode:['css','legacy'] }
  };

  document.getElementById('saveStatus').textContent = 'Gerando PDF...';

  const finish = (msg)=>{
    document.body.classList.remove('pdf-mode');
    restoreAfterOutput();
    document.getElementById('saveStatus').textContent = msg;
  };

  // Pequeno atraso para garantir que o navegador já aplicou o layout do
  // modo pdf-mode (sem isso, em alguns casos o html2canvas capturava o
  // documento no meio da transição de estilos)
  setTimeout(()=>{
    html2pdf().set(opt).from(el).save()
      .then(()=> finish('PDF baixado'))
      .catch((err)=>{ console.error(err); finish('Erro ao gerar PDF'); });
  }, 50);
});

/* ---------- Inicialização ---------- */
buildNumberedGrid('grid-online', 'f_online_', ONLINE_COUNT);
buildNumberedGrid('grid-testemunhos', 'f_testemunho_', TESTEMUNHOS_COUNT);
bindAutosave();
loadState();