// The trend and the time-of-day view share the same simulated June submissions.
const submissions = Array.from({ length: 30 }, (_, day) => {
  const weekend = day % 7 >= 5 ? 1.35 : 1;
  return [0, 1].map(type => {
    const pattern = type ? [6, 2, 5, 9, 14, 19, 25, 16] : [4, 1, 3, 8, 12, 14, 22, 21];
    return pattern.map((base, slot) => {
      const wave = Math.sin(day * 1.53 + type + slot * 0.21);
      return Math.round(base * (0.67 + day / 49 + wave * 0.32) * weekend);
    });
  });
});
const dates = submissions.map((_, i) => '6/' + (i + 1));
const times = Array.from({length: 8}, (_, i) => String(i * 3).padStart(2, '0') + ':00');
const sum = values => values.reduce((a, b) => a + b, 0);
const palette = ['#4149bb', '#636eff', '#24caff', '#50f7d2', '#fff4a1'];
const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const tooltip = { confine: true, backgroundColor: '#111b39', borderColor: '#455683', textStyle: {color: '#fff'} };
const axis = { axisLabel: {color:'#b7c4e8'}, axisTick: {show:false}, axisLine:{lineStyle:{color:'#3a4772'}} };
const gridLines = { lineStyle: {color: '#283757'} };

function metrics(panel, entries) {
  const items = entries.map(([name, value]) => {
    const label = document.createElement('span');
    label.textContent = name;
    const number = document.createElement('strong');
    number.textContent = value.toLocaleString('zh-CN');
    label.append(number);
    return label;
  });
  panel.querySelector('.metrics').replaceChildren(...items);
}

function switchGroup(group, select) {
  const buttons = [...group.querySelectorAll('button')];
  buttons.forEach((button, index) => {
    button.onclick = () => {
      buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
      select(index, button);
    };
  });
}

function trendView(panel, chart) {
  const [range, mode] = panel.querySelectorAll('.switches');
  const legend = [...panel.querySelectorAll('.legend button')];
  const colors = ['#8590ff','#48ebce'];
  let days = Number(range.querySelector('[aria-pressed="true"]').dataset.days);
  let isBar = mode.lastElementChild.getAttribute('aria-pressed') === 'true';
  let selected = 29;
  const totals = submissions.map(day => day.map(sum));
  function selectDate(index) {
    selected = Math.max(30-days, Math.min(29,index));
    const parts = legend.flatMap((item, i) =>
      item.getAttribute('aria-pressed') === 'true' ? [item.textContent + ' ' + totals[selected][i] + ' 件'] : []
    );
    panel.querySelector('output').textContent = [dates[selected], ...parts].join('　·　');
    chart.dispatchAction({type:'showTip',seriesIndex:0,dataIndex:selected - (30-days)});
  }
  function render() {
    const active = legend.map(item => item.getAttribute('aria-pressed') === 'true');
    const values = totals.slice(-days).map(day => sum(day.filter((_,i) => active[i])));
    const peak = Math.max(...values);
    metrics(panel, [['总投稿量（件）',sum(values)],['日均投稿（件）',Math.round(sum(values)/days)],['峰值日期',dates[30-days+values.indexOf(peak)]]]);
    const series = legend.flatMap((button,i) => {
      if (!active[i]) return [];
      const color = colors[i];
      return [{
        name:button.textContent, type:isBar?'bar':'line', data:totals.slice(-days).map(pair=>pair[i]),
        smooth:0.35, symbol:'circle', symbolSize:7, showSymbol:days <= 14, barMaxWidth:42,
        lineStyle:{width:3,shadowColor:color,shadowBlur:9},
        itemStyle:{color,borderRadius:[5,5,0,0]},
        areaStyle:{color:new echarts.graphic.LinearGradient(0,0,0,1,[
          {offset:0,color:color+'aa'}, {offset:1,color:color+'05'}
        ])}
      }];
    });
    chart.setOption({
      animation:animate, animationDuration:500, grid:{top:25,bottom:35,left:42,right:20},
      tooltip:{...tooltip,trigger:'axis',axisPointer:{type:isBar?'shadow':'line'}},
      xAxis:{...axis,type:'category',data:dates.slice(-days),boundaryGap:isBar},
      yAxis:{...axis,type:'value',splitLine:gridLines}, series
    }, true);
    selectDate(selected);
    chart.dispatchAction({type:'hideTip'});
  }
  legend.forEach(button => {
    button.onclick = () => {
      const pressed = button.getAttribute('aria-pressed') === 'true';
      if (pressed && legend.every(item => item === button || item.getAttribute('aria-pressed') === 'false')) {
        legend.forEach(item => item.setAttribute('aria-pressed','true'));
      } else button.setAttribute('aria-pressed',!pressed);
      render();
    };
  });
  switchGroup(range, (_,button) => { days = Number(button.dataset.days); render(); });
  switchGroup(mode, index => { isBar = index === 1; render(); });
  chart.getZr().on('click', event => {
    const point = [event.offsetX,event.offsetY];
    if (!chart.containPixel({gridIndex: 0}, point)) return;
    const index = chart.convertFromPixel({xAxisIndex: 0}, point[0]);
    if (Number.isFinite(index)) selectDate(30 - days + Math.round(index));
  });
  chart.getDom().onkeydown = event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      selectDate(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  };
  render();
}

function spatialView(panel, chart, hasGL) {
  const flat = panel.querySelector('.flatten');
  const rotate = panel.querySelector('.rotate');
  const reset = panel.querySelector('.reset');
  const week = dates.slice(-7);
  let planar = !hasGL;
  const categories = panel.querySelector('.switches');
  let category = Array.from(categories.children).findIndex(button => button.getAttribute('aria-pressed') === 'true');
  let spinning = false;
  let data;
  const describe = ([x,y,count]) => week[x] + ' · ' + times[y] + '–' + (times[y+1] || '24:00') + ' · ' + count + ' 件';
  let cursor = 0;
  function select(index) {
    cursor = index;
    panel.querySelector('output').textContent = describe(data[index]);
  }
  function render() {
    data = submissions.slice(-7).flatMap(([maps,buildings],x) => maps.map((count,y) =>
      [x,y,[count + buildings[y], count, buildings[y]][category]]
    ));
    const peak = data.reduce((best,row) => row[2] > best[2] ? row : best);
    metrics(panel,[['一周投稿（件）',sum(data.map(row => row[2]))],['峰值时段',times[peak[1]]],['时段最高（件）',peak[2]]]);
    select(data.indexOf(peak));
    flat.textContent = planar ? '立体柱图' : '平面热力图';
    flat.hidden = !hasGL;
    rotate.hidden = reset.hidden = planar;
    rotate.setAttribute('aria-pressed',spinning);
    const base = {
      animation:animate, tooltip:{...tooltip, formatter:params => describe(params.value)},
      visualMap:{show:false,min:0,max:peak[2],dimension:2,inRange:{color:palette}}
    };
    if (planar) {
      chart.setOption({...base,grid:{top:14,bottom:36,left:51,right:12},
        xAxis:{...axis,type:'category',data:week},yAxis:{...axis,type:'category',data:times},
        series:[{type:'heatmap',data,itemStyle:{borderWidth:3,borderColor:'#101a38',borderRadius:6}}]
      },true);
      return;
    }
    const dimension = {name:'',type:'category',axisLabel:{color:'#cddaff',fontSize:11},splitLine:gridLines};
    chart.setOption({...base,
      xAxis3D:{...dimension,data:week},yAxis3D:{...dimension,data:times},
      zAxis3D:{...dimension,type:'value',splitNumber:4},
      grid3D:{
        boxWidth:110,boxDepth:96,boxHeight:62,axisLine:{lineStyle:{color:'#566390'}},
        viewControl:{alpha:29,beta:36,distance:chart.getWidth()<480?246:190,minDistance:130,maxDistance:320,autoRotate:spinning,autoRotateSpeed:7},
        light:{main:{intensity:1.2},ambient:{intensity:0.6}}
      },
      series:[{type:'bar3D',data,shading:'lambert',bevelSize:0.12,barSize:9,emphasis:{itemStyle:{color:'#ffcd79'},label:{show:false}}}]
    },true);
  }
  switchGroup(categories, index => { category=index; render(); });
  flat.onclick = () => { planar=!planar; spinning=false; render(); };
  rotate.onclick = () => {
    spinning=!spinning;
    rotate.setAttribute('aria-pressed',spinning);
    chart.setOption({grid3D:{viewControl:{autoRotate:spinning}}});
  };
  reset.onclick = () => { spinning=false; render(); };
  chart.on('click', event => { if (event.componentType==='series') select(event.dataIndex); });
  chart.getDom().onkeydown = event => {
    const step = {ArrowRight:8,ArrowLeft:-8,ArrowUp:1,ArrowDown:-1}[event.key];
    if (!step) return;
    event.preventDefault();
    const next = cursor+step;
    if (next<0 || next>=data.length || (Math.abs(step)===1 && data[next][0]!==data[cursor][0])) return;
    select(next);
  };
  render();
}

const libraries = new Map();
function loadChartLibrary(name) {
  if (!libraries.has(name)) {
    libraries.set(name,new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'vendor/' + name + '/' + name + '.min.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    }));
  }
  return libraries.get(name);
}

let currentDashboard;
function showVisualization(topic) {
  currentDashboard?.disconnect();
  currentDashboard = null;
  const panel = topic.querySelector('.dashboard');
  if (!panel) return;
  const plot = panel.querySelector('.plot');
  const spatial = panel.classList.contains('space');
  let chart;
  const observer = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting || chart) return;
    try {
      await loadChartLibrary('echarts');
      let gl = false;
      if (spatial) {
        const probe = document.createElement('canvas').getContext('webgl');
        gl = Boolean(probe);
        probe?.getExtension('WEBGL_lose_context')?.loseContext();
        if (gl) {
          try { await loadChartLibrary('echarts-gl'); }
          catch { gl = false; }
        }
      }
      if (!plot.offsetWidth || currentDashboard?.observer !== observer || chart) return;
      chart = echarts.init(plot, null, {devicePixelRatio:Math.min(2,devicePixelRatio)});
      if (spatial) spatialView(panel,chart,gl);
      else trendView(panel,chart);
    } catch {
      panel.querySelector('output').textContent = '图表加载失败，请刷新页面重试。';
    }
  }, { rootMargin:'180px' });
  const resize = new ResizeObserver(() => chart?.resize());
  resize.observe(plot);
  observer.observe(plot);
  currentDashboard = { observer, disconnect() {
    observer.disconnect();
    resize.disconnect();
    chart?.dispose();
  }};
}
