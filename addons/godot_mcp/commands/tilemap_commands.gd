@tool
extends "res://addons/godot_mcp/commands/base_command.gd"

var _default_layer_path := ""

func get_commands() -> Dictionary:
	return {
		"tilemap_set_cell": _tilemap_set_cell,
		"tilemap_fill_rect": _tilemap_fill_rect,
		"tilemap_get_cell": _tilemap_get_cell,
		"tilemap_clear": _tilemap_clear,
		"tilemap_get_info": _tilemap_get_info,
		"tilemap_get_used_cells": _tilemap_get_used_cells,
		"tilemap_get_layers": _tilemap_get_layers,
		"tilemap_set_layer": _tilemap_set_layer,
	}


func _find_tilemap(node_path: String) -> TileMapLayer:
	var node := find_node_by_path(node_path)
	if node is TileMapLayer:
		return node as TileMapLayer
	return null


## Resolve the target TileMapLayer from params.
## Priority: params.layer_path > _default_layer_path > params.node_path > auto-find first layer
func _resolve_tilemap_layer(params: Dictionary) -> TileMapLayer:
	# 1. Explicit layer_path param
	if params.has("layer_path"):
		var path: String = str(params["layer_path"])
		if not path.is_empty():
			var node := find_node_by_path(path)
			if node is TileMapLayer:
				return node as TileMapLayer

	# 2. Stored default (set by tilemap_set_layer)
	if not _default_layer_path.is_empty():
		var node := find_node_by_path(_default_layer_path)
		if node is TileMapLayer:
			return node as TileMapLayer

	# 3. node_path param (backward compatibility)
	if params.has("node_path"):
		var path: String = str(params["node_path"])
		if not path.is_empty():
			var node := find_node_by_path(path)
			if node is TileMapLayer:
				return node as TileMapLayer

	# 4. Auto-find first TileMapLayer in the scene
	var root := get_edited_root()
	if root == null:
		return null

	var queue: Array = [root]
	while not queue.is_empty():
		var current: Node = queue.pop_front()
		if current is TileMapLayer:
			return current as TileMapLayer
		for child in current.get_children():
			queue.append(child)

	return null


func _resolve_path(tilemap: TileMapLayer) -> String:
	var root := get_edited_root()
	if root == null:
		return ""
	return str(root.get_path_to(tilemap))


func _tilemap_set_cell(params: Dictionary) -> Dictionary:
	var tilemap := _resolve_tilemap_layer(params)
	if tilemap == null:
		return error_not_found("TileMapLayer", "Use tilemap_get_layers to find available layers, or create one first")

	var cell := Vector2i(int(params.get("x", 0)), int(params.get("y", 0)))
	var source_id: int = int(params.get("source_id", 0))
	var atlas_coords := Vector2i(int(params.get("atlas_x", 0)), int(params.get("atlas_y", 0)))
	var alternative: int = int(params.get("alternative", 0))

	# Capture old value for undo
	var old_source := tilemap.get_cell_source_id(cell)
	var old_atlas := tilemap.get_cell_atlas_coords(cell)
	var old_alt := tilemap.get_cell_alternative_tile(cell)

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Set tile cell (%d, %d)" % [cell.x, cell.y])
	undo_redo.add_do_method(tilemap, "set_cell", cell, source_id, atlas_coords, alternative)
	undo_redo.add_undo_method(tilemap, "set_cell", cell, old_source, old_atlas, old_alt)
	undo_redo.commit_action()

	return success({
		"x": cell.x, "y": cell.y,
		"source_id": source_id,
		"atlas_coords": [atlas_coords.x, atlas_coords.y],
		"layer_path": _resolve_path(tilemap),
	})


func _tilemap_fill_rect(params: Dictionary) -> Dictionary:
	var tilemap := _resolve_tilemap_layer(params)
	if tilemap == null:
		return error_not_found("TileMapLayer", "Use tilemap_get_layers to find available layers, or create one first")

	var x1: int = int(params.get("x1", 0))
	var y1: int = int(params.get("y1", 0))
	var x2: int = int(params.get("x2", 0))
	var y2: int = int(params.get("y2", 0))
	var source_id: int = int(params.get("source_id", 0))
	var atlas_x: int = int(params.get("atlas_x", 0))
	var atlas_y: int = int(params.get("atlas_y", 0))
	var alternative: int = int(params.get("alternative", 0))

	# Save old cell data for undo
	var old_cells: Array[Dictionary] = []
	for cx in range(mini(x1, x2), maxi(x1, x2) + 1):
		for cy in range(mini(y1, y2), maxi(y1, y2) + 1):
			var coord := Vector2i(cx, cy)
			old_cells.append({
				"coord": coord,
				"source_id": tilemap.get_cell_source_id(coord),
				"atlas_coords": tilemap.get_cell_atlas_coords(coord),
				"alternative": tilemap.get_cell_alternative_tile(coord),
			})

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Fill tile rect (%d,%d)-(%d,%d)" % [x1, y1, x2, y2])
	for i in range(old_cells.size()):
		var oc := old_cells[i]
		undo_redo.add_do_method(tilemap, "set_cell", oc["coord"], source_id, Vector2i(atlas_x, atlas_y), alternative)
		undo_redo.add_undo_method(tilemap, "set_cell", oc["coord"], oc["source_id"], oc["atlas_coords"], oc["alternative"])
	undo_redo.commit_action()

	return success({
		"filled": old_cells.size(),
		"rect": [x1, y1, x2, y2],
		"layer_path": _resolve_path(tilemap),
	})


func _tilemap_get_cell(params: Dictionary) -> Dictionary:
	var tilemap := _resolve_tilemap_layer(params)
	if tilemap == null:
		return error_not_found("TileMapLayer", "Use tilemap_get_layers to find available layers, or create one first")

	var x: int = int(params.get("x", 0))
	var y: int = int(params.get("y", 0))
	var coords := Vector2i(x, y)

	var source_id := tilemap.get_cell_source_id(coords)
	var atlas_coords := tilemap.get_cell_atlas_coords(coords)
	var alternative := tilemap.get_cell_alternative_tile(coords)

	return success({
		"x": x, "y": y,
		"source_id": source_id,
		"atlas_coords": [atlas_coords.x, atlas_coords.y],
		"alternative": alternative,
		"empty": source_id == -1,
		"layer_path": _resolve_path(tilemap),
	})


func _tilemap_clear(params: Dictionary) -> Dictionary:
	var tilemap := _resolve_tilemap_layer(params)
	if tilemap == null:
		return error_not_found("TileMapLayer", "Use tilemap_get_layers to find available layers, or create one first")

	# Save all used cells for undo
	var old_cells: Array[Dictionary] = []
	for coord in tilemap.get_used_cells():
		old_cells.append({
			"coord": coord,
			"source_id": tilemap.get_cell_source_id(coord),
			"atlas_coords": tilemap.get_cell_atlas_coords(coord),
			"alternative": tilemap.get_cell_alternative_tile(coord),
		})

	var undo_redo := get_undo_redo()
	undo_redo.create_action("MCP: Clear tilemap layer")
	undo_redo.add_do_method(tilemap, "clear")
	for oc in old_cells:
		undo_redo.add_undo_method(tilemap, "set_cell", oc["coord"], oc["source_id"], oc["atlas_coords"], oc["alternative"])
	undo_redo.commit_action()

	return success({
		"cleared": true,
		"layer_path": _resolve_path(tilemap),
	})


func _tilemap_get_info(params: Dictionary) -> Dictionary:
	var tilemap := _resolve_tilemap_layer(params)
	if tilemap == null:
		return error_not_found("TileMapLayer", "Use tilemap_get_layers to find available layers, or create one first")

	var tile_set := tilemap.tile_set
	var sources: Array = []
	if tile_set:
		for i in tile_set.get_source_count():
			var source_id := tile_set.get_source_id(i)
			var source := tile_set.get_source(source_id)
			var info := {"id": source_id, "type": source.get_class()}
			if source is TileSetAtlasSource:
				var atlas: TileSetAtlasSource = source
				info["texture"] = atlas.texture.resource_path if atlas.texture else ""
				info["tile_count"] = atlas.get_tiles_count()
			sources.append(info)

	return success({
		"layer_path": _resolve_path(tilemap),
		"used_cells": tilemap.get_used_cells_count(),
		"tile_set_sources": sources,
		"tile_size": [tile_set.tile_size.x, tile_set.tile_size.y] if tile_set else [0, 0],
	})


func _tilemap_get_used_cells(params: Dictionary) -> Dictionary:
	var tilemap := _resolve_tilemap_layer(params)
	if tilemap == null:
		return error_not_found("TileMapLayer", "Use tilemap_get_layers to find available layers, or create one first")

	var max_count: int = optional_int(params, "max_count", 500)
	var cells: Array = []
	var used := tilemap.get_used_cells()

	for i in mini(used.size(), max_count):
		var pos: Vector2i = used[i]
		cells.append({"x": pos.x, "y": pos.y, "source_id": tilemap.get_cell_source_id(pos)})

	return success({
		"cells": cells,
		"total": used.size(),
		"returned": cells.size(),
		"layer_path": _resolve_path(tilemap),
	})


func _tilemap_get_layers(params: Dictionary) -> Dictionary:
	var root := get_edited_root()
	if root == null:
		return error_no_scene()

	var layers: Array = []
	var queue: Array = [root]
	while not queue.is_empty():
		var current: Node = queue.pop_front()
		if current is TileMapLayer:
			var layer: TileMapLayer = current as TileMapLayer
			var info: Dictionary = {
				"name": layer.name,
				"path": _resolve_path(layer),
				"cell_count": layer.get_used_cells_count(),
			}
			layers.append(info)
		for child in current.get_children():
			queue.append(child)

	return success({
		"layers": layers,
		"count": layers.size(),
	})


func _tilemap_set_layer(params: Dictionary) -> Dictionary:
	var result := require_string(params, "layer_path")
	if result[1] != null:
		return result[1]
	var layer_path: String = result[0]

	var node := find_node_by_path(layer_path)
	if node == null:
		return error_not_found("TileMapLayer at '%s'" % layer_path, "Use tilemap_get_layers to see available layers")
	if not node is TileMapLayer:
		return error_invalid_params("Node '%s' is not a TileMapLayer (is %s)" % [layer_path, node.get_class()])

	_default_layer_path = layer_path

	return success({
		"layer_path": layer_path,
		"name": node.name,
		"cell_count": (node as TileMapLayer).get_used_cells_count(),
	})
