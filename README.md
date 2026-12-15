# Gale RGB Controller

A smart RGB LED controller for **Google WiFi (Gale / A1340)** running OpenWrt 25.12.

Control your router's status LED directly from LuCI with a modern interface, custom colors, favorites, brightness adjustment, and automated schedules.

## Screenshots

![Gale RGB Controller v2.1.0](screenshots/gale-rgb-controller-v2.1.0.webp)

*Gale RGB Controller — Color Studio, Presets & Favorites, and Smart Schedule.*

## Features

- **Color Studio:** HTML color picker, RGB sliders, HEX color readout, and router color preview.
- **Brightness Control:** Adjust LED brightness independently of the selected color.
- **Quick Presets:** Apply predefined colors quickly.
- **Favorites:** Save and reuse custom colors in the browser used to access LuCI.
- **Smart Schedule:** Create named schedules with start/end times, selected days, colors, and brightness.
- **Automatic Execution:** Schedules run on the router through a `procd` service. LuCI does not need to remain open.
- **Persistent Manual Color:** The last manually applied color is saved in UCI and restored at boot and outside active schedule periods.
- **Signed APK Feed:** Receive package updates through the configured repository.

## Compatibility

| Component | Value |
|---|---|
| Device | Google WiFi (Gale / A1340) |
| OpenWrt | 25.12.6 |
| Target | `ipq40xx/chromium` |
| Architecture | `arm_cortex-a7_neon-vfpv4` |
| Package | `luci-app-gale-rgb` |
| Version | `2.1.0-r1` |
| Package manager | APK |

The application controls these LED devices:

- `/sys/class/leds/LED0_Red`
- `/sys/class/leds/LED0_Green`
- `/sys/class/leds/LED0_Blue`

## Installation

### First-time installation

1. Open the [GitHub Releases](https://github.com/mrezamjd/gale-rgb-controller/releases) page.
2. Download `luci-app-gale-rgb-2.1.0-r1.apk`.
3. Transfer the APK to your router, for example into `/tmp/`.
4. Install it using:

```sh
apk add --allow-untrusted /tmp/luci-app-gale-rgb-2.1.0-r1.apk
```

The initial installation bootstraps the repository public key and repository configuration.

After installation, update the package lists:

```sh
apk update
```

The signed repository should now be trusted by the router.

### Updating

Once the repository has been configured and trusted, update the application with:

```sh
apk update
apk add luci-app-gale-rgb
```

You can also check for updates through LuCI under **System → Software**.

**Important:** Do not run a full firmware upgrade just to update this application. Keep the official OpenWrt package feeds enabled because the application relies on packages provided by those feeds.

## Usage

Open LuCI and navigate to:

**Services → Gale RGB Controller**

### Color Studio

- Select a color using the color picker or RGB sliders.
- Adjust brightness.
- Review the HEX value and router color preview.
- Apply the selected color to the router.

### Presets & Favorites

- Choose a predefined color.
- Save frequently used custom colors as favorites.
- Reuse saved favorites from the same browser.

Favorites are stored locally in the browser and are not synchronized between devices.

### Smart Schedule

- Create a named schedule.
- Select the start and end times.
- Choose the days when the schedule should run.
- Select the desired color and brightness.
- Save and enable the schedule.

The router executes schedules automatically in the background, even when the LuCI browser is closed.

## Repository and Release Publishing

The package repository is hosted on GitHub Pages:

`https://mrezamjd.github.io/gale-rgb-controller/arm_cortex-a7_neon-vfpv4/packages.adb`

The repository index is signed using an APK-compatible RSA key.

- The public key is installed at `/etc/apk/keys/gale-rgb-repo.pem`.
- The private signing key is stored securely as the GitHub Actions secret `APK_SIGNING_PRIVATE_KEY`.
- Never commit or publish the private signing key.

To publish a release:

1. Update the package version and release metadata.
2. Push a version tag, for example `v2.1.0`, or run the release workflow manually.
3. GitHub Actions builds the package using the OpenWrt 25.12.6 SDK.
4. The workflow signs and deploys the package repository to GitHub Pages and publishes the APK as a GitHub Release asset.

GitHub Pages must be configured to use GitHub Actions as its deployment source.

The public key included in the package must match the private key used by GitHub Actions. Key rotation requires a migration plan for existing installations.

## Local Build

Use the matching OpenWrt 25.12.6 SDK for `ipq40xx/chromium`.

Run:

```sh
./build-in-sdk.sh /path/to/openwrt-sdk
```

The resulting APK will be available under the SDK's `bin/packages/` directory.

## Notes and Limitations

- Favorites are browser-local; schedules and the last manually applied color are stored on the router.
- Scheduling depends on the router clock and timezone. NTP synchronization is recommended.
- Schedule periods crossing midnight are supported.
- When schedules overlap, the last matching UCI section takes precedence.
- Brightness is implemented by scaling RGB channel values.
- LED device names and write permissions are checked by the application at runtime.
- Test on a spare Gale router before deploying to multiple devices.

## License

GPL-3.0-or-later. See [LICENSE](LICENSE).

## Links

- [GitHub Repository](https://github.com/mrezamjd/gale-rgb-controller)
- [Releases](https://github.com/mrezamjd/gale-rgb-controller/releases)
- [GitHub Pages Package Feed](https://mrezamjd.github.io/gale-rgb-controller/)