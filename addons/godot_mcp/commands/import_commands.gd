@tool
extends "res://addons/godot_mcp/commands/base_command.gd"


func get_commands() -> Dictionary:
	return {
		"configure_importer": _configure_importer,
		"reimport_asset": _reimport_asset,
		"import_3d_scene": _import_3d_scene,
		"reimport_all": _reimport_all,
	}


func _configure_importer(params: Dictionary) -> Dictionary:
	var path_result := require_string(params, "file_path")
	if path_result[1] != null:
		return path_result[1]
	var file_path: String = path_result[0]

	if not FileAccess.file_exists(file_path):
		return error_not_found("File '%s'" % file_path, "Provide a valid project file path")

	var import_path := file_path + ".import"
	if not FileAccess.file_exists(import_path):
		return error_not_found("Import file for '%s'" % file_path, "Ensure the file has been recognized by Godot's filesystem")

	var options: Dictionary = params.get("options", {})
	if options.is_empty():
		return error_invalid_params("options dictionary is required and must not be empty")

	var cfg := ConfigFile.new()
	var err := cfg.load(import_path)
	if err != OK:
		return error_internal("Could not read import file '%s': %s" % [import_path, error_string(err)])

	var importer: String = optional_string(params, "importer", "")
	if not importer.is_empty():
		cfg.set_value("remap", "importer", importer)

	for key: String in options:
		cfg.set_value("params", key, options[key])

	err = cfg.save(import_path)
	if err != OK:
		return error_internal("Could not save import config: %s" % error_string(err))

	EditorInterface.get_resource_filesystem().reimport_files(PackedStringArray([file_path]))
	return success({"path": file_path, "updated_options": options.size()})


func _reimport_asset(params: Dictionary) -> Dictionary:
	var path_result := require_string(params, "file_path")
	if path_result[1] != null:
		return path_result[1]
	var file_path: String = path_result[0]

	if not FileAccess.file_exists(file_path):
		return error_not_found("File '%s'" % file_path)

	EditorInterface.get_resource_filesystem().reimport_files(PackedStringArray([file_path]))
	return success({"path": file_path, "reimported": true})


func _import_3d_scene(params: Dictionary) -> Dictionary:
	var src_result := require_string(params, "source_path")
	if src_result[1] != null:
		return src_result[1]
	var source_path: String = src_result[0]

	if not FileAccess.file_exists(source_path):
		return error_not_found("Source file '%s'" % source_path, "Provide an absolute path to a .gltf/.glb file")

	var ext := source_path.get_extension().to_lower()
	if ext not in ["gltf", "glb"]:
		return error_invalid_params("File must be .gltf or .glb, got .%s" % ext)

	var target_dir: String = optional_string(params, "target_dir", "res://assets/models/")
	target_dir = target_dir.trim_suffix("/")
	if not DirAccess.dir_exists_absolute(target_dir):
		DirAccess.make_dir_recursive_absolute(target_dir)

	var filename := source_path.get_file()
	var target_path := target_dir.path_join(filename)

	var abs_target := ProjectSettings.globalize_path(target_path)
	var err := DirAccess.copy_absolute(source_path, abs_target)
	if err != OK:
		return error_internal("Failed to copy '%s' to '%s': %s" % [source_path, target_path, error_string(err)])

	var fs := EditorInterface.get_resource_filesystem()
	fs.reimport_files(PackedStringArray([target_path]))

	return success({
		"path": target_path,
		"import_path": target_path + ".import",
	})


func _reimport_all(params: Dictionary) -> Dictionary:
	var search_path: String = optional_string(params, "path", "res://")

	var files := _collect_importable_files(search_path)
	if files.is_empty():
		return success({"reimported": 0, "message": "No importable files found"})

	EditorInterface.get_resource_filesystem().reimport_files(files)
	return success({"reimported": files.size()})


func _collect_importable_files(base_path: String) -> PackedStringArray:
	var out_files: PackedStringArray = []
	var dir := DirAccess.open(base_path)
	if dir == null:
		return out_files
	dir.list_dir_begin()
	var file_name := dir.get_next()
	while not file_name.is_empty():
		if file_name == "." or file_name == "..":
			file_name = dir.get_next()
			continue
		var full_path := base_path.path_join(file_name)
		if dir.current_is_dir():
			if not file_name.begins_with(".") and file_name != "addons":
				var sub_files := _collect_importable_files(full_path)
				for f in sub_files:
					out_files.append(f)
		else:
			var ext := file_name.get_extension().to_lower()
			if ext in ["png", "jpg", "jpeg", "webp", "svg", "gltf", "glb", "obj", "fbx", "wav", "mp3", "ogg", "blend"]:
				out_files.append(full_path)
		file_name = dir.get_next()
	dir.list_dir_end()
	return out_files
