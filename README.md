# Samsung AC Card

![AC card cooling and heating](images/ac-card.png)

A futuristic, animated neon card **with controls** for **Samsung air conditioners connected to Home Assistant** (SmartThings integration).

- Neon wall unit with animated airflow that changes with the mode: snowflakes when cooling, heat waves when heating, drops when drying, air streams in fan mode, soft diffused air with **WindFree**
- Airflow speed follows the fan speed (Low → Turbo), the flap moves when swing is on
- Big mode label, target temperature, "heading to / target reached", room temperature, humidity, fan, swing, power and energy
- Controls: on/off, temperature − / +, modes (Auto, Cool, Dry, Fan, Heat). − / + send one command 0.9 s after the last tap; nothing is sent if the unit becomes unavailable meanwhile or you open the temperature drop-down
- **Tap the set temperature** to open a drop-down with every value from the unit's `min_temp` to `max_temp` in steps of `target_temp_step`: the current one is highlighted and the list opens on it. Tap a value to set it, or type one (comma or dot, e.g. `22,5`) and press **Set**. Values outside the range or that are not numbers show an error and send nothing; typed values are rounded to the step. Cancel, ✕, Esc or a tap outside close it without sending anything. Keyboard: arrows, Home/End, Enter, Esc

  <img src="images/ac-card-menu.png" alt="Temperature drop-down" width="320">

- The fan, swing and 🍃 WF buttons open a choice menu: fan speed (Auto, Low, Medium, High, Turbo), swing (Fixed, Both, Up/down, Left/right) and special modes (None, Sleep, Quiet, Smart, Boost, WindFree, WindFree Sleep)

Italian by default (`lang: en` for English).

## Requirements

Made for **Samsung air conditioners** added to Home Assistant with the **SmartThings** integration (it uses the Samsung presets such as `wind_free`). Other `climate` entities work too, without the WindFree button.

## Installation

**HACS (recommended):** Samsung AC Card is in the default HACS catalog.
Open HACS → search for **Samsung AC Card** → **Download** → refresh the browser.
On Home Assistant 2026.11 and newer HACS is built in: you find it under **Settings → Marketplace**.

**Manual:** copy `ac-card.js` to `/config/www/` and add the resource `/local/ac-card.js` (JavaScript module) in Settings → Dashboards → Resources.

## Example

```yaml
type: custom:ac-card
entity: climate.living_room_ac
name: Living room
humidity: sensor.living_room_ac_relative_humidity_measurement   # optional
power: sensor.living_room_ac_power                             # optional
energy: sensor.living_room_ac_energy                           # optional
```

## Options

| Option | Default | Description |
|---|---|---|
| `entity` | required | `climate` entity |
| `name` | friendly name | Title |
| `lang` | `it` | `it` or `en` |
| `humidity` | — | Humidity sensor |
| `power` | — | Power sensor (W) |
| `energy` | — | Energy sensor (kWh) |
| `step` | `1` | Temperature step for − / + and the drop-down, used only when the entity has no `target_temp_step` |

Tapping the unit or the name opens the more-info dialog.

No command is sent while the entity is `unavailable`/`unknown`, or when the set temperature, `min_temp` or `max_temp` is missing: the − / + buttons and the drop-down then do nothing. If the entity does not exist (a typo, a renamed entity) the card says «Entità non trovata: …» / "Entity not found: …" and recovers by itself when it appears.

## SmartThings changes (December 2026)

Since **15 December 2026** the official SmartThings integration only works with a paid **SmartThings API Developer Plan** and has to be set up again with a Personal Access Token (Home Assistant 2026.12 and newer). The card itself did not change: the climate entity, its modes and its presets stay the same.

| Integration | Presets the card receives | What works |
|---|---|---|
| SmartThings (official) | `none`, `sleep`, `quiet`, `smart`, `boost`, `wind_free`, `wind_free_sleep` | Everything, including the WindFree airflow and the 🍃 WF button |
| [LocalThings](https://github.com/mbillow/localthings) (custom, local, no cloud) | `none`, `sleep`, `quiet`, `smart`, `speed`, `nano`, `nanosleep` (depends on the model) | Power, modes, temperature, fan, swing and presets. No WindFree airflow, because the unit does not report `wind_free`: from v0.2.1 the WindFree button becomes «✦ Presets» and opens the presets the unit really has; `speed`, `nano` and `nanosleep` get readable labels (Boost/Veloce, Nano, Nano sleep) |

**What to do**
- Staying on SmartThings: activate the Developer Plan, remove the integration and add it again with a new token (see the [Home Assistant docs](https://www.home-assistant.io/integrations/smartthings/)). If your entity IDs change, update `entity`, `humidity`, `power` and `energy` in the card.
- Moving to LocalThings: point `entity` at the new `climate` entity. Humidity, power and energy sensors may have new names too.

## Fonts

The card works fully offline: it makes no request to Google Fonts or any other server.
The Orbitron, Rajdhani and Righteous fonts (latin subset) are embedded in `ac-card.js`. They are licensed under the SIL Open Font License 1.1, see [OFL.txt](OFL.txt).

## License

[MIT](LICENSE) © 2026 airox2001 (code). The embedded fonts: SIL Open Font License 1.1, see [OFL.txt](OFL.txt).
