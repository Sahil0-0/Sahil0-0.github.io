import { ContactDock } from "@/app/components/ContactDock";
import { EmailWordmark } from "@/app/components/EmailWordmark";
import { NavGroups } from "@/app/components/NavGroups";
import { NavHeading } from "@/app/components/NavHeading";
import { NavHoverArea } from "@/app/components/NavHoverArea";
import { Reveal } from "@/app/components/Reveal";
import { nav } from "@/app/config/motion";
import { pageLinks, sidebarSections } from "@/app/config/navigation";
import { site } from "@/app/config/site";

export function Sidebar() {
  return (
    <aside className="page-chrome fixed inset-y-0 right-0 hidden w-sidebar flex-col overflow-hidden border-l border-rule bg-canvas starting:opacity-0 lg:flex">
      <NavHoverArea className="contents [&_li>a]:-mx-sidebar-inset [&_li>a]:px-sidebar-inset">
        <div className="shrink-0 border-b border-rule px-sidebar-inset pt-disk pb-6">
          <Reveal from="side" at={nav.at} className="flex justify-center">
            <EmailWordmark />
          </Reveal>
        </div>
        <nav aria-label="Pages" className="shrink-0 border-b border-rule px-sidebar-inset py-6">
          {pageLinks.map((link) => (
            <Reveal key={link.href} from="side" at={nav.at} order={1} className="flex">
              <NavHeading link={link} />
            </Reveal>
          ))}
        </nav>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-none [scrollbar-width:none]">
          <NavGroups sections={sidebarSections} groupClass="px-sidebar-inset py-6" reveal />
        </div>
        <Reveal from="side" at={nav.at} order={sidebarSections.length + 2} className="shrink-0 bg-canvas">
          <ContactDock group={site.contact} />
        </Reveal>
      </NavHoverArea>
    </aside>
  );
}
