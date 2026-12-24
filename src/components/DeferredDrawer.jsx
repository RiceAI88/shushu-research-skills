import React, { lazy, Suspense, useEffect, useState } from "react";

const Drawer = lazy(() => import("antd/es/drawer"));

// Load the shared drawer on first use, then keep it mounted for exit animations.
export function DeferredDrawer(props) {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (props.open) setOpened(true);
  }, [props.open]);
  if (!opened && !props.open) return null;
  return (
    <Suspense fallback={<span role="status" aria-busy="true">…</span>}>
      <Drawer {...props} />
    </Suspense>
  );
}
