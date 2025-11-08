const LS_KEY = 'recipebox.v1';

/*** State ***/
let recipes = loadRecipes();
const byId = (id) => document.getElementById(id);

/*** Elements ***/
const grid = byId('grid');
const emptyState = byId('emptyState');
const editor = byId('editor');
const form = byId('recipeForm');
const addBtn = byId('addBtn');
const exportBtn = byId('exportBtn');
const importInput = byId('importInput');
const backBtn = byId('backBtn');
const listView = byId('listView');
const detailView = byId('detailView');
const search = byId('search');

// Detail elements
const dImg = byId('detailImg');
const dTitle = byId('detailTitle');
const dTags = byId('detailTags');
const dDesc = byId('detailDesc');
const dIngr = byId('detailIngredients');
const dSteps = byId('detailSteps');

// Form fields
const fId = byId('recipeId');
const fTitle = byId('title');
const fDesc = byId('description');
const fTags = byId('tags');
const fIngr = byId('ingredients');
const fSteps = byId('steps');
const fImage = byId('image');
const imgDrop = byId('imgDrop');
const imgPreview = byId('preview');
const imgDropInner = byId('imgDropInner');
const closeEditor = byId('closeEditor');

/*** Utils ***/
function loadRecipes(){
    try{ return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); }
    catch{ return []; }
}
function saveRecipes(){ localStorage.setItem(LS_KEY, JSON.stringify(recipes)); }
function uid(){ return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2); }
function toLines(str){ return (str || '').split(/\r?\n/).map(s=>s.trim()).filter(Boolean); }
function fromLines(arr){ return (arr||[]).join('\n'); }
function tagify(str){ return (str||'').split(',').map(s=>s.trim()).filter(Boolean); }
function debounce(fn,ms=200){ let t; return (...a)=>{ clearTimeout(t); t=setTimeout(()=>fn(...a),ms)} }

/*** Image handling: resize to cap dimensions for localStorage size ***/
async function fileToDataURL(file, maxSize = 1400){
    if(!file) return '';
    const img = new Image();
    const data = await file.arrayBuffer();
    const blob = new Blob([data]);
    const url = URL.createObjectURL(blob);
    await new Promise(res=>{ img.onload=res; img.onerror=()=>res(); img.src=url; });
    const {width, height} = img;
    const scale = Math.min(1, maxSize/Math.max(width,height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width*scale));
    canvas.height = Math.max(1, Math.round(height*scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    URL.revokeObjectURL(url);
    return canvas.toDataURL('image/jpeg', 0.86);
}

function placeholderFor(title=''){
    // Simple colored placeholder with emoji
    const initials = (title||'?').trim().charAt(0).toUpperCase();
    const svg = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'>\n<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%2322c55e'/><stop offset='1' stop-color='%2360a5fa'/></linearGradient></defs>\n<rect width='100%' height='100%' fill='url(%23g)'/>\n<text x='50%' y='52%' dominant-baseline='middle' text-anchor='middle' font-family='Inter,Arial' font-size='160' fill='white' opacity='.9'>${initials}</text>\n</svg>`);
    return `data:image/svg+xml;charset=utf-8,${svg}`;
}

/*** Render ***/
function render(list = recipes){
    grid.innerHTML='';
    const q = (search.value||'').toLowerCase().trim();
    const filtered = list.filter(r=>{
    if(!q) return true;
    const hay = [r.title, r.description, ...(r.tags||[]), ...(r.ingredients||[])].join(' ').toLowerCase();
    return hay.includes(q);
    });

    emptyState.style.display = filtered.length ? 'none' : 'block';

    for(const r of filtered){
    const tpl = document.getElementById('cardTpl').content.cloneNode(true);
    const el = tpl.querySelector('.card');
    const img = tpl.querySelector('img');
    img.src = r.image || placeholderFor(r.title);
    img.alt = r.title;
    tpl.querySelector('.title').textContent = r.title;
    tpl.querySelector('.desc').textContent = r.description || '';
    const tags = tpl.querySelector('.tags');
    (r.tags||[]).slice(0,5).forEach(t=>{
        const span = document.createElement('span');
        span.className='tag'; span.textContent = t; tags.appendChild(span);
    })
    // actions
    tpl.querySelector('.open').addEventListener('click', ()=>openDetail(r.id));
    tpl.querySelector('.edit').addEventListener('click', ()=>openEditor(r));
    tpl.querySelector('.delete').addEventListener('click', ()=>deleteRecipe(r.id));
    grid.appendChild(tpl);
    }
}

function openDetail(id){
    const r = recipes.find(x=>x.id===id); if(!r) return;
    listView.style.display='none';
    detailView.style.display='block';
    dImg.src = r.image || placeholderFor(r.title);
    dTitle.textContent = r.title;
    dDesc.textContent = r.description || '';
    dTags.innerHTML=''; (r.tags||[]).forEach(t=>{ const s=document.createElement('span'); s.className='chip'; s.textContent=t; dTags.appendChild(s); })
    dIngr.innerHTML=''; (r.ingredients||[]).forEach(x=>{ const li=document.createElement('li'); li.textContent=x; dIngr.appendChild(li); })
    dSteps.innerHTML=''; (r.steps||[]).forEach(x=>{ const li=document.createElement('li'); li.textContent=x; dSteps.appendChild(li); })
    // scroll to top
    window.scrollTo({top:0, behavior:'smooth'});
}

function backToList(){ detailView.style.display='none'; listView.style.display='block'; }

/*** CRUD ***/
function openEditor(r){
    if(r){ // edit
    fId.value = r.id;
    fTitle.value = r.title;
    fDesc.value = r.description || '';
    fTags.value = (r.tags||[]).join(', ');
    fIngr.value = fromLines(r.ingredients);
    fSteps.value = fromLines(r.steps);
    if(r.image){ imgPreview.src=r.image; imgPreview.style.display='block'; imgDropInner.style.display='none'; }
    else { imgPreview.src=''; imgPreview.style.display='none'; imgDropInner.style.display='grid'; }
    } else { // new
    form.reset(); fId.value=''; imgPreview.src=''; imgPreview.style.display='none'; imgDropInner.style.display='grid';
    }
    editor.showModal();
}

function closeEdit(){ editor.close(); }

async function saveRecipe(e){
    e?.preventDefault();
    const rec = {
    id: fId.value || uid(),
    title: fTitle.value.trim(),
    description: fDesc.value.trim(),
    tags: tagify(fTags.value),
    ingredients: toLines(fIngr.value),
    steps: toLines(fSteps.value),
    image: imgPreview.src && imgPreview.style.display!=='none' ? imgPreview.src : '',
    updatedAt: Date.now(),
    };
    if(!rec.title){ alert('Title is required'); return; }

    const existing = recipes.findIndex(x=>x.id===rec.id);
    if(existing>-1){
    recipes[existing] = { ...recipes[existing], ...rec };
    } else {
    rec.createdAt = Date.now();
    recipes.unshift(rec);
    }
    saveRecipes(); render(); closeEdit();
}

function deleteRecipe(id){
    if(!confirm('Delete this recipe?')) return;
    recipes = recipes.filter(r=>r.id!==id);
    saveRecipes();
    backToList();
    render();
}

/*** Import/Export ***/
function doExport(){
    const data = JSON.stringify(recipes, null, 2);
    const blob = new Blob([data], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `recipes-export-${new Date().toISOString().slice(0,10)}.json`;
    a.click(); URL.revokeObjectURL(a.href);
}

function doImport(file){
    const rd = new FileReader();
    rd.onload = () => {
    try {
        const arr = JSON.parse(rd.result);
        if(!Array.isArray(arr)) throw new Error('File is not a recipe export');
        // Merge by id, prefer imported content
        const map = new Map(recipes.map(r=>[r.id,r]));
        for(const r of arr){ map.set(r.id || uid(), { ...map.get(r.id), ...r }); }
        recipes = Array.from(map.values()).sort((a,b)=> (b.updatedAt||0)-(a.updatedAt||0));
        saveRecipes(); render();
        alert('Import complete');
    } catch(err){ alert('Import failed: '+err.message); }
    }
    rd.readAsText(file);
}

/*** Image Drop + Picker ***/
imgDrop.addEventListener('click', ()=> fImage.click());
imgDrop.addEventListener('dragover', (e)=>{ e.preventDefault(); imgDrop.classList.add('drag'); });
imgDrop.addEventListener('dragleave', ()=> imgDrop.classList.remove('drag'));
imgDrop.addEventListener('drop', async (e)=>{
    e.preventDefault(); imgDrop.classList.remove('drag');
    const file = e.dataTransfer.files[0]; if(file) await handleImage(file);
});
fImage.addEventListener('change', async ()=>{ const file=fImage.files[0]; if(file) await handleImage(file); });

async function handleImage(file){
    const dataUrl = await fileToDataURL(file, 1400); // resize & compress
    if(dataUrl){ imgPreview.src = dataUrl; imgPreview.style.display='block'; imgDropInner.style.display='none'; }
}

/*** Events ***/
addBtn.addEventListener('click', ()=> openEditor());
closeEditor.addEventListener('click', closeEdit);
form.addEventListener('submit', saveRecipe);
backBtn.addEventListener('click', backToList);
exportBtn.addEventListener('click', doExport);
importInput.addEventListener('change', ()=>{ const f=importInput.files[0]; if(f) doImport(f); });

// Search
search.addEventListener('input', debounce(()=>render()))
window.addEventListener('keydown', (e)=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); search.focus(); }
})

// Initial render
render();

// Seed demo data when empty (optional — comment out to disable)
if(recipes.length===0){
    const demo=[
    {title:'Masala Omelette', description:'Spicy Indian-style omelette with onion, chilli, and cilantro.', tags:['breakfast','quick','protein'], ingredients:['3 eggs','1/4 onion, finely chopped','1 green chilli, minced','2 tbsp cilantro, chopped','1 tbsp oil','Salt & pepper'], steps:['Beat eggs with salt, pepper.','Mix in onion, chilli, cilantro.','Heat oil in pan.','Pour mixture and cook both sides until set.'], image:'', id:uid(), createdAt:Date.now(), updatedAt:Date.now()},
    {title:'Pesto Pasta', description:'Creamy, herby pasta ready in 15 minutes.', tags:['pasta','quick','veg'], ingredients:['200g penne','1/2 cup pesto','1/2 cup cream','Salt','Parmesan'], steps:['Boil pasta al dente.','Heat cream and stir in pesto.','Combine with pasta and season.','Top with parmesan.'], image:'', id:uid(), createdAt:Date.now(), updatedAt:Date.now()}
    ];
    recipes = demo.concat(recipes); saveRecipes(); render();
}