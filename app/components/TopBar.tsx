import { NavGroups, PageLinks } from "@/app/components/NavGroups";
import { NavHoverArea } from "@/app/components/NavHoverArea";
import { Wordmark } from "@/app/components/Wordmark";
import { navSections, pageLinks } from "@/app/config/navigation";

const menuId = "menu";

const buttonClass =
  "min-h-11 rounded-tile px-3 text-base text-ink transition-[background-color,scale] duration-(--duration-quick) ease-entry hover:bg-wash motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function TopBar() {
  return (
    <header className="material sticky top-0 z-10 flex h-bar items-center justify-between border-b border-rule px-gutter lg:hidden">
      <Wordmark />
      <button type="button" popoverTarget={menuId} className={buttonClass}>
        Menu
      </button>
      <div id={menuId} popover="auto" className="menu-sheet m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-none [scrollbar-width:none] bg-canvas">
        <div className="flex h-bar items-center justify-between border-b border-rule px-gutter">
          <Wordmark />
          <button type="button" popoverTarget={menuId} popoverTargetAction="hide" className={buttonClass}>
            Close
          </button>
        </div>
        <NavHoverArea className="contents [&_li>a]:-mx-gutter [&_li>a]:px-gutter">
          <nav aria-label="Pages" className="menu-item border-b border-rule px-gutter py-6">
            <PageLinks links={pageLinks} />
          </nav>
          <NavGroups sections={navSections} groupClass="menu-item px-gutter py-6" stagger />
        </NavHoverArea>
      </div>
    </header>
  );
}
