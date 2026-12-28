import { NotFoundView } from "@/components/not-found-view";
import { getDictionary } from "@/i18n";

export default function LandingNotFound() {
  const dict = getDictionary("en");
  return <NotFoundView copy={dict.notFound} locale="en" standalone />;
}
