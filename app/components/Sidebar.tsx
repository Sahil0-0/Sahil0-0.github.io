import { ContactDock } from "@/app/components/ContactDock";
import { EmailWordmark } from "@/app/components/EmailWordmark";
import { NavGroups, PageLinks } from "@/app/components/NavGroups";
import { NavHoverArea } from "@/app/components/NavHoverArea";
import { Reveal } from "@/app/components/Reveal";
import { nav } from "@/app/config/motion";
import { pageLinks, sidebarSections } from "@/app/config/navigation";
import { site } from "@/app/config/site";

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-sidebar flex-col overflow-hidden border-r border-rule bg-canvas lg:flex">
      <NavHoverArea className="contents [&_li>a]:-mx-sidebar-inset [&_li>a]:px-sidebar-inset">
        <div className="shrink-0 border-b border-rule px-sidebar-inset pt-10 pb-8">
          <Reveal from="left" at={nav.at}>
            <EmailWordmark />
          </Reveal>
          <Reveal from="left" at={nav.at} order={1}>
            <nav aria-label="Pages" className="mt-6">
              <PageLinks links={pageLinks} />
            </nav>
          </Reveal>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-none [scrollbar-width:none]">
          <NavGroups sections={sidebarSections} groupClass="px-sidebar-inset py-8" reveal />
        </div>
        <Reveal from="left" at={nav.at} order={sidebarSections.length + 2} className="shrink-0 bg-canvas">
          <ContactDock group={site.contact} />
        </Reveal>
      </NavHoverArea>
    </aside>
  );
}
