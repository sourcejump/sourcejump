// The badges pages: the header (Badges, Collectors, Activity; Manage for staff) stays while the view under it swaps.
import { BadgesHeader } from "@/features/badges/BadgesHeader";
import { SectionTitle } from "@/features/site/SectionTitle";
import { Page } from "@/ui/Page";

export default function BadgesLayout({ children }: LayoutProps<"/badges">) {
  return (
    <Page className="gap-6">
      <SectionTitle>Badges</SectionTitle>
      <BadgesHeader />
      {children}
    </Page>
  );
}
