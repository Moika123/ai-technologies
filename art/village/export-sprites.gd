extends SceneTree

# Small winter decorations, each aligned to a 16-pixel tile.
func _initialize() -> void:
	var sheet := Image.create(64, 16, false, Image.FORMAT_RGBA8)
	sheet.fill(Color.TRANSPARENT)
	var colors := [Color("#536b50"), Color("#849668"), Color("#c3a174"), Color("#e7d5b6")]
	for tile in range(4):
		var ox := tile * 16
		for x in range(2, 14):
			var h := 2 + int(4 * abs(sin((x + tile * 3) * 0.7)))
			for y in range(13 - h, 14):
				var c: Color = colors[(x + y + tile) % 3]
				sheet.set_pixel(ox + x, y, c)
			if (x + tile) % 3 == 0:
				sheet.set_pixel(ox + x, 13 - h, colors[3])
		for x in range(1, 15):
			sheet.set_pixel(ox + x, 14, Color("#81736d"))
	var path := ProjectSettings.globalize_path("res://../../assets/winter-decor.png")
	sheet.save_png(path)
	quit()
