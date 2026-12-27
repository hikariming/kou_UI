import { useEffect, useRef, useState } from "react";
import { loadVueCode, loadVueSample, type VueSample } from "../vue/samples.js";
import { DemoCard, type DemoCode } from "./DocLayout.js";

/** The Vue code for a component; undefined until it has loaded */
export function useVueCode(id: string | undefined): string | undefined {
  const [loaded, setLoaded] = useState<{ id: string; code: string } | null>(null);
  useEffect(() => {
    if (!id) return;
    let current = true;
    void loadVueCode(id).then((code) => {
      if (current) setLoaded({ id, code });
    });
    return () => {
      current = false;
    };
  }, [id]);
  return loaded && loaded.id === id ? loaded.code : undefined;
}

/** Runs the real Vue component, next to the exact code that is running. */
export function VueDemo({ id, otherCodes }: { id: string; otherCodes: readonly DemoCode[] }) {
  const [sample, setSample] = useState<VueSample | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    void loadVueSample(id).then((next) => {
      if (current) setSample(next);
    });
    return () => {
      current = false;
    };
  }, [id]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !sample) return;
    // Vue owns its own element, so React never touches what is inside
    const el = document.createElement("div");
    box.append(el);
    const stop = sample.start(el);
    return () => {
      stop();
      el.remove();
    };
  }, [sample]);

  return (
    <DemoCard id="vue-demo" title="示例" description="由 @kou-ui/vue 实时运行，可以直接操作。" codes={[{ label: "Vue", code: sample?.code }, ...otherCodes]}>
      <div ref={boxRef} className="min-h-10" data-vue-demo={sample ? id : undefined} />
    </DemoCard>
  );
}
