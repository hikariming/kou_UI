import { mount } from "../mount.js";

void mount(async () => {
  const { AdminSite } = await import("./AdminSite.js");
  return <AdminSite />;
});
