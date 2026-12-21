import type { ReactNode } from "react";
import PixelIcon from "../ui/PixelIcon";
import type { RouteDef } from "../../lib/routes";
import { TONE_TINT } from "./tones";

/** Consistent page title row used by every view except Home. */
const PageHeader = ({ route, right }: { route: RouteDef; right?: ReactNode }) => (
  <header className="ss-pagehead" style={{ ["--tint" as string]: TONE_TINT[route.tone] }}>
    <div className="ss-pagehead__icon"><PixelIcon name={route.icon} size={48} /></div>
    <div style={{ minWidth: 0 }}>
      <h1 className="ss-pagehead__title">{route.title}</h1>
      <p className="ss-pagehead__blurb">{route.blurb}</p>
    </div>
    {right && <div className="ss-pagehead__right">{right}</div>}
  </header>
);
export default PageHeader;
