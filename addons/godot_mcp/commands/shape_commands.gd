@tool
extends "res://addons/godot_mcp/commands/base_command.gd"

const PropertyParser := preload("res://addons/godot_mcp/utils/property_parser.gd")


func get_commands() -> Dictionary:
	return {
		"add_line2d": _add_line2d,
		"set_line2d_points": _set_line2d_points,
		"add_polygon2d": _add_polygon2d,
		"set_polygon2d_points": _set_polygon2d_points,
		"add_curve2d": _add_curve2d,
		"add_path2d": _add_path2d,
		"add_path3d": _add_path3d,
	}


## Add a Line2D node with optional initial points.
func _add_line2d(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent_path: String = optional_string(params, "parent_path", ".")
	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Parent node '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "Line2D")

	var line := Line2D.new()
	line.name = node_name

	# Apply properties
	var width: float = float(params.get("width", 1.0))
	line.width = width

	var default_color: Color = Color.WHITE
	if params.has("color"):
		var color_str: String = str(params["color"])
		default_color = PropertyParser.parse_value(color_str, TYPE_COLOR)
		line.default_color = default_color

	# Optional points
	if params.has("points") and params["points"] is Array:
		var points: Array = params["points"]
		var point_array: PackedVector2Array = PackedVector2Array()
		for pt: Variant in points:
			if pt is Dictionary:
				point_array.append(Vector2(float(pt.get("x", 0)), float(pt.get("y", 0))))
			elif pt is Array and pt.size() >= 2:
				point_array.append(Vector2(float(pt[0]), float(pt[1])))
			elif pt is Vector2:
				point_array.append(pt)
		line.points = point_array

	# Position
	if params.has("position"):
		line.position = PropertyParser.parse_value(str(params["position"]), TYPE_VECTOR2)

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Add Line2D")
	undo_redo.add_do_method(parent, "add_child", line)
	undo_redo.add_do_method(line, "set_owner", root)
	undo_redo.add_do_reference(line)
	undo_redo.add_undo_method(parent, "remove_child", line)
	undo_redo.commit_action()

	return success({
		"node_path": str(root.get_path_to(line)),
		"name": node_name,
		"width": width,
		"points_count": line.points.size(),
	})


## Set points for an existing Line2D node.
func _set_line2d_points(params: Dictionary) -> Dictionary:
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

	if not node is Line2D:
		return error_invalid_params("Node '%s' is not a Line2D" % node_path)

	var line: Line2D = node as Line2D

	if not params.has("points") or not params["points"] is Array:
		return error_invalid_params("'points' array is required")

	var points: Array = params["points"]
	var point_array: PackedVector2Array = PackedVector2Array()
	for pt: Variant in points:
		if pt is Dictionary:
			point_array.append(Vector2(float(pt.get("x", 0)), float(pt.get("y", 0))))
		elif pt is Array and pt.size() >= 2:
			point_array.append(Vector2(float(pt[0]), float(pt[1])))
		elif pt is Vector2:
			point_array.append(pt)

	var old_points := line.points
	line.points = point_array

	return success({
		"node_path": node_path,
		"points_count": point_array.size(),
		"old_count": old_points.size(),
	})


## Add a Polygon2D node with optional initial points.
func _add_polygon2d(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent_path: String = optional_string(params, "parent_path", ".")
	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Parent node '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "Polygon2D")

	var polygon := Polygon2D.new()
	polygon.name = node_name

	# Apply color
	if params.has("color"):
		var color_str: String = str(params["color"])
		polygon.color = PropertyParser.parse_value(color_str, TYPE_COLOR)

	# Optional points
	if params.has("points") and params["points"] is Array:
		var points: Array = params["points"]
		var point_array: PackedVector2Array = PackedVector2Array()
		for pt: Variant in points:
			if pt is Dictionary:
				point_array.append(Vector2(float(pt.get("x", 0)), float(pt.get("y", 0))))
			elif pt is Array and pt.size() >= 2:
				point_array.append(Vector2(float(pt[0]), float(pt[1])))
			elif pt is Vector2:
				point_array.append(pt)
		polygon.polygon = point_array

	# Position
	if params.has("position"):
		polygon.position = PropertyParser.parse_value(str(params["position"]), TYPE_VECTOR2)

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Add Polygon2D")
	undo_redo.add_do_method(parent, "add_child", polygon)
	undo_redo.add_do_method(polygon, "set_owner", root)
	undo_redo.add_do_reference(polygon)
	undo_redo.add_undo_method(parent, "remove_child", polygon)
	undo_redo.commit_action()

	return success({
		"node_path": str(root.get_path_to(polygon)),
		"name": node_name,
		"points_count": polygon.polygon.size(),
	})


## Set points for an existing Polygon2D node.
func _set_polygon2d_points(params: Dictionary) -> Dictionary:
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

	if not node is Polygon2D:
		return error_invalid_params("Node '%s' is not a Polygon2D" % node_path)

	var polygon: Polygon2D = node as Polygon2D

	if not params.has("points") or not params["points"] is Array:
		return error_invalid_params("'points' array is required")

	var points: Array = params["points"]
	var point_array: PackedVector2Array = PackedVector2Array()
	for pt: Variant in points:
		if pt is Dictionary:
			point_array.append(Vector2(float(pt.get("x", 0)), float(pt.get("y", 0))))
		elif pt is Array and pt.size() >= 2:
			point_array.append(Vector2(float(pt[0]), float(pt[1])))
		elif pt is Vector2:
			point_array.append(pt)

	var old_points := polygon.polygon
	polygon.polygon = point_array

	return success({
		"node_path": node_path,
		"points_count": point_array.size(),
		"old_count": old_points.size(),
	})


## Add a Curve2D resource (useful for Line2D and Path2D).
func _add_curve2d(params: Dictionary) -> Dictionary:
	var curve := Curve2D.new()

	# Add points to curve
	if params.has("points") and params["points"] is Array:
		var points: Array = params["points"]
		for pt: Variant in points:
			var pos: Vector2 = Vector2.ZERO
			var in_ctrl: Vector2 = Vector2.ZERO
			var out_ctrl: Vector2 = Vector2.ZERO
			if pt is Dictionary:
				pos = Vector2(float(pt.get("x", 0)), float(pt.get("y", 0)))
				if pt.has("in"):
					in_ctrl = PropertyParser.parse_value(str(pt["in"]), TYPE_VECTOR2)
				if pt.has("out"):
					out_ctrl = PropertyParser.parse_value(str(pt["out"]), TYPE_VECTOR2)
			elif pt is Array and pt.size() >= 2:
				pos = Vector2(float(pt[0]), float(pt[1]))
			curve.add_point(pos, in_ctrl, out_ctrl)

	# Save to file if path provided
	if params.has("path"):
		var path: String = str(params["path"])
		var err := ResourceSaver.save(curve, path)
		if err != OK:
			return error_internal("Failed to save curve: %s" % error_string(err))
		return success({"path": path, "points_count": curve.get_point_count()})

	# Return as temporary reference (caller must use it)
	return success({
		"points_count": curve.get_point_count(),
		"message": "Curve2D created but not saved. Use path parameter to save.",
	})


## Add a Path2D node with optional curve.
func _add_path2d(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent_path: String = optional_string(params, "parent_path", ".")
	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Parent node '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "Path2D")

	var path := Path2D.new()
	path.name = node_name

	# Create curve with points
	var curve := Curve2D.new()
	if params.has("points") and params["points"] is Array:
		var points: Array = params["points"]
		for pt: Variant in points:
			var pos: Vector2 = Vector2.ZERO
			var in_ctrl: Vector2 = Vector2.ZERO
			var out_ctrl: Vector2 = Vector2.ZERO
			if pt is Dictionary:
				pos = Vector2(float(pt.get("x", 0)), float(pt.get("y", 0)))
				if pt.has("in"):
					in_ctrl = PropertyParser.parse_value(str(pt["in"]), TYPE_VECTOR2)
				if pt.has("out"):
					out_ctrl = PropertyParser.parse_value(str(pt["out"]), TYPE_VECTOR2)
			elif pt is Array and pt.size() >= 2:
				pos = Vector2(float(pt[0]), float(pt[1]))
			curve.add_point(pos, in_ctrl, out_ctrl)
	path.curve = curve

	# Position
	if params.has("position"):
		path.position = PropertyParser.parse_value(str(params["position"]), TYPE_VECTOR2)

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Add Path2D")
	undo_redo.add_do_method(parent, "add_child", path)
	undo_redo.add_do_method(path, "set_owner", root)
	undo_redo.add_do_reference(path)
	undo_redo.add_undo_method(parent, "remove_child", path)
	undo_redo.commit_action()

	return success({
		"node_path": str(root.get_path_to(path)),
		"name": node_name,
		"curve_points": curve.get_point_count(),
	})


## Add a Path3D node with optional curve.
func _add_path3d(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent_path: String = optional_string(params, "parent_path", ".")
	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Parent node '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "Path3D")

	var path := Path3D.new()
	path.name = node_name

	# Create curve with points
	var curve := Curve3D.new()
	if params.has("points") and params["points"] is Array:
		var points: Array = params["points"]
		for pt: Variant in points:
			var pos: Vector3 = Vector3.ZERO
			var in_ctrl: Vector3 = Vector3.ZERO
			var out_ctrl: Vector3 = Vector3.ZERO
			if pt is Dictionary:
				pos = Vector3(float(pt.get("x", 0)), float(pt.get("y", 0)), float(pt.get("z", 0)))
				if pt.has("in"):
					in_ctrl = PropertyParser.parse_value(str(pt["in"]), TYPE_VECTOR3)
				if pt.has("out"):
					out_ctrl = PropertyParser.parse_value(str(pt["out"]), TYPE_VECTOR3)
			elif pt is Array and pt.size() >= 3:
				pos = Vector3(float(pt[0]), float(pt[1]), float(pt[2]))
			curve.add_point(pos, in_ctrl, out_ctrl)
	path.curve = curve

	# Position
	if params.has("position"):
		path.position = PropertyParser.parse_value(str(params["position"]), TYPE_VECTOR3)

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Add Path3D")
	undo_redo.add_do_method(parent, "add_child", path)
	undo_redo.add_do_method(path, "set_owner", root)
	undo_redo.add_do_reference(path)
	undo_redo.add_undo_method(parent, "remove_child", path)
	undo_redo.commit_action()

	return success({
		"node_path": str(root.get_path_to(path)),
		"name": node_name,
		"curve_points": curve.get_point_count(),
	})