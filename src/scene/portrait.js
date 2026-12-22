import { SRGBColorSpace, TextureLoader } from 'three'
import { eyelids } from './eyes.js'
import portraitUrl from '../../assets/models/singer-face.webp'

export async function loadPortrait() {
  const map = await new TextureLoader().loadAsync(portraitUrl)
  map.flipY = false
  map.colorSpace = SRGBColorSpace
  return map
}

// Project from the rest pose so the image follows the jaw, brows and head.
// The 1254 px reference has its eye centres at (481, 613) and (812, 604).
export function applyPortrait(shader, map, eyes, weights) {
  shader.uniforms.portrait = { value: map }
  shader.uniforms.gaze = { value: eyes }
  shader.uniforms.lipWeights = { value: weights }
  shader.vertexShader = 'varying vec3 skinPoint;\n' + shader.vertexShader.replace(
    '#include <begin_vertex>', `#include <begin_vertex>
    skinPoint = position * 1000.0 - vec3(-5.0, 1650.0, 0.0);`)
  shader.fragmentShader = eyelids + 'uniform sampler2D portrait; uniform vec3 lipWeights; varying vec3 skinPoint;\n' +
    shader.fragmentShader.replace('#include <emissivemap_fragment>', `
    #include <emissivemap_fragment>
    vec4 faceLight = vec4(0.0);
    if (skinPoint.z > 94.0 && abs(skinPoint.x) < 70.0 && abs(skinPoint.y + 25.0) < 90.0) {
      vec2 p = skinPoint.xy;
      float edge = length((p - vec2(0.0, -21.0)) / vec2(70.0, 94.0));
      float skin = (1.0 - smoothstep(0.76, 1.0, edge)) * smoothstep(94.0, 121.0, skinPoint.z);
      skin *= 1.0 - smoothstep(31.0, 62.0, p.y);
      // The lock of hair over the left temple projects in front of the forehead.
      skin *= 1.0 - smoothstep(145.0, 157.0, skinPoint.z) * smoothstep(19.0, 33.0, p.x);
      float eye = 1.0 - smoothstep(0.48, 1.0, length(vec2(abs(p.x) - 32.0, p.y) / vec2(22.0, 12.0)));
      p = aimEyes(p);
      vec2 pixel = vec2(646.5 + 5.17 * p.x, 608.5 - 5.0 * p.y - 0.13 * p.x);
      // Register the smile to the mouth in its rest pose. Keep the upper teeth
      // fixed in height as the lower lip moves away with the jaw.
      float u = (pixel.x - 651.0) / 166.0;
      float depth = pixel.y - (938.0 - 38.0 * u * u - 6.0 * u);
      float gap = 40.0 * (1.0 - smoothstep(0.18, 1.06, abs(u)));
      float opening = clamp(1.33 * lipWeights.x, 0.0, 1.0);
      float mouth = smoothstep(0.0, 3.0, depth) * smoothstep(0.0, 2.5, gap - depth);
      pixel.y += min(depth * opening * 1.6, gap - depth) * mouth;
      vec3 tone = texture2D(portrait, pixel / 1254.0).rgb;
      float throat = smoothstep(gap - 7.0, gap, depth * (1.0 + opening * 1.6));
      tone = mix(tone, vec3(0.071, 0.011, 0.018), throat * mouth);
      tone *= mix(vec3(1.06, 0.99, 0.94), vec3(0.96, 1.02, 1.09), eye);
      float detail = max(eye, mouth);
      diffuseColor.rgb = mix(diffuseColor.rgb, tone, 0.84 * skin);
      totalEmissiveRadiance = mix(totalEmissiveRadiance, tone * emissive, skin);
      roughnessFactor = mix(roughnessFactor, 0.91, skin);
      metalnessFactor *= 1.0 - skin;
      faceLight = vec4(tone, skin * mix(0.56, 0.96, detail));
    }`).replace('#include <opaque_fragment>', `
    outgoingLight = mix(outgoingLight, faceLight.rgb, faceLight.a);
    #include <opaque_fragment>`)
}
