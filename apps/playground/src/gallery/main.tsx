import { mount } from "../mount.js";

void mount(async () => {
  const { GallerySite } = await import("./GallerySite.js");
  return <GallerySite />;
});
