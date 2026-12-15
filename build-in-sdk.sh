#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  echo "Usage: $0 /path/to/openwrt-sdk-root" >&2
  exit 2
fi

SDK=$(cd "$1" && pwd)
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

mkdir -p "$SDK/package/luci-app-gale-rgb"
cp -a "$HERE/package/luci-app-gale-rgb/." "$SDK/package/luci-app-gale-rgb/"

cd "$SDK"

echo "Preparing non-interactive OpenWrt SDK configuration..."
make defconfig

echo "Compiling Gale RGB Controller..."
make package/luci-app-gale-rgb/compile V=s

echo
echo "APK output:"
find "$SDK/bin/packages" -type f -name 'luci-app-gale-rgb*.apk' -print
