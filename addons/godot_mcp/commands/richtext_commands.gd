@tool
extends "res://addons/godot_mcp/commands/base_command.gd"

const PropertyParser := preload("res://addons/godot_mcp/utils/property_parser.gd")


func get_commands() -> Dictionary:
	return {
		"add_rich_text_label": _add_rich_text_label,
		"set_rich_text": _set_rich_text,
		"append_rich_text": _append_rich_text,
		"clear_rich_text": _clear_rich_text,
		"get_rich_text": _get_rich_text,
	}


## Add a RichTextLabel node with optional initial text.
func _add_rich_text_label(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var parent_path: String = optional_string(params, "parent_path", ".")
	var parent := find_node_by_path(parent_path)
	if parent == null:
		return error_not_found("Parent node '%s'" % parent_path)

	var node_name: String = optional_string(params, "name", "RichTextLabel")

	var rtl := RichTextLabel.new()
	rtl.name = node_name

	# Apply properties
	rtl.bbcode_enabled = optional_bool(params, "bbcode_enabled", true)
	rtl.fit_content = optional_bool(params, "fit_content", true)
	rtl.scroll_active = optional_bool(params, "scroll_active", false)

	# Size
	if params.has("size"):
		var size_val: Variant = params["size"]
		if size_val is String:
			rtl.custom_minimum_size = PropertyParser.parse_value(size_val, TYPE_VECTOR2)
		elif size_val is Dictionary:
			rtl.custom_minimum_size = Vector2(float(size_val.get("x", 200)), float(size_val.get("y", 50)))
		elif size_val is Array and size_val.size() >= 2:
			rtl.custom_minimum_size = Vector2(float(size_val[0]), float(size_val[1]))

	# Position
	if params.has("position"):
		var pos: Variant = params["position"]
		if pos is String:
			rtl.position = PropertyParser.parse_value(pos, TYPE_VECTOR2)
		elif pos is Dictionary:
			rtl.position = Vector2(float(pos.get("x", 0)), float(pos.get("y", 0)))
		elif pos is Array and pos.size() >= 2:
			rtl.position = Vector2(float(pos[0]), float(pos[1]))

	# Initial text
	if params.has("text"):
		var text: String = str(params["text"])
		if rtl.bbcode_enabled:
			rtl.text = text
		else:
			rtl.text = text

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Add RichTextLabel")
	undo_redo.add_do_method(parent, "add_child", rtl)
	undo_redo.add_do_method(rtl, "set_owner", root)
	undo_redo.add_do_reference(rtl)
	undo_redo.add_undo_method(parent, "remove_child", rtl)
	undo_redo.commit_action()

	return success({
		"node_path": str(root.get_path_to(rtl)),
		"name": node_name,
		"bbcode_enabled": rtl.bbcode_enabled,
		"fit_content": rtl.fit_content,
	})


## Set the text of a RichTextLabel (supports BBCode).
func _set_rich_text(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var text_result := require_string(params, "text")
	if text_result[1] != null:
		return text_result[1]
	var text: String = text_result[0]

	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var node := find_node_by_path(node_path)
	if node == null:
		return error_not_found("Node '%s'" % node_path)

	if not node is RichTextLabel:
		return error_invalid_params("Node '%s' is not a RichTextLabel" % node_path)

	var rtl: RichTextLabel = node as RichTextLabel
	var old_text: String = rtl.text

	# Check if we should parse as BBCode
	var parse_bbcode: bool = optional_bool(params, "parse_bbcode", true)

	if parse_bbcode and rtl.bbcode_enabled:
		rtl.text = text
	else:
		rtl.text = text

	return success({
		"node_path": node_path,
		"text_length": text.length(),
		"old_length": old_text.length(),
		"bbcode_enabled": rtl.bbcode_enabled,
	})


## Append text to a RichTextLabel.
func _append_rich_text(params: Dictionary) -> Dictionary:
	var result := require_string(params, "node_path")
	if result[1] != null:
		return result[1]
	var node_path: String = result[0]

	var text_result := require_string(params, "text")
	if text_result[1] != null:
		return text_result[1]
	var text: String = text_result[0]

	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var node := find_node_by_path(node_path)
	if node == null:
		return error_not_found("Node '%s'" % node_path)

	if not node is RichTextLabel:
		return error_invalid_params("Node '%s' is not a RichTextLabel" % node_path)

	var rtl: RichTextLabel = node as RichTextLabel
	var old_text: String = rtl.text

	# Append text - for BBCode, we need to concatenate
	rtl.text = old_text + text

	return success({
		"node_path": node_path,
		"appended_length": text.length(),
		"total_length": rtl.text.length(),
	})


## Clear the text of a RichTextLabel.
func _clear_rich_text(params: Dictionary) -> Dictionary:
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

	if not node is RichTextLabel:
		return error_invalid_params("Node '%s' is not a RichTextLabel" % node_path)

	var rtl: RichTextLabel = node as RichTextLabel
	var old_length: int = rtl.text.length()
	rtl.clear()

	return success({
		"node_path": node_path,
		"cleared": true,
		"old_length": old_length,
	})


## Get the current text of a RichTextLabel.
func _get_rich_text(params: Dictionary) -> Dictionary:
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

	if not node is RichTextLabel:
		return error_invalid_params("Node '%s' is not a RichTextLabel" % node_path)

	var rtl: RichTextLabel = node as RichTextLabel

	# Get both BBCode text and plain text
	var bbcode_text: String = rtl.text
	var plain_text: String = rtl.get_parsed_text()

	return success({
		"node_path": node_path,
		"bbcode_text": bbcode_text,
		"plain_text": plain_text,
		"bbcode_length": bbcode_text.length(),
		"plain_length": plain_text.length(),
		"bbcode_enabled": rtl.bbcode_enabled,
	})