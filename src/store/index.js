import { proxy } from "valtio";

import { defaultShirtEditing } from "../config/shirtEditing";

export const blankDecal = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

const state = proxy({
    intro: true,
    studioReady: false,
    color: defaultShirtEditing.color,
    isLogoTexture: defaultShirtEditing.isLogoTexture,
    isFullTexture: defaultShirtEditing.isFullTexture,
    logoDecal: '/wearform-mark.png',
    fullDecal: blankDecal
});

export default state