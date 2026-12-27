import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";

const NotifyContext = createContext<(message: string) => void>(() => {});

/** Shows a short confirmation at the bottom of the screen. */
export function useNotify() {
  return useContext(NotifyContext);
}

export function NotifyProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const timer = useRef(0);
  const notify = useCallback((next: string) => {
    window.clearTimeout(timer.current);
    setMessage(next);
    timer.current = window.setTimeout(() => setMessage(""), 3000);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
        {message ? (
          <span
            className="block px-4 py-2.5 text-[13px] whitespace-nowrap"
            style={{
              backgroundColor: "var(--ink-1)",
              color: "var(--vp-bg)",
              borderRadius: "var(--ctrl-radius)"
            }}
          >
            {message}
          </span>
        ) : null}
      </div>
    </NotifyContext.Provider>
  );
}
