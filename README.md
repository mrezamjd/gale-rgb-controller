# Gale RGB Controller

A LuCI application for controlling the RGB LED on **Google WiFi (Gale)** routers running OpenWrt.

<p align="center">
  <img src="screenshots/gale-rgb-controller.webp" alt="Gale RGB Controller interface" width="850">
</p>

## Features

- RGB LED control with Red, Green and Blue sliders.
- Live router color preview.
- HEX color code display.
- Apply selected color to physical LEDs.
- Reload current hardware LED color.
- Native LuCI integration.
- OpenWrt APK package installation and removal.

## Compatibility

| Component | Version / Target |
|---|---|
| Device | Google WiFi (Gale) |
| OpenWrt | 25.12.6 |
| Target | ipq40xx/chromium |
| Architecture | arm_cortex-a7_neon-vfpv4 |
| Package version | 1.0.4-r1 |

## Installation

Download the APK from the [v1.0.4 Release](https://github.com/mrezamjd/gale-rgb-controller/releases/tag/v1.0.4).

Upload the APK to your router's `/tmp/` directory and run:

```sh
apk add --allow-untrusted /tmp/luci-app-gale-rgb-1.0.4-r1.apk
```

Open LuCI and navigate to:

**Services → Gale RGB Controller**

## Uninstallation

```sh
apk del luci-app-gale-rgb
```

## Build from source

See the detailed build instructions in:

[`package/luci-app-gale-rgb/README.md`](package/luci-app-gale-rgb/README.md)

## Hardware

The application controls these LED sysfs interfaces:

- `LED0_Red`
- `LED0_Green`
- `LED0_Blue`

The sliders update the preview. Physical LEDs change only after pressing Apply.

## License

This project is licensed under **GPL-3.0-or-later**. See [LICENSE](LICENSE).

## Release

[Download Gale RGB Controller v1.0.4](https://github.com/mrezamjd/gale-rgb-controller/releases/tag/v1.0.4)

---

<p align="center">
  Made for Google WiFi (Gale) · OpenWrt
</p>
