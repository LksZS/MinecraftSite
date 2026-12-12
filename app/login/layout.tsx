/**
 * The login screen opts out of the site chrome: no navigation, no footer, no
 * smooth scroll. In the game, the title screen owns the whole window, and this
 * route is meant to read the same way.
 */
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className="login-root fixed inset-0 z-[130] overflow-hidden">{children}</div>;
}
