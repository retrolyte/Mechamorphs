// Phones and tablets get lighter meshes, textures and effects. Add ?lite or ?full to the address to force one
const q = location.search;
export const LITE = /[?&]lite/.test(q) || !/[?&]full/.test(q) && (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches);
