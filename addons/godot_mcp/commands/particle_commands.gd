@tool
extends "res://addons/godot_mcp/commands/base_command.gd"


func get_commands() -> Dictionary:
	return {
		"create_particles": _create_particles,
		"create_cpu_particles": _create_cpu_particles,
		"set_particle_material": _set_particle_material,
		"set_cpu_particle_material": _set_cpu_particle_material,
		"set_particle_color_gradient": _set_particle_color_gradient,
		"apply_particle_preset": _apply_particle_preset,
		"apply_cpu_particle_preset": _apply_cpu_particle_preset,
		"get_particle_info": _get_particle_info,
	}


func _get_particles_node(node_path: String) -> GPUParticles2D:
	# Returns any GPUParticles2D or GPUParticles3D (both share similar API)
	var node := find_node_by_path(node_path)
	if node is GPUParticles2D:
		return node as GPUParticles2D
	return null


func _get_particles_node_any(node_path: String) -> Node:
	var node := find_node_by_path(node_path)
	if node is GPUParticles2D or node is GPUParticles3D:
		return node
	return null


func _get_cpu_particles_node_any(node_path: String) -> Node:
	var node := find_node_by_path(node_path)
	if node is CPUParticles2D or node is CPUParticles3D:
		return node
	return null


func _get_all_particles_node_any(node_path: String) -> Node:
	var node := find_node_by_path(node_path)
	if node is GPUParticles2D or node is GPUParticles3D or node is CPUParticles2D or node is CPUParticles3D:
		return node
	return null


func _parse_color(color_str: String) -> Color:
	# Support hex "#RRGGBB", "#RRGGBBAA", or named colors
	if color_str.begins_with("#"):
		return Color.html(color_str)
	# Try named color
	match color_str.to_lower():
		"red": return Color.RED
		"green": return Color.GREEN
		"blue": return Color.BLUE
		"white": return Color.WHITE
		"black": return Color.BLACK
		"yellow": return Color.YELLOW
		"orange": return Color(1.0, 0.5, 0.0)
		"gray", "grey": return Color.GRAY
		"cyan": return Color.CYAN
		"magenta": return Color.MAGENTA
		"transparent": return Color(0, 0, 0, 0)
	# Try Expression parser for Color(r,g,b,a)
	var expr := Expression.new()
	if expr.parse(color_str) == OK:
		var parsed = expr.execute()
		if parsed is Color:
			return parsed
	return Color.WHITE


func _create_particles(params: Dictionary) -> Dictionary:
	var result := require_string(params, "parent_path")
	if result[1] != null:
		return result[1]
	var parent_path: String = result[0]

	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Node at '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "Particles")
	var is_3d: bool = optional_bool(params, "is_3d", false)
	var amount: int = optional_int(params, "amount", 16)
	var lifetime: float = float(params.get("lifetime", 1.0))
	var one_shot: bool = optional_bool(params, "one_shot", false)
	var explosiveness: float = float(params.get("explosiveness", 0.0))
	var randomness: float = float(params.get("randomness", 0.0))
	var emitting: bool = optional_bool(params, "emitting", true)

	var particles_node: Node
	if is_3d:
		var p := GPUParticles3D.new()
		p.name = node_name
		p.amount = amount
		p.lifetime = lifetime
		p.one_shot = one_shot
		p.explosiveness = explosiveness
		p.randomness = randomness
		p.emitting = emitting
		var mat := ParticleProcessMaterial.new()
		p.process_material = mat
		# Add default mesh for visibility
		p.draw_pass_1 = QuadMesh.new()
		particles_node = p
	else:
		var p := GPUParticles2D.new()
		p.name = node_name
		p.amount = amount
		p.lifetime = lifetime
		p.one_shot = one_shot
		p.explosiveness = explosiveness
		p.randomness = randomness
		p.emitting = emitting
		var mat := ParticleProcessMaterial.new()
		p.process_material = mat
		particles_node = p

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Create %s '%s'" % ["GPUParticles3D" if is_3d else "GPUParticles2D", node_name])
	undo_redo.add_do_method(parent, "add_child", particles_node, true)
	undo_redo.add_do_method(particles_node, "set_owner", root)
	undo_redo.add_do_reference(particles_node)
	undo_redo.add_undo_method(parent, "remove_child", particles_node)
	undo_redo.commit_action()

	return success({
		"name": particles_node.name,
		"parent": parent_path,
		"is_3d": is_3d,
		"amount": amount,
		"lifetime": lifetime,
		"one_shot": one_shot,
		"created": true,
	})


func _create_cpu_particles(params: Dictionary) -> Dictionary:
	var result := require_string(params, "parent_path")
	if result[1] != null:
		return result[1]
	var parent_path: String = result[0]

	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Node at '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "CPUParticles")
	var is_3d: bool = optional_bool(params, "is_3d", false)
	var amount: int = optional_int(params, "amount", 16)
	var lifetime: float = float(params.get("lifetime", 1.0))
	var one_shot: bool = optional_bool(params, "one_shot", false)
	var explosiveness: float = float(params.get("explosiveness", 0.0))
	var randomness: float = float(params.get("randomness", 0.0))
	var emitting: bool = optional_bool(params, "emitting", true)

	var particles_node: Node
	if is_3d:
		var p := CPUParticles3D.new()
		p.name = node_name
		p.amount = amount
		p.lifetime = lifetime
		p.one_shot = one_shot
		p.explosiveness = explosiveness
		p.randomness = randomness
		p.emitting = emitting
		particles_node = p
	else:
		var p := CPUParticles2D.new()
		p.name = node_name
		p.amount = amount
		p.lifetime = lifetime
		p.one_shot = one_shot
		p.explosiveness = explosiveness
		p.randomness = randomness
		p.emitting = emitting
		particles_node = p

	# Apply position if provided
	if params.has("position"):
		var pos: Variant = params["position"]
		if pos is String:
			var expr := Expression.new()
			if expr.parse(pos) == OK:
				var parsed = expr.execute()
				if is_3d and parsed is Vector3:
					particles_node.position = parsed
				elif not is_3d and parsed is Vector2:
					particles_node.position = parsed
		elif pos is Dictionary:
			if is_3d:
				particles_node.position = Vector3(float(pos.get("x", 0)), float(pos.get("y", 0)), float(pos.get("z", 0)))
			else:
				particles_node.position = Vector2(float(pos.get("x", 0)), float(pos.get("y", 0)))
		elif pos is Array:
			if is_3d and pos.size() >= 3:
				particles_node.position = Vector3(float(pos[0]), float(pos[1]), float(pos[2]))
			elif not is_3d and pos.size() >= 2:
				particles_node.position = Vector2(float(pos[0]), float(pos[1]))

	# Apply basic particle properties directly
	var cpu_node: Node = particles_node
	if params.has("direction"):
		var dir: Variant = params["direction"]
		if dir is String:
			var expr := Expression.new()
			if expr.parse(dir) == OK:
				var parsed = expr.execute()
				if is_3d and parsed is Vector3:
					cpu_node.set("direction", parsed)
				elif not is_3d and parsed is Vector2:
					cpu_node.set("direction", parsed)
		elif dir is Dictionary:
			if is_3d:
				cpu_node.set("direction", Vector3(float(dir.get("x", 0)), float(dir.get("y", -1)), float(dir.get("z", 0))))
			else:
				cpu_node.set("direction", Vector2(float(dir.get("x", 0)), float(dir.get("y", -1))))

	if params.has("spread"):
		cpu_node.set("spread", float(params["spread"]))

	if params.has("initial_velocity"):
		cpu_node.set("initial_velocity", float(params["initial_velocity"]))

	if params.has("gravity"):
		var grav: Variant = params["gravity"]
		if grav is String:
			var expr := Expression.new()
			if expr.parse(grav) == OK:
				var parsed = expr.execute()
				if is_3d and parsed is Vector3:
					cpu_node.set("gravity", parsed)
				elif not is_3d and parsed is Vector2:
					cpu_node.set("gravity", parsed)
		elif grav is Dictionary:
			if is_3d:
				cpu_node.set("gravity", Vector3(float(grav.get("x", 0)), float(grav.get("y", 0)), float(grav.get("z", 0))))
			else:
				cpu_node.set("gravity", Vector2(float(grav.get("x", 0)), float(grav.get("y", 0))))

	if params.has("scale_amount"):
		cpu_node.set("scale_amount", float(params["scale_amount"]))

	if params.has("scale_amount_random"):
		cpu_node.set("scale_amount_random", float(params["scale_amount_random"]))

	if params.has("color"):
		var color_str: String = str(params["color"])
		cpu_node.set("color", _parse_color(color_str))

	# Emission shape for CPU particles
	if params.has("emission_shape"):
		var shape_str: String = str(params["emission_shape"]).to_lower()
		match shape_str:
			"point":
				cpu_node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_POINT if not is_3d else CPUParticles3D.EMISSION_SHAPE_POINT)
			"sphere":
				cpu_node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_SPHERE if not is_3d else CPUParticles3D.EMISSION_SHAPE_SPHERE)
				if params.has("emission_sphere_radius"):
					cpu_node.set("emission_sphere_radius", float(params["emission_sphere_radius"]))
			"box", "rectangle":
				cpu_node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_RECTANGLE if not is_3d else CPUParticles3D.EMISSION_SHAPE_BOX)
				if params.has("emission_box_extents"):
					var ext: Variant = params["emission_box_extents"]
					if ext is Dictionary:
						if is_3d:
							cpu_node.set("emission_box_extents", Vector3(float(ext.get("x", 1)), float(ext.get("y", 1)), float(ext.get("z", 1))))
						else:
							cpu_node.set("emission_box_extents", Vector2(float(ext.get("x", 1)), float(ext.get("y", 1))))

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Create CPUParticles '%s'" % node_name)
	undo_redo.add_do_method(parent, "add_child", particles_node, true)
	undo_redo.add_do_method(particles_node, "set_owner", root)
	undo_redo.add_do_reference(particles_node)
	undo_redo.add_undo_method(parent, "remove_child", particles_node)
	undo_redo.commit_action()

	return success({
		"name": particles_node.name,
		"parent": parent_path,
		"is_3d": is_3d,
		"type": "CPUParticles",
		"amount": amount,
		"lifetime": lifetime,
		"one_shot": one_shot,
		"created": true,
	})


## Configure CPU particle material properties.
func _set_cpu_particle_material(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var node := _get_cpu_particles_node_any(node_path)
	if node == null:
		return error_not_found("CPUParticles2D/3D at '%s'" % node_path)

	var changes: Array = []
	var is_3d: bool = node is CPUParticles3D

	# Direction
	if params.has("direction"):
		var dir = params["direction"]
		if dir is Dictionary:
			if is_3d:
				node.set("direction", Vector3(float(dir.get("x", 0)), float(dir.get("y", -1)), float(dir.get("z", 0))))
			else:
				node.set("direction", Vector2(float(dir.get("x", 0)), float(dir.get("y", -1))))
			changes.append("direction")
		elif dir is String:
			var expr := Expression.new()
			if expr.parse(dir) == OK:
				var parsed = expr.execute()
				if is_3d and parsed is Vector3:
					node.set("direction", parsed)
					changes.append("direction")
				elif not is_3d and parsed is Vector2:
					node.set("direction", parsed)
					changes.append("direction")

	# Spread
	if params.has("spread"):
		node.set("spread", float(params["spread"]))
		changes.append("spread")

	# Initial velocity
	if params.has("initial_velocity"):
		node.set("initial_velocity", float(params["initial_velocity"]))
		changes.append("initial_velocity")
	if params.has("initial_velocity_random"):
		node.set("initial_velocity_random", float(params["initial_velocity_random"]))
		changes.append("initial_velocity_random")

	# Gravity
	if params.has("gravity"):
		var grav = params["gravity"]
		if grav is Dictionary:
			if is_3d:
				node.set("gravity", Vector3(float(grav.get("x", 0)), float(grav.get("y", 9.8)), float(grav.get("z", 0))))
			else:
				node.set("gravity", Vector2(float(grav.get("x", 0)), float(grav.get("y", 98))))
			changes.append("gravity")
		elif grav is String:
			var expr := Expression.new()
			if expr.parse(grav) == OK:
				var parsed = expr.execute()
				if is_3d and parsed is Vector3:
					node.set("gravity", parsed)
					changes.append("gravity")
				elif not is_3d and parsed is Vector2:
					node.set("gravity", parsed)
					changes.append("gravity")

	# Scale
	if params.has("scale_amount"):
		node.set("scale_amount", float(params["scale_amount"]))
		changes.append("scale_amount")
	if params.has("scale_amount_random"):
		node.set("scale_amount_random", float(params["scale_amount_random"]))
		changes.append("scale_amount_random")

	# Color
	if params.has("color"):
		node.set("color", _parse_color(str(params["color"])))
		changes.append("color")

	# Angular velocity
	if params.has("angular_velocity"):
		node.set("angular_velocity", float(params["angular_velocity"]))
		changes.append("angular_velocity")
	if params.has("angular_velocity_random"):
		node.set("angular_velocity_random", float(params["angular_velocity_random"]))
		changes.append("angular_velocity_random")

	# Damping
	if params.has("damping"):
		node.set("damping", float(params["damping"]))
		changes.append("damping")

	# Emission shape
	if params.has("emission_shape"):
		var shape_str: String = str(params["emission_shape"]).to_lower()
		match shape_str:
			"point":
				node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_POINT if not is_3d else CPUParticles3D.EMISSION_SHAPE_POINT)
			"sphere":
				node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_SPHERE if not is_3d else CPUParticles3D.EMISSION_SHAPE_SPHERE)
				if params.has("emission_sphere_radius"):
					node.set("emission_sphere_radius", float(params["emission_sphere_radius"]))
			"box", "rectangle":
				node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_RECTANGLE if not is_3d else CPUParticles3D.EMISSION_SHAPE_BOX)
				if params.has("emission_box_extents"):
					var ext = params["emission_box_extents"]
					if ext is Dictionary:
						if is_3d:
							node.set("emission_box_extents", Vector3(float(ext.get("x", 1)), float(ext.get("y", 1)), float(ext.get("z", 1))))
						else:
							node.set("emission_box_extents", Vector2(float(ext.get("x", 1)), float(ext.get("y", 1))))
		changes.append("emission_shape")

	return success({"node_path": node_path, "type": "CPU", "changes": changes})


## Apply preset to CPU particles.
func _apply_cpu_particle_preset(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var result2 := require_string(params, "preset")
	if result2[1] != null:
		return result2[1]
	var preset: String = result2[0].to_lower()

	var node := _get_cpu_particles_node_any(node_path)
	if node == null:
		return error_not_found("CPUParticles2D/3D at '%s'" % node_path)

	var is_3d: bool = node is CPUParticles3D

	# Default gravity for 2D (Y-down) vs 3D (Y-down)
	var gravity_down_2d := Vector2(0, 98)
	var gravity_down_3d := Vector3(0, -9.8, 0)
	var gravity_none_2d := Vector2.ZERO
	var gravity_none_3d := Vector3.ZERO

	match preset:
		"explosion":
			node.set("amount", 32)
			node.set("lifetime", 0.6)
			node.set("one_shot", true)
			node.set("explosiveness", 1.0)
			node.set("direction", Vector2(0, -1) if not is_3d else Vector3(0, 1, 0))
			node.set("spread", 180.0)
			node.set("initial_velocity", 150.0 if not is_3d else 7.5)
			node.set("initial_velocity_random", 0.5)
			if is_3d:
				node.set("gravity", gravity_down_3d * 0.5)
			else:
				node.set("gravity", gravity_down_2d * 0.5)
			node.set("damping", 3.0)
			node.set("scale_amount", 1.0)
			node.set("scale_amount_random", 0.5)
			node.set("color", Color(1.0, 0.6, 0.1))

		"fire":
			node.set("amount", 24)
			node.set("lifetime", 1.2)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			node.set("direction", Vector2(0, -1) if not is_3d else Vector3(0, 1, 0))
			node.set("spread", 15.0)
			node.set("initial_velocity", 45.0 if not is_3d else 2.25)
			node.set("initial_velocity_random", 0.3)
			node.set("gravity", gravity_none_2d if not is_3d else gravity_none_3d)
			node.set("scale_amount", 1.2)
			node.set("scale_amount_random", 0.3)
			node.set("color", Color(1.0, 0.5, 0.0))

		"smoke":
			node.set("amount", 16)
			node.set("lifetime", 3.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			node.set("direction", Vector2(0, -1) if not is_3d else Vector3(0, 1, 0))
			node.set("spread", 25.0)
			node.set("initial_velocity", 17.0 if not is_3d else 0.85)
			node.set("initial_velocity_random", 0.5)
			node.set("gravity", gravity_none_2d if not is_3d else gravity_none_3d)
			node.set("scale_amount", 2.0)
			node.set("scale_amount_random", 0.5)
			node.set("damping", 1.5)
			node.set("color", Color(0.5, 0.5, 0.5, 0.5))

		"sparks":
			node.set("amount", 48)
			node.set("lifetime", 0.4)
			node.set("one_shot", true)
			node.set("explosiveness", 0.95)
			node.set("direction", Vector2(0, -1) if not is_3d else Vector3(0, 1, 0))
			node.set("spread", 180.0)
			node.set("initial_velocity", 300.0 if not is_3d else 12.0)
			node.set("initial_velocity_random", 0.3)
			node.set("gravity", gravity_down_2d if not is_3d else gravity_down_3d)
			node.set("scale_amount", 0.2)
			node.set("scale_amount_random", 0.1)
			node.set("color", Color(1.0, 0.8, 0.3))

		"rain":
			node.set("amount", 64)
			node.set("lifetime", 0.8)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			node.set("direction", Vector2(0, 1) if not is_3d else Vector3(0, -1, 0))
			node.set("spread", 5.0)
			node.set("initial_velocity", 350.0 if not is_3d else 14.0)
			node.set("gravity", gravity_down_2d if not is_3d else gravity_down_3d)
			node.set("scale_amount", 0.15)
			node.set("scale_amount_random", 0.05)
			node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_RECTANGLE if not is_3d else CPUParticles3D.EMISSION_SHAPE_BOX)
			node.set("emission_box_extents", Vector2(200, 0) if not is_3d else Vector3(5, 0, 5))
			node.set("color", Color(0.6, 0.7, 1.0, 0.7))

		"snow":
			node.set("amount", 48)
			node.set("lifetime", 4.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			node.set("direction", Vector2(0, 1) if not is_3d else Vector3(0, -1, 0))
			node.set("spread", 20.0)
			node.set("initial_velocity", 30.0 if not is_3d else 1.2)
			node.set("initial_velocity_random", 0.5)
			node.set("gravity", Vector2(0, 20) if not is_3d else Vector3(0, -0.5, 0))
			node.set("scale_amount", 0.5)
			node.set("scale_amount_random", 0.3)
			node.set("angular_velocity", 45.0)
			node.set("angular_velocity_random", 0.5)
			node.set("damping", 1.0)
			node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_RECTANGLE if not is_3d else CPUParticles3D.EMISSION_SHAPE_BOX)
			node.set("emission_box_extents", Vector2(200, 0) if not is_3d else Vector3(5, 0, 5))
			node.set("color", Color.WHITE)

		"magic":
			node.set("amount", 24)
			node.set("lifetime", 2.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			node.set("direction", Vector2(0, -1) if not is_3d else Vector3(0, 1, 0))
			node.set("spread", 180.0)
			node.set("initial_velocity", 35.0 if not is_3d else 1.75)
			node.set("initial_velocity_random", 0.5)
			node.set("gravity", gravity_none_2d if not is_3d else gravity_none_3d)
			node.set("scale_amount", 0.5)
			node.set("scale_amount_random", 0.3)
			node.set("damping", 1.5)
			node.set("color", Color(0.5, 0.3, 1.0))

		"dust":
			node.set("amount", 12)
			node.set("lifetime", 5.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			node.set("direction", Vector2(0, -1) if not is_3d else Vector3(0, 1, 0))
			node.set("spread", 180.0)
			node.set("initial_velocity", 5.0 if not is_3d else 0.2)
			node.set("initial_velocity_random", 0.6)
			node.set("gravity", gravity_none_2d if not is_3d else gravity_none_3d)
			node.set("scale_amount", 0.3)
			node.set("scale_amount_random", 0.3)
			node.set("damping", 0.75)
			node.set("emission_shape", CPUParticles2D.EMISSION_SHAPE_RECTANGLE if not is_3d else CPUParticles3D.EMISSION_SHAPE_BOX)
			node.set("emission_box_extents", Vector2(100, 100) if not is_3d else Vector3(3, 3, 3))
			node.set("color", Color(0.8, 0.75, 0.65, 0.3))

		_:
			return error_invalid_params("Unknown preset: '%s'. Valid presets: explosion, fire, smoke, sparks, rain, snow, magic, dust" % preset)

	return success({"node_path": node_path, "preset": preset, "type": "CPU", "applied": true})


func _set_particle_material(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var node := _get_particles_node_any(node_path)
	if node == null:
		return error_not_found("GPUParticles2D/3D at '%s'" % node_path)

	var mat: ParticleProcessMaterial = node.get("process_material")
	if mat == null:
		mat = ParticleProcessMaterial.new()
		node.set("process_material", mat)

	var changes: Array = []

	# Direction
	if params.has("direction"):
		var dir = params["direction"]
		if dir is Dictionary:
			mat.direction = Vector3(float(dir.get("x", 0)), float(dir.get("y", 0)), float(dir.get("z", 0)))
			changes.append("direction")
		elif dir is String:
			var expr := Expression.new()
			if expr.parse(dir) == OK:
				var parsed = expr.execute()
				if parsed is Vector3:
					mat.direction = parsed
					changes.append("direction")

	# Spread
	if params.has("spread"):
		mat.spread = float(params["spread"])
		changes.append("spread")

	# Initial velocity
	if params.has("initial_velocity_min"):
		mat.initial_velocity_min = float(params["initial_velocity_min"])
		changes.append("initial_velocity_min")
	if params.has("initial_velocity_max"):
		mat.initial_velocity_max = float(params["initial_velocity_max"])
		changes.append("initial_velocity_max")

	# Gravity
	if params.has("gravity"):
		var grav = params["gravity"]
		if grav is Dictionary:
			mat.gravity = Vector3(float(grav.get("x", 0)), float(grav.get("y", 0)), float(grav.get("z", 0)))
			changes.append("gravity")
		elif grav is String:
			var expr := Expression.new()
			if expr.parse(grav) == OK:
				var parsed = expr.execute()
				if parsed is Vector3:
					mat.gravity = parsed
					changes.append("gravity")

	# Scale
	if params.has("scale_min"):
		mat.scale_min = float(params["scale_min"])
		changes.append("scale_min")
	if params.has("scale_max"):
		mat.scale_max = float(params["scale_max"])
		changes.append("scale_max")

	# Color
	if params.has("color"):
		mat.color = _parse_color(str(params["color"]))
		changes.append("color")

	# Emission shape
	if params.has("emission_shape"):
		var shape_str: String = str(params["emission_shape"]).to_lower()
		match shape_str:
			"point":
				mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_POINT
			"sphere":
				mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_SPHERE
				if params.has("emission_sphere_radius"):
					mat.emission_sphere_radius = float(params["emission_sphere_radius"])
			"sphere_surface":
				mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_SPHERE_SURFACE
				if params.has("emission_sphere_radius"):
					mat.emission_sphere_radius = float(params["emission_sphere_radius"])
			"box":
				mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
				if params.has("emission_box_extents"):
					var ext = params["emission_box_extents"]
					if ext is Dictionary:
						mat.emission_box_extents = Vector3(float(ext.get("x", 1)), float(ext.get("y", 1)), float(ext.get("z", 1)))
			"ring":
				mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_RING
				if params.has("emission_ring_radius"):
					mat.emission_ring_radius = float(params["emission_ring_radius"])
				if params.has("emission_ring_inner_radius"):
					mat.emission_ring_inner_radius = float(params["emission_ring_inner_radius"])
				if params.has("emission_ring_height"):
					mat.emission_ring_height = float(params["emission_ring_height"])
		changes.append("emission_shape")

	# Angular velocity
	if params.has("angular_velocity_min"):
		mat.angular_velocity_min = float(params["angular_velocity_min"])
		changes.append("angular_velocity_min")
	if params.has("angular_velocity_max"):
		mat.angular_velocity_max = float(params["angular_velocity_max"])
		changes.append("angular_velocity_max")

	# Orbit velocity
	if params.has("orbit_velocity_min"):
		mat.orbit_velocity_min = float(params["orbit_velocity_min"])
		changes.append("orbit_velocity_min")
	if params.has("orbit_velocity_max"):
		mat.orbit_velocity_max = float(params["orbit_velocity_max"])
		changes.append("orbit_velocity_max")

	# Damping
	if params.has("damping_min"):
		mat.damping_min = float(params["damping_min"])
		changes.append("damping_min")
	if params.has("damping_max"):
		mat.damping_max = float(params["damping_max"])
		changes.append("damping_max")

	# Attractor interaction
	if params.has("attractor_interaction_enabled"):
		mat.attractor_interaction_enabled = parse_bool_safe(params["attractor_interaction_enabled"])
		changes.append("attractor_interaction_enabled")

	return success({"node_path": node_path, "changes": changes})


func _set_particle_color_gradient(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var node := _get_particles_node_any(node_path)
	if node == null:
		return error_not_found("GPUParticles2D/3D at '%s'" % node_path)

	var mat: ParticleProcessMaterial = node.get("process_material")
	if mat == null:
		mat = ParticleProcessMaterial.new()
		node.set("process_material", mat)

	if not params.has("stops") or not params["stops"] is Array:
		return error_invalid_params("Missing required parameter: stops (array of {offset, color})")

	var stops: Array = params["stops"]
	if stops.is_empty():
		return error_invalid_params("stops array must not be empty")

	var gradient := Gradient.new()
	# Remove default points
	while gradient.get_point_count() > 0:
		gradient.remove_point(0)

	for stop in stops:
		if stop is Dictionary:
			var offset: float = float(stop.get("offset", 0.0))
			var color: Color = _parse_color(str(stop.get("color", "#ffffff")))
			gradient.add_point(offset, color)

	var grad_tex := GradientTexture1D.new()
	grad_tex.gradient = gradient
	mat.color_ramp = grad_tex

	return success({"node_path": node_path, "stops_count": gradient.get_point_count()})


func _apply_particle_preset(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var result2 := require_string(params, "preset")
	if result2[1] != null:
		return result2[1]
	var preset: String = result2[0].to_lower()

	var node := _get_particles_node_any(node_path)
	if node == null:
		return error_not_found("GPUParticles2D/3D at '%s'" % node_path)

	var mat := ParticleProcessMaterial.new()
	var is_2d: bool = node is GPUParticles2D

	# Default gravity for 2D (Y-down) vs 3D (Y-down)
	var gravity_down := Vector3(0, 98 if is_2d else 9.8, 0)
	var gravity_up := Vector3(0, -98 if is_2d else -9.8, 0)
	var gravity_none := Vector3.ZERO

	match preset:
		"explosion":
			node.set("amount", 32)
			node.set("lifetime", 0.6)
			node.set("one_shot", true)
			node.set("explosiveness", 1.0)
			mat.direction = Vector3(0, -1, 0) if is_2d else Vector3(0, 1, 0)
			mat.spread = 180.0
			mat.initial_velocity_min = 100.0 if is_2d else 5.0
			mat.initial_velocity_max = 200.0 if is_2d else 10.0
			mat.gravity = gravity_down * 0.5
			mat.damping_min = 2.0
			mat.damping_max = 4.0
			mat.scale_min = 0.5
			mat.scale_max = 1.5
			mat.color = Color(1.0, 0.6, 0.1)
			_apply_gradient(mat, [
				{"offset": 0.0, "color": Color.WHITE},
				{"offset": 0.3, "color": Color(1.0, 0.8, 0.2)},
				{"offset": 0.7, "color": Color(1.0, 0.3, 0.0)},
				{"offset": 1.0, "color": Color(0.2, 0.0, 0.0, 0.0)},
			])

		"fire":
			node.set("amount", 24)
			node.set("lifetime", 1.2)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			mat.direction = Vector3(0, -1, 0) if is_2d else Vector3(0, 1, 0)
			mat.spread = 15.0
			mat.initial_velocity_min = 30.0 if is_2d else 1.5
			mat.initial_velocity_max = 60.0 if is_2d else 3.0
			mat.gravity = gravity_none
			mat.scale_min = 0.8
			mat.scale_max = 1.5
			_apply_gradient(mat, [
				{"offset": 0.0, "color": Color(1.0, 1.0, 0.5)},
				{"offset": 0.3, "color": Color(1.0, 0.6, 0.0)},
				{"offset": 0.7, "color": Color(0.8, 0.2, 0.0)},
				{"offset": 1.0, "color": Color(0.2, 0.0, 0.0, 0.0)},
			])

		"smoke":
			node.set("amount", 16)
			node.set("lifetime", 3.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			mat.direction = Vector3(0, -1, 0) if is_2d else Vector3(0, 1, 0)
			mat.spread = 25.0
			mat.initial_velocity_min = 10.0 if is_2d else 0.5
			mat.initial_velocity_max = 25.0 if is_2d else 1.2
			mat.gravity = gravity_none
			mat.scale_min = 1.5
			mat.scale_max = 3.0
			mat.damping_min = 1.0
			mat.damping_max = 2.0
			_apply_gradient(mat, [
				{"offset": 0.0, "color": Color(0.5, 0.5, 0.5, 0.6)},
				{"offset": 0.5, "color": Color(0.6, 0.6, 0.6, 0.3)},
				{"offset": 1.0, "color": Color(0.7, 0.7, 0.7, 0.0)},
			])

		"sparks":
			node.set("amount", 48)
			node.set("lifetime", 0.4)
			node.set("one_shot", true)
			node.set("explosiveness", 0.95)
			mat.direction = Vector3(0, -1, 0) if is_2d else Vector3(0, 1, 0)
			mat.spread = 180.0
			mat.initial_velocity_min = 200.0 if is_2d else 8.0
			mat.initial_velocity_max = 400.0 if is_2d else 16.0
			mat.gravity = gravity_down
			mat.scale_min = 0.1
			mat.scale_max = 0.3
			mat.damping_min = 1.0
			mat.damping_max = 3.0
			_apply_gradient(mat, [
				{"offset": 0.0, "color": Color(1.0, 1.0, 0.8)},
				{"offset": 0.5, "color": Color(1.0, 0.7, 0.2)},
				{"offset": 1.0, "color": Color(1.0, 0.3, 0.0, 0.0)},
			])

		"rain":
			node.set("amount", 64)
			node.set("lifetime", 0.8)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			mat.direction = Vector3(0, 1, 0) if is_2d else Vector3(0, -1, 0)
			mat.spread = 5.0
			mat.initial_velocity_min = 300.0 if is_2d else 12.0
			mat.initial_velocity_max = 400.0 if is_2d else 16.0
			mat.gravity = gravity_down
			mat.scale_min = 0.1
			mat.scale_max = 0.2
			mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
			mat.emission_box_extents = Vector3(200, 0, 0) if is_2d else Vector3(5, 0, 5)
			mat.color = Color(0.6, 0.7, 1.0, 0.7)

		"snow":
			node.set("amount", 48)
			node.set("lifetime", 4.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			mat.direction = Vector3(0, 1, 0) if is_2d else Vector3(0, -1, 0)
			mat.spread = 20.0
			mat.initial_velocity_min = 20.0 if is_2d else 0.8
			mat.initial_velocity_max = 40.0 if is_2d else 1.5
			mat.gravity = Vector3(0, 20, 0) if is_2d else Vector3(0, -0.5, 0)
			mat.scale_min = 0.3
			mat.scale_max = 0.8
			mat.angular_velocity_min = -45.0
			mat.angular_velocity_max = 45.0
			mat.damping_min = 0.5
			mat.damping_max = 1.5
			mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
			mat.emission_box_extents = Vector3(200, 0, 0) if is_2d else Vector3(5, 0, 5)
			mat.color = Color(1.0, 1.0, 1.0, 0.9)

		"magic":
			node.set("amount", 24)
			node.set("lifetime", 2.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			mat.direction = Vector3(0, -1, 0) if is_2d else Vector3(0, 1, 0)
			mat.spread = 180.0
			mat.initial_velocity_min = 20.0 if is_2d else 1.0
			mat.initial_velocity_max = 50.0 if is_2d else 2.5
			mat.gravity = gravity_none
			mat.orbit_velocity_min = 0.5
			mat.orbit_velocity_max = 1.5
			mat.scale_min = 0.3
			mat.scale_max = 0.8
			mat.damping_min = 1.0
			mat.damping_max = 2.0
			_apply_gradient(mat, [
				{"offset": 0.0, "color": Color(0.3, 0.5, 1.0)},
				{"offset": 0.25, "color": Color(1.0, 0.3, 0.8)},
				{"offset": 0.5, "color": Color(0.3, 1.0, 0.5)},
				{"offset": 0.75, "color": Color(1.0, 0.8, 0.2)},
				{"offset": 1.0, "color": Color(0.5, 0.3, 1.0, 0.0)},
			])

		"dust":
			node.set("amount", 12)
			node.set("lifetime", 5.0)
			node.set("one_shot", false)
			node.set("explosiveness", 0.0)
			mat.direction = Vector3(0, -1, 0) if is_2d else Vector3(0, 1, 0)
			mat.spread = 180.0
			mat.initial_velocity_min = 3.0 if is_2d else 0.1
			mat.initial_velocity_max = 8.0 if is_2d else 0.3
			mat.gravity = gravity_none
			mat.scale_min = 0.2
			mat.scale_max = 0.5
			mat.damping_min = 0.5
			mat.damping_max = 1.0
			mat.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX
			mat.emission_box_extents = Vector3(100, 100, 0) if is_2d else Vector3(3, 3, 3)
			_apply_gradient(mat, [
				{"offset": 0.0, "color": Color(0.8, 0.75, 0.65, 0.0)},
				{"offset": 0.2, "color": Color(0.8, 0.75, 0.65, 0.3)},
				{"offset": 0.8, "color": Color(0.8, 0.75, 0.65, 0.3)},
				{"offset": 1.0, "color": Color(0.8, 0.75, 0.65, 0.0)},
			])

		_:
			return error_invalid_params("Unknown preset: '%s'. Valid presets: explosion, fire, smoke, sparks, rain, snow, magic, dust" % preset)

	node.set("process_material", mat)

	return success({"node_path": node_path, "preset": preset, "applied": true})


func _apply_gradient(mat: ParticleProcessMaterial, stops: Array) -> void:
	var gradient := Gradient.new()
	# Remove default points before adding custom stops
	for i in range(gradient.get_point_count() - 1, -1, -1):
		gradient.remove_point(i)
	for stop in stops:
		gradient.add_point(stop["offset"], stop["color"])
	var grad_tex := GradientTexture1D.new()
	grad_tex.width = 64  # Smaller texture to avoid GPU issues in compatibility mode
	grad_tex.gradient = gradient
	# Defer color_ramp assignment to avoid editor crash during rendering
	mat.set_deferred("color_ramp", grad_tex)


func _get_particle_info(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var node := _get_all_particles_node_any(node_path)
	if node == null:
		return error_not_found("GPUParticles or CPUParticles at '%s'" % node_path)

	var is_cpu: bool = node is CPUParticles2D or node is CPUParticles3D
	var is_3d: bool = node is GPUParticles3D or node is CPUParticles3D

	var info: Dictionary = {
		"node_path": node_path,
		"type": node.get_class(),
		"particle_type": "CPU" if is_cpu else "GPU",
		"is_3d": is_3d,
		"amount": node.get("amount"),
		"lifetime": node.get("lifetime"),
		"one_shot": node.get("one_shot"),
		"explosiveness": node.get("explosiveness"),
		"randomness": node.get("randomness"),
		"emitting": node.get("emitting"),
	}

	if is_cpu:
		# CPU particles have direct properties
		var cpu_info: Dictionary = {
			"direction": str(node.get("direction")),
			"spread": node.get("spread"),
			"initial_velocity": node.get("initial_velocity"),
			"initial_velocity_random": node.get("initial_velocity_random"),
			"gravity": str(node.get("gravity")),
			"scale_amount": node.get("scale_amount"),
			"scale_amount_random": node.get("scale_amount_random"),
			"color": str(node.get("color")),
			"angular_velocity": node.get("angular_velocity"),
			"angular_velocity_random": node.get("angular_velocity_random"),
			"damping": node.get("damping"),
		}

		# Emission shape
		var emission_shape_val: int = node.get("emission_shape")
		var shape_name: String
		if is_3d:
			match emission_shape_val:
				CPUParticles3D.EMISSION_SHAPE_POINT: shape_name = "point"
				CPUParticles3D.EMISSION_SHAPE_SPHERE: shape_name = "sphere"
				CPUParticles3D.EMISSION_SHAPE_BOX: shape_name = "box"
				_: shape_name = "unknown(%d)" % emission_shape_val
		else:
			match emission_shape_val:
				CPUParticles2D.EMISSION_SHAPE_POINT: shape_name = "point"
				CPUParticles2D.EMISSION_SHAPE_SPHERE: shape_name = "sphere"
				CPUParticles2D.EMISSION_SHAPE_RECTANGLE: shape_name = "rectangle"
				_: shape_name = "unknown(%d)" % emission_shape_val
		cpu_info["emission_shape"] = shape_name

		if emission_shape_val == (CPUParticles2D.EMISSION_SHAPE_SPHERE if not is_3d else CPUParticles3D.EMISSION_SHAPE_SPHERE):
			cpu_info["emission_sphere_radius"] = node.get("emission_sphere_radius")
		elif emission_shape_val == (CPUParticles2D.EMISSION_SHAPE_RECTANGLE if not is_3d else CPUParticles3D.EMISSION_SHAPE_BOX):
			cpu_info["emission_box_extents"] = str(node.get("emission_box_extents"))

		info["properties"] = cpu_info
	else:
		# GPU particles have process material
		var mat: ParticleProcessMaterial = node.get("process_material")
		if mat != null and mat is ParticleProcessMaterial:
			var mat_info: Dictionary = {
				"direction": str(mat.direction),
				"spread": mat.spread,
				"initial_velocity_min": mat.initial_velocity_min,
				"initial_velocity_max": mat.initial_velocity_max,
				"gravity": str(mat.gravity),
				"scale_min": mat.scale_min,
				"scale_max": mat.scale_max,
				"color": str(mat.color),
				"angular_velocity_min": mat.angular_velocity_min,
				"angular_velocity_max": mat.angular_velocity_max,
				"orbit_velocity_min": mat.orbit_velocity_min,
				"orbit_velocity_max": mat.orbit_velocity_max,
				"damping_min": mat.damping_min,
				"damping_max": mat.damping_max,
				"attractor_interaction_enabled": mat.attractor_interaction_enabled,
			}

			# Emission shape
			var shape_name: String
			match mat.emission_shape:
				ParticleProcessMaterial.EMISSION_SHAPE_POINT: shape_name = "point"
				ParticleProcessMaterial.EMISSION_SHAPE_SPHERE: shape_name = "sphere"
				ParticleProcessMaterial.EMISSION_SHAPE_SPHERE_SURFACE: shape_name = "sphere_surface"
				ParticleProcessMaterial.EMISSION_SHAPE_BOX: shape_name = "box"
				ParticleProcessMaterial.EMISSION_SHAPE_RING: shape_name = "ring"
				_: shape_name = "unknown(%d)" % mat.emission_shape

			mat_info["emission_shape"] = shape_name

			match mat.emission_shape:
				ParticleProcessMaterial.EMISSION_SHAPE_SPHERE, ParticleProcessMaterial.EMISSION_SHAPE_SPHERE_SURFACE:
					mat_info["emission_sphere_radius"] = mat.emission_sphere_radius
				ParticleProcessMaterial.EMISSION_SHAPE_BOX:
					mat_info["emission_box_extents"] = str(mat.emission_box_extents)
				ParticleProcessMaterial.EMISSION_SHAPE_RING:
					mat_info["emission_ring_radius"] = mat.emission_ring_radius
					mat_info["emission_ring_inner_radius"] = mat.emission_ring_inner_radius
					mat_info["emission_ring_height"] = mat.emission_ring_height

			# Color gradient
			if mat.color_ramp != null and mat.color_ramp is GradientTexture1D:
				var grad_tex: GradientTexture1D = mat.color_ramp
				if grad_tex.gradient != null:
					var gradient_stops: Array = []
					var grad: Gradient = grad_tex.gradient
					for i in grad.get_point_count():
						gradient_stops.append({
							"offset": grad.get_offset(i),
							"color": str(grad.get_color(i)),
						})
					mat_info["color_ramp"] = gradient_stops

			info["material"] = mat_info
		else:
			info["material"] = null

	return success(info)
