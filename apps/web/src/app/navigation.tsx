import {
  createContext,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

type BrowserLocation = {
  hash: string;
  pathname: string;
  search: string;
};

type NavigationContextValue = BrowserLocation & {
  navigate: (destination: string, options?: { replace?: boolean }) => void;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

function readLocation(): BrowserLocation {
  return {
    hash: window.location.hash,
    pathname: window.location.pathname,
    search: window.location.search
  };
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState(readLocation);
  const previousPath = useRef(location.pathname);

  const navigate = useCallback((destination: string, options?: { replace?: boolean }) => {
    const url = new URL(destination, window.location.origin);
    if (url.origin !== window.location.origin) {
      window.location.assign(url);
      return;
    }
    window.history[options?.replace ? "replaceState" : "pushState"]({}, "", url);
    setLocation(readLocation());
  }, []);

  useEffect(() => {
    const handlePopState = () => setLocation(readLocation());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (previousPath.current === location.pathname) {
      return;
    }
    previousPath.current = location.pathname;
    window.scrollTo({ left: 0, top: 0 });
  }, [location.pathname]);

  return (
    <NavigationContext.Provider value={{ ...location, navigate }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used inside NavigationProvider.");
  }
  return context;
}

export function Link({ children, href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useNavigation();
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey || props.target || props.download
    ) {
      return;
    }
    const url = new URL(href, window.location.origin);
    if (url.origin === window.location.origin) {
      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    }
  };
  return <a href={href} onClick={handleClick} {...props}>{children}</a>;
}

export function Redirect({ to }: { to: string }) {
  const { navigate } = useNavigation();
  useEffect(() => navigate(to, { replace: true }), [navigate, to]);
  return null;
}
