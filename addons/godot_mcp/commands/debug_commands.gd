@tool
extends "res://addons/godot_mcp/commands/base_command.gd"


func get_commands() -> Dictionary:
	return {
		"set_breakpoint": _set_breakpoint,
		"clear_breakpoint": _clear_breakpoint,
		"list_breakpoints": _list_breakpoints,
		"clear_all_breakpoints": _clear_all_breakpoints,
	}


## Set a breakpoint at a specific line in a script.
## Uses CodeEdit.set_line_as_breakpoint() on the open script editor tab.
func _set_breakpoint(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var script_path: String = result[0]

	var line_result := require_int(params, "line")
	if line_result[1] != null:
		return line_result[1]
	var line: int = line_result[0]

	if not ResourceLoader.exists(script_path):
		return error_not_found("Script '%s'" % script_path)

	var code_edit: CodeEdit = _find_code_edit_for_script(script_path)
	if code_edit == null:
		return error(-32000, "Script '%s' is not open in the script editor" % script_path, {
			"suggestion": "Open the script in the Godot editor first, then set breakpoints",
		})

	line = clampi(line, 0, code_edit.get_line_count() - 1)
	code_edit.set_line_as_breakpoint(line, true)

	return success({
		"path": script_path,
		"line": line,
		"breakpoint_set": true,
	})


## Remove a breakpoint from a script.
func _clear_breakpoint(params: Dictionary) -> Dictionary:
	var result := require_string(params, "path")
	if result[1] != null:
		return result[1]
	var script_path: String = result[0]

	var line_result := require_int(params, "line")
	if line_result[1] != null:
		return line_result[1]
	var line: int = line_result[0]

	var code_edit: CodeEdit = _find_code_edit_for_script(script_path)
	if code_edit == null:
		return success({
			"path": script_path,
			"line": line,
			"breakpoint_removed": false,
			"note": "Script is not open — breakpoint may not exist",
		})

	if not code_edit.is_line_breakpointed(line):
		return success({
			"path": script_path,
			"line": line,
			"breakpoint_removed": false,
			"note": "No breakpoint at this line",
		})

	code_edit.set_line_as_breakpoint(line, false)

	return success({
		"path": script_path,
		"line": line,
		"breakpoint_removed": true,
	})


## List all breakpoints in the project (from open scripts).
func _list_breakpoints(_params: Dictionary) -> Dictionary:
	var script_editor: ScriptEditor = get_editor().get_script_editor()
	var open_scripts: Array = script_editor.get_open_scripts()
	var open_editors: Array = script_editor.get_open_script_editors()

	var breakpoints: Array = []

	for ei in range(open_editors.size()):
		var script_path: String = ""
		if ei < open_scripts.size() and open_scripts[ei] != null:
			script_path = (open_scripts[ei] as Resource).resource_path

		var code_edit: CodeEdit = _find_code_edit(open_editors[ei] as Node)
		if code_edit == null:
			continue

		for line: int in code_edit.get_breakpointed_lines():
			breakpoints.append({
				"path": script_path,
				"line": line,
			})

	return success({
		"breakpoints": breakpoints,
		"count": breakpoints.size(),
	})


## Clear all breakpoints from all open scripts.
func _clear_all_breakpoints(_params: Dictionary) -> Dictionary:
	var script_editor: ScriptEditor = get_editor().get_script_editor()
	var open_editors: Array = script_editor.get_open_script_editors()

	var cleared_count: int = 0

	for editor_node in open_editors:
		var code_edit: CodeEdit = _find_code_edit(editor_node as Node)
		if code_edit == null:
			continue

		for line: int in code_edit.get_breakpointed_lines():
			code_edit.set_line_as_breakpoint(line, false)
			cleared_count += 1

	return success({
		"cleared_count": cleared_count,
	})


## Find the CodeEdit for a specific script path.
func _find_code_edit_for_script(script_path: String) -> CodeEdit:
	var script_editor: ScriptEditor = get_editor().get_script_editor()
	var open_scripts: Array = script_editor.get_open_scripts()
	var open_editors: Array = script_editor.get_open_script_editors()

	for ei in range(open_editors.size()):
		var scr_path: String = ""
		if ei < open_scripts.size() and open_scripts[ei] != null:
			scr_path = (open_scripts[ei] as Resource).resource_path
		if scr_path == script_path:
			return _find_code_edit(open_editors[ei] as Node)

	return null


func _find_code_edit(node: Node, depth: int = 0) -> CodeEdit:
	if depth > 8:
		return null
	if node is CodeEdit:
		return node as CodeEdit
	for child in node.get_children():
		var found: CodeEdit = _find_code_edit(child, depth + 1)
		if found:
			return found
	return null
