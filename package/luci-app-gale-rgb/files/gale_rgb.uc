'use strict';

let fs = require("fs");

function read_led(name) {
	let p = `/sys/class/leds/${name}/brightness`;
	let s = fs.readfile(p);
	if (s == null)
		return -1;
	return int(trim(s));
}

function write_led(name, value) {
	let p = `/sys/class/leds/${name}/brightness`;
	let f = fs.open(p, "w");
	if (!f)
		return false;
	f.write(`${value}\n`);
	f.close();
	return true;
}

function get_status() {
	return {
		ok: true,
		red: read_led("LED0_Red"),
		green: read_led("LED0_Green"),
		blue: read_led("LED0_Blue")
	};
}

return {
	'luci.gale_rgb': {
		status: {
			call: function() {
				let s = get_status();
				if (s.red < 0 || s.green < 0 || s.blue < 0)
					return { ok: false, error: "LED sysfs brightness file unavailable" };
				return s;
			}
		},
		apply: {
			args: { red: 0, green: 0, blue: 0 },
			call: function(req) {
				let r = req.args.red, g = req.args.green, b = req.args.blue;
				if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255)
					return { ok: false, error: "RGB values must be 0..255" };
				if (!write_led("LED0_Red", r) ||
				    !write_led("LED0_Green", g) ||
				    !write_led("LED0_Blue", b))
					return { ok: false, error: "Unable to write LED brightness" };
				return get_status();
			}
		}
	}
};
