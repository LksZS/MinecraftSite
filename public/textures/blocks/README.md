# Texture pack slot

The site ships original 16×16 block art. If you want the real vanilla look,
you can point it at your own PNGs — the app picks them up at runtime.

## How

1. Drop your images in this folder, one per face:

   ```
   grass_top.png     grass_side.png     grass_bottom.png
   stone_top.png     stone_side.png     stone_bottom.png
   ...
   ```

   Any square size works (16×16 is native); it is downscaled to 16×16.
   Missing faces fall back to the built-in art, so a partial pack is fine.

2. List the block ids you provided in `manifest.json`:

   ```json
   { "blocks": ["grass", "stone", "wood"] }
   ```

3. Reload. The atlas, the 3D scenes and the inventory icons all update.

## Block ids

`grass` `dirt` `stone` `wood` `leaves` `sand` `diamond` `obsidian`
`glass` `cherry` `lava` `snow`

## Note

The bundled art is original and drawn in code, so the repository stays
independent and redistributable. Files you add here are yours — keep them out
of version control if they come from a game you own.
