# Gale RGB Controller 1.0.4 — OpenWrt APK build source

Target confirmed by device:
- OpenWrt 25.12.6
- target `ipq40xx/chromium`
- subtarget device Google WiFi (Gale)
- SDK architecture target `arm_cortex-a7_neon-vfpv4`

The preview uses a fixed matte-white router shell and a narrow RGB light bar whose color fades toward both ends. The RPC backend uses the Ucode `fs` module for sysfs access.

This is **build source**, not a precompiled APK. Build it with the exact OpenWrt 25.12.6 SDK on a Linux x86_64 host. The router's `apk` command installs/removes packages; it does not compile them.

## Build

1. Download and extract the matching SDK from:
   https://downloads.openwrt.org/releases/25.12.6/targets/ipq40xx/chromium/
   File name begins:
   `openwrt-sdk-25.12.6-ipq40xx-chromium_gcc-14.3.0_musl_eabi.Linux-x86_64.tar.zst`

2. Copy this package directory into the SDK:
   `package/luci-app-gale-rgb`

3. From the SDK root:
   ```sh
   make package/luci-app-gale-rgb/compile V=s
   ```

4. The resulting `.apk` is in:
   `bin/packages/*/base/`

## Install on Gale

Copy the generated APK to `/tmp/` on the router, then:
```sh
apk add --allow-untrusted /tmp/luci-app-gale-rgb_1.0.4-r1.apk
```

## Uninstall
```sh
apk del luci-app-gale-rgb
```

The package owns only its four installed files. APK removes those files on uninstall; post-install/removal hooks reload rpcd and uhttpd.

## Hardware
The RPC backend accesses only:
- `/sys/class/leds/LED0_Red/brightness`
- `/sys/class/leds/LED0_Green/brightness`
- `/sys/class/leds/LED0_Blue/brightness`

Sliders update the preview only. Physical LEDs change only after Apply. Reload reads current sysfs values.

## Important validation
Build and test on the target before treating this as production-ready. This source bundle is not a claim that the APK has been compiled or tested on the physical router. Confirm the sysfs LED names exist and that `rpcd-mod-ucode` is installed.
