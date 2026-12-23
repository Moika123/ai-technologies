extends Node2D

const LAND = preload("res://landscape.webp")
const W = 640
const H = 360
var people: Array[Dictionary] = []
var homes: Array[Dictionary] = []
var elapsed := 0.0
var accumulator := 0.0
var paused := false
var night := true
var selected := -1
var tool := "talk"
var bridge
var weather := "snow"
var sim_time := 0.0
var rng := RandomNumberGenerator.new()
var ui_status: Label
var guide_panel: PanelContainer
var command_input: LineEdit
var tool_label: Label
var ui_tool := "Hablar"
var ui_layer: CanvasLayer
var ui_root: Control

func _ready() -> void:
	rng.seed = 8241
	night = Time.get_time_dict_from_system().hour < 6 or Time.get_time_dict_from_system().hour >= 19
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	for x in [18,48,78,108,138,168,198,228,258,288,352,382,412,442,472,502,532,562,592,622]:
		homes.append({"x":float(x), "damage":0, "fire":0.0, "shop":homes.size()%3==0, "work":0.0})
	for i in range(20):
		people.append({"x":float(homes[i].x), "dir":1, "energy":0.7, "mood":0.7,
			"goal":float(homes[(i+3)%20].x), "action":"walk", "timer":0.0,
			"home":i, "line":"", "talk":0.0, "seed":i*17+3,
			"hunger":float(i%5)*0.12, "social":float(i%4)*0.2, "memory":[], "stay":false})
	if OS.has_feature("web"):
		bridge = JavaScriptBridge.create_callback(_web_command)
		JavaScriptBridge.get_interface("window").villageCommand = bridge
	build_interface()
	queue_redraw()

func box(color: Color, radius: int = 14) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.set_corner_radius_all(radius)
	style.content_margin_left = 12
	style.content_margin_right = 12
	style.content_margin_top = 8
	style.content_margin_bottom = 8
	style.border_color = Color("#665167")
	style.set_border_width_all(1)
	return style

func button(text: String, parent: Control, action: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.add_theme_stylebox_override("normal",box(Color("#34283a"),10))
	b.add_theme_stylebox_override("hover",box(Color("#503b50"),10))
	b.add_theme_stylebox_override("pressed",box(Color("#704750"),10))
	var focus := StyleBoxFlat.new()
	focus.draw_center = false
	focus.set_corner_radius_all(10)
	focus.set_border_width_all(2)
	focus.border_color = Color("#efbd82")
	b.add_theme_stylebox_override("focus",focus)
	b.add_theme_color_override("font_hover_color",Color("#ffffff"))
	b.add_theme_color_override("font_pressed_color",Color("#fff0dc"))
	b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	b.add_theme_color_override("font_color",Color("#fff0dc"))
	b.custom_minimum_size.y = 44
	parent.add_child(b)
	b.pressed.connect(action)
	return b

func build_interface() -> void:
	ui_layer = CanvasLayer.new()
	ui_layer.layer = 5
	add_child(ui_layer)
	ui_root = Control.new()
	ui_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ui_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	ui_layer.add_child(ui_root)
	var top := PanelContainer.new()
	top.add_theme_stylebox_override("panel",box(Color("#211a27ed")))
	ui_root.add_child(top)
	top.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE)
	var row := HBoxContainer.new()
	top.add_child(row)
	var title := Label.new()
	title.text = "AI technologies"
	title.add_theme_color_override("font_color",Color("#f4ce91"))
	title.add_theme_font_size_override("font_size",18)
	title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(title)
	row.add_theme_constant_override("separation",8)
	button("Inicio",row,func(): open_page("index.html"))
	var full := button("",row,toggle_fullscreen)
	full.icon = preload("res://fullscreen.svg")
	full.tooltip_text = "Pantalla completa"
	full.accessibility_name = "Pantalla completa"
	full.custom_minimum_size = Vector2(46,44)
	var bottom := HBoxContainer.new()
	bottom.add_theme_constant_override("separation",6)
	ui_root.add_child(bottom)
	bottom.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	bottom.grow_horizontal = Control.GROW_DIRECTION_BOTH
	bottom.grow_vertical = Control.GROW_DIRECTION_BEGIN
	bottom.position.y -= 12
	button("Preguntar a la villa",bottom,toggle_guide)
	button("Herramientas",bottom,func(): tools_panel.visible = not tools_panel.visible)
	button("Pausa",bottom,func(): paused = not paused)
	guide_panel = PanelContainer.new()
	guide_panel.add_theme_stylebox_override("panel",box(Color("#211a27f5")))
	ui_root.add_child(guide_panel)
	guide_panel.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM)
	guide_panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
	guide_panel.grow_vertical = Control.GROW_DIRECTION_BEGIN
	guide_panel.position.y -= 66
	var guide := VBoxContainer.new()
	guide.custom_minimum_size.x = 270
	guide_panel.add_child(guide)
	var caption := Label.new()
	caption.text = "Guía de la villa"
	guide.add_child(caption)
	command_input = LineEdit.new()
	command_input.placeholder_text = "Ej. Repara las casas"
	command_input.max_length = 300
	guide.add_child(command_input)
	command_input.text_submitted.connect(func(_s): submit_command())
	button("Enviar orden",guide,submit_command)
	ui_status = Label.new()
	ui_status.text = "Escribe una orden para los vecinos."
	ui_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	guide.add_child(ui_status)
	guide_panel.visible = false
	tools_panel = PanelContainer.new()
	tools_panel.add_theme_stylebox_override("panel",box(Color("#211a27f5")))
	ui_root.add_child(tools_panel)
	tools_panel.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	tools_panel.grow_vertical = Control.GROW_DIRECTION_BEGIN
	tools_panel.position.y -= 66
	var tools := VBoxContainer.new()
	tools_panel.add_child(tools)
	tool_label = Label.new()
	tool_label.text = "Modo: Hablar"
	tools.add_child(tool_label)
	for name in ["Hablar","Regalo","Ayudar"]:
		button(name,tools,select_tool.bind(name))
	tools_panel.visible = false

var tools_panel: PanelContainer

func toggle_guide() -> void:
	guide_panel.visible = not guide_panel.visible
	if guide_panel.visible:
		command_input.grab_focus()

func select_tool(name: String) -> void:
	ui_tool = name
	tool_label.text = "Modo: " + name
	tools_panel.visible = false
	reply("Modo " + name + " activado. Toca un vecino.")

func submit_command() -> void:
	var text := command_input.text.strip_edges()
	if text.is_empty(): return
	command(text)
	command_input.clear()

func open_page(path: String) -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.parent.location.href = new URL(" + JSON.stringify(path) + ", window.parent.location.href).href", true)

func toggle_fullscreen() -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("if(parent.document.fullscreenElement) parent.document.exitFullscreen(); else parent.document.documentElement.requestFullscreen();", true)

func _web_command(args: Array) -> void:
	if args.size() > 0:
		command(str(args[0]))

func reply(text: String) -> void:
	if ui_status:
		ui_status.text = text
		if guide_panel and not guide_panel.visible:
			guide_panel.visible = true

func command(text: String) -> void:
	var s := text.to_lower().strip_edges()
	var count := 0
	if s.contains("cuantos") or s.contains("cuántos") or s.contains("estado"):
		for h in homes:
			if h.fire > 0: count += 1
		reply("Hay %d incendios activos y %d vecinos." % [count,people.size()])
		return
	if s.contains("nieve") or s.contains("nevar"):
		weather = "snow"
		reply("Ha empezado a nevar.")
		return
	if s.contains("despeja"):
		weather = "clear"
		reply("El cielo está despejado.")
		return
	if s.contains("paus") or s.contains("deten"):
		paused = true
		reply("Los vecinos se han detenido.")
		return
	if s.contains("reanuda") or s.contains("continua"):
		paused = false
		reply("Los vecinos siguen trabajando.")
		return
	if s.contains("dia") or s.contains("día"):
		night = false
		reply("Ha salido el sol.")
		return
	if s.contains("noche"):
		night = true
		reply("Ha llegado la noche.")
		return
	if s.contains("quema") or s.contains("incendio") or s.contains("explota"):
		for h in homes:
			h.fire = 8.0
			h.damage = maxi(1, h.damage)
			count += 1
		reply("Hay %d casas afectadas. Los vecinos intentarán ayudar." % count)
	elif s.contains("repara") or s.contains("apaga"):
		for h in homes:
			h.fire = 0.0
			h.work = 0.0
		for p in people:
			p.action = "repair"
			p.goal = homes[p.home].x
			p.timer = 0.0
		reply("Los vecinos se dirigen a reparar las casas.")
	elif s.contains("reune") or s.contains("reúna") or s.contains("comer"):
		for p in people:
			p.goal = 320.0 + (p.home%5-2)*3
			p.action = "gather"
			p.timer = 20.0
			p.stay = true
		reply("Los vecinos se reunirán en la plaza.")
	elif s.contains("velocidad") or s.contains("rapido") or s.contains("rápido"):
		Engine.time_scale = 2.0
		reply("Los vecinos se moverán más rápido.")
	else:
		reply("Puedo cambiar el día, pausar, quemar, reparar o reunir a los vecinos.")

func _process(delta: float) -> void:
	accumulator += delta
	if accumulator < 0.08: return
	var dt := minf(accumulator, 0.25)
	accumulator = 0.0
	elapsed += dt
	sim_time += dt
	if not paused:
		# Needs accumulate individually and influence the next destination.
		for i in range(homes.size()):
			var h: Dictionary = homes[i]
			if h.fire > 0:
				h.fire -= dt
				if h.fire <= 0: h.damage = mini(3, h.damage+1)
		for i in range(people.size()):
			var p: Dictionary = people[i]
			p.hunger = minf(1.0,p.hunger+dt*0.008)
			p.social = minf(1.0,p.social+dt*0.004)
			if p.stay and absf(p.goal-p.x)<=1:
				p.timer -= dt
				if p.timer<=0:
					p.stay=false
					p.hunger=0.0
					p.social=0.0
					p.action="walk"
					p.goal=homes[p.home].x
				continue
			var dx: float = p.goal-p.x
			if absf(dx)>1:
				p.dir = 1 if dx>0 else -1
				p.x += signf(dx)*minf(absf(dx), 13*dt)
			else:
				p.timer -= dt
				if p.action == "repair":
					var h: Dictionary = homes[p.home]
					h.work += dt
					h.fire=maxf(0,h.fire-dt*0.5)
					if h.work > 5:
						h.damage = maxi(0,h.damage-1)
						h.work = 0.0
				if p.timer <= 0:
					choose_goal(p,i)
			p.talk = maxf(0,p.talk-dt)
	queue_redraw()

func choose_goal(p: Dictionary, i: int) -> void:
	var best := -1
	var score := -1000.0
	for j in range(homes.size()):
		var h: Dictionary = homes[j]
		var value: float = -absf(h.x-p.x)*0.015 + rng.randf()*2.0
		if h.fire>0: value+=15
		if h.damage>0: value+=8
		if h.shop and p.hunger>0.55: value+=6
		if j==p.home: value+=0.7
		if value>score: score=value; best=j
	if best<0: return
	p.goal=homes[best].x
	p.action="repair" if homes[best].damage>0 or homes[best].fire>0 else "eat" if homes[best].shop and p.hunger>0.55 else "walk"
	if p.action=="repair": p.home=best
	if p.action=="eat": p.hunger=0.0
	p.timer=3.0+rng.randf_range(1.0,5.0)
	p.memory.append(p.action)
	if p.memory.size()>8: p.memory.pop_front()

func _draw() -> void:
	draw_texture_rect(LAND,Rect2(0,0,W,H),false)
	if not night:
		draw_rect(Rect2(0,0,W,33),Color("#95bde2"))
	for h in homes:
		var x := int(h.x)
		# Houses are drawn on the same pixel grid as the exported scenery.
		if h.damage>=2:
			draw_rect(Rect2(x-13,201,26,14),Color("#604335"))
			for k in range(7):
				draw_rect(Rect2(x-12+k*4,204+k%3,2,8),Color("#9e7353"))
		else:
			draw_rect(Rect2(x-13,202,26,12),Color("#956344"))
			for row in range(5):
				draw_rect(Rect2(x-13,203+row*2,26,1),Color("#b27c52"))
			for row in range(9):
				draw_rect(Rect2(x-2-row,193+row,5+row*2,1),Color("#d7b895") if row%2 else Color("#ead4b6"))
			draw_rect(Rect2(x+7,193,3,6),Color("#76533e"))
			draw_rect(Rect2(x-3,208,6,6),Color("#573d31"))
			for dx in [-11,6]:
				draw_rect(Rect2(x+dx,205,5,5),Color("#5d4031"))
				draw_rect(Rect2(x+dx+1,206,3,3),Color("#ffd279"))
		if h.fire>0:
			for k in range(14):
				var px := x-12+(k*7)%25
				var py := 201-int(fmod(elapsed*9+k*3,16))
				draw_rect(Rect2(px,py,3,4),Color("#ffbe50") if k%2 else Color("#e96b35"))
	for p in people:
		var x := int(p.x)
		var bob := int(sin(elapsed*8+p.seed)>0)
		draw_rect(Rect2(x-2,210+bob,4,3),Color("#dba875"))
		draw_rect(Rect2(x-3,209+bob,5,2),Color("#a44839"))
		draw_rect(Rect2(x-2,213+bob,4,4),Color("#668052"))
		draw_rect(Rect2(x-2,217,1,2),Color("#503a34"))
		draw_rect(Rect2(x+1,217,1,2),Color("#503a34"))
	if night and weather=="snow":
		for x in range(0,W,4):
			var y := int(fmod(x*13+elapsed*8,225))
			draw_rect(Rect2(x,y,1,1),Color("#d1dcef"))

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:
		var pos := get_global_mouse_position()
		var closest := -1
		var distance := 15.0
		for i in range(people.size()):
			var d := absf(people[i].x-pos.x)+absf(214-pos.y)
			if d<distance: distance=d; closest=i
		if closest>=0:
			if ui_tool=="Regalo":
				people[closest].mood = minf(1,people[closest].mood+0.2)
				reply("Vecino %d: ¡Gracias por el regalo!" % (closest+1))
			elif ui_tool=="Ayudar":
				people[closest].action="repair"
				people[closest].goal=homes[people[closest].home].x
				reply("Vecino %d: Voy a revisar mi casa." % (closest+1))
			else:
				reply("Vecino %d: Mi ánimo está al %d%%." % [closest+1,int(people[closest].mood*100)])
