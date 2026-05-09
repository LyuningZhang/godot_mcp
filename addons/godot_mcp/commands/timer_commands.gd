@tool
extends "res://addons/godot_mcp/commands/base_command.gd"

const PropertyParser := preload("res://addons/godot_mcp/utils/property_parser.gd")


func get_commands() -> Dictionary:
	return {
		"add_timer": _add_timer,
		"start_timer": _start_timer,
		"stop_timer": _stop_timer,
		"create_tween": _create_tween,
		"tween_property": _tween_property,
	}


## Add a Timer node.
func _add_timer(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent_path: String = optional_string(params, "parent_path", ".")
	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Parent node '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "Timer")

	var timer := Timer.new()
	timer.name = node_name

	# Apply properties
	timer.wait_time = float(params.get("wait_time", 1.0))
	timer.one_shot = optional_bool(params, "one_shot", false)
	timer.autostart = optional_bool(params, "autostart", false)
	timer.process_callback = int(params.get("process_callback", 0))  # 0=Idle, 1=Physics

	# Position (for visualization in editor)
	if params.has("position"):
		var pos: Variant = params["position"]
		if pos is String:
			timer.position = PropertyParser.parse_value(pos, TYPE_VECTOR2)

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Add Timer")
	undo_redo.add_do_method(parent, "add_child", timer)
	undo_redo.add_do_method(timer, "set_owner", root)
	undo_redo.add_do_reference(timer)
	undo_redo.add_undo_method(parent, "remove_child", timer)
	undo_redo.commit_action()

	return success({
		"node_path": str(root.get_path_to(timer)),
		"name": node_name,
		"wait_time": timer.wait_time,
		"one_shot": timer.one_shot,
		"autostart": timer.autostart,
	})


## Start a Timer node (runtime operation).
func _start_timer(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var node := find_node_by_path(node_path)
	if node == null:
		return error_not_found("Node '%s'" % node_path)

	if not node is Timer:
		return error_invalid_params("Node '%s' is not a Timer" % node_path)

	var timer: Timer = node as Timer
	timer.start()

	return success({
		"node_path": node_path,
		"started": true,
		"time_left": timer.time_left,
	})


## Stop a Timer node (runtime operation).
func _stop_timer(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var node := find_node_by_path(node_path)
	if node == null:
		return error_not_found("Node '%s'" % node_path)

	if not node is Timer:
		return error_invalid_params("Node '%s' is not a Timer" % node_path)

	var timer: Timer = node as Timer
	timer.stop()

	return success({
		"node_path": node_path,
		"stopped": true,
	})


## Create a Tween and optionally add a property tween.
## Note: Tweens are runtime objects, created via script execution.
func _create_tween(params: Dictionary) -> Dictionary:
	# Tweens must be created at runtime via execute_game_script
	# This command generates the GDScript code for creating a tween

	var target_node: String = optional_string(params, "target_node", "")
	var duration: float = float(params.get("duration", 1.0))
	var trans_type: int = _parse_trans_type(params.get("trans_type", 0))
	var ease_type: int = _parse_ease_type(params.get("ease_type", 0))

	# Generate GDScript code
	var code_lines: PackedStringArray = []
	code_lines.append("var tween := create_tween()")
	code_lines.append("tween.set_trans(%d)" % trans_type)
	code_lines.append("tween.set_ease(%d)" % ease_type)

	if not target_node.is_empty():
		code_lines.append("var target := get_node_or_null(\"%s\")" % target_node)

	# Collect property tweens if provided
	var tween_sequence: Array = params.get("sequence", [])
	for step: Variant in tween_sequence:
		if not step is Dictionary:
			continue
		var step_dict: Dictionary = step as Dictionary
		var prop: String = step_dict.get("property", "")
		var final_val: Variant = step_dict.get("final_value", null)
		if prop.is_empty() or final_val == null:
			continue

		# Parse the final value based on type
		var val_str: String
		if final_val is Dictionary:
			if final_val.has("x") and final_val.has("y") and not final_val.has("z"):
				val_str = "Vector2(%s, %s)" % [final_val.get("x", 0), final_val.get("y", 0)]
			elif final_val.has("x") and final_val.has("y") and final_val.has("z"):
				val_str = "Vector3(%s, %s, %s)" % [final_val.get("x", 0), final_val.get("y", 0), final_val.get("z", 0)]
			elif final_val.has("r"):
				val_str = "Color(%s, %s, %s, %s)" % [final_val.get("r", 1), final_val.get("g", 1), final_val.get("b", 1), final_val.get("a", 1)]
			else:
				val_str = str(final_val)
		elif final_val is Array:
			if final_val.size() == 2:
				val_str = "Vector2(%s, %s)" % [final_val[0], final_val[1]]
			elif final_val.size() == 3:
				val_str = "Vector3(%s, %s, %s)" % [final_val[0], final_val[1], final_val[2]]
			else:
				val_str = str(final_val)
		else:
			val_str = str(final_val)

		if not target_node.is_empty():
			code_lines.append("if target != null:")
			code_lines.append("	tween.tween_property(target, \"%s\", %s, %s)" % [prop, val_str, duration])
		else:
			code_lines.append("tween.tween_property(self, \"%s\", %s, %s)" % [prop, val_str, duration])

	var code := "\n".join(code_lines)

	return success({
		"tween_code": code,
		"duration": duration,
		"trans_type": trans_type,
		"ease_type": ease_type,
		"message": "Use execute_game_script with this code to create and run the tween",
	})


## Add a property tween step to a scene (editor operation).
## Creates a Tween node reference in the scene for documentation.
func _tween_property(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var prop_result := require_string(params, "property")
	if prop_result[1] != null:
		return prop_result[1]
	var property: String = prop_result[0]

	if not params.has("final_value"):
		return error_invalid_params("'final_value' is required")

	var duration: float = float(params.get("duration", 1.0))
	var trans_type: int = _parse_trans_type(params.get("trans_type", 0))
	var ease_type: int = _parse_ease_type(params.get("ease_type", 0))

	# Generate GDScript code snippet for tweening this property
	var final_val: Variant = params["final_value"]
	var val_str: String

	if final_val is Dictionary:
		if final_val.has("x") and final_val.has("y") and not final_val.has("z"):
			val_str = "Vector2(%s, %s)" % [final_val.get("x", 0), final_val.get("y", 0)]
		elif final_val.has("x") and final_val.has("y") and final_val.has("z"):
			val_str = "Vector3(%s, %s, %s)" % [final_val.get("x", 0), final_val.get("y", 0), final_val.get("z", 0)]
		elif final_val.has("r"):
			val_str = "Color(%s, %s, %s, %s)" % [final_val.get("r", 1), final_val.get("g", 1), final_val.get("b", 1), final_val.get("a", 1)]
		else:
			val_str = str(final_val)
	elif final_val is Array:
		if final_val.size() == 2:
			val_str = "Vector2(%s, %s)" % [final_val[0], final_val[1]]
		elif final_val.size() == 3:
			val_str = "Vector3(%s, %s, %s)" % [final_val[0], final_val[1], final_val[2]]
		else:
			val_str = str(final_val)
	else:
		val_str = str(final_val)

	var code := "var tween := create_tween()\n"
	code += "tween.set_trans(%d)\n" % trans_type
	code += "tween.set_ease(%d)\n" % ease_type
	code += "tween.tween_property(get_node(\"%s\"), \"%s\", %s, %s)" % [node_path, property, val_str, duration]

	return success({
		"node_path": node_path,
		"property": property,
		"final_value": val_str,
		"duration": duration,
		"code": code,
		"message": "Use execute_game_script to run this tween at runtime",
	})


## Parse trans_type from string name or int
func _parse_trans_type(value: Variant) -> int:
	if value is int:
		return value
	if value is String:
		var s: String = value.to_lower().strip_edges()
		match s:
			"linear": return Tween.TRANS_LINEAR
			"sine": return Tween.TRANS_SINE
			"quad": return Tween.TRANS_QUAD
			"cubic": return Tween.TRANS_CUBIC
			"quart": return Tween.TRANS_QUART
			"quint": return Tween.TRANS_QUINT
			"expo": return Tween.TRANS_EXPO
			"circ": return Tween.TRANS_CIRC
			"elastic": return Tween.TRANS_ELASTIC
			"back": return Tween.TRANS_BACK
			"bounce": return Tween.TRANS_BOUNCE
			_: return int(value)
	return int(value)


## Parse ease_type from string name or int
func _parse_ease_type(value: Variant) -> int:
	if value is int:
		return value
	if value is String:
		var s: String = value.to_lower().strip_edges()
		match s:
			"in": return Tween.EASE_IN
			"out": return Tween.EASE_OUT
			"in_out": return Tween.EASE_IN_OUT
			"out_in": return Tween.EASE_OUT_IN
			_: return int(value)
	return int(value)