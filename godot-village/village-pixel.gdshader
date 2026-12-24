shader_type canvas_item;
render_mode unshaded;
uniform vec2 grid_size = vec2(640.0, 360.0);
uniform float color_steps = 48.0;
void fragment() {
    vec2 cell = floor(clamp(UV, vec2(0.0), vec2(0.999999)) * grid_size);
    vec2 uv = (cell + vec2(0.5)) / grid_size;
    vec4 col = texture(TEXTURE, uv);
    col.rgb = floor(col.rgb * color_steps + 0.5) / color_steps;
    COLOR = col;
}
