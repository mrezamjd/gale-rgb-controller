'use strict';
'require view';
'require rpc';
'require ui';
'require dom';

const callStatus = rpc.declare({
	object: 'luci.gale_rgb',
	method: 'status',
	expect: { }
});

const callApply = rpc.declare({
	object: 'luci.gale_rgb',
	method: 'apply',
	params: [ 'red', 'green', 'blue' ],
	expect: { }
});

return view.extend({
	load: function() {
		return callStatus();
	},

	render: function(status) {
		let state = {
			red: status && status.ok ? status.red : 0,
			green: status && status.ok ? status.green : 0,
			blue: status && status.ok ? status.blue : 255
		};
		let preview, led, hex, sliders, message, apply;

		function clamp(v) { return Math.max(0, Math.min(255, Number(v) || 0)); }
		function hexByte(v) { return clamp(v).toString(16).padStart(2, '0').toUpperCase(); }
		function color() { return `#${hexByte(state.red)}${hexByte(state.green)}${hexByte(state.blue)}`; }

		function updatePreview() {
			let rgb = `${state.red}, ${state.green}, ${state.blue}`;
			let dim = `rgba(${rgb}, 0.10)`;
			let mid = `rgba(${rgb}, 0.28)`;
			let peak = `rgb(${rgb})`;

			led.style.background = `linear-gradient(90deg,
				#101112 0%,
				${dim} 12%,
				${mid} 30%,
				${peak} 50%,
				${mid} 70%,
				${dim} 88%,
				#101112 100%)`;
			led.style.boxShadow = `0 0 12px rgba(${rgb}, 0.24), inset 0 0 5px rgba(${rgb}, 0.22)`;
			hex.textContent = color();
		}

		function slider(label, key) {
			return E('div', { 'class': 'cbi-value' }, [
				E('label', { 'class': 'cbi-value-title' }, label),
				E('div', { 'class': 'cbi-value-field' }, [
					E('input', {
						'type': 'range', 'min': '0', 'max': '255', 'step': '1',
						'value': state[key], 'class': 'cbi-input-range',
						'style': 'width:100%',
						'input': function(ev) {
							state[key] = clamp(ev.target.value);
							updatePreview();
						}
					})
				])
			]);
		}

		led = E('div', {
			'style': 'height:32px;width:92%;border-radius:7px;background:#101112;display:flex;align-items:center;justify-content:center;color:#fff;letter-spacing:.08em;font-size:12px;font-weight:700;text-shadow:0 1px 2px #000;transition:background .12s ease,box-shadow .12s ease;'
		}, 'GOOGLE WIFI · GALE');

		preview = E('div', {
			'style': 'min-height:164px;margin:16px 0 18px;padding:18px 5%;border-radius:16px;background:linear-gradient(145deg,#e9ecef,#dfe3e6);display:flex;align-items:center;justify-content:center;box-sizing:border-box;'
		}, E('div', {
			'style': 'width:min(100%,760px);height:116px;border-radius:28px;background:linear-gradient(145deg,#ffffff 0%,#f5f5f2 55%,#e9e9e5 100%);border:1px solid #d5d6d2;box-shadow:0 9px 22px rgba(0,0,0,.13),inset 0 2px 4px rgba(255,255,255,.95),inset 0 -2px 5px rgba(0,0,0,.045);display:flex;align-items:center;justify-content:center;'
		}, led));

		hex = E('strong', { 'style': 'font-family:ui-monospace,monospace;font-size:1.15em;letter-spacing:.04em' }, '#0000FF');

		sliders = E('div', {}, [
			slider('Red', 'red'),
			slider('Green', 'green'),
			slider('Blue', 'blue')
		]);

		message = E('p', { 'class': 'cbi-value-description', 'style': 'margin-top:12px' },
			'Slider changes affect only this preview. Press Apply to change the physical LEDs.');

		apply = E('button', {
			'class': 'btn cbi-button cbi-button-positive',
			'click': function() {
				apply.disabled = true;
				message.textContent = 'Applying…';
				return callApply(state.red, state.green, state.blue).then(function(res) {
					message.textContent = res && res.ok ? 'LED color applied.' : 'Apply failed: ' + (res.error || 'unknown error');
				}).catch(function(err) {
					message.textContent = 'Apply failed: ' + err;
				}).finally(function() { apply.disabled = false; });
			}
		}, 'Apply');

		let reload = E('button', {
			'class': 'btn cbi-button',
			'style': 'margin-left:8px',
			'click': function() {
				message.textContent = 'Reading current LED color…';
				return callStatus().then(function(s) {
					if (!s || !s.ok) throw new Error(s && s.error || 'status unavailable');
					state.red = s.red; state.green = s.green; state.blue = s.blue;
					sliders.querySelectorAll('input[type="range"]').forEach(function(input, i) {
						input.value = [state.red, state.green, state.blue][i];
					});
					updatePreview();
					message.textContent = 'Loaded current hardware color.';
				}).catch(function(e) { message.textContent = 'Reload failed: ' + e; });
			}
		}, 'Reload hardware color');

		let root = E('div', { 'class': 'cbi-map' }, [
			E('h2', {}, 'Gale RGB Controller'),
			E('p', { 'style': 'color:#777;margin-top:-4px' }, 'Google WiFi · Gale'),
			preview,
			E('div', { 'style': 'margin:8px 0 14px' }, ['HEX: ', hex]),
			sliders,
			E('div', { 'style': 'margin-top:16px' }, [apply, reload]),
			message
		]);

		updatePreview();
		return root;
	}
});
