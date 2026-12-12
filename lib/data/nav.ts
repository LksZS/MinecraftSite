export interface NavItem {
  id: string;
  label: string;
  href: string;
  index: string;
  /** one-line description used by the spatial menu and the footer */
  note?: string;
}

/**
 * The site's seven chapters, in the order the brief sets them:
 * MINECRAFT · EXPLORE · CREATE · SURVIVE · MARKETPLACE · COMMUNITY · GET MINECRAFT
 */
export const NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Minecraft", href: "/", index: "01", note: "The game, the world, the idea" },
  { id: "explore", label: "Explore", href: "/explore", index: "02", note: "Overworld, Nether, End" },
  { id: "create", label: "Create", href: "/create", index: "03", note: "Build block by block" },
  { id: "survive", label: "Survive", href: "/survive", index: "04", note: "Mobs, crafting, the night" },
  { id: "marketplace", label: "Marketplace", href: "/marketplace", index: "05", note: "Community-made worlds" },
  { id: "community", label: "Community", href: "/community", index: "06", note: "What players build together" },
  { id: "get", label: "Get Minecraft", href: "/get", index: "07", note: "Editions and platforms" },
];

/** The four chapters that go in the top bar; the rest live in the menu. */
export const PRIMARY_NAV = NAV_ITEMS.filter((n) => ["explore", "create", "survive", "marketplace"].includes(n.id));
