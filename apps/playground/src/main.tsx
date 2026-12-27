import { App } from "./App.js";
import { mount } from "./mount.js";

// The admin demo used to live at #demo/<page>
const oldDemo = /^#\/?demo(?:\/(.*))?$/.exec(window.location.hash);
if (oldDemo) window.location.replace(`./admin/${oldDemo[1] ? `#${oldDemo[1]}` : ""}`);
else mount(<App />);
