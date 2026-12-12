import { calculate } from './core.mjs';

const select = id => document.getElementById(id);
const format = new Intl.NumberFormat('en', { maximumSignificantDigits: 6 });
const scientific = new Intl.NumberFormat('en', { notation: 'scientific', maximumSignificantDigits: 5 });
const number = value => (Math.abs(value) >= 1e6 || (value !== 0 && Math.abs(value) < 1e-3) ? scientific : format).format(value);
const errors = {
  INVALID_INPUT: 'Enter valid values. Stiffness and wire dimensions must be positive. Calibration needs nonzero force and extension.',
  OUT_OF_RANGE: 'These values are outside the numerical range. Try smaller or more typical measurements.',
};
const svg = (name, attributes, text) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (text) node.textContent = text;
  return node;
};

function plot(input, results) {
  const graph = select('plot');
  const [force, extension] = input.map(Math.abs);
  const [k] = results;
  const left = 59, right = 595, top = 28, bottom = 200;
  const pointX = left + (right - left) / 1.6;
  const pointY = bottom - (bottom - top) / 1.6;
  const label = `( ${number(extension)} m, ${number(force)} N )`;
  graph.setAttribute('aria-label', `Force against extension. Point ${label}. Slope ${number(k)} newtons per metre.`);
  graph.replaceChildren(
    svg('path', {d:`M ${left} ${top} V ${bottom} H ${right}`, fill:'none', stroke:'#7789a5'}),
    svg('line', {x1:left,y1:bottom,x2:right,y2:top,stroke:'#64b4ff','stroke-width':3}),
    svg('circle', {cx:pointX,cy:pointY,r:5,fill:'#62de95'}),
    svg('text', {x:left,y:18,fill:'#cad6e8','font-size':14}, 'Force (N)'),
    svg('text', {x:right,y:224,fill:'#cad6e8','font-size':14,'text-anchor':'end'}, 'Extension (m)'),
    svg('text', {x:left-8,y:bottom+13,fill:'#cad6e8','font-size':14,'text-anchor':'end'}, '0'),
    svg('text', {x:pointX-12,y:pointY-12,fill:'#e6f4ff','font-size':15,'text-anchor':'end'}, label),
  );
}

function mount({ output, mode, ids, labels, plotter }) {
  const region = select(output);
  const form = region.closest('form');
  function update() {
    try {
      const values = ids.map(id => select(id).valueAsNumber);
      const results = calculate(mode, values);
      const list = document.createElement('dl');
      for (const [index, [label, unit]] of labels.entries()) {
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        term.textContent = label;
        value.textContent = `${number(results[index])}${unit ? ` ${unit}` : ''}`;
        list.append(term,value);
      }
      region.replaceChildren(list);
      plotter?.(values,results);
    } catch (cause) {
      const message = errors[cause.message];
      if (!message) throw cause;
      const error = document.createElement('p');
      error.className = 'err';
      error.textContent = message;
      region.replaceChildren(error);
      if (plotter) {
        const graph = select('plot');
        graph.replaceChildren();
        graph.setAttribute('aria-label', 'No graph: check the spring inputs.');
      }
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  update();
}

mount({output:'outSpring',mode:'spring',ids:['sf','sx'],plotter:plot,labels:[
  ['Spring constant k = |F / x|','N/m'],['Elastic energy stored','J'],['Work done by the pull','J'],
]});
mount({output:'outCombo',mode:'pair',ids:['ck1','ck2','cF'],labels:[
  ['Parallel stiffness','N/m'],['Series stiffness','N/m'],['Parallel extension','m'],['Series extension','m'],
  ['Energy stored, parallel','J'],['Energy stored, series','J'],
]});
mount({output:'outWire',mode:'wire',ids:['wF','wd','wL','wdl'],labels:[
  ['Cross-section area','mm²'],['Stress, F / A','MPa'],['Strain, extension / length',''],['Young’s modulus','MPa'],
  ['Young’s modulus','GPa'],['Check: |F|L / (A x)','GPa'],['Wire stiffness','N/mm'],
]});
