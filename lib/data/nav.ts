export interface NavItem {
  id: string;
  label: string;
  href: string;
  index: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Home", href: "/", index: "00" },
  { id: "worlds", label: "Worlds", href: "/worlds", index: "01" },
  { id: "block-lab", label: "Block Lab", href: "/block-lab", index: "02" },
  { id: "creatures", label: "Creatures", href: "/creatures", index: "03" },
  { id: "crafting", label: "Crafting", href: "/crafting", index: "04" },
  { id: "about", label: "About", href: "/about", index: "05" },
];
