import { useEffect, useRef, useState } from "react";
import { loadVueSample, type VueSample } from "../vue/samples.js";
import { DemoCard } from "./DocLayout.js";

/** Runs the real Vue component, next to the exact code that is running. */
export function VueDemo({ id }: { id: string }) {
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
    <DemoCard id="vue-demo" title="示例" description="由 @kou-ui/vue 实时运行，可以直接操作。" code={sample?.code ?? ""}>
      <div ref={boxRef} className="min-h-10" data-vue-demo={sample ? id : undefined} />
    </DemoCard>
  );
}
