# Samsung AC Card

![AC card cooling and heating](images/ac-card.png)

A futuristic, animated neon card **with controls** for **Samsung air conditioners connected to Home Assistant** (SmartThings integration).

- Neon wall unit with animated airflow that changes with the mode: snowflakes when cooling, heat waves when heating, drops when drying, air streams in fan mode, soft diffused air with **WindFree**
- Airflow speed follows the fan speed (Low → Turbo), the flap moves when swing is on
- Big mode label, target temperature, "heading to / target reached", room temperature, humidity, fan, swing, power and energy
- Controls: on/off, temperature − / +, modes (Auto, Cool, Dry, Fan, Heat)
- The fan, swing and 🍃 WF buttons open a choice menu: fan speed (Auto, Low, Medium, High, Turbo), swing (Fixed, Both, Up/down, Left/right) and special modes (None, Sleep, Quiet, Smart, Boost, WindFree, WindFree Sleep)

Italian by default (`lang: en` for English).

## Requirements

Made for **Samsung air conditioners** added to Home Assistant with the **SmartThings** integration (it uses the Samsung presets such as `wind_free`). Other `climate` entities work too, without the WindFree button.

## Installation

**Home Assistant Marketplace (2026.11 and newer):** Settings → Marketplace, search for *Samsung AC Card* and install it.
If it is not in the catalog yet, use **Add from link** with `https://github.com/airox2001/samsung-ac-card` (type: Dashboard).

**HACS (2026.10 and older):** HACS → ⋮ → Custom repositories → `https://github.com/airox2001/samsung-ac-card`, category **Dashboard**, then install *Samsung AC Card*.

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
| `step` | `1` | Temperature step for − / + |

Tapping the unit or the name opens the more-info dialog.

## SmartThings changes (December 2026)

Since **15 December 2026** the official SmartThings integration only works with a paid **SmartThings API Developer Plan** and has to be set up again with a Personal Access Token (Home Assistant 2026.12 and newer). The card itself did not change: the climate entity, its modes and its presets stay the same.

| Integration | Presets the card receives | What works |
|---|---|---|
| SmartThings (official) | `none`, `sleep`, `quiet`, `smart`, `boost`, `wind_free`, `wind_free_sleep` | Everything, including the WindFree airflow and the 🍃 WF button |
| [LocalThings](https://github.com/mbillow/localthings) (custom, local, no cloud) | `none`, `sleep`, `quiet`, `smart`, `speed`, `nano`, `nanosleep` (depends on the model) | Power, modes, temperature, fan, swing and presets. No WindFree airflow, because the unit does not report `wind_free`: from v0.2.1 the WindFree button becomes «✦ Presets» and opens the presets the unit really has; `speed`, `nano` and `nanosleep` get readable labels (Boost/Veloce, Nano, Nano sleep) |

**What to do**
- Staying on SmartThings: activate the Developer Plan, remove the integration and add it again with a new token (see the [Home Assistant docs](https://www.home-assistant.io/integrations/smartthings/)). If your entity IDs change, update `entity`, `humidity`, `power` and `energy` in the card.
- Moving to LocalThings: point `entity` at the new `climate` entity. Humidity, power and energy sensors may have new names too.

## License

MIT
