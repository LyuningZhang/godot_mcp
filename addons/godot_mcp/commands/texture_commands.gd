@tool
extends "res://addons/godot_mcp/commands/base_command.gd"


func get_commands() -> Dictionary:
	return {
		"import_texture": _import_texture,
		"create_texture_atlas": _create_texture_atlas,
		"configure_sprite_frames": _configure_sprite_frames,
	}


func _import_texture(params: Dictionary) -> Dictionary:
	var src_result := require_string(params, "source_path")
	if src_result[1] != null:
		return src_result[1]
	var source_path: String = src_result[0]

	if not FileAccess.file_exists(source_path):
		return error_not_found("Source image '%s'" % source_path, "Provide an absolute path to a .png/.jpg/.webp file")

	var target_dir: String = optional_string(params, "target_path", "res://assets/textures/")
	target_dir = target_dir.trim_suffix("/")
	if not DirAccess.dir_exists_absolute(target_dir):
		DirAccess.make_dir_recursive_absolute(target_dir)

	var target_path := target_dir.path_join(source_path.get_file())

	# Copy the image into the project
	var abs_target := ProjectSettings.globalize_path(target_path)
	var err := DirAccess.copy_absolute(source_path, abs_target)
	if err != OK:
		return error_internal("Failed to copy '%s' to '%s': %s" % [source_path, target_path, error_string(err)])

	# Trigger reimport via EditorFileSystem
	var fs := EditorInterface.get_resource_filesystem()
	fs.reimport_files(PackedStringArray([target_path]))

	return success({
		"path": target_path,
		"import_path": target_path + ".import",
	})


func _create_texture_atlas(params: Dictionary) -> Dictionary:
	var src_result := require_string(params, "source")
	if src_result[1] != null:
		return src_result[1]
	var source: String = src_result[0]

	if not ResourceLoader.exists(source):
		return error_not_found("Source texture '%s'" % source, "Use import_texture first or provide a valid res:// path")

	var region_x: int = optional_int(params, "region_x", 0)
	var region_y: int = optional_int(params, "region_y", 0)
	var region_w := int(params.get("region_w", 0))
	var region_h := int(params.get("region_h", 0))
	if region_w <= 0 or region_h <= 0:
		return error_invalid_params("region_w and region_h must be positive integers")

	var out_result := require_string(params, "output_path")
	if out_result[1] != null:
		return out_result[1]
	var output_path: String = out_result[0]
	var filter_clip: bool = optional_bool(params, "filter_clip", true)

	var base_tex := load(source) as Texture2D
	if base_tex == null:
		return error_invalid_params("Could not load '%s' as Texture2D" % source)

	var atlas := AtlasTexture.new()
	atlas.atlas = base_tex
	atlas.region = Rect2(region_x, region_y, region_w, region_h)
	atlas.filter_clip = filter_clip

	var err := ResourceSaver.save(atlas, output_path)
	if err != OK:
		return error_internal("Failed to save atlas to '%s': %s" % [output_path, error_string(err)])

	EditorInterface.get_resource_filesystem().scan()
	return success({"path": output_path})


func _configure_sprite_frames(params: Dictionary) -> Dictionary:
	var tex_result := require_string(params, "texture_path")
	if tex_result[1] != null:
		return tex_result[1]
	var texture_path: String = tex_result[0]

	if not ResourceLoader.exists(texture_path):
		return error_not_found("Texture '%s'" % texture_path)

	var out_result := require_string(params, "output_path")
	if out_result[1] != null:
		return out_result[1]
	var output_path: String = out_result[0]

	var grid_w: int = optional_int(params, "grid_width", -1)
	var grid_h: int = optional_int(params, "grid_height", -1)
	if grid_w <= 0 or grid_h <= 0:
		return error_invalid_params("grid_width and grid_height must be positive integers")

	var animations: Array = params.get("animations", [])
	if animations.is_empty():
		return error_invalid_params("animations array is required with at least one animation definition")

	var texture := load(texture_path) as Texture2D
	if texture == null:
		return error_invalid_params("Could not load '%s' as Texture2D" % texture_path)

	var atlas_w: int = texture.get_width()
	var atlas_h: int = texture.get_height()

	var frames := SpriteFrames.new()
	for anim: Dictionary in animations:
		var anim_name: String = anim.get("name", "default")
		var row: int = anim.get("row", 0)
		var start_col: int = anim.get("start_col", 0)
		var end_col: int = anim.get("end_col", -1)
		var fps: float = anim.get("fps", 10.0)
		var loop: bool = anim.get("loop", true)

		frames.add_animation(anim_name)
		frames.set_animation_speed(anim_name, fps)
		frames.set_animation_loop(anim_name, loop)

		if end_col < 0:
			end_col = int(atlas_w / grid_w) - 1

		for col in range(start_col, end_col + 1):
			var region := Rect2(col * grid_w, row * grid_h, grid_w, grid_h)
			var atlas_tex := AtlasTexture.new()
			atlas_tex.atlas = texture
			atlas_tex.region = region
			atlas_tex.filter_clip = true
			frames.add_frame(anim_name, atlas_tex)

	var err := ResourceSaver.save(frames, output_path)
	if err != OK:
		return error_internal("Failed to save SpriteFrames to '%s': %s" % [output_path, error_string(err)])

	EditorInterface.get_resource_filesystem().scan()
	return success({
		"path": output_path,
		"animation_count": animations.size(),
	})
