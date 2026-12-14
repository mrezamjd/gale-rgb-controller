# Gale RGB Controller 2.0.0 — build and release

Target: OpenWrt 25.12.6, `ipq40xx/chromium`, Google WiFi Gale, package architecture `all`.

## Build

Use the matching OpenWrt SDK for `ipq40xx/chromium` and run from the repository root:

```sh
./build-in-sdk.sh /path/to/openwrt-sdk
```

## Runtime design

- LuCI view: `files/gale_rgb.js`
- rpcd Ucode backend: `files/gale_rgb.uc`
- UCI settings: `/etc/config/gale-rgb`
- procd service: `/etc/init.d/gale-rgb`
- schedule worker: `/usr/sbin/gale-rgb-scheduler`
- schedule sections: `config schedule` in `/etc/config/gale-rgb`

The service restores the last manual color at boot and checks schedule windows every 30 seconds. Overnight windows use the selected start day, including after midnight. The router clock/timezone must be correct.

## Feed

The package installs the repository public key and the feed URL in `/etc/apk/repositories.d/gale-rgb.list`. GitHub Actions builds a signed `packages.adb` using `secrets.APK_SIGNING_PRIVATE_KEY`, then deploys it to GitHub Pages. The private signing key must match `files/etc/apk/keys/gale-rgb-repo.pem` and must never be committed.

## Validation

Before production rollout, build with the exact SDK and test on Gale hardware. Verify LED sysfs writes, rpcd permissions, schedule boundaries, reboot recovery, and a real v1.0.4 → v2.0.0 package upgrade.
