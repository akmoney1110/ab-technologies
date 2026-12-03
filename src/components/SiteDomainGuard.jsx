import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

import {
    enforceSiteDomain,
} from "../config/site";

export default function SiteDomainGuard() {
    const location = useLocation();

    useLayoutEffect(() => {
        enforceSiteDomain();
    }, [
        location.pathname,
        location.search,
        location.hash,
    ]);

    return null;
}
