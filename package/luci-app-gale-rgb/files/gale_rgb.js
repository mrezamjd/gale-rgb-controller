'use strict';
'require view';
'require rpc';

const callStatus = rpc.declare({ object: 'luci.gale_rgb', method: 'status', expect: {} });
const callApply = rpc.declare({ object: 'luci.gale_rgb', method: 'apply', params: [ 'red', 'green', 'blue' ], expect: {} });
const callScheduleList = rpc.declare({ object: 'luci.gale_rgb', method: 'schedule_list', expect: {} });
const callScheduleAdd = rpc.declare({ object: 'luci.gale_rgb', method: 'schedule_add', params: [ 'name', 'start', 'end', 'days', 'red', 'green', 'blue', 'brightness', 'enabled' ], expect: {} });
const callScheduleDelete = rpc.declare({ object: 'luci.gale_rgb', method: 'schedule_delete', params: [ 'id' ], expect: {} });
const callScheduleToggle = rpc.declare({ object: 'luci.gale_rgb', method: 'schedule_toggle', params: [ 'id', 'enabled' ], expect: {} });

return view.extend({
	load: function() { return Promise.all([ callStatus(), callScheduleList() ]); },
	render: function(data) {
		let status = data[0] || {}, schedules = data[1] && data[1].schedules || [];
		let state = { red: status.ok ? status.red : 0, green: status.ok ? status.green : 0, blue: status.ok ? status.blue : 255, brightness: 100 };
		let root, preview, led, colorInput, hex, brightness, message, scheduleList, presetList;
		function clamp(v, max) { return Math.max(0, Math.min(max || 255, parseInt(v, 10) || 0)); }
		function hexByte(v) { return clamp(v).toString(16).padStart(2, '0').toUpperCase(); }
		function color() { return '#' + hexByte(state.red) + hexByte(state.green) + hexByte(state.blue); }
		function setColor(c) {
			let n = parseInt(c.slice(1), 16);
			state.red = (n >> 16) & 255; state.green = (n >> 8) & 255; state.blue = n & 255;
			updatePreview();
			root.querySelectorAll('[data-rgb]').forEach(function(el) { el.value = state[el.dataset.rgb]; });
			colorInput.value = color();
		}
		function updatePreview() {
			let rgb = state.red + ', ' + state.green + ', ' + state.blue;
			led.style.background = 'linear-gradient(90deg,#101112 0%,rgba(' + rgb + ',.12) 12%,rgba(' + rgb + ',.38) 30%,rgb(' + rgb + ') 50%,rgba(' + rgb + ',.38) 70%,rgba(' + rgb + ',.12) 88%,#101112 100%)';
			led.style.boxShadow = '0 0 ' + Math.max(2, state.brightness / 4) + 'px rgba(' + rgb + ',.45), inset 0 0 5px rgba(' + rgb + ',.25)';
			hex.textContent = color(); colorInput.value = color();
		}
		function card(title, content) { return E('section', { 'class': 'cbi-section', 'style': 'padding:16px;border:1px solid var(--border-color,#ddd);border-radius:14px;margin:16px 0' }, [ E('h3', { 'style': 'margin-top:0' }, title), content ]); }
		function field(label, input) { return E('div', { 'style': 'margin:10px 0' }, [ E('label', { 'style': 'display:block;font-weight:600;margin-bottom:5px' }, label), input ]); }
		function slider(label, key) {
			let input = E('input', { type: 'range', min: '0', max: '255', value: state[key], 'data-rgb': key, style: 'width:100%', input: function(ev) { state[key] = clamp(ev.target.value); updatePreview(); } });
			return field(label + ' · ' + key.toUpperCase(), input);
		}
		led = E('div', { style: 'height:30px;width:92%;border-radius:8px;background:#101112;display:flex;align-items:center;justify-content:center;color:#fff;letter-spacing:.08em;font-size:11px;font-weight:700;text-shadow:0 1px 2px #000;transition:all .15s' }, 'GOOGLE WIFI · GALE');
		preview = E('div', { style: 'min-height:150px;margin:14px 0;padding:18px 5%;border-radius:16px;background:linear-gradient(145deg,#e9ecef,#dfe3e6);display:flex;align-items:center;justify-content:center;box-sizing:border-box' }, E('div', { style: 'width:min(100%,760px);height:108px;border-radius:28px;background:linear-gradient(145deg,#fff,#f5f5f2 55%,#e9e9e5);border:1px solid #d5d6d2;box-shadow:0 9px 22px rgba(0,0,0,.13),inset 0 2px 4px rgba(255,255,255,.95);display:flex;align-items:center;justify-content:center' }, led));
		hex = E('strong', { style: 'font-family:monospace;font-size:1.2em' }, '#0000FF');
		colorInput = E('input', { type: 'color', value: color(), style: 'width:64px;height:42px;border:0;background:transparent;cursor:pointer', change: function(ev) { setColor(ev.target.value); } });
		brightness = E('input', { type: 'range', min: '0', max: '100', value: '100', style: 'width:100%', input: function(ev) { state.brightness = clamp(ev.target.value, 100); updatePreview(); } });
		message = E('p', { 'class': 'cbi-value-description', style: 'margin:12px 0' }, status.ok ? 'LED hardware connected.' : 'LED status unavailable. Check the Gale LED sysfs interfaces.');
		let controls = E('div', {}, [ preview, E('div', { style: 'display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:12px 0' }, [ colorInput, E('div', {}, [ E('div', {}, 'Selected color'), hex ]) ]), slider('Red', 'red'), slider('Green', 'green'), slider('Blue', 'blue'), field('Brightness · ' + state.brightness + '%', brightness), E('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:14px' }, [
			E('button', { 'class': 'btn cbi-button cbi-button-positive', click: function() { let r = Math.round(state.red * state.brightness / 100), g = Math.round(state.green * state.brightness / 100), b = Math.round(state.blue * state.brightness / 100); return callApply(r,g,b).then(function(x) { message.textContent = x && x.ok ? 'Color applied and saved for reboot recovery.' : 'Apply failed: ' + (x.error || 'unknown'); }).catch(function(e) { message.textContent = 'Apply failed: ' + e; }); } }, 'Apply to router'),
			E('button', { 'class': 'btn cbi-button', click: function() { setColor('#0000FF'); state.brightness = 100; brightness.value = 100; } }, 'Reset preview'),
			E('button', { 'class': 'btn cbi-button', click: function() { return callStatus().then(function(s) { if (!s.ok) throw new Error(s.error); state.red=s.red;state.green=s.green;state.blue=s.blue;setColor(color());message.textContent='Hardware color loaded.'; }).catch(function(e) { message.textContent='Reload failed: '+e; }); } }, 'Read hardware')
		]), message ]);
		let presets = [ ['Blue','#0000FF'],['Ice','#55CCFF'],['Green','#22C55E'],['Amber','#F59E0B'],['Red','#EF4444'],['Violet','#A855F7'],['Pink','#EC4899'],['White','#FFFFFF'],['Warm white','#FFD6A0'],['Off','#000000'] ];
		function renderPresets() {
			let custom = []; try { custom = JSON.parse(localStorage.getItem('gale-rgb-presets') || '[]'); } catch(e) {}
			presetList.innerHTML = '';
			presets.forEach(function(p) { presetList.appendChild(E('button', { 'class':'btn cbi-button', style:'display:inline-flex;align-items:center;gap:7px;margin:4px', click:function(){ setColor(p[1]); } }, [ E('span',{style:'display:inline-block;width:16px;height:16px;border-radius:50%;background:'+p[1]+';border:1px solid #888'}), p[0] ])); });
			custom.forEach(function(p, i) { presetList.appendChild(E('span',{style:'display:inline-flex;align-items:center;margin:4px'},[E('button',{'class':'btn cbi-button',style:'display:inline-flex;align-items:center;gap:7px',click:function(){setColor(p[1]);}},[E('span',{style:'display:inline-block;width:16px;height:16px;border-radius:50%;background:'+p[1]+';border:1px solid #888'}),p[0]]),E('button',{'class':'btn cbi-button cbi-button-negative',style:'margin-left:3px',click:function(){custom.splice(i,1);localStorage.setItem('gale-rgb-presets',JSON.stringify(custom));renderPresets();}},'×')])); });
		}
		presetList = E('div', {});
		let savePreset = E('button', { 'class':'btn cbi-button', click:function(){ let name=prompt('Name this color:'); if(!name)return; let a=[];try{a=JSON.parse(localStorage.getItem('gale-rgb-presets')||'[]');}catch(e){} a.push([name.slice(0,24),color()]);localStorage.setItem('gale-rgb-presets',JSON.stringify(a));renderPresets(); } }, 'Save current color');
		let presetContent = E('div', {}, [presetList, savePreset]); renderPresets();
		function refreshSchedules() {
			return callScheduleList().then(function(res) {
				scheduleList.innerHTML='';
				(res.schedules||[]).forEach(function(s) {
					scheduleList.appendChild(E('div',{style:'display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border-color,#ddd)'},[
						E('div',{},[E('strong',{},s.name||'Lighting schedule'),E('div',{style:'font-size:.9em;opacity:.75'},s.start+' – '+s.end+' · '+s.days+' · '+s.brightness+'%'),E('div',{style:'font-size:.85em;opacity:.75'},'#'+hexByte(s.red)+hexByte(s.green)+hexByte(s.blue)+' · '+(s.enabled?'Enabled':'Disabled'))]),
						E('div',{style:'display:flex;gap:6px;flex-wrap:wrap'},[
							E('button',{'class':'btn cbi-button',click:function(){return callScheduleToggle(s.id,s.enabled?0:1).then(refreshSchedules);}},s.enabled?'Pause':'Enable'),
							E('button',{'class':'btn cbi-button cbi-button-negative',click:function(){return callScheduleDelete(s.id).then(refreshSchedules);}},'Delete')
						])
					]));
				});
				if (!res.schedules || !res.schedules.length) scheduleList.appendChild(E('p',{style:'opacity:.7'},'No schedules yet. Add your first lighting period below.'));
			}).catch(function(e){scheduleList.textContent='Could not load schedules: '+e;});
		}
		let name = E('input',{type:'text',placeholder:'e.g. Sleep mode',maxlength:'32', 'class':'cbi-input-text',style:'width:100%'});
		let start = E('input',{type:'time',value:'22:00','class':'cbi-input-text'}), end = E('input',{type:'time',value:'07:00','class':'cbi-input-text'});
		let days = E('select',{'class':'cbi-input-select',style:'width:100%'},[E('option',{value:'1 2 3 4 5 6 7'},'Every day'),E('option',{value:'1 2 3 4 5'},'Weekdays'),E('option',{value:'6 7'},'Weekends')]);
		let schedBrightness = E('input',{type:'number',min:'0',max:'100',value:'10','class':'cbi-input-text',style:'width:100%'});
		let schedColor = E('input',{type:'color',value:'#000000'});
		scheduleList = E('div',{});
		let addSchedule = E('button',{'class':'btn cbi-button cbi-button-positive',click:function(){let n=clamp(schedBrightness.value,100);if(!name.value.trim()){message.textContent='Enter a name for this schedule.';return;}let c=parseInt(schedColor.value.slice(1),16);return callScheduleAdd(name.value.trim(),start.value,end.value,days.value,(c>>16)&255,(c>>8)&255,c&255,n,1).then(function(r){if(!r.ok)throw new Error(r.error);message.textContent='Schedule saved on router.';return refreshSchedules();}).catch(function(e){message.textContent='Could not save schedule: '+e;});}},'Add schedule');
		let scheduleForm = E('div',{},[field('Schedule name',name),E('div',{style:'display:grid;grid-template-columns:1fr 1fr;gap:10px'},[field('Start time',start),field('End time',end)]),field('Days',days),field('Color',schedColor),field('Brightness (0–100%)',schedBrightness),addSchedule]);
		let scheduleContent = E('div',{},[scheduleList,E('h4',{},'Create lighting period'),scheduleForm,E('p',{style:'font-size:.85em;opacity:.7'},'Schedules run on the router itself and do not depend on keeping LuCI open. Router time must be set correctly.')]);
		root = E('div',{'class':'cbi-map'},[E('h2',{},'Gale RGB Controller'),E('p',{style:'opacity:.7;margin-top:-4px'},'Google WiFi · Gale · Smart lighting'),card('Color Studio',controls),card('Presets & Favorites',presetContent),card('Smart Schedule',scheduleContent)]);
		updatePreview(); refreshSchedules();
		return root;
	}
});
