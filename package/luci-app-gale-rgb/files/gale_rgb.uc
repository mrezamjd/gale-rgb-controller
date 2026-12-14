'use strict';

let fs = require("fs");
let uci = require("uci").cursor();

function read_led(name) {
        let s = fs.readfile(`/sys/class/leds/${name}/brightness`);
        if (s == null)
                return -1;
        return int(trim(s));
}

function write_led(name, value) {
        let f = fs.open(`/sys/class/leds/${name}/brightness`, "w");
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

function valid_number(v, min, max) {
        let t = type(v);

        if (t != "int" && t != "double")
                return false;

        return v >= min && v <= max && int(v) == v;
}

function valid_rgb(r, g, b) {
        return valid_number(r, 0, 255) &&
               valid_number(g, 0, 255) &&
               valid_number(b, 0, 255);
}

function schedule_exists(id) {
        let found = false;

        uci.foreach("gale-rgb", "schedule", function(s) {
                if (s[".name"] == id)
                        found = true;
        });

        return found;
}

return {
        'luci.gale_rgb': {
                status: {
                        call: function() {
                                let s = get_status();

                                if (s.red < 0 || s.green < 0 || s.blue < 0)
                                        return {
                                                ok: false,
                                                error: "LED sysfs brightness file unavailable"
                                        };

                                return s;
                        }
                },

                apply: {
                        args: {
                                red: 0,
                                green: 0,
                                blue: 0
                        },

                        call: function(req) {
                                let r = req.args.red;
                                let g = req.args.green;
                                let b = req.args.blue;

                                if (!valid_rgb(r, g, b))
                                        return {
                                                ok: false,
                                                error: "RGB values must be integers from 0 to 255"
                                        };

                                if (!write_led("LED0_Red", r) ||
                                    !write_led("LED0_Green", g) ||
                                    !write_led("LED0_Blue", b))
                                        return {
                                                ok: false,
                                                error: "Unable to write LED brightness"
                                        };

                                uci.set("gale-rgb", "settings", "last_red", "" + r);
                                uci.set("gale-rgb", "settings", "last_green", "" + g);
                                uci.set("gale-rgb", "settings", "last_blue", "" + b);

                                uci.commit("gale-rgb");

                                return get_status();
                        }
                },

                schedule_add: {
                        args: {
                                name: "string",
                                start: "string",
                                end: "string",
                                days: "string",
                                red: 0,
                                green: 0,
                                blue: 0,
                                brightness: 0,
                                enabled: 0
                        },

                        call: function(req) {
                                let a = req.args;

                                if (type(a.name) != "string" ||
                                    !match(a.start, /^([01][0-9]|2[0-3]):[0-5][0-9]$/) ||
                                    !match(a.end, /^([01][0-9]|2[0-3]):[0-5][0-9]$/))
                                        return {
                                                ok: false,
                                                error: "Invalid name or time format"
                                        };

                                if (!valid_rgb(a.red, a.green, a.blue) ||
                                    !valid_number(a.brightness, 0, 100) ||
                                    !valid_number(a.enabled, 0, 1))
                                        return {
                                                ok: false,
                                                error: "Invalid schedule values"
                                        };

                                let day_text = trim(a.days);
                                let days = split(day_text, " ");
                                let seen = {};

                                if (!length(day_text) || !length(days) || length(days) > 7)
                                        return {
                                                ok: false,
                                                error: "Invalid schedule days"
                                        };

                                for (let day in days) {
                                        if (!match(day, /^[1-7]$/) || seen[day])
                                                return {
                                                        ok: false,
                                                        error: "Days must be unique numbers from 1 to 7"
                                                };

                                        seen[day] = true;
                                }

                                let id = uci.add("gale-rgb", "schedule");

                                if (!id)
                                        return {
                                                ok: false,
                                                error: "Unable to create schedule"
                                        };

                                uci.set("gale-rgb", id, "name", substr(a.name, 0, 32));
                                uci.set("gale-rgb", id, "start", a.start);
                                uci.set("gale-rgb", id, "end", a.end);
                                uci.set("gale-rgb", id, "days", day_text);
                                uci.set("gale-rgb", id, "red", "" + a.red);
                                uci.set("gale-rgb", id, "green", "" + a.green);
                                uci.set("gale-rgb", id, "blue", "" + a.blue);
                                uci.set("gale-rgb", id, "brightness", "" + a.brightness);
                                uci.set("gale-rgb", id, "enabled", "" + a.enabled);

                                uci.commit("gale-rgb");

                                return {
                                        ok: true,
                                        id: id
                                };
                        }
                },

                schedule_list: {
                        call: function() {
                                let out = [];

                                uci.foreach("gale-rgb", "schedule", function(s) {
                                        push(out, {
                                                id: s[".name"],
                                                name: s.name,
                                                start: s.start,
                                                end: s.end,
                                                days: s.days,
                                                red: int(s.red),
                                                green: int(s.green),
                                                blue: int(s.blue),
                                                brightness: int(s.brightness),
                                                enabled: int(s.enabled)
                                        });
                                });

                                return {
                                        ok: true,
                                        schedules: out
                                };
                        }
                },

                schedule_toggle: {
                        args: {
                                id: "string",
                                enabled: 0
                        },

                        call: function(req) {
                                let id = req.args.id;
                                let enabled = req.args.enabled;

                                if (!match(id, /^cfg[0-9a-f]+$/) ||
                                    !valid_number(enabled, 0, 1) ||
                                    !schedule_exists(id))
                                        return {
                                                ok: false,
                                                error: "Invalid schedule"
                                        };

                                uci.set("gale-rgb", id, "enabled", "" + enabled);
                                uci.commit("gale-rgb");

                                return { ok: true };
                        }
                },

                schedule_delete: {
                        args: {
                                id: "string"
                        },

                        call: function(req) {
                                let id = req.args.id;

                                if (!match(id, /^cfg[0-9a-f]+$/) ||
                                    !schedule_exists(id))
                                        return {
                                                ok: false,
                                                error: "Invalid schedule ID"
                                        };

                                uci.delete("gale-rgb", id);
                                uci.commit("gale-rgb");

                                return { ok: true };
                        }
                }
        }
};
