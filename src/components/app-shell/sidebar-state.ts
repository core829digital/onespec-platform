/** Shared by the server layout and the client sidebar (a plain module: a client file's constants cannot be read on the server). */
export const COLLAPSED_KEY = "onespec-sidebar-collapsed";
/** The collapsed state is also kept in a cookie of the same name, so the server draws the sidebar at its real width (no jump when a page opens). */
export const COLLAPSED_COOKIE = COLLAPSED_KEY;
