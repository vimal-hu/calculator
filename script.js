// Simple calculator logic
(function(){
  const display = document.getElementById('display');
  const keys = document.querySelector('.keys');

  let expression = ''; // internal expression string

  function updateDisplay(){
    display.textContent = expression || '0';
  }

  function appendValue(val){
    // Prevent multiple decimals in the current number
    if(val === '.'){
      // get last number
      const match = expression.match(/(\d+\.?\d*)$/);
      if(match && match[0].includes('.')) return;
      if(!match) {
        // if expression is empty or ends with an operator, start "0."
        const lastChar = expression.slice(-1);
        if(!lastChar || /[+\-*/]/.test(lastChar)){
          expression += '0';
        }
      }
    }

    expression += val;
    updateDisplay();
  }

  function clearAll(){
    expression = '';
    updateDisplay();
  }

  function backspace(){
    if(!expression) return;
    expression = expression.slice(0, -1);
    updateDisplay();
  }

  function applyPercent(){
    // convert the last number into (number/100)
    // find last number (including decimals)
    const match = expression.match(/(\d+\.?\d*)$/);
    if(match){
      const num = match[0];
      const replaced = `(${num}/100)`;
      expression = expression.slice(0, -num.length) + replaced;
      updateDisplay();
    }
  }

  function safeEvaluate(expr){
    // disallow any characters except digits, operators, parentheses and dot
    if(!/^[0-9+\-*/().\s]+$/.test(expr)) throw new Error('Invalid characters');
    // evaluate with Function to avoid direct eval (still careful)
    // replace multiple consecutive operators (e.g. '--' => '+') can be handled by JS.
    // run
    // eslint-disable-next-line no-new-func
    const result = Function(`"use strict"; return (${expr})`)();
    if(typeof result === 'number' && !Number.isFinite(result)) throw new Error('Math error');
    return result;
  }

  function calculate(){
    if(!expression) return;
    // replace any fancy symbols (not required here but safe)
    const sanitized = expression.replace(/×/g,'*').replace(/÷/g,'/');
    try{
      const result = safeEvaluate(sanitized);
      expression = String(result);
      updateDisplay();
    }catch(err){
      display.textContent = 'Error';
      setTimeout(updateDisplay, 800);
    }
  }

  // Button clicks
  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const val = btn.dataset.value;
    const action = btn.dataset.action;

    if(val){
      appendValue(val);
      return;
    }

    if(action){
      if(action === 'clear') clearAll();
      else if(action === 'backspace') backspace();
      else if(action === 'percent') applyPercent();
      else if(action === 'equals') calculate();
    }
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if((/^[0-9]$/).test(key)){
      appendValue(key);
      e.preventDefault();
      return;
    }
    if(key === '.' ) { appendValue('.'); e.preventDefault(); return; }
    if(key === '+' || key === '-' || key === '*' || key === '/'){
      appendValue(key);
      e.preventDefault();
      return;
    }
    if(key === 'Enter' || key === '='){
      calculate();
      e.preventDefault();
      return;
    }
    if(key === 'Backspace'){
      backspace();
      e.preventDefault();
      return;
    }
    if(key === 'Escape'){
      clearAll();
      e.preventDefault();
      return;
    }
    // percent via Shift+5 or key '%' if available
    if(key === '%'){
      applyPercent();
      e.preventDefault();
      return;
    }
  });

  // initialize
  updateDisplay();
})();