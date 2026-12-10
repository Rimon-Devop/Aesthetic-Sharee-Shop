/** True in the static GitHub Pages build, where there is no server for checkout, payments or the admin panel. */
export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC === "1";
