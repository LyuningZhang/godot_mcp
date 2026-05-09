@tool
class_name SchemaValidator
extends RefCounted

## Validates request params against the tool schema registry.
## Loads tool_schema_registry.json, provides validate() method.

var _schemas: Dictionary = {}


func load_registry(path: String) -> bool:
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return false
	var text := file.get_as_text()
	file.close()
	var json := JSON.new()
	var err := json.parse(text)
	if err != OK:
		return false
	_schemas = json.data
	return true


func validate(tool_name: String, params: Dictionary) -> Dictionary:
	## Returns {"valid": true} or {"valid": false, "errors": [...]}
	var schema: Dictionary = _schemas.get(tool_name, {})
	if schema.is_empty():
		return {"valid": true}  # Unknown tool — let handler decide

	var errors: Array = []
	var required: Array = schema.get("required", [])
	var properties: Dictionary = schema.get("properties", {})

	# Check required params exist
	for req_name: String in required:
		if not params.has(req_name):
			errors.append("Missing required parameter: '%s'" % req_name)

	# Warn about unknown params (don't block, just add info)
	for param_name: String in params:
		if not properties.has(param_name):
			errors.append("Unknown parameter: '%s' (tool '%s' does not define it)" % [param_name, tool_name])

	if errors.is_empty():
		return {"valid": true}
	return {"valid": false, "errors": errors}
