# Gale RGB Controller

A LuCI smart-lighting controller for the RGB status LED on Google WiFi (Gale) running OpenWrt 25.12.

## Version 2.1.0

- Color Studio: HTML color picker, RGB sliders, HEX readout and router preview.
- Brightness control and quick color presets.
- User-saved color favorites (saved in the browser used to access LuCI).
- Router-side schedules with named periods, start/end time, day groups, color and brightness.
- Schedule execution runs on the router through a `procd` service; LuCI does not need to remain open.
- Last manually applied color is stored in UCI and restored at boot and outside active schedule periods.
- Signed APK repository feed for in-LuCI updates through **System → Software**.

## Compatibility

| Component | Value |
|---|---|
| Device | Google WiFi (Gale / A1340) |
| OpenWrt | 25.12.6 (APK package manager) |
| Target | `ipq40xx/chromium` |
| Device architecture | `arm_cortex-a7_neon-vfpv4` |
| Package | `luci-app-gale-rgb` |
| Version | `2.1.0-r1` |

The application uses `/sys/class/leds/LED0_Red`, `LED0_Green` and `LED0_Blue`.

## First installation

For the one-time migration from older releases, install the first v2.1 package once (the initial package is not yet trusted by the router):

```sh
apk add --allow-untrusted /tmp/luci-app-gale-rgb-2.1.0-r1.apk
```

The package installs the repository public key and a repository entry for the Gale architecture. Then open **System → Software**, click **Update lists**, and future versions will appear as normal package upgrades. Keep the official OpenWrt feeds enabled because package dependencies come from them.

After the initial installation, do not use `apk upgrade` for the whole firmware. Update only `luci-app-gale-rgb` from LuCI Software or with:

```sh
apk update
apk add luci-app-gale-rgb
```

## Repository signing and release publishing

The repository index is signed with an APK-compatible RSA private key. The matching public key is installed by the package at `/etc/apk/keys/gale-rgb-repo.pem`.

1. Add the contents of the maintainer's private key file as the GitHub Actions repository secret named `APK_SIGNING_PRIVATE_KEY`.
2. Never commit or upload the private key. Keep it in a password manager or other secure offline backup.
3. Push a tag such as `v2.1.0` (or run the workflow manually). GitHub Actions builds against the OpenWrt 25.12.6 SDK, creates a signed `packages.adb`, deploys the feed to GitHub Pages and attaches the APK to the GitHub Release.
4. Enable GitHub Pages with **GitHub Actions** as its build/deployment source if it is not already enabled.

The public key in the package must always match the private key in the GitHub Actions secret. If the signing key is rotated, publish a migration release trusted by the old key before switching clients to the new key.

## Build locally

Use the exact OpenWrt 25.12.6 `ipq40xx/chromium` SDK. Extract it, then run:

```sh
./build-in-sdk.sh /path/to/openwrt-sdk
```

The resulting APK is under `bin/packages/*/base/` in the SDK.

## Notes and limitations

- User favorites are browser-local in this 2.1 release; schedules and last-applied color are stored on the router.
- Correct scheduling depends on the router clock and timezone being configured (NTP recommended).
- Schedule periods that cross midnight are supported. For overlapping schedules, the last matching UCI section wins.
- Brightness is implemented by scaling the RGB channel values; this is appropriate for the three Gale sysfs brightness LEDs.
- Test the package on a spare Gale router before broad deployment. Hardware LED names and write permissions are checked by the app at runtime.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).
