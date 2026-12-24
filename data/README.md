# Starfield Item IDs: data files

This folder holds the data behind [Starfield Item IDs](https://taosecurity.github.io/starfield-item-ids/) as plain files that scripts and AI tools can read.

The page lists every item a player can spawn with the console, from the base game, Shattered Space, Terran Armada, Free Lanes, Trackers Alliance and Watchtower. The files below hold the same list.

The data was read from Starfield game version 1.16.244.0.

## Files

- `items.json` and `items.csv` hold every item the page lists (6,019 rows).

The JSON file is one object with the keys `game_version`, `generated` (the date the files were made), `source` (the page address), `fields` (a one-sentence description of every field) and `rows` (the list of records). The CSV file holds the same rows in UTF-8 with a header row.

A value that does not apply appears as an empty string (or an empty list) in the JSON file and as an empty cell in the CSV file.

Some text cells start with a plus sign, a minus sign, an equals sign or an at sign. Spreadsheet programs may read such cells as formulas, so import the CSV file with every column set to text, or use the JSON file instead. The data itself is not altered.

## Every item the page lists

Each row is one item. The rows are in the page's order: group first, then item name.

| Field | Meaning |
| --- | --- |
| `name` | The item's name as the game shows it. |
| `form_id` | The item's FormID as a hex string, using the default load order (the same ID the page shows at first). |
| `editor_id` | The item's Editor ID, the internal name the game files use. |
| `command` | The console command that gives you one of the item: player.additem for items and amod for mods. |
| `group` | The page group the item belongs to, such as weapons or armormods. |
| `group_name` | The group's name as the page shows it. |
| `kind` | The kind of item inside its group, such as Chem or Headwear. |
| `source` | Where the item comes from: the main game or the name of an add-on. |
| `plugin` | The plugin file that defines the item, in lower case. |
| `local_id` | The item's own number inside its plugin, as a hex string without the load order prefix. |

## Notes

Add-on FormIDs depend on load order. The `form_id` column uses the game's built-in default order. Your own load order may give an add-on item a different first two hex digits after `0x`, while the last six (`local_id`) stay the same. The page explains how to work out the prefix for your load order.

Base game IDs start with `0x00` and never depend on load order.

Only names, FormIDs and Editor IDs are included. No game code or game files are in this folder.

## License

The page code is under the MIT License; the full text is in the LICENSE file at https://github.com/taosecurity/starfield-item-ids/blob/main/LICENSE. Starfield and its names, text and data belong to their owners.
