// Old "Our Work" route. Kept only so existing links/bookmarks keep working.
import { permanentRedirect } from "next/navigation";

export default function OurWorkRedirect() {
    permanentRedirect("/events");
}