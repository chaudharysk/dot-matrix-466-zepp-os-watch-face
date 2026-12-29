# Dot Matrix 466 — Watch face for Zepp OS

Dot Matrix 466 is an independent digital watch face for the **Amazfit Active 3 Premium** running **Zepp OS 5.0**. It pairs a white dot-matrix clock on black with a red seconds marker, daily steps, date and battery level.

466 × 466 round display · 12/24-hour clock · Always-on display · App ID `1145047`

![Active face with white dot-matrix numerals, a red weekday badge and red seconds marker](preview/active.png)

[12-hour example with full-width readings](preview/12-hour.png) · [Always-on example](preview/always-on.png)

The clock follows the watch's time format. Weekday and month names appear in English. The always-on view keeps just the clock and uses smaller, dimmer dots.

The device and platform names identify compatibility. This project has no affiliation with or endorsement from the manufacturers.

## Build locally

Run the commands below in PowerShell from the project folder. The installed Zeus CLI 1.10.3 is available through its npm command wrapper even if `zeus` is missing from PATH.

```powershell
$zeus = Join-Path $env:APPDATA 'npm\zeus.cmd'
$target = '466x466-amazfit-active-3-premium'
& $zeus build --target $target
```

Zeus writes the `.zab` to `dist\`. The PNGs are already in the project. No login or asset generation is needed to build.

## Preview and install on the watch

1. Pair the Active 3 Premium in the Zepp phone app. Keep the watch connected over Bluetooth and put the phone and computer on the same trusted Wi-Fi network.
2. In Zepp, open **Profile → Settings → About**. Tap the Zepp icon seven times to enable [Developer Mode](https://docs.zepp.com/docs/guides/tools/zepp-app/).
3. In the same PowerShell window, sign in to Zeus with the account used on the phone. Zeus 1.10.3 checks sign-in even for a local preview. Run the second command after sign-in completes.

   ```powershell
   & $zeus login
   & $zeus preview --local --target $target
   ```

4. Leave that terminal running. In Zepp, open **Profile → your paired Active 3 Premium → Developer Mode → Scan**. Scan the terminal QR code, choose **Install**, and wait for sync to finish.
5. Press **Ctrl+C** to stop the local server. If necessary, long-press the current watch face and select **Dot Matrix 466**. To see the dim version, enable always-on display and choose the style that follows the current face.

The `--local` option in this version of Zeus serves the package from your computer. Keep that flag for a local preview. If the phone cannot reach the QR address, check that both devices can communicate over Wi-Fi. With multiple network adapters, add `--host` followed by the PC's Wi-Fi IPv4 address. The [Zeus CLI guide](https://docs.zepp.com/docs/guides/tools/cli/) covers the simulator and the standard online preview workflow.

## Other previews

The PNGs above are offline renders with sample values. To try a live simulator preview, launch [Zepp OS Simulator](https://docs.zepp.com/docs/guides/tools/simulator/download/) and start the Active 3 Premium device image if available. With the device running, use `& $zeus dev --target $target`. Press **Ctrl+C** when finished. If the simulator lacks this model, use the watch preview above to test the exact target.

## Implementation and artwork

- [Zepp's device table](https://docs.zepp.com/docs/reference/related-resources/device-list/) lists API level 4.2 for this model on Zepp OS 5.0. The manifest targets that API and retains the four original device sources.
- [watchface/index.js](watchface/index.js) uses native `@zos/ui` watch face widgets. `IMG_TIME`, `TIME_POINTER`, `IMG_DATE` and `IMG_WEEK` follow the clock. `TEXT_IMG` and `IMG_LEVEL` use Zepp's [step and battery data types](https://docs.zepp.com/docs/watchface/api/hmUI/widget/data_type/). There is no polling or background service.
- [tools/assets.cjs](tools/assets.cjs) defines the dot grid, dial and icons. [tools/lettering.cjs](tools/lettering.cjs) draws the smaller digits, date and AM/PM labels from geometric paths. The artwork needs no external fonts or brand assets.
- [tools/preview.cjs](tools/preview.cjs) reads the widget positions, checks the referenced sprites and renders the previews and 314 × 314 picker icon. It approximates native layout and sensor values.

To regenerate the artwork on Windows using the copy of Sharp bundled with Zeus 1.10.3, run these commands in a fresh PowerShell window from the project folder.

```powershell
$env:NODE_PATH = Join-Path (npm.cmd root -g) '@zeppos\zeus-cli\node_modules'
node tools/assets.cjs
node tools/preview.cjs
```
