@tool
extends "res://addons/godot_mcp/commands/base_command.gd"

const PropertyParser := preload("res://addons/godot_mcp/utils/property_parser.gd")


func get_commands() -> Dictionary:
	return {
		"create_player_scene_2d": _create_player_scene_2d,
		"create_player_scene_3d": _create_player_scene_3d,
		"create_ui_scene": _create_ui_scene,
		"create_level_scene_2d": _create_level_scene_2d,
		"create_level_scene_3d": _create_level_scene_3d,
		"create_enemy_scene_2d": _create_enemy_scene_2d,
		"create_enemy_scene_3d": _create_enemy_scene_3d,
		"create_menu_scene": _create_menu_scene,
	}


## Create a 2D player scene template.
func _create_player_scene_2d(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	# Create scene
	var root := CharacterBody2D.new()
	root.name = "Player"

	# Add sprite
	var sprite := Sprite2D.new()
	sprite.name = "Sprite"
	if params.has("texture"):
		var tex_path: String = str(params["texture"])
		if ResourceLoader.exists(tex_path):
			sprite.texture = load(tex_path)
	root.add_child(sprite)
	sprite.owner = root

	# Add collision
	var collision := CollisionShape2D.new()
	collision.name = "CollisionShape"
	var shape_type: String = optional_string(params, "shape", "circle")
	var shape: Resource
	match shape_type:
		"circle":
			shape = CircleShape2D.new()
			shape.radius = float(params.get("radius", 16.0))
		"rectangle", "box":
			shape = RectangleShape2D.new()
			var w: float = float(params.get("width", 32.0))
			var h: float = float(params.get("height", 32.0))
			shape.size = Vector2(w, h)
		"capsule":
			shape = CapsuleShape2D.new()
			shape.radius = float(params.get("radius", 16.0))
			shape.height = float(params.get("height", 40.0))
		_:
			return error_invalid_params("Unknown shape_type: '%s'. Available: circle, rectangle, capsule" % shape_type)
	collision.shape = shape
	root.add_child(collision)
	collision.owner = root

	# Add camera
	var camera := Camera2D.new()
	camera.name = "Camera"
	root.add_child(camera)
	camera.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	# Ensure directory exists
	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "CharacterBody2D",
		"nodes_added": ["Sprite", "CollisionShape", "Camera"],
		"created": true,
	})


## Create a 3D player scene template.
func _create_player_scene_3d(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	# Create scene
	var root := CharacterBody3D.new()
	root.name = "Player"

	# Add mesh
	var mesh := MeshInstance3D.new()
	mesh.name = "Mesh"
	var mesh_type: String = optional_string(params, "mesh_type", "capsule")
	match mesh_type:
		"capsule":
			var capsule := CapsuleMesh.new()
			capsule.radius = float(params.get("radius", 0.5))
			capsule.height = float(params.get("height", 1.5))
			mesh.mesh = capsule
		"box", "cube":
			var box := BoxMesh.new()
			box.size = PropertyParser.parse_value(str(params.get("size", "Vector3(1, 2, 1)")), TYPE_VECTOR3)
			mesh.mesh = box
		"sphere":
			var sphere := SphereMesh.new()
			sphere.radius = float(params.get("radius", 0.5))
			mesh.mesh = sphere
		_:
			return error_invalid_params("Unknown mesh_type: '%s'. Available: capsule, box, sphere" % mesh_type)
	root.add_child(mesh)
	mesh.owner = root

	# Add collision
	var collision := CollisionShape3D.new()
	collision.name = "CollisionShape"
	var shape_type: String = optional_string(params, "shape", "capsule")
	var shape: Resource
	match shape_type:
		"capsule":
			shape = CapsuleShape3D.new()
			shape.radius = float(params.get("radius", 0.5))
			shape.height = float(params.get("height", 1.5))
		"box", "cube":
			shape = BoxShape3D.new()
			shape.size = PropertyParser.parse_value(str(params.get("size", "Vector3(1, 2, 1)")), TYPE_VECTOR3)
		"sphere":
			shape = SphereShape3D.new()
			shape.radius = float(params.get("radius", 0.5))
	collision.shape = shape
	root.add_child(collision)
	collision.owner = root

	# Add camera (third-person with SpringArm)
	var has_spring_arm: bool = optional_bool(params, "spring_arm", true)
	var camera_node: Node
	if has_spring_arm:
		var spring_arm := SpringArm3D.new()
		spring_arm.name = "SpringArm"
		spring_arm.spring_length = float(params.get("spring_length", 3.0))
		var camera := Camera3D.new()
		camera.name = "Camera"
		spring_arm.add_child(camera)
		camera_node = spring_arm
	else:
		camera_node = Camera3D.new()
		camera_node.name = "Camera"
	root.add_child(camera_node)
	camera_node.owner = root
	# Set owner for nested children
	if has_spring_arm and camera_node is SpringArm3D:
		for child in camera_node.get_children():
			child.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "CharacterBody3D",
		"nodes_added": ["Mesh", "CollisionShape", "Camera"],
		"created": true,
	})


## Create a UI scene template.
func _create_ui_scene(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	# Create scene root
	var root := Control.new()
	root.name = "UI"
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	var ui_type: String = optional_string(params, "ui_type", "hud")

	match ui_type:
		"hud":
			# Add top bar for score/health
			var top_bar := HBoxContainer.new()
			top_bar.name = "TopBar"
			top_bar.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE)
			top_bar.custom_minimum_size = Vector2(0, 40)
			root.add_child(top_bar)
			top_bar.owner = root

			var health_label := Label.new()
			health_label.name = "HealthLabel"
			health_label.text = "Health: 100"
			top_bar.add_child(health_label)
			health_label.owner = root

			var score_label := Label.new()
			score_label.name = "ScoreLabel"
			score_label.text = "Score: 0"
			top_bar.add_child(score_label)
			score_label.owner = root

			# Add bottom bar for action buttons
			var bottom_bar := HBoxContainer.new()
			bottom_bar.name = "BottomBar"
			bottom_bar.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
			bottom_bar.custom_minimum_size = Vector2(0, 60)
			root.add_child(bottom_bar)
			bottom_bar.owner = root

		"pause_menu", "menu":
			# Add centered panel
			var panel := PanelContainer.new()
			panel.name = "MenuPanel"
			panel.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
			panel.custom_minimum_size = Vector2(400, 300)
			root.add_child(panel)
			panel.owner = root

			var vbox := VBoxContainer.new()
			vbox.name = "ButtonContainer"
			panel.add_child(vbox)
			vbox.owner = root

			var title := Label.new()
			title.name = "TitleLabel"
			title.text = optional_string(params, "title", "Menu")
			title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			vbox.add_child(title)
			title.owner = root

			for btn_text: String in ["Resume", "Settings", "Quit"]:
				var btn := Button.new()
				btn.name = btn_text + "Button"
				btn.text = btn_text
				vbox.add_child(btn)
				btn.owner = root

		"dialog":
			var dialog := PanelContainer.new()
			dialog.name = "DialogPanel"
			dialog.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
			dialog.custom_minimum_size = Vector2(500, 200)
			root.add_child(dialog)
			dialog.owner = root

			var vbox := VBoxContainer.new()
			vbox.name = "DialogContent"
			dialog.add_child(vbox)
			vbox.owner = root

			var label := Label.new()
			label.name = "DialogText"
			label.text = "Dialog message here..."
			label.autowrap_mode = TextServer.AUTOWRAP_WORD
			vbox.add_child(label)
			label.owner = root

			var buttons := HBoxContainer.new()
			buttons.name = "DialogButtons"
			vbox.add_child(buttons)
			buttons.owner = root

			for btn_text: String in ["Yes", "No"]:
				var btn := Button.new()
				btn.name = btn_text + "Button"
				btn.text = btn_text
				buttons.add_child(btn)
				btn.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "Control",
		"ui_type": ui_type,
		"created": true,
	})


## Create a 2D level scene template.
func _create_level_scene_2d(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	var root := Node2D.new()
	root.name = "Level"

	# Add TileMap if requested
	if optional_bool(params, "add_tilemap", true):
		var tilemap := TileMapLayer.new()
		tilemap.name = "GroundTileMap"
		root.add_child(tilemap)
		tilemap.owner = root

	# Add static bodies for platforms
	if optional_bool(params, "add_platforms", true):
		var platforms := Node2D.new()
		platforms.name = "Platforms"
		root.add_child(platforms)
		platforms.owner = root

		# Add a sample platform
		var platform := StaticBody2D.new()
		platform.name = "Platform1"
		platform.position = Vector2(200, 100)
		platforms.add_child(platform)
		platform.owner = root

		var sprite := Sprite2D.new()
		sprite.name = "Sprite"
		platform.add_child(sprite)
		sprite.owner = root

		var collision := CollisionShape2D.new()
		collision.name = "CollisionShape"
		var rect_shape := RectangleShape2D.new()
		rect_shape.size = Vector2(100, 20)
		collision.shape = rect_shape
		platform.add_child(collision)
		collision.owner = root

	# Add player spawn point
	var spawn := Marker2D.new()
	spawn.name = "PlayerSpawn"
	spawn.position = PropertyParser.parse_value(str(params.get("spawn_position", "Vector2(100, 50)")), TYPE_VECTOR2)
	root.add_child(spawn)
	spawn.owner = root

	# Add camera limits zone
	var limits := ReferenceRect.new()
	limits.name = "CameraLimits"
	limits.position = Vector2(0, 0)
	limits.size = PropertyParser.parse_value(str(params.get("level_size", "Vector2(800, 600)")), TYPE_VECTOR2)
	limits.editor_only = true
	root.add_child(limits)
	limits.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "Node2D",
		"nodes_added": ["GroundTileMap", "Platforms", "PlayerSpawn", "CameraLimits"],
		"created": true,
	})


## Create a 3D level scene template.
func _create_level_scene_3d(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	var root := Node3D.new()
	root.name = "Level"

	# Add ground plane
	var ground := MeshInstance3D.new()
	ground.name = "Ground"
	var ground_mesh := PlaneMesh.new()
	ground_mesh.size = PropertyParser.parse_value(str(params.get("ground_size", "Vector2(20, 20)")), TYPE_VECTOR2)
	ground.mesh = ground_mesh
	root.add_child(ground)
	ground.owner = root

	var ground_collision := StaticBody3D.new()
	ground_collision.name = "GroundCollision"
	ground.add_child(ground_collision)
	ground_collision.owner = root

	var ground_shape := CollisionShape3D.new()
	ground_shape.name = "CollisionShape"
	var plane_shape := WorldBoundaryShape3D.new()
	ground_shape.shape = plane_shape
	ground_collision.add_child(ground_shape)
	ground_shape.owner = root

	# Add directional light
	var light := DirectionalLight3D.new()
	light.name = "SunLight"
	light.position = Vector3(0, 10, 0)
	light.rotation_degrees = Vector3(-45, 30, 0)
	light.shadow_enabled = true
	root.add_child(light)
	light.owner = root

	# Add environment
	var env := WorldEnvironment.new()
	env.name = "Environment"
	root.add_child(env)
	env.owner = root

	# Add player spawn
	var spawn := Marker3D.new()
	spawn.name = "PlayerSpawn"
	spawn.position = Vector3(0, 1, 0)
	root.add_child(spawn)
	spawn.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "Node3D",
		"nodes_added": ["Ground", "SunLight", "Environment", "PlayerSpawn"],
		"created": true,
	})


## Create a 2D enemy scene template.
func _create_enemy_scene_2d(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	var root := CharacterBody2D.new()
	root.name = "Enemy"

	# Add sprite
	var sprite := Sprite2D.new()
	sprite.name = "Sprite"
	sprite.modulate = Color.RED
	root.add_child(sprite)
	sprite.owner = root

	# Add collision
	var collision := CollisionShape2D.new()
	collision.name = "CollisionShape"
	var circle := CircleShape2D.new()
	circle.radius = float(params.get("radius", 16.0))
	collision.shape = circle
	root.add_child(collision)
	collision.owner = root

	# Add detection area
	var detection := Area2D.new()
	detection.name = "DetectionArea"
	root.add_child(detection)
	detection.owner = root

	var detection_shape := CollisionShape2D.new()
	detection_shape.name = "DetectionShape"
	var detection_circle := CircleShape2D.new()
	detection_circle.radius = float(params.get("detection_radius", 100.0))
	detection_shape.shape = detection_circle
	detection.add_child(detection_shape)
	detection_shape.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "CharacterBody2D",
		"nodes_added": ["Sprite", "CollisionShape", "DetectionArea"],
		"created": true,
	})


## Create a 3D enemy scene template.
func _create_enemy_scene_3d(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	var root := CharacterBody3D.new()
	root.name = "Enemy"

	# Add mesh
	var mesh := MeshInstance3D.new()
	mesh.name = "Mesh"
	var sphere := SphereMesh.new()
	sphere.radius = float(params.get("radius", 0.5))
	mesh.mesh = sphere
	root.add_child(mesh)
	mesh.owner = root

	# Add collision
	var collision := CollisionShape3D.new()
	collision.name = "CollisionShape"
	var sphere_shape := SphereShape3D.new()
	sphere_shape.radius = float(params.get("radius", 0.5))
	collision.shape = sphere_shape
	root.add_child(collision)
	collision.owner = root

	# Add detection area
	var detection := Area3D.new()
	detection.name = "DetectionArea"
	root.add_child(detection)
	detection.owner = root

	var detection_shape := CollisionShape3D.new()
	detection_shape.name = "DetectionShape"
	var detection_sphere := SphereShape3D.new()
	detection_sphere.radius = float(params.get("detection_radius", 5.0))
	detection_shape.shape = detection_sphere
	detection.add_child(detection_shape)
	detection_shape.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "CharacterBody3D",
		"nodes_added": ["Mesh", "CollisionShape", "DetectionArea"],
		"created": true,
	})


## Create a menu scene template.
func _create_menu_scene(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var path: String = result[0]

	var root := Control.new()
	root.name = "MainMenu"
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	# Background
	var bg := ColorRect.new()
	bg.name = "Background"
	bg.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg.color = Color(0.1, 0.1, 0.15)
	root.add_child(bg)
	bg.owner = root

	# Center container
	var center := CenterContainer.new()
	center.name = "CenterContainer"
	center.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
	root.add_child(center)
	center.owner = root

	# Panel
	var panel := PanelContainer.new()
	panel.name = "MenuPanel"
	panel.custom_minimum_size = Vector2(400, 500)
	center.add_child(panel)
	panel.owner = root

	# VBox
	var vbox := VBoxContainer.new()
	vbox.name = "MenuContent"
	vbox.alignment = BoxContainer.ALIGNMENT_CENTER
	panel.add_child(vbox)
	vbox.owner = root

	# Title
	var title := Label.new()
	title.name = "Title"
	title.text = optional_string(params, "title", "Game Title")
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size", 32)
	vbox.add_child(title)
	title.owner = root

	# Spacer
	var spacer := Control.new()
	spacer.custom_minimum_size = Vector2(0, 40)
	vbox.add_child(spacer)
	spacer.owner = root

	# Buttons
	for btn_text: String in ["Start Game", "Settings", "Credits", "Quit"]:
		var btn := Button.new()
		btn.name = btn_text.replace(" ", "") + "Button"
		btn.text = btn_text
		btn.custom_minimum_size = Vector2(200, 40)
		vbox.add_child(btn)
		btn.owner = root

	# Pack and save
	var scene := PackedScene.new()
	var err := scene.pack(root)
	root.queue_free()
	if err != OK:
		return error_internal("Failed to pack scene: %s" % error_string(err))

	var dir_path := path.get_base_dir()
	if not DirAccess.dir_exists_absolute(dir_path):
		DirAccess.make_dir_recursive_absolute(dir_path)

	err = ResourceSaver.save(scene, path)
	if err != OK:
		return error_internal("Failed to save scene: %s" % error_string(err))

	get_editor().get_resource_filesystem().scan()

	return success({
		"path": path,
		"root_type": "Control",
		"title": optional_string(params, "title", "Game Title"),
		"nodes_added": ["Background", "MenuPanel", "Title", "Buttons"],
		"created": true,
	})