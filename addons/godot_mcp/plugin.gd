@tool
extends EditorPlugin

const _MCP_AUTOLOADS: Array[Array] = [
	["autoload/MCPScreenshot", "res://addons/godot_mcp/mcp_screenshot_service.gd"],
	["autoload/MCPInputService", "res://addons/godot_mcp/mcp_input_service.gd"],
	["autoload/MCPGameInspector", "res://addons/godot_mcp/mcp_game_inspector_service.gd"],
]

const _MCP_TEMP_FILES: Array[String] = [
	"mcp_game_request",
	"mcp_game_response",
	"mcp_input_commands",
	"mcp_screenshot_request",
]

var websocket_server: Node
var command_router: Node
var status_panel: Control
var auto_dismiss_dialogs: bool = true

func _enter_tree() -> void:
	# Create command router
	command_router = preload("res://addons/godot_mcp/command_router.gd").new()
	command_router.name = "MCPCommandRouter"
	command_router.editor_plugin = self
	add_child(command_router)

	# Create WebSocket server
	websocket_server = preload("res://addons/godot_mcp/websocket_server.gd").new()
	websocket_server.name = "MCPWebSocketServer"
	websocket_server.command_router = command_router
	add_child(websocket_server)

	# Create status panel
	var panel_scene: PackedScene = preload("res://addons/godot_mcp/ui/status_panel.tscn")
	status_panel = panel_scene.instantiate()
	add_control_to_bottom_panel(status_panel, "MCP Pro")
	status_panel.call_deferred("setup", websocket_server, command_router)

	# Inject MCP autoloads into project settings
	_inject_autoloads()

	# Check for auth token from environment
	var token := OS.get_environment("GODOT_MCP_TOKEN")
	if not token.is_empty():
		websocket_server.set_auth_token(token)
		print("[MCP] Auth token configured (%d chars)" % token.length())

	websocket_server.start_server()
	var cfg := ConfigFile.new()
	var ver := "unknown"
	if cfg.load("res://addons/godot_mcp/plugin.cfg") == OK:
		ver = cfg.get_value("plugin", "version", "unknown")
	print("[MCP] Godot MCP Pro v%s started (ports 6505-6514)" % ver)


func _exit_tree() -> void:
	# Remove MCP autoloads and clean up temp files
	_remove_autoloads()
	_cleanup_temp_files()

	if websocket_server:
		websocket_server.stop_server()

	if status_panel:
		remove_control_from_bottom_panel(status_panel)
		status_panel.queue_free()

	if command_router:
		command_router.queue_free()

	if websocket_server:
		websocket_server.queue_free()

	print("[MCP] Godot MCP Pro stopped")


func _inject_autoloads() -> void:
	var changed := false
	for entry: Array in _MCP_AUTOLOADS:
		var key: String = entry[0]
		var script: String = entry[1]
		if not ProjectSettings.has_setting(key):
			ProjectSettings.set_setting(key, "*" + script)
			changed = true
	if changed:
		ProjectSettings.save()


func _remove_autoloads() -> void:
	var changed := false
	for entry: Array in _MCP_AUTOLOADS:
		var key: String = entry[0]
		if ProjectSettings.has_setting(key):
			ProjectSettings.set_setting(key, null)
			changed = true
	if changed:
		ProjectSettings.save()


var _dialog_check_timer: float = 0.0
const _DIALOG_CHECK_INTERVAL: float = 0.5  # Check every 0.5 seconds

# Debugger pause detection — push runtime errors to MCP server
var _debugger_check_timer: float = 0.0
var _debugger_was_paused: bool = false
var _cached_debugger: WeakRef = null

func _process(delta: float) -> void:
	# Check if game inspector requested debugger continue
	var flag_path := OS.get_user_data_dir() + "/mcp_debugger_continue"
	if FileAccess.file_exists(flag_path):
		DirAccess.remove_absolute(flag_path)
		_try_debugger_continue()

	# Periodically check for blocking editor dialogs (only when enabled by AI)
	if auto_dismiss_dialogs:
		_dialog_check_timer += delta
		if _dialog_check_timer >= _DIALOG_CHECK_INTERVAL:
			_dialog_check_timer = 0.0
			_auto_dismiss_dialogs()

	# Periodically check for debugger pause (runtime errors)
	_debugger_check_timer += delta
	if _debugger_check_timer >= 1.0:
		_debugger_check_timer = 0.0
		_check_debugger_pause()


func _check_debugger_pause() -> void:
	var continue_btn := _find_debugger_continue_button(EditorInterface.get_base_control())
	var is_paused := continue_btn != null and continue_btn.visible and not continue_btn.disabled

	if is_paused and not _debugger_was_paused:
		# Debugger just paused — collect errors and push notification
		var errors := _collect_debugger_errors()
		if websocket_server:
			websocket_server.send_notification("game.error_occurred", {
				"errors": errors,
				"state": "paused",
			})
	elif not is_paused and _debugger_was_paused:
		# Debugger resumed
		if websocket_server:
			websocket_server.send_notification("game.resumed", {})

	_debugger_was_paused = is_paused


func _get_debugger() -> Node:
	if _cached_debugger != null:
		var cached := _cached_debugger.get_ref()
		if cached != null and is_instance_valid(cached):
			return cached

	var base := EditorInterface.get_base_control()
	var queue: Array[Node] = [base]
	while not queue.is_empty():
		var node := queue.pop_front()
		if node.get_class() == "ScriptEditorDebugger":
			_cached_debugger = weakref(node)
			return node
		for child in node.get_children():
			queue.append(child)
	return null


func _collect_debugger_errors() -> Array:
	var errors: Array = []

	# 1. Collect from debugger Errors tab (runtime errors)
	var debugger := _get_debugger()
	if debugger:
		for child in debugger.get_children():
			if child is TabContainer:
				for tab_idx in (child as TabContainer).get_tab_count():
					var tab := (child as TabContainer).get_tab_control(tab_idx)
					if tab is VBoxContainer and tab.name.begins_with("Errors"):
						for vchild in tab.get_children():
							if vchild is Tree:
								var root_item := (vchild as Tree).get_root()
								if root_item:
									var item := root_item.get_first_child()
									while item:
										var entry := {
											"error": item.get_text(0).strip_edges(),
											"source": item.get_text(1).strip_edges(),
										}
										var sub_items: Array = []
										var sub := item.get_first_child()
										while sub:
											sub_items.append(sub.get_text(0).strip_edges())
											sub = sub.get_next()
										if not sub_items.is_empty():
											entry["stack"] = sub_items
										errors.append(entry)
										item = item.get_next()
							break

	# 2. Also check Output panel for runtime errors not in debugger
	var base: Control = EditorInterface.get_base_control()
	var output_node := base.find_child("Output", true, false)
	if output_node:
		for c in output_node.get_children():
			if c is RichTextLabel:
				var content: String = (c as RichTextLabel).get_parsed_text()
				var lines := content.split("\n")
				var start: int = maxi(0, lines.size() - 30)
				for i in range(start, lines.size()):
					var line: String = lines[i].strip_edges()
					if line.is_empty():
						continue
					if line.contains("ERROR") or line.contains("SCRIPT ERROR") or line.contains("Parse Error"):
						errors.append({"error": line, "source": "Output"})
				break

	return errors


func _try_debugger_continue() -> void:
	# Last resort: find and press the debugger Continue button to unstick the game
	var base: Node = EditorInterface.get_base_control()
	var continue_btn := _find_debugger_continue_button(base)
	if continue_btn and continue_btn.visible and not continue_btn.disabled:
		continue_btn.emit_signal("pressed")
		push_warning("[MCP] Auto-pressed debugger Continue button")
	else:
		push_warning("[MCP] Could not find debugger Continue button")


func _find_debugger_continue_button(node: Node) -> Button:
	# Search for the Continue button in ScriptEditorDebugger
	if node is Button:
		var btn: Button = node
		if btn.tooltip_text.contains("Continue") or btn.text == "Continue":
			return btn
	for child in node.get_children():
		var found: Button = _find_debugger_continue_button(child)
		if found:
			return found
	return null


func _auto_dismiss_dialogs() -> void:
	var base: Node = EditorInterface.get_base_control()
	if not base:
		return
	_find_and_dismiss_dialogs(base)


func _find_and_dismiss_dialogs(node: Node) -> void:
	if node is AcceptDialog and node.visible:
		var dialog: AcceptDialog = node
		# Never dismiss file dialogs or non-modal popups
		if dialog is FileDialog:
			return
		if not dialog.exclusive:
			return
		# Get dialog title/text for logging
		var title := dialog.title
		var text := dialog.dialog_text
		# Notify server that a dialog appeared
		if websocket_server:
			websocket_server.send_notification("editor.dialog_appeared", {
				"title": title,
				"text": text,
			})
		# Accept the dialog (presses OK / confirms)
		dialog.get_ok_button().emit_signal("pressed")
		if websocket_server:
			websocket_server.send_notification("editor.dialog_dismissed", {
				"title": title,
				"text": text,
			})
		push_warning("[MCP] Auto-dismissed editor dialog: '%s' — %s" % [title, text])
		return  # One dialog per check cycle to avoid side effects

	for child in node.get_children():
		# Only search visible Windows to keep the scan lightweight
		if child is Window and not child.visible:
			continue
		_find_and_dismiss_dialogs(child)


func _cleanup_temp_files() -> void:
	var user_dir := OS.get_user_data_dir()
	for filename: String in _MCP_TEMP_FILES:
		var path := user_dir + "/" + filename
		if FileAccess.file_exists(path):
			DirAccess.remove_absolute(path)
	# Also clean up screenshot image
	var screenshot_path := user_dir + "/mcp_screenshot.png"
	if FileAccess.file_exists(screenshot_path):
		DirAccess.remove_absolute(screenshot_path)
