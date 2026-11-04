import { proxy } from "valtio";

export const blankDecal = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

const state = proxy({
    intro: true,
    studioReady: false,
    color: '#EFBD48',
    isLogoTexture: true,
    isFullTexture: false,
    logoDecal: '/wearform-mark.png',
    fullDecal: blankDecal
});

export default state