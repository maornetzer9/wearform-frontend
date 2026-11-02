import { swatch, fileIcon, ai, logoShirt, stylishShirt } from "../assets";

export const EditorTabs = [
  {
    name: "colorpicker",
    label: "Color Picker",
    icon: swatch,
  },
  {
    name: "filepicker",
    label: "Upload Image",
    icon: fileIcon,
  },
  {
    name: "aipicker",
    label: "AI Image Generator",
    icon: ai,
  },
];

export const FilterTabs = [
  {
    name: "logoShirt",
    label: "Toggle Logo",
    icon: logoShirt,
  },
  {
    name: "stylishShirt",
    label: "Toggle Full Print",
    icon: stylishShirt,
  },
];

export const DecalTypes = {
  logo: {
    stateProperty: "logoDecal",
    filterTab: "logoShirt",
  },
  full: {
    stateProperty: "fullDecal",
    filterTab: "stylishShirt",
  },
};
