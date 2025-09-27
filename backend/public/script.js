// Theme toggle
const themeToggle = document.getElementById('themeToggle');
const currentTheme = localStorage.getItem('theme') || 'dark';
document.body.classList.add(currentTheme);
themeToggle.textContent = currentTheme==='dark'?'🌙':'☀️';
themeToggle.addEventListener('click',()=>{
  document.body.classList.toggle('dark');
  document.body.classList.toggle('light');
  const theme = document.body.classList.contains('dark')?'dark':'light';
  localStorage.setItem('theme',theme);
  themeToggle.textContent = theme==='dark'?'🌙':'☀️';
});

const symptomRules = {
  "Fever":"Drink fluids, rest, monitor temperature",
  "Cough":"Rest, stay hydrated, honey/steam inhalation",
  "Headache":"Stay hydrated, take rest, limit screen time",
  "Fatigue":"Rest, balanced diet, light activity",
  "Sore throat":"Warm fluids, saltwater gargle, rest"
};

const btn = document.getElementById('submitBtn');
const result = document.getElementById('result');

function getSelectedSymptoms(){
  const checkedBoxes=[...document.querySelectorAll('.symptom-checkboxes input:checked')].map(cb=>cb.value);
  const freeText=document.getElementById('symptoms').value.split(',').map(s=>s.trim()).filter(s=>s);
  return [...new Set([...checkedBoxes,...freeText])];
}

function generateSuggestions(symptoms){
  let suggestions=[];
  symptoms.forEach(sym=>{
    if(symptomRules[sym]) suggestions.push(symptomRules[sym]);
    else suggestions.push("Rest and monitor your symptom: "+sym);
  });
  return suggestions;
}

btn.addEventListener('click', async () => {
  const severity = document.querySelector('input[name="severity"]:checked').value;
  const symptoms = getSelectedSymptoms();
  if (symptoms.length === 0) { alert("Please select or enter at least one symptom"); return; }

  const suggestions = generateSuggestions(symptoms);
  let severityMessage = '';
  let severityClass = severity.toLowerCase();
  let icon = severity === 'Severe' ? '⚠️' : severity === 'Moderate' ? '🩺' : '🛌';

  if (severity === 'Severe') {
    severityMessage = `<p style="color:#dc3545; font-weight:bold; font-size:1.1rem; margin-top:8px;">⚠️ Immediate Action Required: Please consult a doctor immediately!</p>`;
  }

  const html = `<div class="card ${severityClass}">
      <p><strong>Symptoms:</strong> ${symptoms.join(', ')}</p>
      <p><strong>Severity:</strong> ${icon} ${severity}</p>
      ${severityMessage}
      <hr>
      <p><strong>Suggestions:</strong></p>
      <ul>${suggestions.map(s => `<li>${s}</li>`).join('')}</ul>
    </div>`;

  result.innerHTML = html;
  result.scrollIntoView({ behavior: 'smooth' });

  // Save to backend
  await fetch('/api/symptoms', {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ symptoms, severity })
  });
});

// History modal
const viewHistoryBtn = document.getElementById('viewHistoryBtn');
const historyModal = document.getElementById('historyModal');
const closeHistory = document.getElementById('closeHistory');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');

viewHistoryBtn.addEventListener('click', async () => {
  const res = await fetch('/api/symptoms');
  const history = await res.json();
  if(history.length===0){ historyList.innerHTML='<p>No history yet.</p>'; } 
  else {
    historyList.innerHTML = history.map(item=>`
      <div class="history-item ${item.severity.toLowerCase()}">
        <p><strong>Date:</strong> ${item.date}</p>
        <p><strong>Symptoms:</strong> ${item.symptoms.join(', ')}</p>
        <p><strong>Severity:</strong> ${item.severity}</p>
      </div>
    `).join('');
  }
  historyModal.style.display='flex';
});

closeHistory.addEventListener('click', ()=>{ historyModal.style.display='none'; });
clearHistory.addEventListener('click', async ()=>{
  if(confirm("Are you sure you want to clear all history?")){
    await fetch('/api/symptoms', { method:'DELETE' });
    historyList.innerHTML='<p>No history yet.</p>';
  }
});

