import { mount } from "../mount.js";

void mount(async () => {
  const { DispatchSite } = await import("./DispatchSite.js");
  return <DispatchSite />;
});
